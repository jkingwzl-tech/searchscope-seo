import { auditEndpoint } from './runtime-config.js';

const paths = {
  logo:'<path d="M3 17l5-5 4 3 6-8"/><path d="M14 7h4v4"/><path d="M4 6v2m-1-1h2"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  scan:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M4 12h16"/><path d="M8 8h8v8H8z"/>',
  key:'<circle cx="8" cy="15" r="5"/><path d="m12 11 8-8 2 2-3 3 2 2-2 2-2-2-3 3"/>',
  trend:'<path d="M3 3v18h18M7 15l5-5 4 3 5-6"/>',
  book:'<path d="M12 6v15m0-15C9 4 6 4 3 5v14c3-1 6-1 9 2 3-3 6-3 9-2V5c-3-1-6-1-9 1Z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a16 16 0 0 1 0 18 16 16 0 0 1 0-18Z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  channels:'<path d="M12 5v4m0 6v4M5 12h4m6 0h4"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="3" r="2"/><circle cx="12" cy="21" r="2"/><circle cx="3" cy="12" r="2"/><circle cx="21" cy="12" r="2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', next:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  link:'<path d="M13 5h6v6m0-6-9 9M11 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  compare:'<path d="M3 20h18M6 16v-5m6 5V5m6 11V8"/><path d="M4 11h4m2-6h4m2 3h4"/>',
  tasks:'<path d="M8 5h12M8 12h12M8 19h12M3 5h1m-1 7h1m-1 7h1"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  file:'<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Zm0 0v7h7M8 15h8m-8 3h6"/>',
  shield:'<path d="M12 22s7-3 7-10V6l-7-4-7 4v6c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] ?? paths.file) + '</svg>';
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const $ = selector => document.querySelector(selector);
const main = $('#main');
const dialog = $('#dialog');
const routes = {
  overview: ['总览','grid'], audit: ['网站诊断','scan'], keywords: ['关键词管理','key'],
  ranks: ['排名监测','trend'], compare: ['竞品对照','compare'], webmasters: ['站长平台','shield'], channels: ['引流网站','channels'], guide: ['方法资料','book'],
};
const webmasterPlatforms = [
  { id:'baidu', name:'百度搜索资源平台', url:'https://ziyuan.baidu.com/', scope:'百度搜索',
    description:'核对索引量、目录规则，以及抓取频次、诊断和异常。',
    note:'公开文档支持总量与目录规则查询。数据更新频率与各项权限以当前后台为准。',
    help:'https://ziyuan.baidu.com/college/articleinfo/?id=3329' },
  { id:'toutiao', name:'头条搜索站长平台', url:'https://zhanzhang.toutiao.com/', scope:'头条搜索',
    description:'登录后查看站点资源、收录和抓取相关的可用报表。',
    note:'近 30 天增减、有效索引量与批量核验功能需在当前账号后台确认。' },
  { id:'360', name:'360 站长平台', url:'http://zhanzhang.so.com/', scope:'360 搜索',
    description:'登录后检查收录、抓取与站点数据。',
    note:'历史窗口、设备维度和更新频率以当前账号后台为准。' },
  { id:'sogou', name:'搜狗搜索资源平台', url:'https://zhanzhang.sogou.com/', scope:'搜狗搜索',
    description:'核对收录与索引数据，查看站点资源和网站分析工具。',
    note:'公开说明支持收录索引查询，当前权限和更新频率需在后台确认。',
    help:'https://zhanzhang.sogou.com/index.php/help/shoulusuoyin' },
  { id:'shenma', name:'神马站长平台', url:'https://zhanzhang.sm.cn/', scope:'神马搜索',
    description:'登录后查看收录、抓取与站点数据，关注移动搜索表现。',
    note:'具体报表、更新时间和覆盖范围以当前后台为准。' },
  { id:'gsc', name:'Google Search Console', url:'https://search.google.com/search-console/', group:'global',
    description:'查看网页索引编制、未编入索引原因与搜索表现，通过网址检查核对单页状态。',
    note:'完成资源所有权验证后选择对应资源。已编入索引表示具备展示资格，实际搜索展示还取决于查询与排名。',
    help:'https://support.google.com/webmasters/answer/7440203?hl=zh-Hans' },
  { id:'bing', name:'Bing Webmaster Tools', url:'https://www.bing.com/webmasters/', group:'global',
    description:'检查 Bing 抓取、URL 状态与站点地图，查看搜索表现。',
    note:'可用导入方式与 URL 提交额度请以当前后台为准。',
    help:'https://www.bing.com/webmasters/help' },
  { id:'yandex', name:'Yandex Webmaster', url:'https://webmaster.yandex.com/', group:'global',
    description:'核对 Yandex 的网站诊断、抓取和搜索表现，跟进俄语市场。',
    note:'验证站点后查看当前后台提供的报表与区域设置。',
    help:'https://yandex.com/support/webmaster/en/' },
  { id:'naver', name:'Naver Search Advisor', url:'https://searchadvisor.naver.com/', group:'global',
    description:'进入 Naver 的搜索顾问与站长工具，跟进韩国搜索。',
    note:'使用当前官方 Search Advisor 入口，验证站点后查看收集、索引相关数据。',
    help:'https://searchadvisor.naver.com/guide' },
  { id:'seznam', name:'Seznam Webmaster', url:'https://reporter.seznam.cz/', group:'global',
    description:'从 Seznam 官方 Reporter 服务入口进入 Webmaster，跟进捷克搜索。',
    note:'可用站点诊断、索引数据与权限以登录后的 Webmaster 服务为准。' },
  { id:'ahrefs', name:'Ahrefs', url:'https://ahrefs.com/', group:'thirdparty',
    description:'查询竞品关键词、外链和页面报告，检查自有网站技术问题。',
    note:'页面报告的统计范围取决于 Ahrefs 自身数据库和所选报表。记录时注明字段名称、日期和范围。',
    help:'https://help.ahrefs.com/', countLabel:'工具报告页数' },
  { id:'semrush', name:'Semrush', url:'https://www.semrush.com/', group:'thirdparty',
    description:'研究关键词、排名、流量与反链，并用 Site Audit 复查技术问题。',
    note:'工具的数据库页面数量与搜索引擎索引量各有口径，记录时注明具体报表和范围。',
    help:'https://www.semrush.com/knowledge-base/', countLabel:'工具报告页数' },
  { id:'screamingfrog', name:'Screaming Frog SEO Spider', url:'https://www.screamingfrog.co.uk/seo-spider/', group:'thirdparty', desktop:true,
    description:'打开本地爬虫的软件官网，查看下载和使用文档。',
    note:'在本地软件运行抓取，可结合 GSC 数据分析 URL 状态。免费版最多抓取 500 个 URL，授权条件以官网为准。',
    help:'https://www.screamingfrog.co.uk/seo-spider/tutorials/quick-start-guide/', countLabel:'本次抓取页数' },
];
const webmasterGroups = { domestic:'国内官方', global:'海外官方', thirdparty:'第三方工具' };
let webmasterFilter = '';
let quickSiteScope = '';
const webmasterLoginLabels = { unknown:'登录状态待确认', confirmed:'已手动确认登录', expired:'需要重新登录' };
const webmasterTabs = new Map();
const statuses = { pass:'通过', warn:'待复核', fail:'异常', pending:'待补充', active:'优化中', done:'已覆盖' };
const engines = ['百度 PC','百度移动','Google','必应','360','搜狗','神马'];
const tasks = ['核对抓取和索引数据', '确认关键词与目标页面对应关系', '检查重点页面的标题与描述', '记录修改前后的排名数据'];
const intents = ['信息查询','商业调研','交易转化','品牌导航'];
const channelTypes = {
  search: ['搜索引擎','search'],
  media: ['内容与社区','book'],
  commerce: ['电商与商品','target'],
  research: ['引流研究工具','trend'],
  directory: ['导航网址','channels'],
};
const channelStages = { evaluate:'待评估', planned:'已选定', published:'已发布', monitoring:'复测中' };
const channelSearchEngines = {
  百度: ['https://www.baidu.com/s','wd'],
  Google: ['https://www.google.com/search','q'],
  必应: ['https://www.bing.com/search','q'],
};
const channelCatalog = [
  ['baidu','百度','search','https://www.baidu.com/','查看中文搜索需求、结果形态和可参考的着陆页。'],
  ['google','Google','search','https://www.google.com/','研究多语言搜索结果和海外内容需求。'],
  ['bing','必应','search','https://www.bing.com/','补查搜索结果与行业来源。'],
  ['360','360 搜索','search','https://sou.com/','对照国内搜索结果和行业网站。'],
  ['sogou','搜狗搜索','search','https://www.sogou.com/','观察不同搜索引擎的结果构成。'],
  ['shenma','神马搜索','search','https://m.sm.cn/','查看移动搜索入口和结果。'],
  ['toutiao','今日头条','media','https://www.toutiao.com/','观察行业资讯与平台内容选题。'],
  ['zhihu','知乎','media','https://www.zhihu.com/','寻找用户问法、行业问题和能补齐的答案。'],
  ['douyin','抖音','media','https://www.douyin.com/','观察产品演示、使用场景和短视频选题。'],
  ['xiaohongshu','小红书','media','https://www.xiaohongshu.com/explore','研究搜索词、选购笔记和使用体验。'],
  ['bilibili','哔哩哔哩','media','https://www.bilibili.com/','寻找教程、评测和演示型视频需求。'],
  ['kuaishou','快手','media','https://www.kuaishou.com/','查看行业短视频、本地场景和创作选题。'],
  ['weixin','微信公众平台','media','https://mp.weixin.qq.com/','维护公众号内容渠道，回查已发布文章。','mp.weixin.qq.com'],
  ['baijiahao','百家号','media','https://baijiahao.baidu.com/','检查图文和视频发布入口及账号条件。','baijiahao.baidu.com'],
  ['weibo','微博','media','https://weibo.com/','观察话题讨论和时效性需求。'],
  ['taobao','淘宝','commerce','https://www.taobao.com/','观察站内词、类目和商品标题。'],
  ['tmall','天猫','commerce','https://www.tmall.com/','对照品牌商品、类目和卖点呈现。'],
  ['jd','京东','commerce','https://www.jd.com/','查看商品类目、规格与用户需求。'],
  ['pdd','拼多多','commerce','https://www.pinduoduo.com/','查看平台入口，结合店铺后台核对商品表现。'],
  ['amazon','Amazon','commerce','https://www.amazon.com/','研究跨境商品类目、属性和购买用语。'],
  ['5118-find','5118 引流渠道挖掘','research','https://yx.5118.com/traffic/findsites','按关键词发现有排名的站点，作为渠道调研线索。'],
  ['5118-key','5118 长尾关键词','research','https://www.5118.com/ci','扩展长尾词，整理待验证的用户需求。'],
  ['5118-topics','5118 行业选题宝','research','https://www.5118.com/xt','从关键词寻找多平台选题。'],
  ['chinaz-key','站长之家关键词挖掘','research','https://stool.chinaz.com/baidu/words.aspx','补充百度关键词和相关表达。'],
  ['chinaz-drop','站长之家全网下拉词','research','https://yx.chinaz.com/marketing/dropdown-word/index','从平台联想词中发现用户表达。'],
  ['chinaz-vie','站长之家竞争网站','research','https://tool.chinaz.com/vie','查看排名重叠的站点，定位可比对象。'],
  ['chinaz-backlink','站长之家反链查询','research','https://outlink.chinaz.com/','追查竞品被链接的网页，抽样复核真实来源。'],
  ['baidu-index','百度指数','research','https://index.baidu.com/','用同口径比较关键词的关注趋势。'],
].map(([id,name,type,url,description,domain])=>({id,name,type,url,description,domain:domain ?? new URL(url).hostname.replace(/^www\./,'')}));
const key = 'searchscope.v1';
const demoId = 'demo';
const clean = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const fmtDate = value => String(value ?? '').slice(0, 10);
const localDay = (date = new Date()) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const previousDay = offset => {
  const date = new Date();
  date.setDate(date.getDate() - offset);
  return localDay(date);
};
const issueCount = report => report?.checks.filter(item => item.status !== 'pass').length ?? 0;
const initialKeywords = [
  ['SEO 综合工具','商业调研','优化中','active','/tools'],
  ['网站收录怎么查','信息查询','已覆盖','done','/guide/indexing'],
  ['网站关键词排名查询','商业调研','优化中','active','/tools/rank'],
  ['网站优化诊断','交易转化','待补充','pending','/audit'],
  ['站点地图怎么提交','信息查询','已覆盖','done','/guide/sitemap'],
  ['网站死链检测','信息查询','优化中','active','/guide/links'],
];
function seed() {
  const keywords = initialKeywords.map(([word,intent,,status,url],index) => ({ id:'k'+index, project:demoId, word,intent,status,url }));
  const activity = [1,2,1,3,3,2,4,4,3,5,4,5,5,6,5,6,6,5,6,6,5,6,6,6,6,5,6,5,6,6];
  const ranks = activity.flatMap((count,index) => keywords.map((item,position) => ({
    project:demoId, keyword:item.word, date:previousDay(29-index), engine:engines[0],
    rank:position<count ? 3+position+(index%4) : 14+position,
  })));
  const checks = [
    ['HTTP 响应','pass','最终状态 200'],
    ['HTTPS','pass','最终页面通过 HTTPS 响应'],
    ['Robots.txt','pass','HTTP 200'],
    ['站点地图','pass','HTTP 200 · XML'],
    ['网页标题','pass','示例工具站'],
    ['规范网址','warn','示例待复核项'],
    ['网页描述','warn','示例待补充项'],
  ].map(([label,status,detail])=>({label,status,detail}));
  return { active:demoId, sites:[{id:demoId,name:'示例工具站',url:'https://example.com/'}], keywords, ranks, tasks:{},
    audits:[{id:'sample-audit', project:demoId,url:'https://example.com/',at:new Date().toISOString(), ms:189,checks,chain:[],demo:true}] };
}
function loadState() {
  try { return JSON.parse(localStorage.getItem(key)) ?? seed(); }
  catch { return seed(); }
}
let state = loadState();
state.channels ??= [];
state.webmasterAccounts ??= {};
state.webmasterQueries ??= [];
let channelTab = '1234wu';
let channelType = '';
let channelFilter = '';
let channelStage = '';
let channelTerm = '';
let channelEngine = '百度';
const directorySources = {
  '1234wu': { name:'1234wu',title:'1234wu 网址目录',compact:true,filters:true },
  '5566': { name:'5566',title:'5566 网址分类' },
};
const directoryState = Object.fromEntries(Object.keys(directorySources).map(source=>[source,{
  data:null,loading:false,error:false,group:'',section:'',text:'',kind:'',page:1,
}]));
const directoryKinds = { direct:'外站直达', relay:'原站中转', profile:'网址详情', page:'原站分类页' };
const directoryPageSize = 48;
let period = 14;
let engine = engines[0];
let compareSite = '';
let compareDate = '';
let auditId = null;
let queuedUrl = '';
let busy = false;
let toastTimer;
const project = () => state.sites.find(site => site.id === state.active) ?? state.sites[0];
const words = () => state.keywords.filter(item => item.project === project().id);
const reports = () => state.audits.filter(item => item.project === project().id);
const positions = () => state.ranks.filter(item => item.project === project().id && item.engine === engine);
const projectChannels = () => state.channels.filter(item=>item.project===project().id);
const category = () => Object.hasOwn(routes, location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
const demo = () => project().id === demoId;
const badge = (status,label=statuses[status] ?? status) => '<span class="badge '+ (['pass','warn','fail'].includes(status) ? status : 'neutral') +'"><i class="status-dot"></i>'+clean(label)+'</span>';
const action = (name, label, glyph, theme='secondary', extra='') =>
  '<button type="button" class="button button-'+theme+'" data-action="'+name+'" '+extra+'>'+ (glyph ? icon(glyph) : '') +clean(label)+'</button>';
const go = (route, label, glyph, theme='link') =>
  '<a class="button button-'+theme+'" href="#'+route+'">'+(glyph ? icon(glyph) : '')+clean(label)+'</a>';
const empty = (text,full=true) => '<div class="'+(full?'empty':'inline-empty')+'">'+clean(text)+'</div>';
function note(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 4400);
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { note('浏览器存储不可用或已满，本次数据仅保留在当前页面'); }
}
function heading(title, subtitle, right='') {
  return '<div class="page-heading"><div><h1>'+clean(title)+'</h1><p>'+clean(subtitle)+'</p></div>'+right+'</div>';
}
function box(title, desc, body, right='', classes='') {
  return '<section class="card '+classes+'"><div class="card-header"><div><h2>'+clean(title)+'</h2>'+(desc?'<p>'+clean(desc)+'</p>':'')+'</div>'+right+'</div>'+body+'</section>';
}
const cardBody = markup => '<div class="card-body">'+markup+'</div>';
const table = (columns,body,id='') => '<div class="table-wrap" tabindex="0" aria-label="数据表"><table><thead><tr>'+columns.map(column=>'<th scope="col">'+clean(column)+'</th>').join('')+'</tr></thead><tbody'+(id?' id="'+id+'"':'')+'>'+body+'</tbody></table></div>';
const stat = (name,value,detail,glyph,tone='') => '<div class="card kpi"><div class="kpi-top"><b>'+name+'</b><span class="tile-icon '+tone+'">'+icon(glyph)+'</span></div><div class="kpi-value">'+clean(value)+'</div><div class="kpi-note">'+clean(detail)+'</div></div>';
const siteDomain = () => new URL(project().url).hostname;

function chartCard() {
  const options = '<div class="periods" aria-label="时间范围">'+[7,14,30].map(days=>'<button type="button" data-action="period" data-days="'+days+'" aria-pressed="'+(days===period)+'">'+days+' 天</button>').join('')+'</div>';
  const rows = chartData();
  const summary = rows.filter(x=>x.count!==null).map(x=>x.day.slice(5)+' '+x.count+' 个').join('，');
  const content = summary
    ? '<div class="chart-frame"><canvas class="chart" role="img" aria-label="Top 10 排名词数。'+clean(summary)+'"></canvas><span class="chart-tip" hidden></span></div><div class="chart-legend"><i class="chart-dot"></i> Top 10 关键词 <span>· '+clean(engine)+'</span></div>'
    : empty('此时间范围暂无排名记录。可录入或导入复测数据。');
  return box('关键词排名趋势', demo() ? '演示数据 · 按日统计前 10 位的关键词' : '前 10 位关键词数量 · 无数据日期留空', content, options);
}
function wordRows(items, compact=false) {
  return items.map(item=>'<tr><td><strong>'+clean(item.word)+'</strong></td><td>'+clean(item.intent)+'</td><td>'+clean(item.url || '—')+'</td><td>'
    +badge(({active:'pass',pending:'warn',done:'neutral'})[item.status],statuses[item.status])+'</td>'
    +(compact?'':'<td>'+action('edit-word','编辑',null,'link','data-id="'+item.id+'"')+'</td>')+'</tr>').join('')
    || '<tr><td colspan="'+(compact?4:5)+'">'+empty('暂无符合条件的关键词',false)+'</td></tr>';
}
function overview() {
  const latest = reports()[0];
  const data = positions();
  const lastDay = data.map(item=>item.date).sort().at(-1);
  const top = data.filter(item=>item.date===lastDay && item.rank<=10).length;
  const finished = state.tasks[project().id] ?? [];
  const chartChecks = ['HTTP 响应','HTTPS','Robots.txt','站点地图','规范网址'];
  const summary = latest ? '<ul class="audit-rows">'+chartChecks.map((label,index)=>{
    const result = latest.checks.find(check=>check.label===label);
    return '<li><span class="audit-label">'+icon(['bolt','lock','file','globe','target'][index])+label+'</span>'+badge(result?.status ?? 'neutral',result?statuses[result.status]:'未检查')+'</li>';
  }).join('')+'</ul>' : empty('本项目暂无诊断记录。',false);
  return '<section class="hero"><div class="hero-graphic" aria-hidden="true"><i></i><canvas id="hero-chart"></canvas></div><div class="hero-content">'
    +'<div class="hero-kicker"><i class="status-dot"></i>'+clean(siteDomain())+' · '+(demo()?'演示站点':'当前站点')+'</div><h1>SEO 数据总览</h1><p>从网站诊断到关键词复测，在一个工作区跟进每次优化。</p><div class="hero-actions">'
    +action('start-audit','开始诊断','scan','white')+go('webmasters','站长平台','shield','glass')+go('channels','引流网站','channels','glass')+'</div></div></section>'
    +'<section class="kpis" aria-label="站点指标">'
    +stat('关键词词库',words().length,'当前站点已保存的关键词','key')
    +stat('Top 10 排名',lastDay?top:'—',lastDay?engine+' · '+lastDay:'暂无复测数据','trend','green')
    +stat('待复核检查项',latest?issueCount(latest):'—',latest?.demo?'最近一次演示诊断':'最近一次诊断','shield','orange')
    +stat('诊断记录',reports().length,demo()?'含演示记录':'当前站点诊断历史','scan','violet')+'</section>'
    +'<div class="grid">'+chartCard()+box('最近一次诊断',latest?(latest.demo?'演示记录 · ':'')+fmtDate(latest.at):'网站基础检查',cardBody(summary),go('audit','查看详情','next'),'overview-audit')+'</div>'
    +'<div class="grid">'+box('关键词概览','最近保存的关键词',table(['关键词','搜索意图','目标页面','状态'],wordRows(words().slice(0,4),true)),go('keywords','全部关键词','next'),'overview-table')
    +box('优化待办',finished.length+' / '+tasks.length+' 项已完成',cardBody('<ul class="task-list">'+tasks.map((task,index)=>'<li><label><input type="checkbox" data-task="'+index+'"'+(finished.includes(index)?' checked':'')+'><span>'+task+'</span></label></li>').join('')+'</ul>'))+'</div>';
}
function auditView() {
  const list = reports();
  const report = list.find(item=>item.id===auditId) ?? list[0];
  const result = report ? box('检查结果', (report.demo?'演示记录 · ':'')+fmtDate(report.at)+' · 首字节响应约 '+report.ms+' ms',
    cardBody('<p class="hint">'+clean(report.url)+'</p>'+(report.truncated?'<p class="hint">HTML 超出采集上限，标签检测基于已读取的部分。</p>':'')
      +'<dl class="detail-list">'+report.checks.map(check=>'<dt>'+clean(check.label)+'</dt><dd>'+badge(check.status)+' '+clean(check.detail)+'</dd>').join('')+'</dl>'
      +(report.chain.length>1?'<p class="hint">跳转链</p><ul class="data-list">'+report.chain.map(item=>'<li>'+clean(item.url)+' <strong>'+item.status+'</strong></li>').join('')+'</ul>':'')),
    badge(issueCount(report)?'warn':'pass',issueCount(report)+' 项待复核'),'block') : '';
  return heading('网站诊断','检查公开 URL 的 HTTP、可抓取线索与页面标签。')
    +(!auditEndpoint ? '<p class="hint" role="status">在线版暂未接入网站诊断服务。可使用本地版运行诊断；其他管理功能及历史记录仍可使用。</p>' : '')
    +box('诊断网址','单次请求检查指定页面、robots.txt 与站点地图入口。',cardBody('<form id="audit-form" class="inline-form"><label class="field">网站地址<input name="url" placeholder="https://example.com/" required maxlength="2048" value="'+clean(queuedUrl || project().url)+'"></label><button class="button button-primary" '+(busy || !auditEndpoint?'disabled':'')+'>'+icon('scan')+(busy?'诊断中…':'运行诊断')+'</button></form><p class="hint">检查结果反映本次请求看到的内容。实际索引、搜索点击和渲染状态需到对应站长后台复核。</p><p id="audit-note" class="error" role="status" hidden></p>'),'','block')
    +result+box('诊断历史','当前站点的本地诊断记录',cardBody(list.length?'<ul class="data-list">'+list.map(item=>'<li><div><strong>'+clean(item.url)+'</strong><p class="hint">'+(item.demo?'演示 · ':'')+fmtDate(item.at)+' · '+issueCount(item)+' 项待复核</p></div>'+action('report','查看',null,'link','data-id="'+item.id+'"')+'</li>').join('')+'</ul>':empty('完成首次检查后，结果将出现在这里。',false)));
}
function keywordsView() {
  return heading('关键词管理','整理搜索意图、目标页面与优化状态。',action('word','添加关键词','plus','primary'))
    +box('关键词词库',demo()?'演示项目 · 可切换至自有站点独立管理':'当前站点词库',
      cardBody('<div class="toolbar"><input id="word-search" aria-label="筛选关键词" placeholder="搜索关键词或目标页面"><select class="control" id="word-status" aria-label="优化状态"><option value="">全部状态</option>'+['pending','active','done'].map(value=>'<option value="'+value+'">'+statuses[value]+'</option>').join('')+'</select>'
        +action('ideas','扩展候选','bolt')+action('export-words','导出 CSV','download')+'</div>'
        +table(['关键词','搜索意图','目标页面','状态','操作'],wordRows(words()),'word-rows')));
}
function ranksView() {
  const data = positions().slice().sort((a,b)=>b.date.localeCompare(a.date)||a.keyword.localeCompare(b.keyword,'zh'));
  return heading('排名监测','记录实际搜索观察或导入已有数据，按搜索引擎查看趋势。',action('rank','录入排名','plus','primary'))
    +'<div class="toolbar"><label class="field">搜索引擎<select id="engine" class="control">'+engines.map(item=>'<option '+(engine===item?'selected':'')+'>'+item+'</option>').join('')+'</select></label>'+action('import','导入 CSV','upload')+action('export-ranks','导出 CSV','download')+'</div>'
    +'<div class="block">'+chartCard()+'</div>'+box('排名记录',(demo()?'演示项目 · ':'')+'当前引擎共 '+data.length+' 条，显示最近 60 条',
      cardBody(data.length?table(['日期','关键词','搜索引擎','排名'],data.slice(0,60).map(row=>'<tr><td>'+clean(row.date)+'</td><td>'+clean(row.keyword)+'</td><td>'+clean(row.engine)+'</td><td>'+row.rank+'</td></tr>').join('')):empty('录入或导入排名后即可在这里查看。',false)));
}
function compareRows(otherId, date) {
  const rowKey = item => item.keyword.toLowerCase();
  const siteRows = id => state.ranks.filter(item=>item.project===id && item.engine===engine && item.date===date);
  const otherRows = new Map(siteRows(otherId).map(item=>[rowKey(item),item]));
  return siteRows(project().id).filter(item=>otherRows.has(rowKey(item))).map(item=>{
    const other = otherRows.get(rowKey(item));
    return { keyword:item.keyword, ours:item.rank, theirs:other.rank, difference:other.rank-item.rank };
  }).sort((a,b)=>a.ours-b.ours);
}
function compareView() {
  const others=state.sites.filter(site=>site.id!==project().id && site.id!==demoId);
  const other=others.find(site=>site.id===compareSite) ?? others[0];
  const intro=heading('竞品对照','对比两个站点在同一天、同一搜索引擎下的共同关键词。',action('site','添加对照站点','plus','primary'));
  if(!other || demo()) return intro+box('建立可比较的记录','',cardBody(empty(demo()
    ? '请切换到自己的站点，添加对照站点后分别录入或导入排名。'
    : '添加一个对照站点，并在两个站点中录入或导入同一天的排名。')));
  const dates=Array.from(new Set(state.ranks.filter(row=>row.project===project().id && row.engine===engine).map(row=>row.date))).sort().reverse();
  const date=dates.includes(compareDate)?compareDate:dates.find(day=>compareRows(other.id,day).length) ?? dates[0];
  const rows=date?compareRows(other.id,date):[];
  return intro+box('共同关键词排名',rows.length+' 个词可对照',cardBody(
    '<div class="toolbar">'+choice('对照站点','compare-site',others.map(site=>[site.id,site.name]),other.id)
    +choice('搜索引擎','engine',engines,engine)
    +choice('观察日期','compare-date',dates.length?dates:[['','暂无日期']],date)+'</div>'
    +(rows.length?table(['关键词',project().name,other.name,'排名差'],rows.map(row=>'<tr><td><strong>'+clean(row.keyword)+'</strong></td><td>'+row.ours+'</td><td>'+row.theirs+'</td><td>'
      +badge(row.difference>0?'pass':row.difference<0?'warn':'neutral',row.difference>0?'领先 '+row.difference:row.difference<0?'落后 '+Math.abs(row.difference):'并列')+'</td></tr>').join(''))
      :empty('该日期无共同关键词的排名记录。请在两个站点录入或导入同口径数据。',false))
    +'<p class="hint">结果来自录入或导入的排名记录。采集时请统一查询地区和条件。</p>'));
}
function channelIdentity(value) {
  const url=channelAddress(value);
  return url.host.replace(/^www\./,'')+url.pathname.replace(/\/$/,'')+url.search;
}
function channelAddress(value) {
  const input=String(value).trim();
  let url;
  try {url=new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input)?input:'https://'+input);}
  catch {throw new Error('请输入有效的 HTTP(S) 网址');}
  if(!input || !['http:','https:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password){
    throw new Error('请输入有效的 HTTP(S) 网址');
  }
  return url;
}
function directoryIdentity(value) {
  const url=channelAddress(value);
  return channelIdentity(value)+url.hash;
}
const linkOut = (label,href,kind='secondary') =>
  '<a class="button button-'+kind+'" href="'+clean(href)+'" target="_blank" rel="noopener noreferrer">'+clean(label)+icon('link')+'</a>';
