const {data,regions,parseRoute,render,renderGuide,buildingGuideFeedItem,directory,sitemapPaths,sitemapGroups,urlPath,origin,getTemplate,services,drainForJob}=require('../lib/region-pages.cjs');
const contentPages=require('../lib/content-pages.cjs');
const workPhotos=require('../lib/work-photos.cjs');
const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
module.exports=(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 const q=req.query||{};const kind=String(q.kind||'');
 if(kind==='llms'){
  res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600');return res.end(contentPages.llms(origin,data.regions.length));
 }
 if(kind==='content'){
  res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600');
  const contentPath=String(q.contentPath||'');
  // Legacy location hints never change the underlying work record.
  const record=/^workcases\/((?:photo-\d{2}|case-\d{3}))$/.exec(contentPath);
  if(record && Object.hasOwn(q,'region') && workPhotos.byId.has(record[1])){
   const params=new URLSearchParams();
   for(const [key,value] of Object.entries(q)){
    if(['region','contentPath','kind','slug'].includes(key))continue;
    for(const item of [].concat(value))params.append(key,item);
   }
   const rest=params.toString();
   res.statusCode=308;
   res.setHeader('Location','/'+contentPath+(rest?'?'+rest:''));
   return res.end();
  }
  const html=contentPages.render(contentPath,{template:getTemplate(),services,origin,drainForJob});
  if(!html){res.statusCode=404;res.setHeader('X-Robots-Tag','noindex');return res.end('Not found');}
  return res.end(html);
 }
 if(kind==='resolve'){
  const key=data.lookup[[q.province,q.city,q.dong].map(v=>String(v||'')).join('|')];res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','public, s-maxage=3600');res.statusCode=key?200:404;return res.end(JSON.stringify({url:key?urlPath(regions.get(key)):null}));
 }
 if(kind==='rss'){
  const item=buildingGuideFeedItem();
  const recentCases=[...workPhotos.regionalCases].sort((a,b)=>String(b.workDate||'').localeCompare(String(a.workDate||''))).slice(0,50);
  const caseItems=recentCases.map(c=>{
   const link=`${origin}/workcases/${c.id}`;
   const title=workPhotos.title(c,c.fullRegion);
   const pubDate=c.workDate?new Date(c.workDate+'T09:00:00+09:00').toUTCString():new Date().toUTCString();
   const desc=`<p>${xml(c.workSummary)}</p><p>공간 유형: ${xml(c.building)} · 원인: ${xml(c.cause)} · 시공: ${xml(c.action)} · 결과: ${xml(c.result)}</p>`;
   return `    <item>
      <title>${xml(title)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${xml(pubDate)}</pubDate>
      <description>${xml(desc)}</description>
    </item>`;
  }).join('\n');
  res.setHeader('Content-Type','application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600');
  return res.end(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>배관1번가 전국 현장 작업사례 및 배관 안내</title>
    <link>${origin}/</link>
    <description>배관1번가 365일 24시 하수구막힘·싱크대막힘·변기막힘·고압세척·누수탐지 전국 현장 작업사례 및 배관 안내입니다.</description>
    <language>ko-KR</language>
    <lastBuildDate>${xml(new Date().toUTCString())}</lastBuildDate>
    <atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml"/>
${caseItems}
    <item>
      <title>${xml(item.title)}</title>
      <link>${xml(item.url)}</link>
      <guid isPermaLink="true">${xml(item.url)}</guid>
      <description>${xml(item.html)}</description>
    </item>
  </channel>
</rss>`);
 }
 if(kind==='sitemap'){
  const groups=sitemapGroups(),page=q.page,section=String(q.section||'');
  res.setHeader('Content-Type','application/xml; charset=utf-8');res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600');
  const prefix='<?xml version="1.0" encoding="UTF-8"?>';
  const urlset=paths=>prefix+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>`<url><loc>${xml(origin+p)}</loc></url>`).join('')+'</urlset>';
  if(section){
   if(!Object.hasOwn(groups,section)){res.statusCode=404;return res.end('Not found');}
   return res.end(urlset(groups[section]));
  }
  // Preserve the previously submitted child sitemap URL for existing crawlers.
  if(page!==undefined){
   const paths=sitemapPaths(),size=8000,count=Math.ceil(paths.length/size);
   if(!/^\d+$/.test(String(page))||Number(page)>=count){res.statusCode=404;return res.end('Not found');}
   return res.end(urlset(paths.slice(Number(page)*size,(Number(page)+1)*size)));
  }
  return res.end(prefix+'<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(groups).map(name=>`<sitemap><loc>${origin}/sitemap-${name}.xml</loc></sitemap>`).join('')+'</sitemapindex>');
 }
 const raw=Array.isArray(q.path)?q.path.join('/'):String(q.path||'');
 res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
 if(!raw)return res.end(directory());
 const match=parseRoute(raw);
 if(!match){res.statusCode=404;res.setHeader('X-Robots-Tag','noindex');return res.end('<!doctype html><html lang="ko"><meta charset="utf-8"><title>지역 안내를 찾을 수 없습니다 | 배관1번가</title><p>지역 안내를 찾을 수 없습니다.</p><a href="/">배관1번가 홈으로</a></html>');}
 if(match.redirect){res.statusCode=308;res.setHeader('Location',urlPath(match.region,match.service));return res.end();}
 return res.end(match.guide?renderGuide(match.guide):render(match.region,match.service));
};

