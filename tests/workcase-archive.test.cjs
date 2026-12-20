'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const pages=require('../lib/region-pages.cjs');
const content=require('../lib/content-pages.cjs');
const archive=require('../lib/workcase-archive.cjs');
const work=require('../lib/work-photos.cjs');
const render=path=>content.render(path,{template:pages.getTemplate(),origin:pages.origin,services:pages.services});
const html=render('/workcases');
const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
test('archive, service and discovery pages do not report job totals',()=>{
 for(const value of [html,content.llms(pages.origin,pages.regions.size),...content.paths.core.filter(u=>u.startsWith('/service/')).map(render)]){
  assert.doesNotMatch(value,/[0-9][0-9,]*\s*건\b/u);
  assert.doesNotMatch(value,/\d\s*건[\s)\]<]/u);
 }
 assert(!pages.getTemplate().includes('dailyReceptionCount'));
 assert(pages.getTemplate().includes('지역별 작업사례 보기'));
 assert(html.includes('href="/workcases/previous"'));
 assert(html.includes('src="/workcase-archive.js?v=1"'));
});
test('every case is reachable once with correct geography or service, including without JS',()=>{
 assert.equal(ids.length,new Set(ids).size);
 const labels=new Set(),seen=new Set();
 for(const [,key,body] of html.matchAll(/<section class="archive-panel" id="([^"]+)">([\s\S]*?)<\/section>/g)){
  labels.add(key);
  for(const [,id,group,card] of body.matchAll(/<article class="archive-photo" data-photo-id="([^"]+)" data-part="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)){
   assert(!seen.has(id));seen.add(id);
   const p=work.byId.get(id);
   assert(card.includes('href="/workcases/'+id+'"'));
   assert(card.includes('src="'+p.image+'"'));
   assert.equal(decodeURIComponent(archive.hrefForJob(p)),'/workcases#'+group);
   if(!p.regionKey){
    assert.equal(key,'by-service');
    assert.equal(group,'by-service-'+p.service);
   }else{
    const r=pages.regions.get(p.regionKey);
    const prov=p.provinceKey==='jeonnam-gwangju'?(r.shortProvince==='광주'?'gwangju':'jeonnam'):p.provinceKey;
    assert.equal(key,prov);
    assert.equal(group,prov+'-'+r.city.replaceAll(' ','-'));
    assert(card.includes(r.name));
   }
  }
 }
 assert.equal(labels.size,17);
 assert.deepEqual(seen,new Set(work.allPhotos.map(x=>x.id)));
 assert(!html.includes('세종 세종시'));
 assert(!html.includes('전남·광주 '));
});
test('all area and service anchors resolve and do not mix namesakes',()=>{
 const wanted=new Set([...html.matchAll(/href="#([^"]+)"/g)].map(m=>decodeURIComponent(m[1])));
 for(const v of pages.regions.values()){
  const href=archive.hrefForRegion(v);
  if(href.includes('#'))wanted.add(decodeURIComponent(href.split('#')[1]));
 }
 for(const k of wanted)assert(ids.includes(k),k);
 for(const [key,id] of [['gyeonggi/광주시','gyeonggi-광주시'],['jeonnam-gwangju/북구','gwangju-북구'],['jeonnam-gwangju/목포시','jeonnam-목포시'],['seoul/관악구/신림동','seoul-관악구'],['gyeonggi/수원시-팔달구/인계동','gyeonggi-수원시-팔달구']]){
  assert.equal(decodeURIComponent(archive.hrefForRegion(pages.regions.get(key))),'/workcases#'+id);
 }
});
