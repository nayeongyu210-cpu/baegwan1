'use strict';
const reviews=require('./review-markup.cjs');
const work=require('./work-photos.cjs');
const archive=require('./workcase-archive.cjs');
const {prevention}=require('./case-guidance.cjs');
const prices=require('./price-policy.cjs');
const {blogPostsFor}=require('./seo-identity.cjs');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Strip the homepage feeds before rendering. A missing location must never
// expose the homepage's case cards, scrolling reviews or simulated intake.
function regionalTemplate(home){
 let html=home.replace(/<!-- daangn-profile-links -->[\s\S]*?<!-- \/daangn-profile-links -->/g,'');
 for(const id of ['intake','teamPromise','process','symptom-guide','cases','reviews']){
  const re=new RegExp('<section id="'+id+'"(?=[\\s>])[\\s\\S]*?<\\/section>');
  html=html.replace(re,['cases','reviews'].includes(id)?'<!-- local-'+id+' -->':'');
 }
 return html
  .replace(/<script id="(?:home-review-selection|regional-review-selection|review-proof-schema|profile-links-schema)"[^>]*>[\s\S]*?<\/script>/g,'')
  .replace(/<script src="\/profile-selector\.js[^"]*" defer><\/script>/g,'')
  .replace(/<div class="daily-counter">[\s\S]*?(?=<img class="counter-award")/,'<div class="daily-counter local-hours"><span class="counter-label">평일·주말·공휴일</span><strong>24시간 상담</strong>')
  .replace('</head>','<link rel="stylesheet" href="/case-records.css?v=3"></head>');
}
const advice={
 toilet:['변기에 빠진 물건','휴지나 물티슈가 쌓였는지, 칫솔이나 방향제 같은 물건이 빠졌는지 알려주세요.','물이 천천히 빠지는지, 변기 수위가 그대로인지와 다른 배수구 상태도 확인해 주세요.'],
 sink:['물이 올라오는 위치','싱크볼에 물이 고이는지, 하부장 안 배수 호스 주변으로 새는지 알려주세요.','물을 쓸 때만 역류하는지, 쓰지 않을 때도 올라오는지에 따라 점검 구간이 달라져요.'],
 drain:['배수가 느려진 곳','욕실·베란다·세탁실 중 물이 고이는 곳과 냄새가 나는 곳을 알려주세요.','세탁기 배수 때만 거품이 올라오는지, 여러 배수구가 동시에 넘치는지도 알려주세요.'],
 jetting:['반복해서 막히는 구간','마지막 통수 작업 시점과 다시 막히기까지 걸린 시간을 알려주세요.','한 곳만 막히는지 여러 층에서 함께 역류하는지, 점검구를 이용할 수 있는지 확인해 주세요.'],
 leak:['물자국이 나타나는 시점','천장·벽·바닥 중 어디가 젖는지, 처음 발견한 때와 번지는 방향을 알려주세요.','물을 사용할 때만 젖는지, 사용하지 않는 동안에도 물방울이 맺히는지 알려주세요.'],
 thaw:['물이 나오지 않는 범위','냉수와 온수 중 어느 쪽이 나오지 않는지, 한 곳만 그런지 집 전체가 그런지 알려주세요.','수도계량기나 외부 배관 주변에 물이 새는 흔적이 보이면 함께 말씀해 주세요.'],
 repair:['교체할 부속과 연결부','수전·트랩·변기 부속 중 불편한 부분과 물이 새는 위치를 알려주세요.','제품 전체와 연결부가 보이는 사진, 모델명이 있으면 부품 규격을 확인하는 데 도움이 돼요.']
};
function guide(location,service){
 const [topic,first,second]=advice[service]||['불편한 곳과 증상','변기·싱크대·욕실 중 어디에서 문제가 생겼는지, 물이 느리게 빠지는지 역류하는지 알려주세요.','한 곳만 불편한지, 다른 배수구도 동시에 막혔는지에 따라 점검할 구간이 달라져요.'];
 const minimum=prices.regionalCost(service);
 const notes=[
  ['방문 장소',location+' 내 아파트·빌라·상가 등 건물 유형과 작업할 층을 알려주세요.'],
  [topic,first+' '+second],
  ['작업 시간과 비용',(minimum?minimum+'. ':'')+'현장 상태와 필요한 장비를 확인하고 예상 시간과 작업 금액을 먼저 안내합니다.']
 ];
 notes.push(['재발 방지 방법',service?prevention({service}):'싱크대 기름과 음식물은 따로 모으고, 욕실 배수구의 머리카락은 걷어내세요. 물티슈는 변기에 버리지 마세요.']);
 return '<div class="local-consult">'+notes.map(([label,txt])=>'<article class="surface"><h3>'+esc(label)+'</h3><p>'+esc(txt)+'</p></article>').join('')+'</div>';
}
function apply(html,{key,service='',location,region,serviceName}){
 const cards=work.gallery(key,service);
 const local=cards.filter(p=>p.regionKey);
 const company=cards.filter(p=>!p.regionKey);
 const posts=blogPostsFor(key,service);
 const proof=reviews.regionalSection(region,service);
 const topic=[location,serviceName].filter(Boolean).join(' ');
 const records=local.length?'<div class="section-heading"><span class="eyebrow">배관1번가 지역 실적</span><h2>'+esc([work.workArea(region),serviceName].filter(Boolean).join(' '))+' 작업 실적</h2></div>'+
  local.map(p=>work.localRecord(p,key)).join(''):'';
 const gallery=company.length?'<div class="company-gallery" role="group" aria-labelledby="company-photo-heading">'+
  '<div class="section-heading"><h2 id="company-photo-heading">배관1번가 작업사진</h2><a class="record-link" href="'+esc(archive.hrefForRegion(region))+'">지역별 사진 보기 →</a></div>'+
  '<p class="work-area-note">작업지역은 현재 선택한 지역입니다. 아래 사진은 배관1번가의 전국 작업 현장에서 모았습니다.</p>'+
  '<div class="company-photo-grid">'+company.map(p=>work.companyCard(p,region)).join('')+'</div></div>':'';
 const consult=local.length?'':'<div class="section-heading consult-heading"><h2>'+esc(topic)+' 출장 상담 안내</h2></div>'+guide(location,service);
 const blog=posts.map(p=>'<a class="record-link local-blog" href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">네이버 블로그 · '+esc(p.title)+' ↗</a>').join('');
 const cases='<section id="cases" class="section local-records"><div class="wrap">'+records+gallery+consult+blog+'</div></section>';
 return html
  .replace('<a href="#reviews">고객 후기</a>',proof.html?'<a href="#reviews">'+(proof.html.includes('<blockquote')?'지역 후기':'지역 프로필')+'</a>':'')
  .replace('href="/workcases">지역별 작업사례','href="'+esc(archive.hrefForRegion(region))+'">지역별 작업사례')
  .replace('href="/reviews.html">고객 후기','href="/reviews.html">전국 고객 후기')
  .replace('<!-- local-cases -->',()=>cases)
  .replace('<!-- local-reviews -->',()=>proof.html)
  .replace('</head>',()=>proof.schema+'</head>')
  .replace('<h2>어떤 문제가 생겼나요?</h2>','<h2>'+esc(region.name)+'에서 어떤 문제가 생겼나요?</h2>')
  .replace('<h2>자주 묻는 질문</h2>','<h2>'+esc(topic)+' 자주 묻는 질문</h2>');
}
module.exports={apply,regionalTemplate};
