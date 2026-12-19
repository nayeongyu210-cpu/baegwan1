const profiles=require('./daangn-profiles.json');
const excerpts=require('./daangn-review-excerpts.json');
const origin='https://www.baegwan1.co.kr';
const businessId=origin+'/#business';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metrics=[['비즈프로필',230],['후기',270]];
const properties=()=>metrics.map(([name,minValue])=>({'@type':'PropertyValue',name:'배관1번가 전체 '+name,value:{'@type':'QuantitativeValue',minValue,unitText:'건'}}));
function metricsHtml(){return '<div class="review-totals" aria-label="배관1번가 전체 운영 규모"><span class="review-total-scope">배관1번가 전체</span>'+metrics.map(([name,n])=>'<div class="review-total"><span>'+name+'</span><strong>'+n+'<small>건 이상</small></strong></div>').join('')+'</div>';}
const maskAuthor=()=>"***";
const norm=s=>String(s||'').replace(/\s/g,'').replace(/제(?=\d)/g,'');
// Earlier exports use the former administrative address in these six rows.
// Keep their source data intact when checking an excerpt against the profile.
const districtByAddress=new Map([
 ['gyeonggi/화성시/남양읍','화성시 만세구'],
 ['gyeonggi/화성시/향남읍','화성시 만세구'],
 ['gyeonggi/화성시/봉담읍','화성시 효행구'],
 ['gyeonggi/화성시/여울동','화성시 동탄구'],
 ['incheon/서구/당하동','검단구'],
 ['incheon/서구/청라동','서해구']
]);
const profileCity=p=>districtByAddress.get([p.provinceKey,p.city,p.dong].join('/'))||p.city;
const profileProvince=p=>['jeonnam','gwangju'].includes(p.provinceKey)?'jeonnam-gwangju':p.provinceKey;
const verifiedProfiles=profiles.filter(p=>p.status==='matched'&&p.city&&p.dong&&/^https:\/\/www\.daangn\.com\/kr\/local-profile\/[^/]+\/?$/.test(p.url));

