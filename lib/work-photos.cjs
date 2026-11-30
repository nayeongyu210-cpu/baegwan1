const photos=require('./work-photo-data.json');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hash(s){let h=2166136261;for(const c of s){h=Math.imul(h^c.codePointAt(0),16777619)}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return (h^(h>>>16))>>>0;}
function select(key,service='',count=6){
 const pool=service?photos.filter(p=>p.service===service):photos;
 return [...pool].sort((a,b)=>hash(key+':'+a.id)-hash(key+':'+b.id)).slice(0,count);
}
function title(p,location=''){return [location,p.building].filter(Boolean).join(' ')+'｜'+p.cause+', '+p.action+' · '+p.result;}
function card(p,{location='',regionKey='',link=true}={}){
 return '<article class="case surface" data-photo-id="'+p.id+'"><figure class="case-collage"><img src="'+p.image+'" alt="'+esc(p.building+' '+p.cause+' · '+p.action+' · '+p.result)+'" loading="lazy" decoding="async"></figure><div class="case-body"><h3>'+esc([location,p.building].filter(Boolean).join(' ')+'｜'+p.cause)+'</h3><p>'+esc(p.action+' · '+p.result)+'</p>'+(link?'<a class="case-photo-link" href="/workcases/'+p.id+(regionKey?'?region='+encodeURIComponent(regionKey):'')+'">작업 과정 자세히 보기</a>':'')+'</div></article>';
}
function details(p,location=''){return '<section class="content-section case-detail">'+card(p,{link:false,location})+'</section><section class="content-section"><h2>증상과 확인 내용</h2><p>'+esc(p.cause)+'</p><h2>작업 방법</h2><p>'+esc(p.action)+'</p><h2>작업 후 확인</h2><p>'+esc(p.result)+'</p></section>';}
module.exports={photos,select,title,card,details};
