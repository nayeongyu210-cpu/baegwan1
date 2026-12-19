'use strict';
// node tests/audit-local-records.cjs [--full]
// Every run covers all detail pages. --full also renders every region/service pair.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');
const pages = require('../lib/region-pages.cjs');
const content = require('../lib/content-pages.cjs');
const photos = require('../lib/work-photos.cjs');
const reviews = require('../lib/review-markup.cjs');
const full = process.argv.includes('--full');
const services = ['', ...Object.keys(pages.services)];
const detailPaths = new Set(content.paths.cases);
const checkedScripts = new Set();
const stats = { regionalPages: 0, pagesWithCases: 0, pagesWithProfiles: 0, pagesWithExcerpts: 0, casePages: 0 };

function sample() {
  const keys = new Set([
    'seoul', 'seoul/강남구', 'seoul/강남구/개포동', 'seoul/강남구/개포1동',
    'gyeonggi/광주시', 'gyeonggi/화성시-동탄구/여울동', 'gyeonggi/고양시',
    'jeonnam-gwangju', 'jeonnam-gwangju/북구/문흥동', 'jeonnam-gwangju/목포시',
    'busan/북구/화명2동', 'chungnam/천안시-서북구/신불당', 'chungnam/아산시/배방신도시'
  ]);
  for (const service of services) {
    const record = photos.regionalCases.find(p => p.service === service);
    if (record) keys.add(record.regionKey);
  }
  return Array.from(keys, key => {
    assert(pages.regions.has(key), key);
    return pages.regions.get(key);
  });
}

// Parse, never execute, the scripts referenced by each page. Remote code is out of scope.
function auditDocument(html, route) {
  assert(html && html.includes('rel="canonical" href="' + pages.origin + route + '"'), 'Missing canonical');
  const json = [];
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const src = attrs.match(/\bsrc="([^"]+)"/)?.[1];
    if (src) {
      if (!src.startsWith('/') || src.startsWith('//') || checkedScripts.has(src)) continue;
      const filename = path.join(__dirname, '..', src.split('?')[0]);
      new Script(fs.readFileSync(filename, 'utf8'), { filename });
      checkedScripts.add(src);
    } else if (/type="application\/(?:ld\+)?json"/.test(attrs)) {
      json.push({ id: attrs.match(/\bid="([^"]+)"/)?.[1], value: JSON.parse(body) });
    } else {
      new Script(body, { filename: route });
    }
  }
  assert(json.length > 0, 'Missing structured data');
  return json;
}

