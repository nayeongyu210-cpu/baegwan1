'use strict';
const photos=require('./work-photo-data.json');
const regionalCases=require('./regional-workcases.json');
const records=require('./case-record.cjs');
const allPhotos=[...regionalCases,...photos];
const byId=new Map(allPhotos.map(p=>[p.id,p]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Only roll work up to its own administrative parents. No expansion to sibling
// towns, umbrella neighbourhoods, numbered subdivisions or nearby districts.
function parentKeys(key) {
 const [province,city]=key.split('/');
 const keys=new Set([key,province]);
 if(city){
  keys.add(province+'/'+city);
  const municipality=city.match(/^(.+시)-[^/]+구$/);
  if(municipality) keys.add(province+'/'+municipality[1]);
 }
 return keys;
}
const localByKey=new Map();
for (const item of regionalCases) {
 if (!item.regionKey) continue;
 for (const key of parentKeys(item.regionKey)) {
  if(!localByKey.has(key))localByKey.set(key,[]);
  localByKey.get(key).push(item);
 }
}
for(const items of localByKey.values()){
 items.sort((a,b)=>(b.workDate||'').localeCompare(a.workDate||'')||a.id.localeCompare(b.id));
}
function scope(p,key) {
 if(!p.regionKey)return 'general';
 return parentKeys(p.regionKey).has(key)?'local':'other';
}
function select(key,service='',count=6) {
 const local=localByKey.get(key)||[];
 return (service?local.filter(p=>p.service===service):local).slice(0,count);
}
function selectByService(service,count=6){
 return allPhotos.filter(p=>p.service===service).slice(0,count);
}
const labels={toilet:'변기막힘',sink:'싱크대막힘',drain:'하수구·배수구 막힘',jetting:'배관 고압세척',leak:'누수탐지',repair:'배관·부속 수리',thaw:'동파 해빙'};
// Keep the company library separate from the index of confirmed locations.
const companyPhotos=photos.filter(p=>!p.regionKey&&!p.fullRegion&&!p.shortLoc);
const byService=new Map(Object.keys(labels).map(s=>[s,companyPhotos.filter(p=>p.service===s)]));
function offset(key,size){
 let hash=0;
 for(const c of key)hash=(Math.imul(31,hash)+c.codePointAt(0))>>>0;
 return hash%size;
}
function gallery(key,service=''){
 const rows=select(key,service);
 if(rows.length===6)return rows;
 const used=new Set(rows.map(p=>p.image));
 function take(s,limit){
  const pool=byService.get(s)||[];
  if(!pool.length)return;
  const start=offset(key+'|'+s,pool.length);
  for(let i=0;i<pool.length&&rows.length<6&&limit>0;i++){
   const p=pool[(start+i)%pool.length];
   if(used.has(p.image))continue;
   rows.push(p);
   used.add(p.image);
   limit--;
  }
 }
 if(service){
  take(service,6);
  // Four thaw sets are available. Show additional pipe and meter repairs
  // under their own service names, with no claim of a freeze at either job.
  if(service==='thaw')for(const id of ['photo-12','photo-19']){
   const p=byId.get(id);
   if(rows.length<6&&companyPhotos.includes(p)&&!used.has(p.image)){
    rows.push(p);
    used.add(p.image);
   }
  }
 }else{
  const covered=new Set(rows.map(p=>p.service));
  const extra=['jetting','leak','thaw','repair'];
  const start=offset(key,extra.length);
  const order=['toilet','sink','drain',...extra.slice(start),...extra.slice(0,start)];
  for(const s of order)if(!covered.has(s))take(s,1);
 }
 return rows;
}
// A service-area selector belongs to the page. Only the job record can
// supply a worksite, including when this photo is shown on another page.
function workArea(region){
 const province=region.shortProvince;
 if(province==='세종')return ['세종시',region.kind==='town'||region.kind==='life'?region.name:''].filter(Boolean).join(' ');
 if(region.kind==='province')return region.name;
 return [...new Set([province==='전남·광주'?'전남':province,region.city,region.name].filter(v=>v&&v!=='(직할)'))].join(' ');
}
function areaLabel(name,selector){
 const label='<span>작업지역</span><strong>'+esc(name)+'</strong>';
 return selector?'<a href="#region" class="work-area area-choice" aria-label="작업지역 '+esc(name)+' 변경">'+label+'</a>':
  '<div class="work-area area-site">'+label+'</div>';
}
function companyCard(p,region){
 if(!companyPhotos.includes(p))return '';
 const heading=labels[p.service]+' · '+p.building;
 return '<article class="company-photo surface" data-photo-id="'+esc(p.id)+'" data-case-scope="company">'+
  areaLabel(workArea(region),true)+
  '<a class="company-photo-detail" href="/workcases/'+esc(p.id)+'"><img loading="lazy" decoding="async" src="'+esc(p.image)+'" alt="'+esc(p.building+' '+p.cause)+'">'+
  '<div class="company-photo-copy"><h3>'+esc(heading)+'</h3><p>'+esc(p.cause)+'</p><span>작업 과정 보기 →</span></div></a></article>';
}
function title(p){
 return [p.fullRegion,labels[p.service]||'배관 작업'].filter(Boolean).join(' ')+' | '+p.building+' · '+p.cause;
}
function workDate(p){return p.workDate?'<div class="case-date">작업일 <time datetime="'+esc(p.workDate)+'">'+esc(p.workDate.replaceAll('-','.'))+'</time></div>':'';}
function card(p,{regionKey='',link=true,showDate=true}={}){
 const href='/workcases/'+p.id;
 const heading=title(p);
 const altText=[p.fullRegion,p.building,p.cause].filter(Boolean).join(' ');
 const caseScope=regionKey?scope(p,regionKey):'';
 const photo=records.images(p)[0];
 return '<article class="case surface" data-photo-id="'+esc(p.id)+'" data-case-scope="'+esc(caseScope)+'"><figure class="case-collage">'+(link?'<a href="'+esc(href)+'" aria-label="'+esc(heading)+' 상세 보기">':'')+'<img src="'+esc(photo)+'" alt="'+esc(altText)+'" loading="lazy" decoding="async">'+(link?'</a>':'')+'</figure><div class="case-body">'+(showDate?workDate(p):'')+'<h3>'+(link?'<a href="'+esc(href)+'" style="color:inherit;text-decoration:none">'+esc(heading)+'</a>':esc(heading))+'</h3>'+(p.fullRegion?'':'<p>배관1번가 작업사진 · 지역 미특정</p>')+'<p>'+esc(p.action+' · '+p.result)+'</p>'+(link?'<a class="case-photo-link" href="'+esc(href)+'">작업 과정 자세히 보기</a>':'')+'</div></article>';
}
// A single local job stays in place while the visitor reads the record.
function localRecord(p,key){
 if(scope(p,key)!=='local')return '';
 const href='/workcases/'+p.id;
 const images=records.images(p);
 const figures=images.map(src=>{
  const label=src===p.beforeImage&&p.beforeImage!==p.afterImage?'작업 전':src===p.afterImage&&p.beforeImage!==p.afterImage?'작업 후':'현장 사진';
  return '<figure><img loading="lazy" decoding="async" src="'+esc(src)+'" alt="'+esc([p.fullRegion,p.building,label].join(' '))+'">'+(images.length>1?'<figcaption>'+label+'</figcaption>':'')+'</figure>';
 }).join('');
 return '<article class="local-job surface" data-photo-id="'+esc(p.id)+'" data-case-scope="local">'+
  '<a class="local-job-media" href="'+href+'" aria-label="'+esc(title(p))+' 사진과 작업 기록 보기">'+figures+'</a>'+
  '<div class="local-job-copy">'+areaLabel(p.fullRegion.replace(/^세종 (?:세종시 )?/,'세종시 ').replace(/^전남·광주 /,'전남 '),false)+workDate(p)+'<h3><a href="'+href+'">'+esc(labels[p.service]+' · '+p.building)+'</a></h3>'+
  records.compact(p)+'<a class="record-link" href="'+href+'">작업사진과 상세 기록 보기 →</a></div></article>';
}
module.exports={photos,regionalCases,allPhotos,byId,scope,select,gallery,workArea,companyCard,selectByService,title,card,localRecord,details:records.details,images:records.images,labels};
