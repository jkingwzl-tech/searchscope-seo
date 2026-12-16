import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const origin='https://www.1234wu.com/';
const mainFiles=['','wz/','sitemap.xml'];
const argumentsList=process.argv.slice(2);
const from=argumentsList[0]==='--from' ? argumentsList[1] : null;
const files=from ? [...mainFiles,...argumentsList.slice(2)] : mainFiles;
const entities={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ',middot:'·',copy:'©'};
function decode(text){
  return text.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp|middot|copy);/gi,(whole,value)=>{
    if(value[0]!=='#') return entities[value.toLowerCase()] ?? whole;
    const point=value[1].toLowerCase()==='x'?parseInt(value.slice(2),16):Number(value.slice(1));
    return point>0 && point<=0x10ffff ? String.fromCodePoint(point) : whole;
  });
}
const plain = html=>decode(html.replace(/<[^>]*>/g,'')).replace(/[\s\u3000]+/g,' ').trim();
const shortLabel = value=>value.replace(/([\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g,'$1').slice(0,150);
const removeMarkup=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>|<!--[\s\S]*?-->/gi,'');
function attrs(source){
  return Object.fromEntries([...source.matchAll(/([^\s=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
    .map(match=>[match[1].toLowerCase(),decode(match[2]??match[3]??match[4]??'')]));
}
function urlFor(href,page=origin){
  if(!href || href.startsWith('#') || /\+\s*['"]|['"]\s*\+/.test(href)) return null;
  try {
    const url=new URL(href,page);
    if(!['http:','https:'].includes(url.protocol)||!url.hostname.includes('.')||url.username||url.password) return null;
    if(isSite(url) && url.protocol==='http:') url.protocol='https:';
    return url;
  } catch {return null;}
}
const isSite=url=>/^(?:www\.)?1234wu\.com$/i.test(url.hostname);
const owned=url=>/(?:^|\.)1234wu\.(?:com|net)$/i.test(url.hostname);
function anchors(html,page=origin){
  return [...html.matchAll(/<a\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/a\s*>/gi)].flatMap(match=>{
    const data=attrs(match[1]);
    const image=match[2].match(/<img\b((?:"[^"]*"|'[^']*'|[^'">])*)>/i);
    const imageAttrs=image?attrs(image[1]):{};
    const url=urlFor(data.href,page);
    if(!url) return [];
    const label=shortLabel(plain(match[2]) || imageAttrs.alt || data.title || '');
    return [{label,url,at:match.index}];
  });
}
async function read(page){
  if(from) return readFile(join(from,'seo-1234wu-'+(page.replace(/[^a-z\d]/gi,'-')||'home')+'.txt'),'utf8');
  const response=await fetch(new URL(page,origin),{signal:AbortSignal.timeout(20000)});
  if(!response.ok) throw new Error(page+' HTTP '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  const charset=response.headers.get('content-type')?.match(/charset=([\w-]+)/i)?.[1]
    ??bytes.subarray(0,3000).toString('ascii').match(/charset\s*=\s*['"]?([\w-]+)/i)?.[1]??'utf-8';
  return new TextDecoder(/^gb/i.test(charset)?'gb18030':charset).decode(bytes);
}

const groups=new Map(), names=new Map(), profileNames=new Map(), visited=new Set();
function group(name){
  if(!groups.has(name)) groups.set(name,{name,segments:new Map()});
  return groups.get(name);
}
function segment(parent,key,label){
  const scope=group(parent);
  if(!scope.segments.has(key)) scope.segments.set(key,{page:key,name:label,entries:[],seen:new Set()});
  return scope.segments.get(key);
}
function add(parent,key,child,label,url,subsection='',kind='direct',detail=''){
  const dest=url.href;
  const part=segment(parent,key,child);
  const visible=label || url.hostname;
  const signature=JSON.stringify([visible,dest,subsection]);
  if(part.seen.has(signature)) return;
  part.seen.add(signature);
  part.entries.push([createHash('sha256').update(key+'\n'+signature).digest('hex').slice(0,24),visible,dest,subsection,kind,detail]);
  visited.add(dest);
}
const profile = pathname => /^\/wz\/\d+\.html$/.test(pathname);
const classified = pathname => /^\/wz\/\d+_\d+\.html$/.test(pathname);
const redirect = pathname => /^\/u[12]\.asp$/i.test(pathname);
const localGuide = pathname => /^(?:\/(?:wz|wzdh|new|xl|tj|tuiguang|cp)(?:\/|$)|\/(?:new|tuiguang\d*|seo-geo)\.htm$|\/aspx\/faxian\.aspx$)/i.test(pathname);
const skipAffiliateAction = url => owned(url) && /(?:\/members\/|\/i\/share\.php$|\/dafen\.asp$|\/goto\.asp$)/i.test(url.pathname);
function addLink(parent,key,child,item,subsection=''){
  const {url,label}=item;
  if(skipAffiliateAction(url) || /^(?:[<>›»→ ]+|返回123网址之家首页|123首页|设置颜色和宽度)$/.test(label)) return;
  if(owned(url) && url.hostname.startsWith('img.')) return;
  if(isSite(url)){
    if(redirect(url.pathname) && url.search){ add(parent,key,child,label,url,subsection,'relay');return; }
    if(profile(url.pathname) || (!localGuide(url.pathname) && url.pathname!=='/wz/')) return;
    if(label) names.set(url.pathname,label);
    add(parent,key,child,label || '原站分类',url,subsection,'page');
    return;
  }
  add(parent,key,child,label,url,subsection,'direct');
}

const loaded=new Map();
for(const file of files) loaded.set(file,await read(file));
const home=removeMarkup(loaded.get(''));
const index=removeMarkup(loaded.get('wz/'));
const side=home.match(/<table\b[^>]*\bid\s*=\s*['"]?cool2\b[^>]*>[\s\S]*?<\/table\s*>/i)?.[0] ?? '';
if(!side.includes('地方网站')) throw new Error('未识别 1234wu 首页分类');
const sideHead=new Set(['网址导航','生活服务','地方网站','其他分类']);
let sectionName='网址导航';
for(const item of anchors(side)){
  if(sideHead.has(item.label)){sectionName=item.label;group(sectionName);continue;}
  if(item.label==='更多') item.label='更多'+sectionName;
  addLink(sectionName,item.url.pathname,item.label || '原站入口',item);
}
const homepageBlocks=[];
for(const block of home.matchAll(/<ul\b[^>]*\bclass\s*=\s*['"]?new2\b[^>]*>[\s\S]*?<\/ul\s*>/gi)){
  const label=block[0].match(/<li\b[^>]*\bclass\s*=\s*['"]?li1\b[^>]*>([\s\S]*?)<\/li\s*>/i);
  if(label && plain(label[1])) homepageBlocks.push({from:block.index,to:block.index+block[0].length,name:shortLabel(plain(label[1]))});
}
const sidebarAt=home.indexOf(side);
let homepageIndex=0;
for(const item of anchors(home)){
  if(item.at>=sidebarAt && item.at<sidebarAt+side.length) continue;
  while(homepageBlocks[homepageIndex]?.to<=item.at) homepageIndex++;
  const block=homepageBlocks[homepageIndex];
  const name=block&&block.from<=item.at&&item.at<block.to?block.name:'名站与快捷入口';
  addLink('首页名站','home-'+name,name,item);
}

const navNames=new Map([...index.matchAll(/<li\b[^>]*\bid="li-(\d+)"[^>]*>([\s\S]*?)<\/li>/gi)]
  .map(match=>[match[1],plain(match[2])]));
const categoryNames = new Map();
function classifyCategory(item, label, categoryName){
  const id=item.url.pathname.match(/^\/wz\/(\d+)_\d+\.html$/)?.[1];
  if(!id || !categoryName) return;
  // The index menu gives leaf names and their enclosing navigation category.
  if (!categoryNames.has(id)) categoryNames.set(id,{label:item.label || label,group:categoryName});
  if(item.label) names.set(item.url.pathname,item.label);
}
for(const block of index.matchAll(/<div\b[^>]*\bid="box-(\d+)"[^>]*>([\s\S]*?)<\/div\s*>/gi)){
  const categoryName=navNames.get(block[1]);
  for(const item of anchors(block[2],new URL('wz/',origin))) classifyCategory(item,'其他',categoryName);
}
const gridHeaders=[];
for(const row of index.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)){
  const columns=[...row[1].matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td\s*>/gi)];
  const headers=columns.map(col=>anchors(col[2],new URL('wz/',origin)).find(item=>classified(item.url.pathname)));
  if(columns.length>=3 && headers.filter(Boolean).length===columns.length){
    gridHeaders.splice(0,gridHeaders.length,...headers);
    for(const header of headers) classifyCategory(header,header.label,header.label);
    continue;
  }
  if(columns.length!==gridHeaders.length || !gridHeaders.length) continue;
  columns.forEach((col,colIndex)=>{
    const heading=gridHeaders[colIndex].label;
    const refs=anchors(col[2],new URL('wz/',origin));
    if(!refs.some(item=>profile(item.url.pathname))) return;
    for(let i=0;i<refs.length;i++){
      const item=refs[i];
      if(isSite(item.url) && profile(item.url.pathname)){
        const website=refs[i+1];
        if(website && !owned(website.url) && website.label){
          profileNames.set(item.url.pathname,website.label);
          add(heading,'wz-top-'+heading,'目录首页收录',website.label,website.url,'','direct',item.url.href);
          i++;
          continue;
        }
        if(item.label) profileNames.set(item.url.pathname,item.label);
      } else if(!owned(item.url) && item.label){
        add(heading,'wz-top-'+heading,'目录首页收录',item.label,item.url);
      }
    }
  });
}
for(const item of anchors(index,new URL('wz/',origin))){
  if(classified(item.url.pathname) && item.label && isSite(item.url)) classifyCategory(item,item.label,item.label);
}
for(const [file,html] of [...loaded].slice(3)){
  const base=new URL(file,origin);
  const id=base.pathname.match(/^\/wz\/(\d+)_\d+\.html$/)?.[1];
  const selected=id?categoryNames.get(id):null;
  const title=plain(html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1]??'').replace(/^123网址之家[-－ ]*/,'');
  const classifiedGroup=selected?.group ?? '公开专题页';
  const key='sample-'+base.pathname;
  for(const row of removeMarkup(html).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)){
    const refs=anchors(row[1],base);
    const detail=refs.find(item=>isSite(item.url)&&profile(item.url.pathname));
    const destination=refs.find(item=>!owned(item.url)&&item.label);
    if(detail && destination){
      profileNames.set(detail.url.pathname,destination.label);
      add(classifiedGroup,key,selected?.label??title,destination.label,destination.url,'','direct',detail.url.href);
    } else {
      for(const link of refs.filter(item=>!owned(item.url)||redirect(item.url.pathname))) addLink(classifiedGroup,key,selected?.label??title,link);
    }
  }
}

function rangeLabel(number){
  const start=Math.floor(number/1000)*1000;
  return start+'–'+(start+999);
}
const sitemapUrls=new Set([...loaded.get('sitemap.xml').matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)]
  .map(match=>urlFor(decode(match[1]))).filter(url=>url&&isSite(url)).map(url=>url.href));
if(sitemapUrls.size<1000) throw new Error('站点地图记录过少，需要复核');
let sitemapProfiles=0,sitemapCategories=0,sitemapGuides=0;
for(const href of sitemapUrls){
  const url=new URL(href);
  const path=url.pathname;
  const itemId=path.match(/^\/wz\/(\d+)\.html$/)?.[1];
  const categoryPage=path.match(/^\/wz\/(\d+)_(\d+)\.html$/);
  if(itemId){
    sitemapProfiles++;
    add('网址详情索引','details-'+rangeLabel(Number(itemId)),'网址编号 '+rangeLabel(Number(itemId)),
      profileNames.get(path) || '网址条目 #'+itemId,url,'','profile');
  } else if(categoryPage){
    sitemapCategories++;
    const [,id,page]=categoryPage;
    const category=categoryNames.get(id);
    const name=category?.label ?? '分类 #'+id;
    add(category?.group ?? '分类分页索引','wz-category-'+id,name,name+' · 第 '+page+' 页',url,'','page');
  } else if(localGuide(path)){
    sitemapGuides++;
    if(visited.has(url.href)) continue;
    const sourceList=[
      [/^\/wzdh\//,'专题导航页'],[/^\/new(?:\/|\.)/,'网站推荐'],[/^\/xl\//,'效率工具'],
      [/^\/tj\//,'热卖推荐'],[/^\/tuiguang/,'推广收录'],[/^\/cp\//,'产品目录'],
    ];
    const name=sourceList.find(([pattern])=>pattern.test(path))?.[1] ?? '其他公开入口';
    add(name,'source-'+name,name,names.get(path) ?? name+' · '+path.split('/').filter(Boolean).at(-1),url,'','page');
  }
}
const snapshot={
  title:'1234wu 网址目录',source:origin,classification:new URL('wz/',origin).href,
  collectedAt:new Date().toISOString(),
  groups:[...groups.values()].filter(group=>group.segments.size).map((group,index)=>({
    id:'wu-group-'+index,name:group.name,sections:[...group.segments.values()].map(({seen,...item})=>item),
  })),
  stats:{pages:files.length,failed:[],sitemapProfiles,sitemapCategories,sitemapGuides,sitemapTotal:sitemapUrls.size},
};
const rows=snapshot.groups.flatMap(group=>group.sections.flatMap(section=>section.entries));
Object.assign(snapshot.stats,{entries:rows.length,uniqueUrls:new Set(rows.map(row=>row[2])).size,
  directUrls:new Set(rows.filter(row=>row[4]==='direct').map(row=>row[2])).size,
  relayUrls:new Set(rows.filter(row=>row[4]==='relay').map(row=>row[2])).size,
  namedProfiles:profileNames.size,knownCategories:categoryNames.size});
await writeFile(new URL('../public/directory-1234wu.json',import.meta.url),JSON.stringify(snapshot)+'\n');
console.log(JSON.stringify(snapshot.stats,null,2));
