const profiles=require('./daangn-profiles.json');
const origin='https://www.baegwan1.co.kr';
const businessId=origin+'/#business';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metrics=[['비즈프로필',200],['후기',150]];
const properties=()=>metrics.map(([name,minValue])=>({'@type':'PropertyValue',name:'배관1번가 전체 '+name,value:{'@type':'QuantitativeValue',minValue,unitText:'건'}}));
function metricsHtml(){return '<div class="review-totals" aria-label="배관1번가 전체 운영 규모"><span class="review-total-scope">배관1번가 전체</span>'+metrics.map(([name,n])=>'<div class="review-total"><span>'+name+'</span><strong>'+n+'<small>건 이상</small></strong></div>').join('')+'</div>';}
const norm=s=>String(s||'').replace(/\s/g,'').replace(/제(?=\d)/g,'');
function matching(region){return profiles.filter(p=>p.status==='matched'&&p.url&&(!region||((p.provinceKey===region.key.split('/')[0]||(p.provinceKey==='gwangju'&&region.key.split('/')[0]==='jeonnam-gwangju'&&['동구','서구','남구','북구','광산구'].includes(p.city)))&&(!region.city||norm(p.city)===norm(region.city))&&(region.kind!=='town'||norm(p.dong)===norm(region.name))&&region.kind!=='life')));}
function linksHtml(list){return list.length?'<details class="daangn-profile-links"><summary>지역별 당근 비즈프로필 확인 ('+list.length+')</summary><p>각 비즈프로필의 후기는 해당 당근 페이지에서 확인할 수 있습니다.</p><ul>'+list.map(p=>'<li><a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">'+esc(p.city+' '+p.dong+' · '+p.name)+'</a>'+((p.observedReviewCount??p.reportedReviewCount)!=null?' <span>후기 '+(p.observedReviewCount??p.reportedReviewCount)+'건'+(p.observedRating?' · 평점 '+Number(p.observedRating).toFixed(1):'')+'</span>':'')+'</li>').join('')+'</ul></details>':'';}
function schema(reviews,list){return {'@context':'https://schema.org','@graph':[
 {'@type':['LocalBusiness','Plumber'],'@id':businessId,name:'배관1번가',url:origin,additionalProperty:properties()},
 ...reviews.map((r,i)=>({'@type':'Review','@id':'#displayed-review-'+(i+1),name:r.name,author:{'@type':'Person',name:r.author.name},reviewBody:r.reviewBody,itemReviewed:{'@id':businessId}})),
 ...list.map(p=>({'@type':'LocalBusiness','@id':p.url+'#business',name:p.name,url:p.url,...((p.observedReviewCount??p.reportedReviewCount)!=null?{additionalProperty:[{'@type':'PropertyValue',name:'후기 수',value:p.observedReviewCount??p.reportedReviewCount}]}:{}),brand:{'@type':'Brand',name:'배관1번가'},areaServed:{'@type':'Place',name:p.city+' '+p.dong},...(p.observedRating&&p.observedReviewCount?{aggregateRating:{'@type':'AggregateRating',ratingValue:p.observedRating,bestRating:5,worstRating:1,reviewCount:p.observedReviewCount}}:{})}))
 ]};}
function apply(html,reviews,region){
 const list=matching(region);
 html=html.replace(/<script id="review-proof-schema"[^>]*>[\s\S]*?<\/script>/g,'').replace(/<!-- daangn-profile-links -->[\s\S]*?<!-- \/daangn-profile-links -->/g,'');
 const marker='<div id="reviewMarquee"';
 html=html.replace(marker,'<!-- daangn-profile-links -->'+linksHtml(list)+'<!-- /daangn-profile-links -->'+marker);
 html=html.replace('</head>','<script id="review-proof-schema" type="application/ld+json">'+JSON.stringify(schema(reviews,list)).replace(/</g,'\\u003c')+'</script></head>');
 return html;
}
module.exports={apply,metricsHtml,properties,matching,schema};
