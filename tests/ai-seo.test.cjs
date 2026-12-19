'use strict';
const assert=require('node:assert/strict');
const r=require('../lib/region-pages.cjs');
const c=require('../lib/content-pages.cjs');
const w=require('../lib/work-photos.cjs');
const identity=require('../lib/seo-identity.cjs');
const price=require('../lib/price-policy.cjs');
const api=require('../api/region.js');
const schema=h=>[...h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(x=>JSON.parse(x[1]));
const test=(name,fn)=>{fn();console.log('PASS',name)};
const keys=['seoul/관악구/신림동','gyeonggi/수원시-팔달구/인계동','seoul/은평구','seoul/마포구','seoul/강서구/화곡동'];
test('regional pages have real canonical, valid schema, business and website identity',()=>{
 for(const k of keys){const reg=r.regions.get(k);assert(reg,k);for(const service of ['','drain','sink','toilet','jetting','leak','repair','thaw']){
  const h=r.render(reg,service);const all=schema(h);assert(h.includes('rel="canonical" href="'+r.origin+r.urlPath(reg,service)+'"'));
  assert(all.some(v=>v['@type']==='Plumber'&&v['@id']===identity.businessId&&v.telephone==='050-7878-1196'));
  assert(all.some(v=>v['@type']==='WebSite'&&v.publisher['@id']===identity.businessId));
  const page=all.find(v=>v['@type']==='WebPage');
  assert.equal(page.mainEntity.provider['@id'],identity.businessId);assert(page.mainEntity.areaServed.name);
  assert(h.includes('5만원부터'));assert(h.includes('7만원부터'));
 }}
});
test('service, article, about and example pages preserve entity and canonical',()=>{
 for(const route of ['/about','/service/drain','/service/sink','/guide/sink-grease','/workcases/case-235','/workcases/photo-01']){
  const h=c.render(route,{template:r.getTemplate(),services:r.services,origin:r.origin,location:'가짜지역테스트'});assert(h,route);
  const all=schema(h);assert(all.some(v=>v['@id']===identity.businessId));assert(all.some(v=>v['@type']==='WebSite'));assert(!h.includes('가짜지역테스트'));
  assert(h.includes('rel="canonical" href="'+r.origin+route+'"'));assert(h.includes(identity.blogUrl));
  const business=all.find(v=>v['@id']===identity.businessId);assert.equal(business.contactPoint.telephone,'+82-70-4506-9113');
  if(route==='/about')assert(h.includes('블로그 전용 상담번호는 070-4506-9113'));
 }
});
test('local selections never borrow cases from other towns or services',()=>{
 for(const reg of r.data.regions){
  const cases=w.select(reg.key,'drain');
  assert(cases.every(p=>w.scope(p,reg.key)==='local'&&p.service==='drain'),reg.key);
  assert.equal(new Set(cases.map(x=>x.id)).size,cases.length);
  if(reg.kind==='town'||reg.kind==='life'){
   assert.deepEqual(w.select(reg.key).map(p=>p.id).sort(),w.regionalCases.filter(p=>p.regionKey===reg.key).map(p=>p.id).sort());
  }
 }
 assert.equal(w.select('gyeonggi/수원시-팔달구/인계동','toilet').length,0);
 assert.equal(w.select('seoul/강남구/개포동','toilet').length,0);
 assert(w.select('jeonbuk/전주시-덕진구/만성동','toilet').some(p=>p.id==='case-132'));
});
test('unknown-location photos do not get invented region names or location queries',()=>{
 const p=w.photos.find(p=>!p.regionKey);const h=w.card(p,{location:'가짜지역테스트',regionKey:keys[0]});assert(h.includes('지역 미특정'));assert(!h.includes('가짜지역테스트'));assert(!h.includes('?region='));
});
test('curated blog links preserved on region and matching service only',()=>{
 for(const [k,s] of identity.blogServicePairs()){const reg=r.regions.get(k);for(const p of identity.blogPostsFor(k,s)){
  assert(r.render(reg).includes(p.url));assert(r.render(reg,s).includes(p.url));
  const other=s==='drain'?'sink':'drain';assert(!r.render(reg,other).includes(p.url));
 }}
});
test('sitemap valid unique routes and evidence-only added service pages',()=>{
 const g=r.sitemapGroups();for(const list of Object.values(g))assert.equal(list.length,new Set(list).size);
 for(const route of g.services){const parsed=r.parseRoute(route.replace('/regions/',''));assert(parsed?.region&&parsed.service,route);}
 for(const [key,service] of identity.blogServicePairs())assert(g.services.includes(r.urlPath(r.regions.get(key),service)));
 for(const p of w.regionalCases){assert(r.regions.has(p.regionKey));assert(g.services.includes(r.urlPath(r.regions.get(p.regionKey),p.service)));}
});
test('llms metadata count, blog, actual service prices and no invented phone',()=>{
 const s=c.llms(r.origin,r.data.regions.length);assert(s.includes(r.data.regions.length.toLocaleString('ko-KR')));assert(s.includes('16개 시·도'));assert(s.includes('세종특별자치시'));assert(s.includes(identity.blogUrl));assert(s.includes('050-7878-1196'));assert(s.includes('블로그 전용 상담전화: 070-4506-9113'));assert.equal(price.minimums.sink,70000);
 let actual='';api({query:{kind:'llms'}},{setHeader(){},end(v){actual=v;}});assert.equal(actual,s);
});
console.log('REGIONS',r.data.regions.length,'SERVICES',r.sitemapGroups().services.length,'CASES',r.sitemapGroups().cases.length);

test('audit pages are linked, use valid canonicals and structured data, and preserve privacy preference',()=>{
 const template=r.getTemplate();
 const render=route=>c.render(route,{template,services:r.services,origin:r.origin});
 for(const route of ['/contact','/faq','/privacy']){
  const h=render(route);assert(h,route);assert(h.includes('rel="canonical" href="'+r.origin+route+'"'));
  assert(template.includes('href="'+route+'"'));assert(r.sitemapGroups().core.includes(route));
  assert(c.llms(r.origin,r.data.regions.length).includes(r.origin+route));
  const biz=schema(h).find(v=>v['@id']===identity.businessId);
  assert.equal(biz.logo,r.origin+'/images/baegwan1-share-logo.jpg');assert(!biz.address);assert(!biz.taxID);
  const rw=require('../vercel.json').rewrites.find(v=>v.source===route);assert(rw);assert(rw.destination.endsWith('contentPath='+route.slice(1)));
 }
 const faq=render('/faq');const questions=schema(faq).find(v=>v['@type']==='FAQPage').mainEntity;
 assert.equal(questions.length,50);for(const q of questions){assert(faq.includes(q.name));assert(faq.includes(q.acceptedAnswer.text));}
 const contact=render('/contact');assert(contact.includes('tel:07045069113'));assert(contact.includes('tel:05078781196'));assert(contact.includes('https://open.kakao.com/o/sn91CIXi'));
 const policy=render('/privacy');assert(policy.includes('작업·상담 종료 및 사후처리 완료 후'));assert(policy.includes('외부 협력업체에 제공하지 않습니다'));assert(policy.includes('개인정보처리방침'));
 for(const route of ['/guide/sink-grease','/workcases/case-235','/workcases/photo-01']){
  const h=render(route);assert(h.includes('작성: <a href="/about">배관1번가 운영팀'));assert.equal(schema(h).find(v=>v['@type']==='Article').author.name,'배관1번가 운영팀');
 }
 assert(r.render(r.regions.get(keys[0]),'drain').includes('href="/privacy"'));
});

test('all 50 answers agree on homepage, FAQ route, JSON-LD and AI text; local pages keep their own questions',()=>{
 const faq=require('../lib/faq.cjs');
 const home=r.getTemplate();
 let page='',llms='';
 api({query:{kind:'content',contentPath:'faq'}},{setHeader(){},end(text){page=text;}});
 api({query:{kind:'llms'}},{setHeader(){},end(text){llms=text;}});
 assert.equal(faq.entries.length,50);
 assert.equal(new Set(faq.entries.map(item=>item.question)).size,50);
 assert.equal(new Set(faq.entries.map(item=>item.answer)).size,50);
 assert.equal(faq.syncHome(home),home,'Run node lib/faq.cjs to refresh index.html');
 const routes=new Set(r.sitemapGroups().core);
 for(const item of faq.entries){
  assert(item.answer.length>40 && item.question.endsWith('?'));
  assert(llms.includes('- Q. '+item.question+'\n  A. '+item.answer));
  if(item.url?.startsWith('/')){
   const [path,hash]=item.url.split('#');assert(routes.has(path),path);
   if(hash)assert(home.includes('id="'+hash+'"'));
  }
 }
 assert.equal((llms.match(/^- Q\. /gm)||[]).length,50);
 for(const html of [home,page]){
  const pages=schema(html).filter(obj=>obj['@type']==='FAQPage');
  assert.equal(pages.length,1);assert.deepEqual(pages[0].mainEntity,faq.mainEntity);
  const visible=[...html.matchAll(/<details data-category="([^"]+)"><summary>([^<]+)<\/summary><p>([^<]+)<\/p>/g)];
  assert.equal(visible.length,50);
  visible.forEach(([,key,q,a],index)=>{
   assert.equal(key,faq.entries[index].topic);
   assert.equal(q,pages[0].mainEntity[index].name);
   assert.equal(a,pages[0].mainEntity[index].acceptedAnswer.text);
  });
  assert.equal((html.match(/<button type="button" data-topic=/g)||[]).length,faq.groups.length+1);
  assert(html.includes('src="/faq-v1.js"') && html.includes('href="/faq-v1.css"'));
 }
 assert(page.includes('data-start="all"'));assert(home.includes('data-start="visit"'));
 for(const key of keys){
  const html=r.render(r.regions.get(key),'sink');
  assert(!html.includes('data-category=') && !html.includes('faq-v1.js'));
  const local=schema(html).filter(obj=>obj['@type']==='FAQPage');
  assert.equal(local.length,1);assert(local[0].mainEntity.length>0 && local[0].mainEntity.length<50);
  assert(html.includes('href="/faq"'));
 }
});
