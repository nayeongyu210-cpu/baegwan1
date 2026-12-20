'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const pages=require('../lib/region-pages.cjs');
const {buildIndex}=require('../lib/area-aliases.cjs');
const api=require('../api/region.js');

const encodeKey=key=>key.split('/').map(encodeURIComponent).join('/');
function request(query){
 const response={statusCode:200,headers:{},
  setHeader(name,value){this.headers[name.toLowerCase()]=value;},
  end(body){this.body=body;}
 };
 api({query},response);
 return response;
}

test('all catalog names and existing living areas have their own unique sitemap URL',()=>{
 const index=buildIndex(pages.data.regions);
 assert.deepEqual(index.missingScopes,[]);
 const keys=new Set(pages.data.regions.filter(r=>r.kind==='life').map(r=>r.key));
 for(const {parentKey,names} of index.records){
  for(const name of names) keys.add(parentKey+'/'+name);
 }
 const xml=request({kind:'sitemap',section:'regions'}).body;
 const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 const listed=new Set(urls);
 assert.equal(listed.size,urls.length);
 for(const key of keys){
  const path=encodeKey(key);
  const route=pages.parseRoute(path);
  assert.equal(route?.region?.key,key,key);
  assert.ok(!route.redirect,key);
  assert.ok(listed.has(pages.origin+'/regions/'+path),key);
 }
});

test('living areas, namesakes and numbered towns respond directly with self-canonicals',()=>{
 const living=[
  'seoul/강남구/압구정 로데오','seoul/강남구/압구정로데오',
  'gyeonggi/화성시/동탄신도시','gyeonggi/화성시-동탄구/동탄신도시',
  'gyeonggi/화성시-동탄구/동탄2신도시','incheon/연수구/송도국제도시',
  'sejong/세종 행복도시','sejong/1생활권','chungnam/천안아산','chungnam/천안시-서북구/신불당',
  'daejeon/서구/도안신도시','daejeon/유성구/도안신도시','chungbuk/청주시-청원구/오창신도시',
  'busan/기장군/정관신도시','ulsan/중구/울산혁신도시','daegu/수성구/시지',
  'gyeongbuk/구미시/산동 확장단지','gyeongnam/양산시/물금신도시',
  'jeonnam-gwangju/서구/상무지구','jeonbuk/전주시-덕진구/에코시티','gangwon/원주시/원주기업도시'
 ];
 const towns=['gyeonggi/화성시-동탄구/동탄1동','gyeonggi/화성시-동탄구/동탄2동',
  'incheon/연수구/송도1동','jeonbuk/전주시-완산구/효자동','seoul/강남구/논현동'];
 for(const [kind,keys] of [['life',living],['town',towns]]){
  for(const key of keys){
   const region=pages.regions.get(key);
   assert.equal(region?.kind,kind,key);
   const path=encodeKey(key);
   const {statusCode,headers,body}=request({path});
   assert.equal(statusCode,200,key);
   assert.equal(headers.location,undefined,key);
   const canonicals=[...body.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]);
   assert.deepEqual(canonicals,[pages.origin+'/regions/'+path],key);
   assert.ok(body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].includes(region.name),key);
  }
 }
});

test('invalid parent areas do not redirect to a namesake elsewhere',()=>{
 for(const key of ['seoul/강남구/동탄신도시','gyeonggi/화성시-동탄구/정관신도시','sejong/송도국제도시']){
  const {statusCode,headers}=request({path:encodeKey(key)});
  assert.equal(statusCode,404,key);
  assert.equal(headers.location,undefined,key);
 }
});

test('every living area is selectable and linked in the directory, with six photos and no borrowed work',()=>{
 const directory=pages.directory().split('id="living-areas"')[1].split('</section>')[0];
 const links=new Set([...directory.matchAll(/href="([^"]+)"/g)].map(match=>match[1]));
 const servicePages=new Set(pages.sitemapGroups().services);
 for(const region of pages.data.regions.filter(r=>r.kind==='life')){
  const {key,province,city,name}=region;
  const path=pages.urlPath(region);
  assert.ok(city && city!=='(직할)',key);
  assert.ok(pages.selector[province][city].includes(name),key);
  assert.equal(JSON.parse(request({kind:'resolve',province,city,dong:name}).body).url,path,key);
  assert.ok(links.has(path),key);
  const body=request({path:encodeKey(key)}).body;
  const photos=body.split('<section id="cases"')[1].split('</section>')[0];
  assert.equal(new Set([...photos.matchAll(/data-photo-id="([^"]+)"/g)].map(v=>v[1])).size,6,key);
  const linkedTowns=region.officialKeys || [];
  if(linkedTowns.length)assert.ok(linkedTowns.some(k=>body.includes('href="/regions/'+encodeKey(k)+'"')),key);
  if(region.parentKey==='sejong'){
   assert.equal(city,'세종시');
   assert.ok(!servicePages.has(path+'/leak'),key);
  }
 }
});

test('prior Jemulpo aliases go directly to Michuhol and distinct Jemulpo areas are listed',()=>{
 for(const name of ['주안','도화지구','용현학익지구','시티오씨엘']){
  const old='incheon/제물포구/'+name;
  const actual='incheon/미추홀구/'+name;
  const response=request({path:encodeKey(old)});
  assert.equal(response.statusCode,308);
  assert.equal(response.headers.location,'/regions/'+encodeKey(actual));
  assert.equal(pages.regions.get(actual)?.kind,'life');
  assert.equal(pages.regions.has(old),false);
 }
 for(const name of ['월미도','차이나타운','송월동 동화마을','신포국제시장']){
  assert.equal(pages.regions.get('incheon/제물포구/'+name)?.kind,'life');
 }
});

test('living areas keep their district archive and offer alternatives for shared names',()=>{
 const archive=require('../lib/workcase-archive.cjs');
 for(const [key,anchor] of [['gyeonggi/화성시/동탄신도시','gyeonggi-화성시-동탄구'],['sejong/1생활권','sejong-세종시']]){
  assert.equal(decodeURIComponent(archive.hrefForRegion(pages.regions.get(key))),'/workcases#'+anchor);
 }
 const wirye=request({path:'seoul/송파구/위례신도시'}).body;
 for(const city of ['하남시','성남시-수정구']){
  assert.ok(wirye.includes('href="/regions/'+encodeKey('gyeonggi/'+city+'/위례신도시')+'"'));
 }
});
