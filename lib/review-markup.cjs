const profiles=require('./daangn-profiles.json');
const excerpts=require('./daangn-review-excerpts.json');
const origin='https://www.baegwan1.co.kr';
const businessId=origin+'/#business';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metrics=[['비즈프로필',200],['후기',150]];
const properties=()=>metrics.map(([name,minValue])=>({'@type':'PropertyValue',name:'배관1번가 전체 '+name,value:{'@type':'QuantitativeValue',minValue,unitText:'건'}}));
function metricsHtml(){return '<div class="review-totals" aria-label="배관1번가 전체 운영 규모"><span class="review-total-scope">배관1번가 전체</span>'+metrics.map(([name,n])=>'<div class="review-total"><span>'+name+'</span><strong>'+n+'<small>건 이상</small></strong></div>').join('')+'</div>';}
const maskAuthor=()=>"***";
const norm=s=>String(s||'').replace(/\s/g,'').replace(/제(?=\d)/g,'');
function matching(region){return profiles.filter(p=>p.status==='matched'&&p.url&&(!region||((p.provinceKey===region.key.split('/')[0]||(p.provinceKey==='gwangju'&&region.key.split('/')[0]==='jeonnam-gwangju'&&['동구','서구','남구','북구','광산구'].includes(p.city)))&&(!region.city||norm(p.city)===norm(region.city))&&(region.kind!=='town'||norm(p.dong)===norm(region.name))&&region.kind!=='life')));}
const provinceNames={seoul:'서울',gyeonggi:'경기',incheon:'인천',gangwon:'강원',chungbuk:'충북',chungnam:'충남',daejeon:'대전',sejong:'세종',gyeongbuk:'경북',gyeongnam:'경남',daegu:'대구',ulsan:'울산',busan:'부산',gwangju:'광주',jeonnam:'전남',jeonbuk:'전북'};
function linksHtml(list){return list.length?'<section class="daangn-profile-links" aria-labelledby="profile-selector-title"><h3 id="profile-selector-title">지역별 당근 비즈프로필</h3><div class="profile-filters"><label>시·도<select id="profile-province"><option value="">시·도 선택</option></select></label><label>시·군·구<select id="profile-city" disabled><option value="">시·군·구 선택</option></select></label><label>동·읍·면<select id="profile-dong" disabled><option value="">동·읍·면 전체</option></select></label></div><p id="profile-filter-status" role="status">지역을 선택하면 해당 비즈프로필을 확인할 수 있어요.</p><ul id="profile-filter-results">'+list.map(p=>'<li hidden data-province="'+esc(p.provinceKey)+'" data-province-label="'+esc(provinceNames[p.provinceKey]||p.provinceKey)+'" data-city="'+esc(p.city)+'" data-dong="'+esc(p.dong)+'"><a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(p.dong+' · '+p.name)+'</a>'+((p.observedReviewCount??p.reportedReviewCount)!=null?' <span>후기 '+(p.observedReviewCount??p.reportedReviewCount)+'건'+(p.observedRating?' · 평점 '+Number(p.observedRating).toFixed(1):'')+'</span>':'')+'</li>').join('')+'</ul></section>':'';}

function excerptsHtml(list,region){
 let verified=excerpts.filter(r=>list.some(p=>p.url===r.profileUrl&&p.provinceKey===r.provinceKey&&norm(p.city)===norm(r.city)&&norm(p.dong)===norm(r.dong)));
 if(region&&region.kind==='town'&&!verified.length){const district=matching({...region,kind:'city',name:region.city});verified=excerpts.filter(r=>district.some(p=>p.url===r.profileUrl&&p.provinceKey===r.provinceKey&&norm(p.city)===norm(r.city)));}
 verified=verified.slice(0,region?3:5);
 if(!verified.length)return '';
 return '<section class="daangn-review-excerpts" aria-labelledby="daangn-excerpt-title"><h3 id="daangn-excerpt-title">당근 프로필에 등록된 실제 후기</h3><p class="daangn-excerpt-note">표시 지역은 비즈프로필 등록 지역입니다. 후기 작성자의 작업 장소는 공개된 후기만으로 확인되지 않습니다.</p><div class="daangn-excerpt-grid">'+verified.map(r=>'<article class="daangn-excerpt"><h4>'+esc((provinceNames[r.provinceKey]||r.provinceKey)+' '+r.city+' '+r.dong)+' 프로필 후기</h4><p class="daangn-excerpt-meta">'+esc(r.profileName)+(r.workType?' · '+esc(r.workType):'')+'</p><blockquote cite="'+esc(r.profileUrl)+'">'+esc(r.text)+'</blockquote><p class="daangn-excerpt-meta">고객 ***</p><a href="'+esc(r.profileUrl)+'" target="_blank" rel="noopener noreferrer nofollow">당근 원문 보기 ↗</a></article>').join('')+'</div></section>';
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
module.exports={apply,metricsHtml,properties,matching,schema,excerptsHtml,maskAuthor};



