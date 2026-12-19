'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const record=require('../lib/case-record.cjs');
const work=require('../lib/work-photos.cjs');
const pages=require('../lib/region-pages.cjs');
const content=require('../lib/content-pages.cjs');

test('original collage remains a single, unstaged photo until distinct before and after files exist',()=>{
 const p={image:'/job.jpg',building:'아파트',service:'sink',cause:'기름 고착으로 배수 지연'};
 const html=record.details(p);
 assert.deepEqual(record.images(p),[p.image]);
 assert.deepEqual(record.images({...p,beforeImage:p.image,afterImage:p.image}),[p.image]);
 assert.match(html,/작업 전후 구분 기록 없음/);
 assert.match(html,/작업 시간<\/dt><dd>미기록/);
 assert.match(html,/실제 결제 금액<\/dt><dd>미기록/);
 assert.match(html,/현장 기록상 배수 지연/);
 assert.match(html,/남은 기름/);
 assert.doesNotMatch(html,/만원부터|<figcaption>작업 (전|후)<\/figcaption>/);
});

test('verified values, including free work, take precedence over general advice',()=>{
 const p={image:'/job.jpg',service:'sink',beforeImage:'/pre.jpg',afterImage:'/post.jpg',
   cause:'기름 고착으로 배수 지연',durationMinutes:45,paidAmountKRW:125000,
   equipment:['석션기','내시경'],symptom:'배수구에서 물이 올라와요',action:'통수 확인',prevention:'<개별 안내>'};
 const html=record.details(p);
 assert.deepEqual(record.images(p),['/pre.jpg','/post.jpg']);
 for(const text of ['<figcaption>작업 전','<figcaption>작업 후','45분','125,000원',p.symptom,'석션기 · 내시경','통수 확인','&lt;개별 안내&gt;'])assert(html.includes(text),text);
 assert.doesNotMatch(html,/현장 기록상|남은 기름/);
 assert.match(record.compact({...p,paidAmountKRW:0}),/실제 결제 금액<\/dt><dd>0원/);
 assert.match(record.compact({...p,paidAmountKRW:-1}),/실제 결제 금액<\/dt><dd>미기록/);
});

test('detail pages and cards have the requested fields and local photo paths',()=>{
 const renderArgs={template:pages.getTemplate(),services:pages.services,origin:pages.origin};
 for(const path of content.paths.cases){
  const p=work.byId.get(path.split('/').pop());
  const html=content.render(path,renderArgs);
  for(const label of ['작업 전후 사진','동네와 건물 유형','고객이 문의한 증상','사용 장비와 해결 과정','작업 시간','실제 결제 금액','재발 방지 방법']){
    assert(html.includes(label),path+' '+label);
    if(p?.regionKey)assert(work.localRecord(p,p.regionKey).includes(label),p.id);
  }
  assert.match(html,/실제 막힘 원인|원인과 점검 내용/);
  if(p?.regionKey){
    assert(html.includes(p.fullRegion));
    assert(html.includes(pages.urlPath(pages.regions.get(p.regionKey),p.service)));
    assert.equal(work.localRecord(p,p.regionKey+'/이웃동'),'');
  }
 }
});
