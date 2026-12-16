import { createServer, request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { lookup } from 'node:dns/promises';
import { readFile } from 'node:fs/promises';
import { BlockList, isIP } from 'node:net';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

const port = Number(process.env.PORT || 4173);
const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/csv.js', ['csv.js', 'text/javascript']],
  ['/runtime-config.js', ['runtime-config.js', 'text/javascript']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/directory-5566.json', ['directory-5566.json', 'application/json']],
  ['/directory-1234wu.json', ['directory-1234wu.json', 'application/json']],
]);
const blocked = new BlockList();
for (const [address, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
]) blocked.addSubnet(address, prefix, 'ipv4');
blocked.addSubnet('2001::', 23, 'ipv6');
blocked.addSubnet('2001:db8::', 32, 'ipv6');
blocked.addSubnet('2002::', 16, 'ipv6');

export function siteUrl(value) {
  const input = String(value ?? '').trim();
  if (!input || input.length > 2048) throw new Error('请输入有效的网站地址');
  let url;
  try { url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : 'https://' + input); }
  catch { throw new Error('请输入有效的网站地址'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) {
    throw new Error('仅支持无凭证、使用标准端口的 HTTP(S) 网址');
  }
  if (!url.hostname.includes('.') && !url.hostname.startsWith('[')) {
    throw new Error('请输入可在公网访问的域名');
  }
  url.hash = '';
  return url;
}

function publicAddress({ address, family }) {
  if (family === 4) return !blocked.check(address, 'ipv4');
  // Globally routed unicast space only. This also excludes IPv4-mapped addresses.
  return /^[23][\da-f]{3}:/i.test(address) && !blocked.check(address, 'ipv6');
}

async function resolvePublic(url, signal) {
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const family = isIP(host);
  const answers = family ? [{ address: host, family }] : await new Promise((resolve, reject) => {
    const cancel = () => reject(signal.reason);
    signal.addEventListener('abort', cancel, { once: true });
    if (signal.aborted) cancel();
    lookup(host, { all: true }).then(resolve, reject).finally(() => signal.removeEventListener('abort', cancel));
  });
  if (!answers.length || answers.some(answer => !publicAddress(answer))) {
    throw new Error('网址或跳转目标指向受限网络，只能检查公网网站');
  }
  return answers.find(answer => answer.family === 4) ?? answers[0];
}

