'use strict';
const work=require('./work-photos.cjs');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const provinces={
 seoul:'서울',gyeonggi:'경기',incheon:'인천',gangwon:'강원',daejeon:'대전',sejong:'세종',chungbuk:'충북',chungnam:'충남',
 busan:'부산',daegu:'대구',ulsan:'울산',gyeongbuk:'경북',gyeongnam:'경남',gwangju:'광주',jeonbuk:'전북',jeonnam:'전남'
};
function areaId(key,place){
 if(key!=='jeonnam-gwangju')return key;
 if(place==='전남·광주')return 'jeonnam';
 return /^광주(?: |$)/.test(place)?'gwangju':'jeonnam';
}
const groups=new Map(Object.entries(provinces).map(([id,name])=>[id,{id,name,parts:new Map()}]));
const services={id:'by-service',name:'증상별',parts:new Map()};
const compare=new Intl.Collator('ko-KR',{numeric:true}).compare;
const byDate=(a,b)=>b.workDate.localeCompare(a.workDate)||compare(a.id,b.id);
for(const p of work.regionalCases){
 const group=groups.get(areaId(p.provinceKey,p.fullRegion));
 const city=p.cityKey.split('/')[1];
 if(!group.parts.has(city))group.parts.set(city,{id:group.id+'-'+city,name:city.replaceAll('-',' '),items:[]});
 group.parts.get(city).items.push(p);
}
for(const group of groups.values()){
 group.parts=new Map([...group.parts].sort(([a],[b])=>compare(a,b)));
 for(const part of group.parts.values())part.items.sort(byDate);
}
for(const [key,name] of Object.entries(work.labels)){
 const items=work.photos.filter(p=>p.service===key).sort(byDate);
 if(items.length)services.parts.set(key,{id:'by-service-'+key,name,items});
}
const areas=[...groups.values()].filter(g=>g.parts.size);
function hrefForRegion(region){
 const [province,city]=region.key.split('/');
 if(province==='jeonnam-gwangju'&&!city)return '/workcases';
 const group=groups.get(areaId(province,region.shortProvince));
 if(!group?.parts.size)return '/workcases';
 // When a living-area URL uses a city instead of its district, prefer the
 // district only when all the associated towns agree on it.
 const districts=new Set((region.officialKeys||[]).map(key=>key.split('/')[1]));
 const [district]=districts;
 const part=group.parts.get(city) || (region.kind==='life' && province==='sejong' ? group.parts.get('세종시')
  : districts.size===1 && district.startsWith(city+'-') ? group.parts.get(district) : null);
 return '/workcases#'+encodeURIComponent(part?.id||group.id);
}
function hrefForJob(p){
 if(!p.regionKey)return '/workcases#'+(services.parts.get(p.service)?.id||services.id);
 return hrefForRegion({key:p.regionKey,shortProvince:p.fullRegion});
}
function place(p){
 return p.fullRegion?.replace(/^전남·광주 /,'전남 ').replace(/^세종 (?:세종시 )?/,'세종시 ')||'';
}
function photo(p,part,first){
 const where=place(p),name=where||'배관1번가 작업사진';
 const subject=work.labels[p.service]+' · '+p.building;
 const date=p.workDate?'<time datetime="'+esc(p.workDate)+'">'+esc(p.workDate.replaceAll('-','.'))+'</time>':'';
 return '<article class="archive-photo" data-photo-id="'+esc(p.id)+'" data-part="'+esc(part.id)+'"'+(first?' id="'+esc(part.id)+'"':'')+'>'+
  '<a href="/workcases/'+esc(p.id)+'"><img src="'+esc(work.images(p)[0])+'" alt="'+esc([where,subject,p.cause].filter(Boolean).join(' '))+'" loading="lazy" decoding="async">'+
  '<div class="archive-copy"><div class="archive-meta"><strong>'+esc(name)+'</strong>'+date+'</div>'+
  '<h3>'+esc(subject)+'</h3><p>'+esc(p.cause)+'</p><span>작업 과정 보기 →</span></div></a></article>';
}
const link=(id,name)=>'<a href="#'+encodeURIComponent(id)+'">'+esc(name)+'</a>';
function panel(group){
 const general=group===services;
 const parts=[...group.parts.values()];
 return '<section class="archive-panel" id="'+group.id+'"><h2>'+esc(group.name)+(general?' 작업사진':' 작업사례')+'</h2>'+
  '<nav class="archive-parts" aria-label="'+esc(group.name)+(general?' 서비스':' 시·군·구')+' 선택">'+link(group.id,'전체')+parts.map(p=>link(p.id,p.name)).join('')+'</nav>'+
  '<div class="archive-grid">'+parts.map(part=>part.items.map((p,i)=>photo(p,part,i===0)).join('')).join('')+'</div>'+
  '<a class="archive-back" href="#archive-choice">↑ 지역 다시 선택</a></section>';
}
function render(){
 return '<div class="work-archive" id="work-archive"><div id="archive-choice">'+
  '<div class="archive-title"><h2>지역 선택</h2><label class="archive-search" hidden><span>지역 검색</span><input type="search" autocomplete="off" placeholder="시·군·구 또는 동네 입력" aria-label="시·군·구 또는 동네 검색"></label></div>'+
  '<nav class="archive-areas" aria-label="시·도 선택">'+areas.map(g=>link(g.id,g.name)).join('')+'</nav>'+
  '<nav class="archive-links" aria-label="다른 작업사진">'+link(services.id,'증상별 작업사진')+'<a href="/workcases/previous">기존 작업사례 →</a></nav></div>'+
  '<p class="archive-empty" role="status" hidden>해당 지역에 등록된 작업사례가 없습니다. 시·군·구 이름으로 다시 검색해 주세요.</p>'+
  [...areas,services].map(panel).join('')+'</div>';
}
function llms(origin){
 return areas.map(g=>'### ['+g.name+' 작업사례]('+origin+'/workcases#'+g.id+')\n'+
  [...g.parts.values()].flatMap(part=>part.items).sort(byDate).slice(0,4).map(p=>
    '- '+place(p)+' ('+work.labels[p.service]+'): '+origin+'/workcases/'+p.id+' | 지역 안내: '+origin+'/regions/'+p.regionKey).join('\n')).join('\n\n');
}
module.exports={render,llms,hrefForRegion,hrefForJob};
