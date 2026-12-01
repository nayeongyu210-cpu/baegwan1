const reviewMarkup=require('./review-markup.cjs');
const reviewContent=require('./review-content.json');
const workPhotos=require('./work-photos.cjs');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hash(s){let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0;}
function ranked(items,key){return items.map((v,i)=>({v,score:hash(key+':'+i)})).sort((a,b)=>a.score-b.score).map(o=>o.v);}
const categories={toilet:/변기/,sink:/싱크대/,drain:/하수구|역류|배관/,jetting:/고압세척|배관/,leak:/누수/,thaw:/동파|해빙/,repair:/교체|부속|수전|세면대/};
function selectedReviews(template,key,service){
 const all=reviewContent.map(([name,author,reviewBody])=>({name,author:{name:author},reviewBody})),topic=categories[service];
 const matching=topic?all.filter(v=>topic.test(v.name)):all;
 const rest=all.filter(v=>!matching.includes(v));
 return [...ranked(matching,key+':'+service),...ranked(rest,key+':other')].slice(0,8);
}
function apply(html,{template,key,service='',location='',region}){
 for(const id of ['teamPromise','process','symptom-guide'])html=html.replace(new RegExp('<section id="'+id+'"(?=[\\s>])[\\s\\S]*?<\\/section>'),'');
 const reviews=selectedReviews(template,key,service);if(!reviews.length)return html;
 const cards=reviews.map(r=>'<article class="review surface"><small>작업 내용</small><h3>'+esc(r.name)+'</h3><p>'+esc(r.reviewBody)+'</p><span class="review-author">'+esc(r.author.name)+' 고객님</span></article>').join('');
 html=html.replace(/(<div class="review-track" id="reviewTrack">)<div class="review-set">[\s\S]*?<\/div>(<\/div>)/,(_,a,b)=>a+'<div class="review-set">'+cards+'</div>'+b);
 const client=reviews.map(r=>[r.name,r.author.name,r.reviewBody]);
 html=html.replace(/<script id="home-review-selection"[^>]*>[\s\S]*?<\/script>/,'');
 html=html.replace('</head>','<script id="regional-review-selection" type="application/json">'+JSON.stringify(client).replace(/</g,'\\u003c')+'</script></head>');
 html=html.replace(/(<div class="cases-rail" id="casesRail">)([\s\S]*?)(<\/div><\/div><\/section>)/,(_,start,cases,end)=>
  start+workPhotos.select(key,service).map(p=>workPhotos.card(p,{location,regionKey:key})).join('')+end);

 html=html.replace(/(<section id="cases"[\s\S]*?<h2>)[\s\S]*?(<\/h2>)/,(_,start,end)=>start+esc(location||'지역별')+' 배관 작업 안내'+end+'<p>증상과 해결 방법을 살펴볼 수 있는 배관1번가 작업사진입니다.</p>');
 return reviewMarkup.apply(html,reviews,region);
}
module.exports={apply,selectedReviews};


