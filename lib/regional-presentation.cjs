const {filterRegionalCases}=require('./workcase-regions.cjs');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hash(s){let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0;}
function ranked(items,key){return items.map((v,i)=>({v,score:hash(key+':'+i)})).sort((a,b)=>a.score-b.score).map(o=>o.v);}
const categories={toilet:/변기/,sink:/싱크대/,drain:/하수구|역류|배관/,jetting:/고압세척|배관/,leak:/누수/,thaw:/동파|해빙/,repair:/교체|부속|수전|세면대/};
function selectedReviews(template,key,service){
 const match=template.match(/<script id="customer-reviews-schema"[^>]*>([\s\S]*?)<\/script>/);if(!match)return [];
 const all=JSON.parse(match[1]).itemListElement.map(v=>v.item),topic=categories[service];
 const matching=topic?all.filter(v=>topic.test(v.name)):all;
 const rest=all.filter(v=>!matching.includes(v));
 return [...ranked(matching,key+':'+service),...ranked(rest,key+':other')].slice(0,8);
}
function apply(html,{template,key,service=''}){
 html=filterRegionalCases(html,key);
 const reviews=selectedReviews(template,key,service);if(!reviews.length)return html;
 const cards=reviews.map(r=>'<article class="review surface"><small>작업 내용</small><h3>'+esc(r.name)+'</h3><p>'+esc(r.reviewBody)+'</p><span class="review-author">'+esc(r.author.name)+' 고객님</span></article>').join('');
 html=html.replace(/(<div class="review-track" id="reviewTrack">)<div class="review-set">[\s\S]*?<\/div>(<\/div>)/,(_,a,b)=>a+'<div class="review-set">'+cards+'</div>'+b);
 const schema={'@context':'https://schema.org','@type':'ItemList',name:'배관1번가 고객 후기',numberOfItems:reviews.length,itemListElement:reviews.map((r,i)=>({'@type':'ListItem',position:i+1,item:r}))};
 html=html.replace(/<script id="customer-reviews-schema"[^>]*>[\s\S]*?<\/script>/,'<script id="customer-reviews-schema" type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>');
 const client=reviews.map(r=>[r.name,r.author.name,r.reviewBody]);
 html=html.replace('</head>','<script id="regional-review-selection" type="application/json">'+JSON.stringify(client).replace(/</g,'\\u003c')+'</script></head>');
 html=html.replace(/(<div class="cases-rail" id="casesRail">)([\s\S]*?)(<\/div><\/div><\/section>)/,(_,start,cases,end)=>{
  const cards=[...cases.matchAll(/<article class="case surface">[\s\S]*?<\/article>/g)].map(v=>v[0]);
  return cards.length?start+ranked(cards,key+':photos').join('')+end:start+cases+end;
 });
 return html;
}
module.exports={apply,selectedReviews};