function matching(region){
 if(!region)return verifiedProfiles.slice();
 const province=region.key?.split('/')[0];
 return verifiedProfiles.filter(p=>{
  if(profileProvince(p)!==province)return false;
  if(region.kind==='province')return true;
  if(!region.city)return false;
  const city=profileCity(p);
  if(region.kind==='city')return city===region.city||city.startsWith(region.city+' ');
  // A neighborhood, including a named living area, needs its own exact match.
  return (region.kind==='town'||region.kind==='life')&&city===region.city&&norm(p.dong)===norm(region.name);
 });
}
const provinceNames={seoul:'서울',gyeonggi:'경기',incheon:'인천',gangwon:'강원',chungbuk:'충북',chungnam:'충남',daejeon:'대전',sejong:'세종',gyeongbuk:'경북',gyeongnam:'경남',daegu:'대구',ulsan:'울산',busan:'부산',gwangju:'광주',jeonnam:'전남',jeonbuk:'전북'};
function linksHtml(list){return list.length?'<section class="daangn-profile-links" aria-labelledby="profile-selector-title"><h3 id="profile-selector-title">지역별 당근 비즈프로필</h3><div class="profile-filters"><label>시·도<select id="profile-province"><option value="">시·도 선택</option></select></label><label>시·군·구<select id="profile-city" disabled><option value="">시·군·구 선택</option></select></label><label>동·읍·면<select id="profile-dong" disabled><option value="">동·읍·면 전체</option></select></label></div><p id="profile-filter-status" role="status">지역을 선택하면 해당 비즈프로필을 확인할 수 있어요.</p><ul id="profile-filter-results">'+list.map(p=>'<li hidden data-province="'+esc(p.provinceKey)+'" data-province-label="'+esc(provinceNames[p.provinceKey]||p.provinceKey)+'" data-city="'+esc(p.city)+'" data-dong="'+esc(p.dong)+'"><a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(p.dong+' · '+p.name)+'</a>'+((p.observedReviewCount??p.reportedReviewCount)!=null?' <span>후기 '+(p.observedReviewCount??p.reportedReviewCount)+'건'+(p.observedRating?' · 평점 '+Number(p.observedRating).toFixed(1):'')+'</span>':'')+'</li>').join('')+'</ul></section>':'';}

function relevant(r,service){
 if(!service)return true;
 const topics=(r.workType||'').split(/\s+·\s+/);
 switch(service){
  case 'toilet':return topics.includes('변기');
  case 'sink':return topics.includes('싱크대');
  case 'drain':return topics.includes('하수구·배수구')||r.workType==='배관 막힘';
  case 'jetting':return /고압(?:\s*세척|으로)/.test(r.text);
  case 'leak':return topics.includes('누수');
  case 'thaw':return /동파|해빙/.test(r.text);
  case 'repair':return /수전|배수관|부품|부속|팝업|트랩/.test(r.text)&&/교체|바꿔/.test(r.text);
  default:return false;
 }
}

function excerptsHtml(list,region,service=''){
 const local=region?new Set(matching(region).map(p=>p.url)):null;
 const byUrl=new Map(list.filter(p=>!local||local.has(p.url)).map(p=>[p.url,p]));
 const verified=excerpts.filter(r=>{
  const p=byUrl.get(r.profileUrl);
  return p&&r.verificationSource&&r.checkedOn&&r.text&&p.name===r.profileName&&
   p.provinceKey===r.provinceKey&&norm(p.city)===norm(r.city)&&norm(p.dong)===norm(r.dong)&&relevant(r,service);
 }).slice(0,region?3:5);
 if(!verified.length)return '';
 const tag=region?'div':'section';
 return '<'+tag+' class="daangn-review-excerpts" aria-labelledby="daangn-excerpt-title"><h3 id="daangn-excerpt-title">당근 프로필에 등록된 실제 후기</h3><div class="daangn-excerpt-grid">'+verified.map(r=>'<article class="daangn-excerpt"><h4>'+esc((provinceNames[r.provinceKey]||r.provinceKey)+' '+(region?profileCity(byUrl.get(r.profileUrl)):r.city)+' '+r.dong)+' 프로필 후기</h4><p class="daangn-excerpt-meta">'+esc(r.profileName)+(r.workType?' · '+esc(r.workType):'')+'</p><blockquote cite="'+esc(r.profileUrl)+'">'+esc(r.text)+'</blockquote><p class="daangn-excerpt-meta">고객 ***</p><a href="'+esc(r.profileUrl)+'" target="_blank" rel="noopener noreferrer nofollow">당근 원문 보기 ↗</a></article>').join('')+'</div></'+tag+'>';
}

function regionalSection(region,service=''){
 const list=region?matching(region):[];
 const place=esc([region?.shortProvince,region?.city,region?.name].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' '));
 const open='<section id="reviews" class="section reviews-section"><div class="wrap">';
 const close='</div></section>';
 if(!list.length)return {html:'',schema:''};
 const quotes=excerptsHtml(list,region,service);
 const heading='<div class="section-heading"><h2>'+place+' 당근 비즈프로필'+(quotes?'과 후기':'')+'</h2><p>표시된 지역은 당근 프로필 등록지이며 실제 작업 주소와 다를 수 있습니다.</p></div>';
 const links=list.map(p=>'<li><a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer nofollow">'+
  esc(profileCity(p)+' '+p.dong+' · '+p.name)+' ↗</a></li>').join('');
 const html=open+heading+quotes+'<div class="daangn-profile-links"><h3>당근에서 프로필 보기</h3><ul>'+links+'</ul></div>'+close;
 const data=schema([],list.map(({name,url})=>({name,url})));
 return {html,schema:'<script id="profile-links-schema" type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>'};
}

function schema(reviews,list){return {'@context':'https://schema.org','@type':'ItemList',name:'지역별 당근 비즈프로필',numberOfItems:list.length,itemListElement:list.map((p,i)=>({'@type':'ListItem',position:i+1,item:{'@type':'WebPage',name:p.name,url:p.url,...((p.observedReviewCount??p.reportedReviewCount)!=null?{description:'후기 '+(p.observedReviewCount??p.reportedReviewCount)+'건'}:{})}}))};}

function apply(html,reviews,region){
 const list=matching(region);
 html=html.replace(/(<span class="review-author">)[\s\S]*?(<\/span>)/g,'$1고객 ***$2');
 html=html.replace(/<script src="\/profile-selector\.js[^"]*" defer><\/script>/g,'');
 html=html.replace(/<script id="(?:review-proof-schema|profile-links-schema)"[^>]*>[\s\S]*?<\/script>/g,'').replace(/<!-- daangn-profile-links -->[\s\S]*?<!-- \/daangn-profile-links -->/g,'');
 const marker='<div id="reviewMarquee"';
 html=html.replace(marker,'<!-- daangn-profile-links -->'+excerptsHtml(list,region)+linksHtml(list)+'<!-- /daangn-profile-links -->'+marker);
 html=html.replace(/<a class="daangn-review-more"[^>]*>[\s\S]*?<\/a>/g,'<a class="daangn-review-more" href="#profile-selector-title">지역별 당근 후기 보기</a>');
 html=html.replace('</head>','<script src="/profile-selector.js?v=1" defer></script>'+(region&&list.length?'<script id="profile-links-schema" type="application/ld+json">'+JSON.stringify(schema(reviews,list)).replace(/</g,'\\u003c')+'</script>':'')+'</head>');
 return html;
}
module.exports={apply,metricsHtml,properties,matching,regionalSection,schema,excerptsHtml,maskAuthor};



