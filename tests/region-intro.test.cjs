'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const pages = require('../lib/region-pages.cjs');
const work = require('../lib/work-photos.cjs');
const intro = require('../lib/region-intro.cjs');
const address = require('../lib/intro-location.cjs');
const recorded = require('../lib/intro-records.cjs');
const region = key => pages.regions.get(key);

test('town and service intros only feature records within the exact scope', () => {
  const suyu = region('seoul/강북구/수유동');
  const sinlim = region('seoul/관악구/신림동');
  assert.match(intro(suyu,'').body, /주 오수관.*고압수/);
  assert.match(intro(sinlim,'').body, /음식점 싱크대.*수세미/);
  assert.doesNotMatch(intro(suyu,'drain').body, /주 오수관|작업 사례 · /);
  assert.doesNotMatch(intro(region('seoul/강북구/수유1동'),'').body, /주 오수관|작업 사례 · /);
  assert.doesNotMatch(intro(region('seoul/강동구/천호동'),'').body, /작업 사례 · /);
  const [job] = work.select(suyu.key);
  assert.ok(recorded(job));
  for(const field of ['service','cause','action']) {
    assert.equal(recorded({...job,[field]:'unknown'}),undefined);
  }
});

test('legal and administrative names remain distinct, including 홍제제1동', () => {
  const text = key => address(region(key)).detail;
  assert.match(text('seoul/강북구/번1동'),/번동.*번2동/);
  assert.match(text('seoul/서대문구/홍제1동'),/홍제동/);
  assert.doesNotMatch(text('seoul/서대문구/홍제1동'),/홍제제/);
  assert.match(text('seoul/강북구/수유동'),/수유1동·수유2동·수유3동/);
  assert.match(text('chungnam/천안시-서북구/신불당'),/불당동/);
  assert.match(text('gyeonggi'),/수원시·성남시/);
});

test('generated intros are complete, and reported jobs refer to matching records', () => {
  const groups=pages.sitemapGroups();
  for (const path of [...groups.regions,...groups.services]) {
    const {region:r,service:s}=pages.parseRoute(path.slice('/regions/'.length));
    const result=intro(r,s,pages.services[s]?.short);
    for(const field of ['hero','body','summary']) {
      assert.ok(result[field]?.trim(),decodeURI(path));
      assert.doesNotMatch(result[field],/undefined|null|\[object Object\]|�/,decodeURI(path));
    }
    const job=work.select(r.key,s).find(c=>recorded(c));
    assert.equal(result.body.includes('작업 사례 · '),!!job,path);
    if(job) {
      if(s) assert.equal(job.service,s);
      if(r.kind==='town'||r.kind==='life') assert.equal(job.regionKey,r.key);
      assert.ok(result.body.includes(recorded(job).note),path);
    }
  }
});

test('published service heading, search title and canonical are independent of the introduction', () => {
  const key='seoul/강북구/수유동';
  const html=pages.render(region(key),'drain');
  assert.ok(html.includes('<title>수유동 하수구막힘 뚫는 업체 | 5만원부터·24시 출장 배관1번가</title>'));
  assert.ok(html.includes('rel="canonical" href="'+pages.origin+encodeURI('/regions/'+key+'/drain')+'"'));
  assert.ok(html.includes('<h1>수유(수유동) 하수구 막힘, <br><em>365일 24시 출동, 배관1번가</em></h1>'));
  assert.match(html,/<p class="hero-sub">수유동 빌라에서/);
  assert.match(html,/<section id="local-coverage"[^>]*>.*?관리실이나 집주인/s);
});
