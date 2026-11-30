const photos=require('./work-photo-data.json');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hash(s){let h=2166136261;for(const c of s){h=Math.imul(h^c.codePointAt(0),16777619)}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return (h^(h>>>16))>>>0;}
function select(key,service='',count=6){
 const pool=service?photos.filter(p=>p.service===service):photos;
 return [...pool].sort((a,b)=>hash(key+':'+a.id)-hash(key+':'+b.id)).slice(0,count);
}
function title(p,location=''){return [location,p.building].filter(Boolean).join(' ')+'｜'+p.cause+', '+p.action+' · '+p.result;}
function workDate(p){return p.workDate?'<div class="case-date">작업일 <time datetime="'+esc(p.workDate)+'">'+esc(p.workDate.replaceAll('-','.'))+'</time></div>':'';}
function card(p,{location='',regionKey='',link=true,showDate=true}={}){
 return '<article class="case surface" data-photo-id="'+p.id+'"><figure class="case-collage"><img src="'+p.image+'" alt="'+esc(p.building+' '+p.cause+' · '+p.action+' · '+p.result)+'" loading="lazy" decoding="async"></figure><div class="case-body">'+(showDate?workDate(p):'')+'<h3>'+esc([location,p.building].filter(Boolean).join(' ')+'｜'+p.cause)+'</h3><p>'+esc(p.action+' · '+p.result)+'</p>'+(link?'<a class="case-photo-link" href="/workcases/'+p.id+(regionKey?'?region='+encodeURIComponent(regionKey):'')+'">작업 과정 자세히 보기</a>':'')+'</div></article>';
}
function details(p,location=''){
 const context=location?'<p><strong>서비스 안내 지역</strong> '+esc(location)+'</p>':'';
 return workDate(p)+'<section class="content-section case-detail">'+card(p,{link:false,location,showDate:false})+'</section><section class="content-section"><h2>작업 기록</h2><p>'+esc(p.workSummary||p.action+' · '+p.result)+'</p><h2>공간과 증상</h2>'+context+'<p><strong>공간 유형</strong> '+esc(p.building)+'</p><p>'+esc(p.cause)+'. 같은 증상이라도 가까운 부속 문제인지 연결 배관 문제인지에 따라 점검 범위가 달라집니다.</p><h2>사진에 담긴 작업 과정</h2><p>'+esc(p.action)+'. 사진에서 분리한 부속, 사용 중인 장비와 정리한 구간을 함께 살펴볼 수 있습니다.</p><h2>작업 후 확인 내용</h2><p>'+esc(p.result)+'. 배수 작업은 흐름과 역류 여부를, 부속 교체·보수는 연결 상태와 물샘 여부를 확인하는 과정이 필요합니다.</p></section>';
}

module.exports={photos,select,title,card,details};