async function download(url, signal, limit) {
  const target = await resolvePublic(url, signal);
  const client = url.protocol === 'https:' ? httpsRequest : httpRequest;
  return new Promise((resolve, reject) => {
    const started = performance.now();
    const req = client(url, {
      agent: false,
      signal,
      family: target.family,
      lookup: (_host, options, callback) => {
        if (options.all) callback(null, [target]);
        else callback(null, target.address, target.family);
      },
      headers: { 'user-agent': 'SearchScope/1.0 (user-requested SEO audit)', accept: '*/*', 'accept-encoding': 'identity' },
    }, response => {
      const { statusCode: status, headers } = response;
      const result = { status, headers, ms: Math.round(performance.now() - started), buffer: Buffer.alloc(0), truncated: false };
      if ((status >= 300 && status < 400 && headers.location) ||
          (!/text|xml|html/i.test(headers['content-type'] ?? '') && headers['content-type'])) {
        resolve(result);
        response.destroy();
        return;
      }
      const chunks = [];
      let size = 0;
      response.on('data', chunk => {
        chunks.push(chunk.subarray(0, Math.max(0, limit - size)));
        size += chunk.length;
        if (size > limit) {
          resolve({ ...result, buffer: Buffer.concat(chunks), truncated: true });
          response.destroy();
        }
      });
      response.on('end', () => resolve({ ...result, buffer: Buffer.concat(chunks) }));
      response.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
}

async function follow(url, limit) {
  const signal = AbortSignal.timeout(10000);
  const chain = [];
  for (let index = 0; index <= 5; index++) {
    const result = await download(url, signal, limit);
    chain.push({ url: url.href, status: result.status, ms: result.ms });
    if (![301, 302, 303, 307, 308].includes(result.status) || !result.headers.location) {
      const header = result.headers['content-type'] ?? '';
      const charset = (header + ' ' + result.buffer.subarray(0, 3000).toString('ascii')).match(/charset\s*=\s*["']?([\w-]+)/i)?.[1];
      let body;
      try { body = new TextDecoder(charset || 'utf-8').decode(result.buffer); }
      catch { body = result.buffer.toString('utf8'); }
      return { ...result, url, body, chain };
    }
    url = siteUrl(new URL(result.headers.location, url).href);
  }
  throw new Error('跳转超过 5 次，请检查跳转链');
}

function clean(text = '') {
  return text.replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/gi, (_, key) => (
    { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", nbsp: ' ' }[key.toLowerCase()]
  )).replace(/\s+/g, ' ').trim().slice(0, 600);
}

function attributes(tag) {
  const record = Object.create(null);
  for (const match of tag.matchAll(/([^\s=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    record[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return record;
}

export function readDocument(html) {
  const markup = html.replace(/<!--[\s\S]*?-->|<(script|style|template)(?:\s[^>]*)?>[\s\S]*?<\/\1\s*>/gi, '');
  const meta = [...markup.matchAll(/<meta\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(match => attributes(match[1]));
  const links = [...markup.matchAll(/<link\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(match => attributes(match[1]));
  const images = [...markup.matchAll(/<img\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)];
  return {
    title: clean(markup.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1]),
    description: clean(meta.find(a => a.name?.toLowerCase() === 'description')?.content),
    robots: meta.filter(a => /^(robots|googlebot|bingbot|baiduspider)$/i.test(a.name ?? ''))
      .map(a => a.name + ': ' + clean(a.content)).join(' · ').slice(0, 600),
    canonical: clean(links.find(a => a.rel?.toLowerCase().split(/\s+/).includes('canonical'))?.href),
    viewport: meta.some(a => a.name?.toLowerCase() === 'viewport'),
    headings: [...markup.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/gi)].map(m => clean(m[1])).slice(0, 20),
    missingAlt: images.filter(match => !Object.hasOwn(attributes(match[1]), 'alt')).length,
  };
}

const fetchAuxiliary = async url => {
  try { return await follow(url, 196608); }
  catch { return null; }
};

async function audit(input) {
  const requested = siteUrl(input);
  const page = await follow(requested, 1048576);
  const origin = page.url.origin;
  const robots = await fetchAuxiliary(new URL('/robots.txt', origin));
  const listed = robots?.status === 200 ? robots.body.match(/^\s*Sitemap:\s*(\S+)/im)?.[1] : null;
  let sitemapUrl = new URL('/sitemap.xml', origin);
  if (listed) {
    try {
      const candidate = new URL(listed, origin);
      if (candidate.origin === origin) sitemapUrl = candidate;
    } catch { /* Check the conventional sitemap URL instead. */ }
  }
  const sitemap = await fetchAuxiliary(sitemapUrl);
  const isHtml = /html/i.test(page.headers['content-type'] ?? '') || /^\s*(?:<!doctype html|<html)/i.test(page.body);
  const document = isHtml ? readDocument(page.body) : null;
  const xRobots = String(page.headers['x-robots-tag'] ?? '').slice(0, 600);
  const checks = [];
  const add = (label, status, detail) => checks.push({ label, status, detail });
  add('HTTP 响应', page.status >= 200 && page.status < 300 ? 'pass' : 'fail', `最终状态 ${page.status} · ${page.chain.length - 1} 次跳转`);
  add('HTTPS', page.url.protocol === 'https:' ? 'pass' : 'warn', page.url.protocol === 'https:' ? '最终页面通过 HTTPS 响应' : '最终页面使用 HTTP');
  add('Robots.txt', robots?.status === 200 && !/^\s*</.test(robots.body) ? 'pass' : 'warn',
    robots ? `返回 ${robots.status}；仍需按目标爬虫验证抓取规则` : '本次未获取到规则文件');
  add('站点地图', sitemap?.status === 200 && /<(urlset|sitemapindex)\b/i.test(sitemap.body) ? 'pass' : 'warn',
    sitemap ? `检查 ${sitemapUrl.pathname} · HTTP ${sitemap.status}` : '本次未获取到站点地图');
  if (document) {
    add('网页标题', document.title ? 'pass' : 'warn', document.title || '源 HTML 中未找到有效 title');
    add('网页描述', document.description ? 'pass' : 'warn', document.description || '源 HTML 中未找到 meta description');
    add('规范网址', document.canonical ? 'pass' : 'warn', document.canonical || '未声明 canonical，请结合重复页面策略复核');
    add('索引指令', /\b(noindex|none)\b/i.test(xRobots + ' ' + document.robots) ? 'warn' : 'pass',
      [document.robots, xRobots].filter(Boolean).join(' · ') || '未发现显式索引限制；实际索引状态以站长后台为准');
    add('H1 主标题', document.headings.some(Boolean) ? 'pass' : 'warn', document.headings.filter(Boolean).join(' · ').slice(0, 600) || '源 HTML 中未找到有效 H1');
    add('移动端 viewport', document.viewport ? 'pass' : 'warn', document.viewport ? '存在 viewport 声明' : '未找到 viewport 声明');
    add('图片替代文字', document.missingAlt ? 'warn' : 'pass', `源 HTML 中有 ${document.missingAlt} 张图片缺少 alt 属性`);
  } else {
    add('HTML 页面', 'warn', '本次未识别到 HTML，页面标签检查不可用');
  }
  return { requested: requested.href, url: page.url.href, at: new Date().toISOString(), ms: page.ms, chain: page.chain, checks, truncated: page.truncated };
}

function json(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(value));
}

let auditsInProgress = 0;
const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  const expected = [`127.0.0.1:${port}`, `localhost:${port}`];
  if (!expected.includes(req.headers.host)) return json(res, 421, { error: '仅支持本地主机访问' });
  const path = (req.url ?? '/').split('?')[0];
  if (path === '/api/audit' && req.method === 'POST') {
    if (req.headers.origin && !expected.some(host => req.headers.origin === 'http://' + host)) {
      return json(res, 403, { error: '请从本地工作台发起诊断' });
    }
    if (auditsInProgress >= 2) return json(res, 429, { error: '诊断进行中，请稍后重试' });
    auditsInProgress++;
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) return json(res, 413, { error: '请求过长' });
      }
      return json(res, 200, await audit(JSON.parse(body).url));
    } catch (error) {
      const network = error.code || error.name === 'AbortError' || error.name === 'TimeoutError';
      return json(res, 422, { error: network ? '本次未能连接目标网站，请检查地址、网络或目标站访问限制' : error.message });
    } finally {
      auditsInProgress--;
    }
  }
  const asset = assets.get(path);
  if (!asset || req.method !== 'GET') return json(res, 404, { error: '页面不存在' });
  try {
    const [filename, mime] = asset;
    const content = await readFile(new URL('./public/' + filename, import.meta.url));
    res.writeHead(200, { 'content-type': mime + '; charset=utf-8', 'cache-control': 'no-cache' });
    res.end(content);
  } catch {
    json(res, 500, { error: '无法读取应用文件' });
  }
});

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  server.listen(port, '127.0.0.1', () => process.stdout.write(`SEO 工作台已启动 http://127.0.0.1:${port}\n`));
}
