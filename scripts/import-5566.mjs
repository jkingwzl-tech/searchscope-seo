import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';

const origin = 'https://5566.net';
const root = '2004.htm';
const controls = /^(?:index[^/]*|main[^/]*|head|2004|3|5566|mysite|sethome(?:\/[^/]*)?)\.html?$/i;
const owned = /(?:^|\.)5566\.(?:net|org)$/i;
const entities = { amp:'&', quot:'"', apos:"'", nbsp:' ', lt:'<', gt:'>', copy:'©', reg:'®' };
const withoutPrograms = html => html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
  match => ' '.repeat(match.length));
function decode(text) {
  return text.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|nbsp|lt|gt|copy|reg);/gi,(_,mark)=>{
    if (!mark.startsWith('#')) return entities[mark.toLowerCase()] ?? _;
    const point=mark[1].toLowerCase()==='x'?parseInt(mark.slice(2),16):Number(mark.slice(1));
    return point>0 && point<=0x10ffff ? String.fromCodePoint(point) : _;
  });
}
const plain = text => decode(text.replace(/<[^>]*>/g,'')).replace(/[\s\u3000]+/g,' ').trim();
const attrs = input => Object.fromEntries([...input.matchAll(/([^\s=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
  .map(m=>[m[1].toLowerCase(),decode(m[2]??m[3]??m[4]??'')]));
function anchors(html) {
  return [...html.matchAll(/<a\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/a\s*>/gi)].map(m=>{
    const data=attrs(m[1]);
    const image=m[2].match(/<img\b((?:"[^"]*"|'[^']*'|[^'">])*)>/i);
    const fallback=image?attrs(image[1]):{};
    return { ...data, label:plain(m[2]) || data.title || fallback.alt || fallback.title || '', offset:m.index };
  });
}
function address(value, page) {
  try {
    const url=new URL(value,new URL(page,origin+'/'));
    if (!['http:','https:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password) return null;
    return url;
  } catch { return null; }
}
function internal(value,page) {
  if (!value || /^#/.test(value)) return null;
  const url=address(value,page);
  if (!url || !/(^|\.)5566\.net$/i.test(url.hostname)) return null;
  const target=url.pathname.slice(1);
  return /^[\w/-]+\.html?$/i.test(target) && !controls.test(target) ? target : null;
}
async function download(page) {
  let last;
  for(const host of [origin,'https://www.5566.net']){
    try{
      const response=await fetch(new URL(page,host+'/'),{signal:AbortSignal.timeout(12000)});
      if (!response.ok) {last='HTTP '+response.status;continue;}
      const charset=response.headers.get('content-type')?.match(/charset=([\w-]+)/i)?.[1] ?? 'gb18030';
      if (!response.headers.get('content-type')?.includes('text/html')) return {error:'非 HTML'};
      return {html:new TextDecoder(/^gb/i.test(charset)?'gb18030':charset).decode(await response.arrayBuffer()),url:response.url};
    } catch(error){last=error.message;}
  }
  return {error:last};
}
function mapTree(source) {
  const start=source.lastIndexOf('<tr',source.indexOf('[娱乐休闲]'));
  const end=source.indexOf('</table>',source.indexOf('[祖国各地]'));
  if(start<0 || end<0) throw new Error('无法识别 5566 的分类表');
  const groups=[];
  const current=[];
  for(const row of source.slice(start,end).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)){
    let column=0;
    for(const td of row[1].matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td\s*>/gi)){
      const span=Number(attrs(td[1]).colspan || 1);
      const name=plain(td[2]).match(/^\[([^\]]+)\]/)?.[1];
      if(name){
        current[column]={name,sections:[]};
        groups.push(current[column]);
      }
      for(const link of anchors(td[2])){
        const page=internal(link.href,root);
        if(page && link.label && !/^\[/.test(link.label)) current[column]?.sections.push({page,name:link.label});
      }
      column+=span;
    }
  }
  if(groups.length!==12) throw new Error('原站大类数量已变化，需复核分类表');
  return groups;
}

// Read literal URL lists and the arithmetic index used by 5566. Never run page scripts.
const literal = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g;
function unquote(value) {
  return value.slice(1,-1).replace(/\\(?:u([\da-f]{4})|x([\da-f]{2})|(.))/gi,(_,a,b,c)=>a||b?String.fromCharCode(parseInt(a??b,16)):c);
}
function operand(source, values) {
  const text=source.trim();
  if (/^-?\d+$/.test(text)) return Number(text);
  if (/^\w+$/.test(text) && values.has(text)) return values.get(text);
  if (/^('([^'\\]|\\.)*'|"([^"\\]|\\.)*")$/.test(text)) return unquote(text);
  const method=text.match(/^(\w+)\.(charAt|charCodeAt|lastIndexOf)\((.+)\)$/);
  if (method && values.has(method[1])) {
    const base=values.get(method[1]);
    const input=method[3];
    const index=input.match(/^(\w+)-(\d+)$/);
    const arg=index?Number(values.get(index[1]))-Number(index[2]):operand(input,values);
    if(typeof base!=='string') throw new Error('未知字符串');
    return base[method[2]](arg);
  }
  const joined=text.match(/^''\+([\w.]+)$/);
  if (joined && values.has(joined[1])) return String(values.get(joined[1]));
  if (text.startsWith('0+')) return Number(operand(text.slice(2),values));
  throw new Error('未知表达式');
}
function dynamicLinks(html,pageUrl){
  const arrays=new Map(), resolvers=new Map();
  const constructs=String.raw`"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'`;
  const multi=new RegExp(String.raw`(\w+)\s*=\s*new Array\(\s*((?:${constructs})(?:\s*,\s*(?:${constructs}))*)\s*\)`,'g');
  for(const match of html.matchAll(multi)) arrays.set(match[1],[...match[2].matchAll(literal)].map(m=>unquote(m[0])));
  for(const method of html.matchAll(/function\s+(\w+)\((\w+)\)\{([\s\S]*?)(?=function\s+\w+\(|<\/script)/gi)){
    const script=method[3];
    const open=script.match(/window\.open\(\s*(['"])(https?:\/\/)?\1\s*\+\s*(\w+)\[\(([^()]+)\)\s*\/\s*(\w+)\]/);
    if(!open || !arrays.has(open[3])) continue;
    const values=new Map([
      ['location.host',pageUrl.host],['location.hostname',pageUrl.hostname],['document.domain',pageUrl.hostname],
      ['document.location',pageUrl.href],['document.URL',pageUrl.href],['location.href',pageUrl.href],
    ]);
    try{
      const assignmentPattern=/((?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^;"'])+)(?=;|$)/g;
      const declarations=script.slice(0,open.index).split(/\bif\s*\(/,1)[0];
      for(const statement of declarations.matchAll(assignmentPattern)){
        const assignment=statement[1].match(/^\s*(\w+)=(.+)$/s);
        if(assignment) values.set(assignment[1],operand(assignment[2],values));
      }
      const terms=open[4].split('-');
      if(terms.shift()!==method[2]) continue;
      const offset=terms.reduce((sum,part)=>sum+Number(operand(part,values)),0);
      const divisor=Number(values.get(open[5]));
      if (!Number.isFinite(offset)||!divisor) continue;
      resolvers.set(method[1],number=>{
        const index=(number-offset)/divisor;
        const item=Number.isInteger(index) && arrays.get(open[3])[index];
        return item && item!=='0' ? (open[2]??'')+item : null;
      });
    } catch { /* Unrecognized handler will be counted for review. */ }
  }
  return handlers=>{
    const match=handlers?.match(/^\s*(\w+)\(\s*(\d+)\s*\)/);
    return match && resolvers.get(match[1])?.(Number(match[2]));
  };
}
function sections(html,home) {
  if(home) {
    return [...html.matchAll(/<tr\b[^>]*class\s*=\s*['"]?s1\b[^>]*>[\s\S]*?<\/tr>/gi)].flatMap(row=>{
      const first=anchors(row[0]).find(a=>a.class?.split(/\s+/).includes('r2'));
      return first?[{name:first.label,from:row.index,to:row.index+row[0].length}]:[];
    });
  }
  return [...html.matchAll(/>\s*【([^【】<>\r\n]+)】\s*</g)].filter(m=>m[1].trim()&&!/^(首页|详细网址分类)$/.test(m[1].trim()))
    .map((m,i,all)=>({name:m[1].trim(),from:m.index,to:all[i+1]?.index ?? Infinity}))
    .filter(m=>m.from>html.search(/<body\b/i));
}
const stableId=(...parts)=>createHash('sha256').update(parts.join('\n')).digest('hex').slice(0,24);
function parsePage(page,data){
  const clean=withoutPrograms(data.html);
  const convert=dynamicLinks(data.html,new URL(data.url));
  const blocks=sections(clean,page==='main.htm');
  const seen=new Set(), entries=[], children=[], missed=new Map(), shared=new Set();
  const commonRanges=[...data.html.matchAll(/<!--\s*a[13] begin\s*-->[\s\S]*?<!--\s*a[13] end\s*-->/gi)]
    .map(match=>[match.index,match.index+match[0].length]);
  let direct=0,decoded=0,unsupported=0;
  for (const link of anchors(clean)){
    const child=internal(link.href,page);
    const where=blocks.find(block=>link.offset>=block.from&&link.offset<block.to)?.name ?? '';
    if(child){children.push({page:child,name:link.label,where});continue;}
    const staticLink=link.href && !/^#/.test(link.href);
    const destination=staticLink ? link.href : convert(link.onclick);
    if (!destination){
      const method=link.onclick?.match(/^\s*(\w+)\(\d+\)/)?.[1];
      if (method && link.label) missed.set(method,(missed.get(method)??0)+1);
      continue;
    }
    const url=address(destination,data.url);
    if(!url){
      if(link.label && /^(ftp|ed2k|magnet|thunder|mailto):/i.test(destination)) unsupported++;
      continue;
    }
    if(owned.test(url.hostname)) continue;
    const label=link.label || url.hostname;
    const identity=JSON.stringify([where,label,url.href]);
    if(seen.has(identity)) continue;
    seen.add(identity);
    if(staticLink) direct++;else decoded++;
    const id=stableId(page,identity);
    entries.push([id,label,url.href,where]);
    if(commonRanges.some(([start,end])=>link.offset>=start&&link.offset<end)) shared.add(id);
  }
  const title=plain(clean.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]??'');
  return {entries,children,title,missed:Object.fromEntries(missed),direct,decoded,unsupported,shared};
}

const [home,head,detail]=await Promise.all([download('main.htm'),download('head.htm'),download(root)]);
if([home,head,detail].some(page=>page.error)) throw new Error('5566 导航文件未全部获取');
const tree=mapTree(detail.html);
const entryGroup={name:'首页',sections:[{page:'main.htm',name:'首页推荐'}]};
const categorized=new Map(tree.flatMap(group=>group.sections.map(section=>[section.page,group])));
const pages=new Map();
const failures=[];
const uncategorized={name:'其他公开栏目',sections:[]};
const fromHeader=anchors(withoutPrograms(head.html)).flatMap(link=>{
  const page=internal(link.href,'head.htm');
  return page&&link.label?[{page,name:link.label}]:[];
});
const headerNames=new Map(fromHeader.map(item=>[item.page,item.name]));
for(const [page,name] of headerNames){
  if(!categorized.has(page)){categorized.set(page,uncategorized);uncategorized.sections.push({page,name});}
}
const named = name=>name && !/^(更多(?:[<>›»→\s]+)?|首页|详细网址分类|返回|\d+)$/i.test(name);
const metadata=page=>[...tree,entryGroup,uncategorized].flatMap(group=>group.sections).find(section=>section.page===page);
const pending=['main.htm',...categorized.keys(),...headerNames.keys()];
const queued=new Set(pending);
while(pending.length){
  const batch=pending.splice(0,4);
  const results=await Promise.all(batch.map(async page=>[page,page==='main.htm'?home:await download(page)]));
  for(const [page,data] of results){
    if(data.error){failures.push([page,data.error]);continue;}
    const parsed=parsePage(page,data);
    pages.set(page,parsed);
    for(const child of parsed.children){
      const group=categorized.get(page) ?? uncategorized;
      const label=named(child.name) ? child.name : '';
      if (queued.has(child.page)){
        if(group!==uncategorized && categorized.get(child.page)===uncategorized){
          const previous=uncategorized.sections.find(section=>section.page===child.page);
          uncategorized.sections=uncategorized.sections.filter(section=>section.page!==child.page);
          group.sections.push({page:child.page,name:previous?.name || label,parent:page});
          categorized.set(child.page,group);
        }
        continue;
      }
      queued.add(child.page);pending.push(child.page);
      group.sections.push({page:child.page,name:label,parent:page==='main.htm'?'':page});
      categorized.set(child.page,group);
    }
  }
  if(queued.size>550) throw new Error('待抓取的分类页超出预期，需检查路径范围');
  if(pending.length) await new Promise(resolve=>setTimeout(resolve,110));
}
for(const [page,name] of headerNames){
  if(!metadata(page)) uncategorized.sections.push({page,name});
}
for(const group of [...tree,uncategorized]){
  for(const section of group.sections){
    if(!section.name) section.name=headerNames.get(section.page) ?? pages.get(section.page)?.title?.replace(/_?5566网址.*$/,'').replace(/[【】〖〗]/g,'').trim() ?? section.page;
    if(!section.name) section.name=section.page;
  }
}
const summaries=[...pages.values()];
const issues=Object.fromEntries([...new Set(summaries.flatMap(item=>Object.keys(item.missed)))].map(name=>[name,
  summaries.reduce((total,item)=>total+(item.missed[name]??0),0)]));
let consolidated=0;
const removedCommon=new Set();
const mainEntries=pages.get('main.htm').entries;
for(const [page,value] of pages){
  if(page==='main.htm') continue;
  value.entries=value.entries.filter(entry=>{
    const [id, ,url]=entry;
    if(!value.shared.has(id)) return true;
    if(!removedCommon.has(url) && !mainEntries.some(item=>item[2]===url)) mainEntries.push([...entry.slice(0,3),'通用入口']);
    removedCommon.add(url);consolidated++;return false;
  });
}
const data={
  source:origin+'/',
  classification:origin+'/'+root,
  collectedAt:new Date().toISOString(),
  groups:[entryGroup,...tree,uncategorized].filter(group=>group.sections.length).map((group,index)=>({
    name:group.name,id:'group-'+index,
    sections:group.sections.map(section=>({...section,entries:pages.get(section.page)?.entries??[]})),
  })),
  stats:{pages:pages.size,failed:failures,staticLinks:summaries.reduce((total,item)=>total+item.direct,0),
    decodedLinks:summaries.reduce((total,item)=>total+item.decoded,0),unresolved:issues,
    unresolvedPages:[...pages].filter(([,item])=>Object.keys(item.missed).length).map(([page,item])=>[page,item.missed]),
    unsupported:summaries.reduce((total,item)=>total+item.unsupported,0),consolidated},
};
const all=data.groups.flatMap(group=>group.sections.flatMap(section=>section.entries));
data.stats.entries=all.length;
data.stats.uniqueUrls=new Set(all.map(item=>item[2])).size;
await writeFile(new URL('../public/directory-5566.json',import.meta.url),JSON.stringify(data)+'\n');
console.log(JSON.stringify({groups:data.groups.map(group=>[group.name,group.sections.length,group.sections.reduce((n,item)=>n+item.entries.length,0)]),
  ...data.stats,unresolved:Object.values(issues).reduce((total,count)=>total+count,0),
},null,2));
