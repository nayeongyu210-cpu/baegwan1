const photos=require('./work-photo-data.json');
const regionalCases=require('./regional-workcases.json');
const allPhotos=[...regionalCases,...photos];
const byId=new Map(allPhotos.map(p=>[p.id,p]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hash(s){let h=2166136261;for(const c of s){h=Math.imul(h^c.codePointAt(0),16777619)}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return (h^(h>>>16))>>>0;}
function scope(p,key){
 const parts=String(key||'').split('/').filter(Boolean);
 if(!p.regionKey)return 'general';
 if(p.regionKey===key||p.regionKey.startsWith(key+'/'))return 'local';
 if(parts.length>=3&&p.cityKey===parts.slice(0,2).join('/'))return 'city';
 if(parts[0]&&p.provinceKey===parts[0])return 'province';
 return 'other';
}
function select(key,service='',count=6){
 const sortTier=arr=>[...arr].sort((a,b)=>{
  const sa=service&&a.service===service?0:1, sb=service&&b.service===service?0:1;
  if(sa!==sb)return sa-sb;
  return String(b.workDate||'').localeCompare(String(a.workDate||''))||hash(key+':'+a.id)-hash(key+':'+b.id);
 });
 const picked=[];
 const seen=new Set();
 const addFrom=arr=>{
  for(const p of sortTier(arr)){
   if(picked.length>=count)break;
   if(seen.has(p.id))continue;
   seen.add(p.id);
   picked.push(p);
  }
 };
 for(const tier of ['local','city','province'])addFrom(regionalCases.filter(p=>scope(p,key)===tier));
 const fallbackPool=service?photos.filter(p=>p.service===service):photos;
 addFrom(fallbackPool);
 if(picked.length<count)addFrom(photos);
 return picked.slice(0,count);
}
function selectByService(service,count=6){
 const exact=allPhotos.filter(p=>p.service===service);
 return exact.slice(0,count);
}
const labels={toilet:'변기막힘',sink:'싱크대막힘',drain:'하수구·배수구 막힘',jetting:'배관 고압세척',leak:'누수탐지',repair:'배관·부속 수리',thaw:'동파 해빙'};
function prefix(p,location){
 const loc=p.fullRegion||'';
 return (loc?loc+' ':'')+(labels[p.service]||'배관 작업');
}
function title(p,location=''){return prefix(p,location)+' | '+p.building+' · '+p.cause;}
function workDate(p){return p.workDate?'<div class="case-date">작업일 <time datetime="'+esc(p.workDate)+'">'+esc(p.workDate.replaceAll('-','.'))+'</time></div>':'';}
function card(p,{location='',regionKey='',link=true,showDate=true}={}){
 const isRegional=Boolean(p.regionKey);
 const href='/workcases/'+p.id;
 const cardLoc=isRegional?p.shortLoc||p.fullRegion:'';
 const caseScope=regionKey?scope(p,regionKey):'';
 const scopeLabel=({local:'해당 지역 작업사례',city:'같은 시·구의 다른 동 작업사례',province:'같은 시·도 다른 지역 작업사례',other:'다른 지역 작업사례',general:'지역 미특정 작업 참고사진'})[caseScope]||'';
 const heading=prefix(p,cardLoc)+' | '+p.building+' · '+p.cause;
 const altText=(p.fullRegion?p.fullRegion+' ':'')+p.building+' '+p.cause+' · '+p.action+' · '+p.result;
 return '<article class="case surface" data-photo-id="'+p.id+'" data-case-scope="'+esc(caseScope)+'"><figure class="case-collage">'+(link?'<a href="'+esc(href)+'" aria-label="'+esc(heading)+' 상세 보기">':'')+'<img src="'+p.image+'" alt="'+esc(altText)+'" loading="lazy" decoding="async">'+(link?'</a>':'')+'</figure><div class="case-body">'+(showDate?workDate(p):'')+'<h3>'+(link?'<a href="'+esc(href)+'" style="color:inherit;text-decoration:none">'+esc(heading)+'</a>':esc(heading))+'</h3>'+(scopeLabel?'<p>'+esc(scopeLabel)+'</p>':'')+(p.fullRegion?'<p>'+esc(p.fullRegion)+' 현장 작업사례</p>':(scopeLabel?'':'<p>지역 미특정 작업 참고사진</p>'))+'<p>'+esc(p.action+' · '+p.result)+'</p>'+(link?'<a class="case-photo-link" href="'+esc(href)+'">작업 과정 자세히 보기</a>':'')+'</div></article>';
}
function details(p,location=''){
 const loc=p.fullRegion||'';
 const regionUrl=p.regionKey?'/regions/'+p.regionKey.split('/').map(encodeURIComponent).join('/'):'';
 const context=loc?'<p><strong>출동·작업 지역</strong> '+(regionUrl?'<a href="'+esc(regionUrl)+'">'+esc(loc)+' 배관 안내 바로가기</a>':esc(loc))+'</p>':'';
 const steps=[
  ['01','발생 증상',(loc?loc+' ':'')+p.building+' 현장에서 '+p.cause+' 증상으로 긴급 출동 요청이 접수되었습니다.'],
  ['02','확인 원인',p.cause+'. 가까운 트랩·부속 문제인지 내부 배관·공용관 문제인지 현장 장비로 정확히 진단했습니다.'],
  ['03','작업 과정',p.action+'. 작업 전 필요한 범위와 비용을 먼저 안내하고 고객 동의 후 안전하게 시공했습니다.'],
  ['04','완료 확인',p.result+'. 배수 작업은 대량 통수·역류 여부를, 누수·부속 작업은 압력·물샘 여부를 끝까지 확인했습니다.']
 ];
 const stepHtml='<div class="step-grid-4">'+steps.map(([num,hd,txt])=>'<article class="step-card"><span class="step-badge">'+num+'</span><h3>'+esc(hd)+'</h3><p>'+esc(txt)+'</p></article>').join('')+'</div>';
 return workDate(p)+'<section class="content-section case-detail">'+card(p,{link:false,location:loc,showDate:false})+'</section><section class="content-section"><h2>현장 진단 및 4단계 해결 과정</h2>'+context+'<p><strong>공간 유형</strong> '+esc(p.building)+'</p>'+stepHtml+'</section><section class="content-section"><h2>현장 작업 기록 요약</h2><p>'+esc(p.workSummary||p.action+' · '+p.result)+'</p></section>';
}

module.exports={photos,regionalCases,allPhotos,byId,scope,select,selectByService,title,card,details,labels};