function channelSearchUrl(item) {
  const [address,parameter]=channelSearchEngines[channelEngine];
  const url=new URL(address);
  const scope=item.type==='search' || item.type==='research' ? '' : 'site:'+item.domain+' ';
  url.searchParams.set(parameter,scope+channelTerm);
  if(item.type!=='search' && item.type!=='research') return url.href;
  if(item.id==='baidu' || item.id==='bing' || item.id==='google'){
    const [directAddress,directParameter] = channelSearchEngines[{baidu:'百度',bing:'必应',google:'Google'}[item.id]];
    const direct=new URL(directAddress);
    direct.searchParams.set(directParameter,channelTerm);
    return direct.href;
  }
  return null;
}
function directoryCards() {
  const saved=new Map(projectChannels().map(item=>[directoryIdentity(item.url),item.id]));
  const query=channelFilter.trim().toLowerCase();
  const items=channelCatalog.filter(item=>(!channelType || item.type===channelType) &&
    [item.name,item.domain,item.description].some(value=>value.toLowerCase().includes(query)));
  return items.map(item=>{
    const [type,glyph]=channelTypes[item.type];
    const enrolled=saved.get(directoryIdentity(item.url));
    const search=channelTerm ? channelSearchUrl(item) : null;
    return '<article class="card channel-card"><div class="channel-card-top"><span class="tile-icon '+({media:'violet',commerce:'orange',research:'green'}[item.type]??'')+'">'+icon(glyph)
      +'</span><span class="badge neutral">'+type+'</span></div><h2>'+clean(item.name)+'</h2><span class="channel-domain">'+clean(item.domain)+'</span><p>'+clean(item.description)+'</p>'
      +'<div class="channel-actions">'+linkOut('打开网站',item.url,'link')
      +(search?linkOut('查关键词',search,'link'):'')
      +(enrolled?action('edit-channel','已加入',null,'secondary','data-id="'+clean(enrolled)+'"')
        :action('catalog-channel','加入项目','plus','secondary','data-id="'+item.id+'"'))+'</div></article>';
  }).join('') || empty('没有匹配的渠道，请调整分类或搜索条件。');
}
function trackedCards() {
  const entries=projectChannels().filter(item=>!channelStage||item.stage===channelStage);
  if(!entries.length) return empty(channelStage?'当前状态下暂无渠道。':'此项目暂无跟进渠道。可以从目录加入，也可以添加自定义网站。');
  return entries.map(item=>{
    const [type,glyph]=channelTypes[item.type];
    const tone={evaluate:'neutral',planned:'warn',published:'pass',monitoring:'pass'}[item.stage];
    return '<article class="card tracked-card"><span class="tile-icon">'+icon(glyph)+'</span><div class="tracked-info"><h2>'+clean(item.name)+'</h2><p>'+type+' · '+clean(new URL(item.url).hostname)+'</p>'
      +(item.sourcePath?'<p>'+clean([item.sourceName,item.sourcePath].filter(Boolean).join(' · '))+'</p>':'')
      +(item.keyword?'<p><strong>目标词</strong> '+clean(item.keyword)+'</p>':'')
      +(item.notes?'<p class="channel-notes">'+clean(item.notes)+'</p>':'')+'</div>'
      +'<div class="tracked-actions">'+badge(tone,channelStages[item.stage])+linkOut('打开网站',item.url,'link')
      +(item.publishedUrl?linkOut('查看发布页',item.publishedUrl,'link'):'')
      +action('edit-channel','编辑',null,'secondary','data-id="'+clean(item.id)+'"')+'</div></article>';
  }).join('');
}
async function fetchDirectory(source=channelTab) {
  const view=directoryState[source];
  if(!view || view.data || view.loading) return;
  view.loading=true;view.error=false;
  try {
    const response=await fetch(new URL('./directory-'+source+'.json', import.meta.url));
    if(!response.ok) throw new Error('无法载入目录');
    const data=await response.json();
    const records=data.groups.flatMap(group=>{
      const sections=new Map(group.sections.map(section=>[section.page,section]));
      return group.sections.flatMap((section,sectionIndex)=>{
        const names=[section.name];
        const visited=new Set([section.page]);
        let parent=sections.get(section.parent);
        while(parent && !visited.has(parent.page)){
          visited.add(parent.page);names.unshift(parent.name);parent=sections.get(parent.parent);
        }
        section.path=names.join(' / ');
        return section.entries.map(([id,name,url,subsection,kind='direct',detail=''])=>({
          id:group.id+'-'+sectionIndex+'-'+id, name,url,subsection,kind,detail,
          groupId:group.id,sectionId:section.page,type:'directory',
          sourceName:directorySources[source].name,
          sourcePath:[group.name,section.path,subsection].filter(Boolean).join(' / '),
          domain:new URL(url).hostname,
        }));
      });
    });
    view.data={...data,records,lookup:new Map(records.map(record=>[record.id,record]))};
  } catch {
    view.error=true;
  }
  view.loading=false;
  if(category()==='channels' && channelTab===source) render();
}
function directorySections(view) {
  const group=view.data.groups.find(item=>item.id===view.group);
  return '<option value="">全部子类</option>'+((group?.sections??[]).map(section=>
    '<option value="'+clean(section.page)+'"'+(view.section===section.page?' selected':'')+'>'+clean(section.path ?? section.name)+' · '+section.entries.length+'</option>').join(''));
}
function directoryRows(view) {
  const search=view.text.trim().toLowerCase();
  const rows=view.data.records.filter(item=>(!view.group||item.groupId===view.group) &&
    (!view.section||item.sectionId===view.section) && (!view.kind||item.kind===view.kind) &&
    (!search||[item.name,item.domain,item.sourcePath,item.url].some(value=>value.toLowerCase().includes(search))));
  const maximum=Math.max(1,Math.ceil(rows.length/directoryPageSize));
  view.page=Math.min(maximum,Math.max(1,view.page));
  const range=rows.slice((view.page-1)*directoryPageSize,view.page*directoryPageSize);
  const joined=new Map(projectChannels().map(item=>[directoryIdentity(item.url),item.id]));
  const footer='<div class="directory-pages"><span role="status">'+rows.length.toLocaleString('zh-CN')+' 条 · 第 '+view.page+' / '+maximum+' 页</span>'
    +'<div>'+action('directory-page','上一页',null,'secondary','data-step="-1"'+(view.page===1?' disabled':''))
    +action('directory-page','下一页',null,'secondary','data-step="1"'+(view.page===maximum?' disabled':''))+'</div></div>';
  if(!range.length) return empty('没有匹配的网址。可以清空关键词或切换分类。')+footer;
  const body=range.map(item=>{
    const tracked=joined.get(directoryIdentity(item.url));
    return '<tr><td><strong>'+clean(item.name)+'</strong><small class="channel-domain">'+clean(item.domain)
      +(directorySources[channelTab].filters?' · '+clean(directoryKinds[item.kind]):'')+'</small></td>'
      +'<td class="directory-path">'+clean(item.sourcePath)+'</td><td><div class="directory-row-actions">'+linkOut('打开',item.url,'link')
      +(item.detail?linkOut('原站详情',item.detail,'link'):'')
      +(tracked?action('edit-channel','已加入',null,'secondary','data-id="'+clean(tracked)+'"')
        :action('add-directory','加入项目','plus','secondary','data-id="'+clean(item.id)+'"'))+'</div></td></tr>';
  }).join('');
  return table(['网站','原站分类','操作'],body)+footer;
}
function directorySourceView(source) {
  const config=directorySources[source];
  const view=directoryState[source];
  if(view.error) return box(config.title,'',cardBody(empty('目录加载失败。',false)+action('load-directory','重新加载',null,'primary')));
  if(!view.data) return box(config.title,'',cardBody(empty('正在载入目录…')));
  const groups=[['','全部分类'],...view.data.groups.map(group=>[group.id,group.name])];
  const pills=config.compact?'':'<div class="directory-categories" role="group" aria-label="原站大类">'+groups.map(([id,name])=>
    '<button type="button" class="button button-secondary" data-action="directory-group" data-group="'+clean(id)+'" aria-pressed="'+(view.group===id)+'">'+clean(name)+'</button>').join('')+'</div>';
  const filters=pills+'<div class="toolbar directory-toolbar"><label class="field directory-search">搜索网址<input id="catalog-search" placeholder="输入分类名、网站名或域名" value="'+clean(view.text)+'"></label>'
    +(config.compact?choice('原站分类','catalog-group',groups,view.group):'')
    +'<label class="field">原站子类<select id="catalog-section" class="control"'+(view.group?'':' disabled')+'>'+directorySections(view)+'</select></label>'
    +(config.filters?choice('链接类型','catalog-kind',[['','全部类型'],...Object.entries(directoryKinds)],view.kind):'')+'</div>';
  const {uniqueUrls,pages,failed,directUrls,sitemapProfiles}=view.data.stats;
  const sourceScope=config.filters
    ? '<p class="hint">'+directUrls.toLocaleString('zh-CN')+' 个外站直达地址。站点地图中 '+sitemapProfiles.toLocaleString('zh-CN')+' 个网址详情页保留原站入口，原站中转可能要求验证。</p>'
    : '';
  return box(config.title,uniqueUrls.toLocaleString('zh-CN')+' 个不同地址 · '+(config.filters?'来自原站导航与站点地图':'来自 '+pages+' 个公开页面'),
    cardBody(filters+sourceScope+'<div id="catalog-results">'+directoryRows(view)+'</div>'
      +(failed.length?'<p class="hint">采集时有 '+failed.length+' 个原站页面无法读取，目录保留可识别的分类入口。</p>':'')),
    linkOut('原站分类',view.data.classification,'link'),'directory-list');
}
function channelsView() {
  const tabs='<div class="channel-tabs" role="group" aria-label="渠道视图">'+
    [['1234wu','1234wu 目录','grid'],['5566','5566 分类','grid'],['directory','SEO 常用渠道 · '+channelCatalog.length,'channels'],['tracked','项目渠道 · '+projectChannels().length,'tasks']]
      .map(([tab,label,glyph])=>'<button type="button" data-action="channel-tab" data-tab="'+tab+'" aria-pressed="'+(channelTab===tab)+'">'+icon(glyph)+label+'</button>').join('')+'</div>';
  const head=heading('引流网站','发现搜索、内容和电商渠道，为当前站点记录选词、发布与复测。',action('add-channel','添加引流网站','plus','primary'));
  if(Object.hasOwn(directorySources,channelTab)) return head+tabs+directorySourceView(channelTab);
  if(channelTab==='tracked') {
    return head+tabs+'<div class="toolbar channel-toolbar">'+
      '<label class="field">跟进状态<select id="channel-stage" class="control"><option value="">全部状态</option>'+Object.entries(channelStages).map(([id,label])=>'<option value="'+id+'"'+(id===channelStage?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
      action('export-channels','导出跟进 CSV','download','secondary')+'</div><div id="channel-results" class="tracked-list">'+trackedCards()+'</div>';
  }
  const discovery='<form id="channel-discovery" class="inline-form"><label class="field">用关键词找渠道<input name="keyword" list="channel-keywords" value="'+clean(channelTerm)+'" maxlength="120" placeholder="例如：网站收录查询"></label>'
    +'<datalist id="channel-keywords">'+words().map(word=>'<option value="'+clean(word.word)+'"></option>').join('')+'</datalist>'
    +choice('站外索引','channel-engine',Object.keys(channelSearchEngines),channelEngine)
    +'<button class="button button-primary">'+icon('search')+'生成检索入口</button></form>'
    +'<p class="hint">从当前词库选词或手动输入。内容与电商渠道依据搜索引擎的公开索引查找，站内结果可打开平台核对。</p>';
  return head+tabs+box('关键词找渠道','',cardBody(discovery),'','channel-discovery block')
    +'<div class="toolbar channel-toolbar"><label class="field">网站分类<select id="channel-type" class="control"><option value="">全部分类</option>'
    +Object.entries(channelTypes).filter(([id])=>id!=='directory').map(([id,[label]])=>'<option value="'+id+'"'+(id===channelType?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'
    +'<label class="field channel-filter">筛选目录<input id="channel-filter" placeholder="按名称、域名或用途筛选" value="'+clean(channelFilter)+'"></label></div>'
    +'<div id="channel-results" class="channel-grid">'+directoryCards()+'</div>';
}
function chinaDay(date=new Date()) {
  return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
}
function webmasterQueries() {
  return state.webmasterQueries.filter(record=>record.project===project().id);
}
function webmasterView() {
  const today=chinaDay();
  const records=webmasterQueries();
  const doneToday=new Set(records.filter(row=>row.checkedAt===today && webmasterPlatforms.some(platform=>platform.id===row.platform)).map(row=>row.platform));
  const visiblePlatforms=webmasterPlatforms.filter(platform=>!webmasterFilter || (platform.group ?? 'domestic')===webmasterFilter);
  const cards=visiblePlatforms.map((platform,index)=>{
    const account=state.webmasterAccounts[platform.id] ?? {status:'unknown'};
    const last=records.filter(row=>row.platform===platform.id).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))[0];
    const finished=doneToday.has(platform.id);
    return '<section class="card webmaster-card"><div class="channel-card-top"><span class="tile-icon '+(['','violet','green','orange',''][index%5])+'">'+icon(platform.group==='thirdparty'?'trend':'shield')+'</span>'
      +badge(finished?'pass':'warn',finished?'今日已查询':'今日待查询')+'</div><h2>'+clean(platform.name)+'</h2><p class="channel-domain">'+clean(new URL(platform.url).hostname)+'</p>'
      +'<p>'+clean(platform.description)+'</p><p class="hint">'+clean(platform.note)+'</p>'
      +'<div class="webmaster-meta"><span>'+clean(platform.desktop?'本地软件 · 官网与文档':webmasterLoginLabels[account.status] ?? webmasterLoginLabels.unknown)+'</span>'
      +(account.confirmedAt?'<small>手动标记于 '+clean(account.confirmedAt)+'</small>':'')
      +'<small>最近查询 '+clean(last?.checkedAt ?? '尚无记录')+'</small></div>'
      +'<div class="webmaster-actions">'+action('open-webmaster',platform.desktop?'软件官网':'打开 / 登录','link','primary','data-id="'+platform.id+'"')
      +action('record-webmaster','记录本次查询',null,'secondary','data-id="'+platform.id+'"')
      +(platform.desktop?'':action('webmaster-login','登录状态',null,'link','data-id="'+platform.id+'"'))
      +(platform.help?linkOut('官方说明',platform.help,'link'):'')+'</div></section>';
  }).join('');
  const rows=records.slice().sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
  const history=rows.length?table(['查询日','平台','后台数据日期','页面数量 / 口径','抓取量','记录'],
    rows.slice(0,30).map(row=>'<tr><td>'+clean(row.checkedAt)+'</td><td>'+clean(webmasterPlatforms.find(p=>p.id===row.platform)?.name)+'</td><td>'+clean(row.dataDate || '未记录')+'</td>'
      +'<td>'+clean(row.indexCount || '—')+'<small class="channel-domain">'+clean(row.countLabel || '索引量')+'</small></td><td>'+clean(row.crawlCount || '—')+'</td><td class="webmaster-notes">'+clean(row.notes || '—')+'</td></tr>').join(''))
    :empty('查询后点击「记录本次查询」，保存后台的数据日期、观察值与备注。',false);
  return heading('站长平台','当前站点 '+siteDomain()+' · 北京时间 '+today,go('channels','引流网站','next','secondary'))
    +'<section class="card block webmaster-routine"><div><h2>每日查询</h2><p>今日完成 '+doneToday.size+' / '+webmasterPlatforms.length+' 个平台 · 按站点分别记录，数据日期以查询来源为准。</p></div>'+badge(doneToday.size===webmasterPlatforms.length?'pass':'neutral',doneToday.size+' / '+webmasterPlatforms.length)+'</section>'
    +'<div class="channel-tabs" role="group" aria-label="平台分类">'+[['','全部平台'],...Object.entries(webmasterGroups)].map(([id,label])=>'<button type="button" data-action="webmaster-filter" data-group="'+id+'" aria-pressed="'+(webmasterFilter===id)+'">'+label+'</button>').join('')+'</div>'
    +'<div class="webmaster-grid">'+cards+'</div>'
    +box('site: 快速抽查','生成当前域名或目录的搜索链接',cardBody('<form id="quick-site-form" class="inline-form"><label class="field">域名或目录<input name="scope" value="'+clean(quickSiteScope || project().url)+'" maxlength="2048" required placeholder="example.com/blog/"></label><button class="button button-secondary">生成查询链接</button></form><div id="quick-site-links" class="webmaster-actions">'+quickSiteLinks(quickSiteScope || project().url)+'</div><p class="hint">site: 结果用于抽查可展示网页，结果数量受查询与搜索引擎展示机制影响。索引状态请结合官方后台核验。</p>'),'','block')
    +'<section class="card block"><div class="card-header"><h2>保持登录</h2></div><div class="card-body"><p class="hint">固定使用同一个普通浏览器配置，在官方登录页勾选可用的「保持登录」选项。会话到期或触发验证时，需要重新登录。工作台会尝试复用本页打开的标签页，刷新工作台后可通过原有标签页继续查询。登录状态为手动标记，请以官方页面为准。</p></div></section>'
    +box('查询记录','当前站点最近 30 条',cardBody(history),action('export-webmasters','导出 CSV','download','secondary'));
}
function quickSiteLinks(value) {
  const url=normalized(value);
  const scope=url.hostname+(url.pathname==='/'?'':url.pathname);
  const google=new URL('https://www.google.com/search');
  const bing=new URL('https://www.bing.com/search');
  google.searchParams.set('q','site:'+scope);bing.searchParams.set('q','site:'+scope);
  return linkOut('Google site: 查询',google.href,'link')+linkOut('Bing site: 查询',bing.href,'link');
}
function openWebmaster(id) {
  const platform=webmasterPlatforms.find(item=>item.id===id);
  if(!platform) return;
  const existing=webmasterTabs.get(id);
  try {
    if(existing && !existing.closed) {existing.focus();return;}
  } catch {webmasterTabs.delete(id);}
  const opened=window.open('about:blank','_blank');
  if(!opened) {note('浏览器拦截了新标签页，请允许此站点打开弹出窗口后重试');return;}
  opened.opener=null;
  opened.location.href=platform.url;
  webmasterTabs.set(id,opened);
  note('已打开 '+platform.name+'，请核对后台选择的站点');
}
function webmasterLoginModal(id) {
  const platform=webmasterPlatforms.find(item=>item.id===id);
  if(!platform) return;
  const value=state.webmasterAccounts[id] ?? {};
  modal(platform.name+' · 登录状态',
    '<p class="hint">查看官方页面后手动更新。同一浏览器账号状态供所有项目参考。</p>'
    +choice('当前登录状态','status',Object.entries(webmasterLoginLabels),value.status ?? 'unknown'),
    '保存状态',data=>{
      state.webmasterAccounts[id]={status:data.get('status'),confirmedAt:chinaDay()};
      done('登录状态已手动更新');
    });
}
function webmasterRecordModal(id) {
  const platform=webmasterPlatforms.find(item=>item.id===id);
  if(!platform) return;
  const projectId=project().id;
  const today=chinaDay();
  const existing=state.webmasterQueries.find(row=>row.project===projectId && row.platform===id && row.checkedAt===today);
  modal(platform.name+' · 查询记录',
    '<p class="hint">查询站点 '+clean(siteDomain())+'。只填写后台实际显示的数据，留空表示未记录。同一天的重复保存会更新本次记录。</p>'
    +field('后台数据日期','dataDate','date',existing?.dataDate,'max="'+today+'"')
    +'<div class="two-fields">'+field(platform.countLabel || '索引量','indexCount','number',existing?.indexCount,'min="0" step="1" max="9007199254740991"')
    +field('抓取量','crawlCount','number',existing?.crawlCount,'min="0" step="1" max="9007199254740991"')+'</div>'
    +'<label class="field">备注<textarea name="notes" maxlength="1000" placeholder="记录统计范围、设备、目录、抓取异常或后台缺失的字段">'+clean(existing?.notes)+'</textarea></label>',
    '保存并标记今日已查询',data=>{
      const dataDate=String(data.get('dataDate') || '');
      if(dataDate && (!/^\d{4}-\d{2}-\d{2}$/.test(dataDate) || !Number.isFinite(Date.parse(dataDate)) ||
        new Date(dataDate).toISOString().slice(0,10)!==dataDate || dataDate>chinaDay())) throw new Error('请填写有效的后台数据日期');
      const indexCount=String(data.get('indexCount') || '').trim();
      const crawlCount=String(data.get('crawlCount') || '').trim();
      for(const count of [indexCount,crawlCount]){
        if(count && (!/^\d+$/.test(count) || !Number.isSafeInteger(Number(count)))) throw new Error('统计值需为非负安全整数，未知时可留空');
      }
      const record={project:projectId,platform:id,checkedAt:today,dataDate,indexCount,crawlCount,countLabel:platform.countLabel || '索引量',
        notes:String(data.get('notes') || '').trim(),updatedAt:new Date().toISOString()};
      record.checkedAt=chinaDay();
      const position=state.webmasterQueries.findIndex(row=>row.project===projectId && row.platform===id && row.checkedAt===record.checkedAt);
      if(position>=0) state.webmasterQueries[position]=record;else state.webmasterQueries.push(record);
      done('已保存今日查询记录');
    });
}
const guides = [
  ['key','关键词与需求','用长尾词和搜索结果判断用户意图，再映射到独立目标页。候选词需验证热度与业务价值。', [['5118 关键词挖掘','https://ci.5118.com/'],['站长之家关键词难度','https://tool.chinaz.com/kwevaluate']]],
  ['scan','抓取与索引','先确认重要 URL 的 HTTP、robots、canonical 和内链，再在站长后台检查实际索引状态。',[['百度搜索资源平台','https://ziyuan.baidu.com/doc'],['Google SEO 入门','https://developers.google.com/search/docs/fundamentals/seo-starter-guide']]],
  ['file','内容与页面','标题对应页面实际内容，用可查证的信息解决具体需求，改版时复查重定向、站内链接与站点地图。',[['Google 站点迁移说明','https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes'],['站长之家网站优化','https://www.chinaz.com/web/seo/']]],
  ['trend','排名与复测','比较相同引擎、设备、关键词与时间窗口，用后台展示、点击和业务结果衡量效果。',[['站长权重说明','https://rank.chinaz.com/'],['Search Console 效果报告','https://support.google.com/webmasters/answer/7576553?hl=zh-Hans']]],
  ['globe','竞品与外部链接','对照竞争站点的结果页与着陆页，抽样验证链接是否仍存在及是否带来访问。',[['竞争网站分析','https://tool.chinaz.com/vie'],['反链查询','https://outlink.chinaz.com/']]],
  ['book','完整学习笔记','回查两套工具的指标口径、案例、资料来源和公开访问范围。',[['5118 SEO 学习手册','https://chatgpt.com/space/page_fcd1ec9599308191b20262a77eac5522'],['站长之家 SEO 学习手册','https://chatgpt.com/space/page_6f27e6b085e88191b3d1a4ed415c23dc']]],
];
function guideView() {
  return heading('方法资料','综合 5118、站长之家与搜索引擎官方文档。')+'<div class="guide">'+guides.map(([glyph,title,desc,links])=>
    '<section class="card"><span class="tile-icon">'+icon(glyph)+'</span><h2>'+title+'</h2><p>'+desc+'</p>'+links.map(([label,href])=>
      '<a target="_blank" rel="noopener" href="'+href+'">'+label+icon('link')+'</a>').join('')+'</section>').join('')+'</div>';
}

function render() {
  const route = category();
  $('#breadcrumb').textContent = routes[route][0];
  $('#navigation').innerHTML = Object.entries(routes).filter(([name])=>name!=='guide').map(([name,[label,glyph]])=>
    '<a href="#'+name+'" class="rail-link'+(route===name?' active':'')+'"'+(route===name?' aria-current="page"':'')+'>'+icon(glyph)+label+'</a>').join('');
  const guide = $('.rail-foot .rail-link');
  guide.classList.toggle('active',route==='guide');
  if (route==='guide') guide.setAttribute('aria-current','page'); else guide.removeAttribute('aria-current');
  $('#project').innerHTML = state.sites.map(site=>'<option value="'+site.id+'" '+(site.id===project().id?'selected':'')+'>'+clean(site.name)+'</option>').join('');
  const views = { overview, audit:auditView, keywords:keywordsView, ranks:ranksView, compare:compareView, webmasters:webmasterView, channels:channelsView, guide:guideView };
  chartObserver.disconnect();
  main.innerHTML = views[route]();
  for (const canvas of main.querySelectorAll('canvas')) chartObserver.observe(canvas);
  if(route==='channels' && directoryState[channelTab] && !directoryState[channelTab].error) fetchDirectory();
}
function chartData() {
  const data = positions();
  return Array.from({length:period},(_,index)=>{
    const day = previousDay(period-index-1);
    const rows = data.filter(item=>item.date===day);
    return { day, count:rows.length ? rows.filter(x=>x.rank<=10).length : null };
  });
}
function prepare(canvas) {
  const {width,height}=canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1,2);
  canvas.width = Math.round(width*dpr);
  canvas.height = Math.round(height*dpr);
  const ctx=canvas.getContext('2d');
  ctx.scale(dpr,dpr);
  return {width,height,ctx};
}
function heroChart(canvas) {
  const {width,height,ctx}=prepare(canvas);
  const points = [[0,.84],[.20,.76],[.38,.81],[.53,.52],[.64,.62],[.77,.34],[.87,.46],[1,.17]];
  const shade=ctx.createLinearGradient(0,0,0,height);
  shade.addColorStop(0,'#89aeff60');shade.addColorStop(1,'#89aeff00');
  ctx.beginPath();
  for (const [x,y] of points) ctx.lineTo(x*width,y*height);
  ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.fillStyle=shade;ctx.fill();
  ctx.beginPath();for (const [x,y] of points) ctx.lineTo(x*width,y*height);
  ctx.strokeStyle='#a4c7ffb5';ctx.lineWidth=2;ctx.stroke();
  for (const [x,y] of points.slice(2,-1)) {
    ctx.beginPath();ctx.arc(x*width,y*height,4,0,Math.PI*2);ctx.fillStyle='#b9d6ff';ctx.fill();
  }
}
function drawChart(canvas) {
  const {width,height,ctx}=prepare(canvas);
  const entries=chartData();
  const max=Math.max(4,Math.ceil(Math.max(...entries.map(item=>item.count ?? 0))/4)*4);
  const left=30,right=10,top=12,bottom=32;
  const base=height-bottom;
  const x=index=>left+index*(width-left-right)/(entries.length-1);
  const y=value=>base-value*(base-top)/max;
  ctx.font='11px Segoe UI, sans-serif';ctx.fillStyle='#65748e';ctx.textAlign='right';
  for (let i=0;i<=4;i++) {
    const level=max*i/4;
    ctx.beginPath();ctx.moveTo(left,y(level));ctx.lineTo(width-right,y(level));ctx.strokeStyle='#e9edf5';ctx.stroke();
    ctx.fillText(String(level),left-7,y(level)+4);
  }
  ctx.textAlign='center';
  entries.forEach((item,i)=>{
    const step=width<420?Math.ceil(entries.length/4):Math.ceil(entries.length/6);
    if(i===0 || i===entries.length-1 || (i%step===0 && entries.length-1-i>=step*.65)) ctx.fillText(item.day.slice(5),x(i),height-10);
  });
  const segments = [[]];
  entries.forEach((item,index)=>{
    if (item.count===null) { if (segments.at(-1).length) segments.push([]); }
    else segments.at(-1).push({x:x(index),y:y(item.count),...item});
  });
  const points=segments.flat();
  const shade=ctx.createLinearGradient(0,top,0,base);
  shade.addColorStop(0,'#526bfa38');shade.addColorStop(1,'#526bfa00');
  for (const segment of segments.filter(item=>item.length)) {
    const first=segment[0], last=segment.at(-1);
    ctx.beginPath();for(const point of segment) ctx.lineTo(point.x,point.y);
    ctx.lineTo(last.x,base);ctx.lineTo(first.x,base);ctx.fillStyle=shade;ctx.fill();
    ctx.beginPath();for(const point of segment) ctx.lineTo(point.x,point.y);
    ctx.strokeStyle='#4861ef';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.stroke();
    if (segment.length===1 || segment.includes(points.at(-1))) {
      ctx.beginPath();ctx.arc(last.x,last.y,4,0,Math.PI*2);ctx.fillStyle='#4059eb';ctx.fill();
    }
  }
  const tip=canvas.parentElement.querySelector('.chart-tip');
  canvas.onpointermove=event=>{
    const offset=event.clientX-canvas.getBoundingClientRect().left;
    const point=points.reduce((closest,item)=>Math.abs(item.x-offset)<Math.abs(closest.x-offset)?item:closest,points[0]);
    if(!point) return;
    tip.textContent=point.day+' · '+point.count+' 个';
    tip.hidden=false;
    tip.style.left=Math.min(width-45,Math.max(56,point.x+16))+'px';
    tip.style.top=point.y+13+'px';
  };
  canvas.onpointerleave=()=>{tip.hidden=true;};
}
const chartObserver = new ResizeObserver(entries=>entries.forEach(({target})=>target.id==='hero-chart'?heroChart(target):drawChart(target)));

const field = (label,name,type='text',value='',extra='')=>'<label class="field">'+label+'<input name="'+name+'" type="'+type+'" value="'+clean(value)+'" '+extra+'></label>';
const choice = (label,name,values,current)=>'<label class="field">'+label+'<select name="'+name+'" class="control">'+values.map(option=>{
  const [value,text]=Array.isArray(option)?option:[option,option];
  return '<option value="'+clean(value)+'" '+(value===current?'selected':'')+'>'+clean(text)+'</option>';
}).join('')+'</select></label>';
function modal(title,contents,submit,callback,footer='') {
  dialog.innerHTML='<form><div class="dialog-top"><h2 id="dialog-title">'+title+'</h2><button class="icon-button" type="button" data-action="close" aria-label="关闭">'+icon('close')+'</button></div><div class="dialog-fields">'
    +contents+'<p id="form-error" role="alert" class="error" hidden></p></div><div class="dialog-actions">'+footer+action('close','取消')+'<button class="button button-primary">'+submit+'</button></div></form>';
  dialog.querySelector('form').onsubmit=async event=>{
    event.preventDefault();
    const submitButton=event.target.querySelector('button:not([type=button])');
    submitButton.disabled=true;
    try { await callback(new FormData(event.target)); }
    catch(error) { const el=$('#form-error'); el.textContent=error.message; el.hidden=false; }
    finally { submitButton.disabled=false; }
  };
  if (!dialog.open) dialog.showModal();
}
function done(message) {
  dialog.close();
  save();render();note(message);
}
function normalized(input) {
  const value=String(input).trim();
  let url;
  try { url=new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value)?value:'https://'+value); }
  catch { throw new Error('请输入有效的公网 HTTP(S) 网址'); }
  if (!value || !['http:','https:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password || url.port) throw new Error('请输入有效的公网 HTTP(S) 网址');
  url.hash='';
  return url;
}
function siteModal() {
  modal('添加站点',field('站点名称','name','text','','required maxlength="60" placeholder="例如：我的企业官网"')
    +field('网站地址','url','text','','required maxlength="2048" placeholder="https://example.com/"'),'保存站点',data=>{
    const url=normalized(data.get('url'));
    const name=String(data.get('name')).trim();
    if (!name) throw new Error('请输入站点名称');
    if (state.sites.some(site=>site.id!==demoId && new URL(site.url).origin===url.origin)) throw new Error('当前主机已添加');
    const id=crypto.randomUUID();state.sites.push({id,name,url:url.href});state.active=id;auditId=null;queuedUrl='';
    done('站点已添加，已切换到新工作区');
  });
}
function channelModal({entry,preset}={}) {
  const item=entry ?? preset;
  const categories=Object.entries(channelTypes).map(([id,[label]])=>[id,label]);
  modal(entry?'编辑引流网站':'添加引流网站',
    field('网站名称','name','text',item?.name,'required maxlength="80"')
    +field('网站地址','url','text',item?.url,'required maxlength="2048" placeholder="https://…"')
    +'<div class="two-fields">'+choice('分类','type',categories,item?.type ?? 'media')
    +choice('跟进状态','stage',Object.entries(channelStages),entry?.stage ?? 'evaluate')+'</div>'
    +field('目标关键词','keyword','text',entry?.keyword ?? channelTerm,'maxlength="120"')
    +field('实际发布页','publishedUrl','text',entry?.publishedUrl,'maxlength="2048" placeholder="发布后可补充页面链接"')
    +'<label class="field">备注<textarea name="notes" maxlength="500" placeholder="记录选题、渠道条件或复测结果">'+clean(entry?.notes)+'</textarea></label>',
    entry?'保存修改':'加入当前项目',data=>{
      const name=String(data.get('name')).trim();
      if(!name) throw new Error('请输入网站名称');
      const url=channelAddress(data.get('url')).href;
      const target=String(data.get('publishedUrl')).trim();
      const publishedUrl=target ? channelAddress(target).href : '';
      const identity=directoryIdentity(url);
      if(projectChannels().some(other=>other.id!==entry?.id && directoryIdentity(other.url)===identity)) {
        throw new Error('当前项目已添加此网址，可在项目渠道中编辑');
      }
      const channel={id:entry?.id ?? crypto.randomUUID(),project:project().id,name,url,
        type:data.get('type'),stage:data.get('stage'),keyword:String(data.get('keyword')).trim(),
        notes:String(data.get('notes')).trim(),publishedUrl,sourceName:item?.sourceName ?? '',sourcePath:item?.sourcePath ?? ''};
      if(entry) state.channels[state.channels.indexOf(entry)]=channel;
      else state.channels.unshift(channel);
      if(!entry && !preset){channelTab='tracked';channelStage='';}
      done(entry?'渠道已更新':'已加入当前项目');
    },entry?action('delete-channel','移除',null,'link','data-id="'+clean(entry.id)+'"'):'');
}
function wordModal(id) {
  const item=words().find(word=>word.id===id);
  modal(item?'编辑关键词':'添加关键词',field('关键词','word','text',item?.word,'required maxlength="120"')
    +choice('搜索意图','intent',intents,item?.intent)+field('目标页面','url','text',item?.url,'maxlength="500" placeholder="/guide 或 https://…"')
    +choice('优化状态','status',['pending','active','done'].map(status=>[status,statuses[status]]),item?.status),'保存关键词',data=>{
    const word=String(data.get('word')).trim();
    if(!word) throw new Error('请输入关键词');
    if(words().some(other=>other.id!==id && other.word.toLowerCase()===word.toLowerCase())) throw new Error('该关键词已存在');
    const next={id:item?.id ?? crypto.randomUUID(),project:project().id,word,intent:data.get('intent'),url:String(data.get('url')).trim(),status:data.get('status')};
    if(item) state.keywords[state.keywords.indexOf(item)]=next; else state.keywords.unshift(next);
    done('关键词已保存');
  },item?action('delete-word','移除',null,'link','data-id="'+item.id+'"'):'');
}
function rankRecord({keyword,date,rank,engine:source}) {
  const position=Number(rank);
  if(!keyword || keyword.length>120 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date>localDay() ||
    !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10)!==date ||
    !Number.isInteger(position) || position<1 || position>1000 || !engines.includes(source)) {
      throw new Error('请填写有效的日期、关键词、搜索引擎和 1–1000 的整数排名');
  }
  return {project:project().id,keyword,date,rank:position,engine:source};
}
function upsertRanks(entries) {
  const recordKey = row=>JSON.stringify([row.project,row.date,row.engine,row.keyword.toLowerCase()]);
  const records=new Map(state.ranks.map(row=>[recordKey(row),row]));
  for(const entry of entries) records.set(recordKey(entry),entry);
  state.ranks=[...records.values()];
}
function rankModal() {
  modal('录入排名',field('关键词','keyword','text','','required maxlength="120"')
    +choice('搜索引擎','engine',engines,engine)+'<div class="two-fields">'
    +field('观察日期','date','date',localDay(),'required max="'+localDay()+'"')
    +field('排名','rank','number','','required min="1" max="1000" step="1"')+'</div>','保存排名',data=>{
    const row=rankRecord({keyword:String(data.get('keyword')).trim(),date:data.get('date'),rank:data.get('rank'),engine:data.get('engine')});
    upsertRanks([row]);engine=row.engine;done('排名已保存');
  });
}
function importModal() {
  modal('导入排名 CSV','<p class="hint">UTF-8，首行为 date,keyword,rank。可加第四列 engine，留空时使用当前引擎。同一天、同引擎、同关键词的记录以导入值更新。</p>'
    +field('选择文件','csv','file','','required accept=".csv,text/csv"'),'导入',async data=>{
    const file=data.get('csv');
    if(file.size>500000) throw new Error('文件超过 500 KB，请分批导入');
    const lines=(await file.text()).replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    const header=lines.shift().replace(/"/g,'').replace(/\s/g,'').toLowerCase();
    if(!/^date,keyword,rank(?:,engine)?$/.test(header)||!lines.length||lines.length>3000) throw new Error('请检查表头和记录数，每批支持 1–3000 条');
    const records=lines.map((line,index)=>{
      try {
        if(!/^(?:"(?:[^"]|"")*"|[^",]*)(?:,(?:"(?:[^"]|"")*"|[^",]*)){2,3}$/.test(line)) throw new Error('列数或引号格式有误');
        const values=[...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(match=>(match[1]?.replaceAll('""','"')??match[2]).trim());
        return rankRecord({date:values[0],keyword:values[1],rank:values[2],engine:values[3]||engine});
      } catch(error) { throw new Error('第 '+(index+2)+' 行：'+error.message); }
    });
    upsertRanks(records);engine=records[0].engine;done('已处理 '+records.length+' 条排名记录');
  });
}
function ideasModal() {
  modal('扩展候选关键词',field('种子词','seed','text','','required maxlength="60" placeholder="例如：网站收录"')+'<p class="hint">按常见问题生成候选表达。保存后可用词库工具或实际搜索确认需求。</p>','生成候选',data=>{
    const seedWord=String(data.get('seed')).trim();
    if(!seedWord) throw new Error('请输入种子词');
    const ideas=[seedWord+'是什么',seedWord+'怎么做',seedWord+'工具',seedWord+'价格',seedWord+'怎么选',seedWord+'常见问题'];
    modal('选择候选关键词','<div class="task-list">'+ideas.map((idea,index)=>'<label><input type="checkbox" name="idea" value="'+index+'" checked><span>'+clean(idea)+'</span></label>').join('')+'</div>','加入词库',checked=>{
      const known=new Set(words().map(item=>item.word.toLowerCase()));
      const added=checked.getAll('idea').map(index=>ideas[Number(index)]).filter(word=>!known.has(word.toLowerCase()));
      if(!added.length) throw new Error('请选择至少一个尚未保存的候选词');
      state.keywords.unshift(...added.map(word=>({id:crypto.randomUUID(),project:project().id,word,intent:intents[0],url:'',status:'pending'})));
      done('已添加 '+added.length+' 个候选关键词');
    });
  });
}
function exportCsv(filename,headers,rows) {
  const lines=[headers,...rows].map(row=>row.map(value=>{
    let cell=String(value??'');
    if (/^\s*[=+@-]/.test(cell)) cell="'"+cell;
    return '"'+cell.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',lines],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=filename;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
  note('CSV 已生成');
}

async function runAudit(form) {
  if (!auditEndpoint) { note('在线版暂未接入网站诊断服务，请使用本地版运行诊断。'); return; }
  if (busy) return;
  const input = String(new FormData(form).get('url')).trim();
  const projectId = project().id;
  queuedUrl=input;busy=true;render();
  try {
    const response=await fetch(auditEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:input})});
    const result=await response.json();
    if (!response.ok) throw new Error(result.error ?? '诊断请求失败');
    const id=crypto.randomUUID();
    state.audits.unshift({...result,id,project:projectId});
    state.audits=state.audits.slice(0,100);
    auditId=id;save();note('诊断完成，检查结果已保存');
  } catch(error) {
    note(error.message);
    const message=projectId===project().id && category()==='audit' ? error.message : '';
    busy=false;render();
    if(message){$('#audit-note').textContent=message;$('#audit-note').hidden=false;}
    return;
  }
  busy=false;render();
}
function menu(open) {
  $('#rail').classList.toggle('open',open);
  $('.mobile-nav').setAttribute('aria-expanded',String(open));
}
const handlers={
  'webmaster-filter':element=>{
    webmasterFilter=element.dataset.group;render();
    main.querySelector('[data-action=webmaster-filter][data-group="'+webmasterFilter+'"]')?.focus();
  },
  'open-webmaster':element=>openWebmaster(element.dataset.id),
  'webmaster-login':element=>webmasterLoginModal(element.dataset.id),
  'record-webmaster':element=>webmasterRecordModal(element.dataset.id),
  'export-webmasters':()=>{
    const rows=webmasterQueries();
    if(!rows.length){note('当前站点暂无查询记录');return;}
    exportCsv('webmaster-daily.csv',['站点','平台','查询日','后台数据日期','页面数量','统计口径','抓取量','备注'],
      rows.map(row=>[project().url,webmasterPlatforms.find(p=>p.id===row.platform)?.name,row.checkedAt,row.dataDate,row.indexCount,row.countLabel || '索引量',row.crawlCount,row.notes]));
  },
  site:siteModal, word:()=>wordModal(), 'edit-word':element=>wordModal(element.dataset.id),
  'add-channel':()=>channelModal(),
  'add-directory':element=>{
    const preset=directoryState[channelTab]?.data?.lookup.get(element.dataset.id);
    if(preset) channelModal({preset});
  },
  'load-directory':()=>{fetchDirectory();render();},
  'directory-group':element=>{
    const view=directoryState[channelTab];
    view.group=element.dataset.group;view.section='';view.page=1;render();
    main.querySelector('[data-group="'+view.group+'"]')?.focus();
  },
  'directory-page':element=>{
    const view=directoryState[channelTab];
    view.page+=Number(element.dataset.step);
    $('#catalog-results').innerHTML=directoryRows(view);
    main.querySelector('[data-step="'+element.dataset.step+'"]:not([disabled])')?.focus();
  },
  'catalog-channel':element=>{
    const preset=channelCatalog.find(item=>item.id===element.dataset.id);
    if(preset) channelModal({preset});
  },
  'edit-channel':element=>{
    const entry=projectChannels().find(item=>item.id===element.dataset.id);
    if(entry) channelModal({entry});
  },
  'delete-channel':element=>{
    const entry=projectChannels().find(item=>item.id===element.dataset.id);
    if(!entry) return;
    modal('移除引流网站','<p class="hint">从当前项目移除「'+clean(entry.name)+'」及其跟进记录。</p>','确认移除',()=>{
      state.channels=state.channels.filter(item=>item.id!==entry.id);
      done('渠道已移除');
    });
  },
  'channel-tab':element=>{
    channelTab=element.dataset.tab;render();
    main.querySelector('[data-tab="'+channelTab+'"]')?.focus();
  },
  'export-channels':()=>{
    const rows=projectChannels();
    if(!rows.length){note('当前项目暂无可导出的渠道');return;}
    exportCsv('seo-channels.csv',['网站','分类','网址','关键词','状态','发布页','备注','来源目录','原站分类'],
      rows.map(item=>[item.name,channelTypes[item.type][0],item.url,item.keyword,channelStages[item.stage],item.publishedUrl,item.notes,item.sourceName,item.sourcePath]));
  },
  'delete-word':element=>{
    const match=words().find(item=>item.id===element.dataset.id);
    if(!match)return;
    modal('移除关键词','<p class="hint">将从当前词库移除「'+clean(match.word)+'」，历史排名继续保留。</p>','确认移除',()=>{
      state.keywords=state.keywords.filter(item=>item.id!==match.id);done('关键词已移除');
    });
  },
  rank:rankModal, import:importModal, ideas:ideasModal, close:()=>dialog.close(),
  period:element=>{period=Number(element.dataset.days);render();main.querySelector('[data-days="'+period+'"]')?.focus();},
  menu:()=>menu(!$('#rail').classList.contains('open')),
  report:element=>{auditId=element.dataset.id;render();main.querySelector('.detail-list')?.scrollIntoView({block:'nearest'});},
  'start-audit':()=>{queuedUrl='';location.hash='audit';},
  'export-words':()=>exportCsv('seo-keywords.csv',['keyword','intent','url','status'],words().map(row=>[row.word,row.intent,row.url,statuses[row.status]])),
  'export-ranks':()=>exportCsv('seo-ranks.csv',['date','keyword','rank','engine'],positions().map(row=>[row.date,row.keyword,row.rank,row.engine])),
};
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');
  if(button) handlers[button.dataset.action]?.(button);
  if (event.target.closest('.rail a')) menu(false);
});
document.addEventListener('submit',event=>{
  if(event.target.id==='quick-site-form'){
    event.preventDefault();
    try {
      const value=String(new FormData(event.target).get('scope')).trim();
      const links=quickSiteLinks(value);
      quickSiteScope=value;$('#quick-site-links').innerHTML=links;note('查询链接已更新');
    } catch(error){note(error.message);}
  }
  if(event.target.id==='audit-form') {event.preventDefault();runAudit(event.target);}
  if(event.target.id==='channel-discovery') {
    event.preventDefault();
    const form=new FormData(event.target);
    channelTerm=String(form.get('keyword')).trim();
    channelEngine=form.get('channel-engine');
    $('#channel-results').innerHTML=directoryCards();
    note(channelTerm?'已生成「'+channelTerm+'」的检索链接':'已清除关键词');
  }
});
function filterWords() {
  const term=$('#word-search').value.trim().toLowerCase();
  const status=$('#word-status').value;
  $('#word-rows').innerHTML=wordRows(words().filter(item=>(!status||item.status===status)&&(item.word.toLowerCase().includes(term)||item.url.toLowerCase().includes(term))));
}
document.addEventListener('input',event=>{
  if(event.target.id==='word-search') filterWords();
  if(event.target.id==='channel-filter'){
    channelFilter=event.target.value;
    $('#channel-results').innerHTML=directoryCards();
  }
  if(event.target.id==='catalog-search'){
    const view=directoryState[channelTab];
    view.text=event.target.value;view.page=1;$('#catalog-results').innerHTML=directoryRows(view);
  }
});
document.addEventListener('change',event=>{
  const element=event.target;
  if(element.id==='word-status') filterWords();
  if(element.id==='channel-type'){channelType=element.value;$('#channel-results').innerHTML=directoryCards();}
  if(element.id==='channel-stage'){channelStage=element.value;$('#channel-results').innerHTML=trackedCards();}
  if(element.name==='catalog-group'){
    const view=directoryState[channelTab];
    view.group=element.value;view.section='';view.page=1;render();
    $('[name=catalog-group]')?.focus();
  }
  if(element.id==='catalog-section' || element.name==='catalog-kind'){
    const view=directoryState[channelTab];
    if(element.id==='catalog-section') view.section=element.value;
    else view.kind=element.value;
    view.page=1;$('#catalog-results').innerHTML=directoryRows(view);
  }
  if(element.id==='project'){state.active=element.value;auditId=null;queuedUrl='';quickSiteScope='';save();render();}
  if(element.id==='engine'){engine=element.value;render();$('#engine')?.focus();}
  if(element.name==='compare-site'){compareSite=element.value;compareDate='';render();$('[name=compare-site]')?.focus();}
  if(element.name==='compare-date'){compareDate=element.value;render();$('[name=compare-date]')?.focus();}
  if(element.name==='engine' && category()==='compare'){engine=element.value;compareDate='';render();$('[name=engine]')?.focus();}
  if(element.dataset.task!==undefined){
    const current=new Set(state.tasks[project().id] ?? []);
    const index=Number(element.dataset.task);
    if(element.checked)current.add(index);else current.delete(index);
    state.tasks[project().id]=[...current];save();render();main.querySelector('[data-task="'+index+'"]')?.focus();
  }
});
window.addEventListener('hashchange',()=>{if(location.hash!=='#main'){render();main.focus();window.scrollTo(0,0);}});
let displayedWebmasterDay=chinaDay();
function refreshWebmasterDay() {
  const today=chinaDay();
  if(today!==displayedWebmasterDay && category()==='webmasters' && !dialog.open) {
    displayedWebmasterDay=today;render();
  }
}
window.addEventListener('focus',refreshWebmasterDay);
setInterval(refreshWebmasterDay,60000);
render();
