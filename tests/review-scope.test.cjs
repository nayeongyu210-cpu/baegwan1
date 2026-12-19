'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const data=require('../lib/region-data.cjs');
require('../lib/dong-overviews.cjs')(data);
const {matching,regionalSection,excerptsHtml}=require('../lib/review-markup.cjs');
const regions=new Map(data.regions.map(r=>[r.key,r]));
function area(key){
 const region=regions.get(key);
 assert.ok(region,key);
 return region;
}

test('each verified profile resolves to exactly one town in the current registry',()=>{
 const towns=data.regions.filter(r=>r.kind==='town');
 const urls=towns.flatMap(r=>matching(r).map(p=>p.url));
 assert.deepEqual(urls.sort(),matching().map(p=>p.url).sort());
 assert.equal(new Set(urls).size,urls.length);
 assert.equal(matching(area('gyeonggi/화성시-동탄구/여울동'))[0].dong,'여울동');
 assert.equal(matching(area('incheon/서해구/청라동'))[0].dong,'청라동');
});

test('province, city and district boundaries keep namesakes separate',()=>{
 const provinces=key=>new Set(matching(area(key)).map(p=>p.provinceKey));
 assert.deepEqual(provinces('jeonnam-gwangju'),new Set(['jeonnam','gwangju']));
 assert.deepEqual(provinces('jeonnam-gwangju/북구'),new Set(['gwangju']));
 assert.deepEqual(provinces('jeonnam-gwangju/목포시'),new Set(['jeonnam']));
 assert.deepEqual(provinces('gyeonggi/광주시'),new Set(['gyeonggi']));
 assert.deepEqual(provinces('busan/북구'),new Set(['busan']));
 const districts=matching(area('gyeonggi/고양시')).map(p=>p.city);
 assert.ok(districts.includes('고양시 덕양구')&&districts.includes('고양시 일산동구'));
 assert.ok(districts.every(c=>c.startsWith('고양시 ')));
});

test('no parent, alternate dong, unverified excerpt or living-area fallback',()=>{
 for(const key of ['seoul/강남구/개포1동','busan/북구/화명2동','chungnam/아산시/배방신도시','chungnam/천안시-서북구/신불당']){
  const region=area(key);
  assert.equal(excerptsHtml(matching(),region),'');
  const {html,schema}=regionalSection(region);
  assert.equal(html,'');
  assert.doesNotMatch(html,/daangn.com|blockquote|review-totals/);
  assert.equal(schema,'');
 }
});

test('only local profile links and relevant verified excerpts are displayed',()=>{
 const region=area('seoul/강남구/개포동');
 const [profile]=matching(region);
 const {html,schema}=regionalSection(region,'toilet');
 assert.match(html,/blockquote.*변기/);
 assert.match(html,/프로필 등록지/);
 assert.ok(html.includes('href="'+profile.url+'"'));
 assert.doesNotMatch(html,/hidden|<select|review-totals/);
 const data=JSON.parse(schema.split('>')[1].split('<')[0]);
 assert.deepEqual(data.itemListElement.map(v=>v.item.url),[profile.url]);
 for(const service of ['sink','leak','jetting','repair','thaw','drain']){
  const scoped=regionalSection(region,service);
  assert.doesNotMatch(scoped.html,/blockquote/);
  assert.ok(scoped.html.includes(profile.url));
 }
});
