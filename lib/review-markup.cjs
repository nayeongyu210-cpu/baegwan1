const profiles=require('./daangn-profiles.json');
const origin='https://www.baegwan1.co.kr';
const businessId=origin+'/#business';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metrics=[['비즈프로필',200],['후기',150]];
const properties=()=>metrics.map(([name,minValue])=>({'@type':'PropertyValue',name:'배관1번가 전체 '+name,value:{'@type':'QuantitativeValue',minValue,unitText:'건'}}));
function metricsHtml(){return '<div class="review-totals" aria-label="배관1번가 전체 운영 규모"><span class="review-total-scope">배관1번가 전체</span>'+metrics.map(([name,n])=>'<div class="review-total"><span>'+name+'</span><strong>'+n+'<small>건 이상</small></strong></div>').join('')+'</div>';}
const norm=s=>String(s||'').replace(/\s/g,'').replace(/제(?=\d)/g,'');
function matching(region){return profiles.filter(p=>p.status==='matched'&&p.url&&(!region||((p.provinceKey===region.key.split('/')[0]||(p.provinceKey==='gwangju'&&region.key.split('/')[0]==='jeonnam-gwangju'&&['동구','서구','남구','북구','광산구'].includes(p.city)))&&(!region.city||norm(p.city)===norm(region.city))&&(region.kind!=='town'||norm(p.dong)===norm(region.name))&&region.kind!=='life')));}
const provinceNames={seoul:'서울',gyeonggi:'경기',incheon:'인천',gangwon:'강원',chungbuk:'충북',chungnam:'충남',daejeon:'대전',sejong:'세종',gyeongbuk:'경북',gyeongnam:'경남',daegu:'대구',ulsan:'울산',busan:'부산',gwangju:'광주',jeonnam:'전남',jeonbuk:'전북'};
function linksHtml(list){return list.length?'<section class="daangn-profile-links" aria-labelledby="profile-selector-title"><h3 id="profile-selector-title">지역별 당근 비즈프로필</h3><div class="profile-filters"><label>시·도<select id="profile-province"><option value="">시·도 선택</option></select></label><label>시·군·구<select id="profile-city" disabled><option value="">시·군·구 선택</option></select></label><label>동·읍·면<select id="profile-dong" disabled><option value="">동·읍·면 전체</option></select></label></div><p id="profile-filter-status" role="status">지역을 선택하면 해당 비즈프로필을 확인할 수 있어요.</p><ul id="profile-filter-results">'+list.map(p=>'<li hidden data-province="'+esc(p.provinceKey)+'" data-province-label="'+esc(provinceNames[p.provinceKey]||p.provinceKey)+'" data-city="'+esc(p.city)+'" data-dong="'+esc(p.dong)+'"><a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">'+esc(p.dong+' · '+p.name)+'</a>'+((p.observedReviewCount??p.reportedReviewCount)!=null?' <span>후기 '+(p.observedReviewCount??p.reportedReviewCount)+'건'+(p.observedRating?' · 평점 '+Number(p.observedRating).toFixed(1):'')+'</span>':'')+'</li>').join('')+'</ul></section>':'';}

function schema(reviews,list){return {'@context':'https://schema.org','@graph':[
 {'@type':['LocalBusiness','Plumber'],'@id':businessId,name:'배관1번가',url:origin,additionalProperty:properties()},
 ...reviews.map((r,i)=>({'@type':'Review','@id':'#displayed-review-'+(i+1),name:r.name,author:{'@type':'Person',name:r.author.name},reviewBody:r.reviewBody,itemReviewed:{'@id':businessId}})),
 ...list.map(p=>({'@type':'LocalBusiness','@id':p.url+'#business',name:p.name,url:p.url,...((p.observedReviewCount??p.reportedReviewCount)!=null?{additionalProperty:[{'@type':'PropertyValue',name:'후기 수',value:p.observedReviewCount??p.reportedReviewCount}]}:{}),brand:{'@type':'Brand',name:'배관1번가'},areaServed:{'@type':'Place',name:p.city+' '+p.dong},...(p.observedRating&&p.observedReviewCount?{aggregateRating:{'@type':'AggregateRating',ratingValue:p.observedRating,bestRating:5,worstRating:1,reviewCount:p.observedReviewCount}}:{})}))
 ]};}
function apply(html,reviews,region){
 const list=matching(region);
 html=html.replace(/<script src="\/profile-selector\.js[^"]*" defer><\/script>/g,'');
 html=html.replace(/<script id="review-proof-schema"[^>]*>[\s\S]*?<\/script>/g,'').replace(/<!-- daangn-profile-links -->[\s\S]*?<!-- \/daangn-profile-links -->/g,'');
 const marker='<div id="reviewMarquee"';
 html=html.replace(marker,'<!-- daangn-profile-links -->'+linksHtml(list)+'<!-- /daangn-profile-links -->'+marker);
 html=html.replace('</head>','<script src="/profile-selector.js?v=1" defer></script><script id="review-proof-schema" type="application/ld+json">'+JSON.stringify(schema(reviews,list)).replace(/</g,'\\u003c')+'</script></head>');
 return html;
}
module.exports={apply,metricsHtml,properties,matching,schema};
