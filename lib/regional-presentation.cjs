const reviewMarkup=require('./review-markup.cjs');
const reviewContent=require('./review-content.json');
const workPhotos=require('./work-photos.cjs');
const REGION_BLOG_POSTS={
 'seoul/관악구/신림동':[{title:'서울 관악구 신림동 하수구 막힘, 욕실 배수구 역류 원인과 해결 기준',url:'https://blog.naver.com/xwe733676/224520610471'}],
 'gyeonggi/수원시-팔달구/인계동':[{title:'경기 수원시 팔달구 인계동 변기 막힘, 변기 탈거와 오수관 내시경 해결 기준',url:'https://blog.naver.com/xwe733676/224522387499'}]
};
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
 const blogPosts=REGION_BLOG_POSTS[key]||[];
 const blogHtml=blogPosts.length?'<div class="region-blog-box" style="margin-top:20px;padding:18px 20px;border-radius:14px;background:#f4f8ff;border:1px solid #d9e6fb"><strong style="display:block;font-size:15px;color:#0f274d;margin-bottom:8px">'+esc(location||'해당 지역')+' 네이버 블로그 상세 현장 기록</strong>'+blogPosts.map(p=>'<a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-size:14px;font-weight:700;color:#1450b8;text-decoration:underline">'+esc(p.title)+' ↗</a>').join('<br>')+'</div>':'';
 html=html.replace(/(<div class="cases-rail" id="casesRail">)([\s\S]*?)(<\/div><\/div><\/section>)/,(_,start,cases,end)=>
  start+workPhotos.select(key,service).map(p=>workPhotos.card(p,{location,regionKey:key})).join('')+'</div>'+blogHtml+'</div></section>');

 const locLabel=esc(location||'지역별');
 html=html
  .replace(/(<section id="cases"[\s\S]*?<h2>)[\s\S]*?(<\/h2>)/,(_,start,end)=>start+locLabel+' 최근 실제 작업사례'+end+'<p>'+locLabel+' 및 인근 현장 증상과 내시경·샤프트·고압세척 해결 과정을 확인하세요.</p>')
  .replace('<h2>어떤 문제가 생겼나요?</h2>','<h2>'+locLabel+'에서 물이 안 내려가면 어떤 증상부터 확인하나요?</h2>')
  .replace('<h2>필요한 작업만, 비용은 투명하게</h2>','<h2>'+locLabel+' 하수구·변기·싱크대 막힘 비용 안내</h2>')
  .replace('<h2>지역별 접수현황</h2>','<h2>지역별 실시간 접수현황 ('+esc(region?.name||location||'전국')+' 포함)</h2>')
  .replace('<h2>실제 고객 후기</h2>','<h2>'+locLabel+' 배관1번가 실제 고객 후기</h2>')
  .replace('<h2>자주 묻는 질문</h2>','<h2>'+locLabel+' 하수구·싱크대·변기 막힘 자주 묻는 질문</h2>');
 return reviewMarkup.apply(html,reviews,region);
}
module.exports={apply,selectedReviews};