function auditCases(html, region, service) {
  const local = photos.select(region.key, service);
  const selected = photos.gallery(region.key, service);
  assert.equal(selected.length,6,'Expected six cards');
  assert.deepEqual(selected.slice(0,local.length),local,'Local records must come first');
  assert.equal(new Set(selected.map(item=>item.image)).size,6,'Duplicate pictures');
  const ids = Array.from(html.matchAll(/\bdata-photo-id="([^"]+)"/g), m => m[1]);
  assert.deepEqual(ids, selected.map(p => p.id), 'Wrong case list or order');
  assert.equal(new Set(ids).size, ids.length, 'Duplicate case');
  const cases = html.match(/<section id="cases"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert(cases, 'Missing case section');
  assert(html.includes('href="#cases">작업사진')&&html.includes('href="/workcases/previous"'),'Gallery navigation');
  assert.equal((cases.match(/data-case-scope="local"/g)||[]).length,local.length,'Wrong local count');
  assert.equal((cases.match(/data-case-scope="company"/g)||[]).length,6-local.length,'Wrong company count');
  assert.equal(cases.includes('id="company-photo-heading">배관1번가 작업사진'),local.length<6);
  const areas = [...cases.matchAll(/class="work-area area-(site|choice)"[^>]*><span>작업지역<\/span><strong>([^<]+)<\/strong>/g)];
  assert.equal(areas.length, 6, 'One location for each card');
  assert.equal(cases.includes('배관1번가 지역 실적'),local.length>0);
  assert.equal(cases.includes('작업지역은 현재 선택한 지역입니다.'),local.length<6);
  assert.equal((cases.match(/href="#region" class="work-area area-choice"/g)||[]).length,6-local.length);
  if(local.length<6)assert(html.includes('id="region"'));
  for(const [index, [,kind,label]] of areas.entries()){
    const job=selected[index];
    assert.equal(kind,job.regionKey?'site':'choice');
    assert.equal(label,photos.workArea(job.regionKey?pages.regions.get(job.regionKey):region));
    assert(!/직할|undefined|세종 세종시/.test(label),label);
    if(region.kind==='town'||region.kind==='life')assert(label.includes(region.name),label);
  }
  assert(!/참고|예시/.test(cases),'Unexpected placeholder copy');
  const caseLinks = new Set(Array.from(cases.matchAll(/href="\/workcases\/([^"]+)"/g), m => m[1]));
  assert.deepEqual(caseLinks, new Set(ids), 'Case links do not match visible records');
  for (const id of ids) {
    const item = photos.byId.get(id);
    const source = pages.regions.get(item?.regionKey);
    assert(item && detailPaths.has('/workcases/' + id), 'Unknown case ' + id);
    assert(cases.includes('data-photo-id="' + id + '"'), 'Case outside #cases');
    assert(photos.images(item).some(src => cases.includes('src="' + src + '"')), 'Missing image ' + id);
    if(!item.regionKey){
      assert(photos.photos.includes(item)&&!item.fullRegion&&!item.shortLoc);
      assert(cases.includes('data-photo-id="'+id+'" data-case-scope="company"'));
      if(service && item.service!==service)assert(service==='thaw'&&['photo-12','photo-19'].includes(id));
      continue;
    }
    assert(source && cases.includes('data-photo-id="'+id+'" data-case-scope="local"'));
    if (service) assert.equal(item.service, service, id);
    if (region.kind === 'town' || region.kind === 'life') {
      assert.equal(item.regionKey, region.key, id);
    } else {
      assert.equal(source.province, region.province, id);
      if (region.kind === 'city') assert(source.city === region.city || source.city.startsWith(region.city + ' '), id);
    }
  }
  if (ids.length) stats.pagesWithCases++;
}

function auditProfiles(html, json, region, service, urls) {
  const section = html.match(/<section id="reviews"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
  assert.equal(Boolean(section),Boolean(urls.size),'Empty or missing profile section');
  assert.equal(html.includes('href="#reviews"'),Boolean(urls.size),'Wrong profile navigation');
  assert(!/<[^>]*\s(?:hidden\b|aria-hidden="true")/.test(section), 'Hidden profile or review');
  const profileLinks = value => new Set(Array.from(
    value.matchAll(/href="(https:\/\/(?:www\.)?daangn\.com\/kr\/local-profile\/[^"]+)"/g), m => m[1]));
  assert.deepEqual(profileLinks(section), urls, 'Wrong visible profiles');
  assert.deepEqual(profileLinks(html), urls, 'Unexpected Daangn profile outside #reviews');
  const schemas = json.filter(v => v.id === 'profile-links-schema');
  assert.equal(schemas.length, urls.size ? 1 : 0, 'Wrong profile schema count');
  if (urls.size) {
    const list = schemas[0].value;
    assert.equal(list.numberOfItems, urls.size);
    assert.deepEqual(new Set(list.itemListElement.map(v => v.item.url)), urls);
    stats.pagesWithProfiles++;
  }
  const quotes = value => value.match(/<blockquote\b[^>]*>[\s\S]*?<\/blockquote>/g) || [];
  const expected = urls.size ? reviews.excerptsHtml(reviews.matching(region), region, service) : '';
  assert.deepEqual(quotes(section), quotes(expected), 'Wrong regional or service review');
  if (expected) stats.pagesWithExcerpts++;
}

function auditRegion(region, service, route, urls) {
  const parsed = pages.parseRoute(route.slice('/regions/'.length));
  assert.equal(parsed?.region?.key, region.key);
  assert.equal(parsed.service, service);
  const html = pages.render(region, service);
  const json = auditDocument(html, route);
  assert.equal(html.split(' id="cases"').length, 2, 'Expected one #cases');
  assert.equal(html.split(' id="reviews"').length, urls.size ? 2 : 1, 'Wrong #reviews count');
  const leftover = html.match(/\sid="(?:reviewTrack|reviewMarquee|intakeRows|home-review-selection|regional-review-selection|profile-filter-results)"|class="(?:review-totals|review surface|review-set|profile-filters)"|src="\/profile-selector\.js/);
  assert(!leftover, 'Unexpected home markup ' + leftover?.[0]);
  auditCases(html, region, service);
  auditProfiles(html, json, region, service, urls);
  stats.regionalPages++;
}

function auditDetail(route) {
  const html = content.render(route, { template: pages.getTemplate(), origin: pages.origin, services: pages.services });
  const json = auditDocument(html, route);
  const item = photos.byId.get(route.split('/').at(-1));
  const type = item ? "Article" : "ImageGallery";
  assert(json.some(v => v.value["@type"] === type), "Missing " + type + " schema");
  if (item) {
    const expected = photos.images(item);
    const actual = Array.from(html.matchAll(/<img\b[^>]*\bsrc="(\/images\/(?:regional-cases|worksets)\/[^"]+)"/g), m => m[1]);
    assert.deepEqual(actual, expected, 'Wrong detail images');
    if (item.workDate) assert(html.includes('datetime="' + item.workDate + '"'), 'Missing work date');
  }
  stats.casePages++;
}

function check(route, callback) {
  try { callback(); }
  catch (error) { console.error('FAIL', decodeURIComponent(route)); throw error; }
}

assert.equal(detailPaths.size, content.paths.cases.length, 'Duplicate case routes');
for (const route of detailPaths) check(route, () => auditDetail(route));
const regions = full ? pages.data.regions : sample();
for (const region of regions) {
  const urls = new Set(reviews.matching(region).map(p => p.url));
  for (const service of services) {
    const route = pages.urlPath(region, service);
    check(route, () => auditRegion(region, service, route, urls));
  }
  if (full && stats.regionalPages % 4000 === 0) console.log('Checked', stats.regionalPages, 'regional pages');
}
assert.equal(stats.regionalPages, regions.length * services.length);
console.log('PASS', full ? 'full' : 'sample', JSON.stringify(stats));
