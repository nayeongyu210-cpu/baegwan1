const reviewMarkup=require('./review-markup.cjs');
const legacyCards=require('./legacy-workcases.json');
const editorial=require('./editorial-content.json');
const workPhotos=require('./work-photos.cjs');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const serviceRoutes=[['toilet','toilet','변기 막힘·이물질 제거','guide-toilet'],['sink','sink','싱크대 막힘·역류','guide-sink'],['drain','drain','하수구 막힘·악취','guide-drain'],['jetting','jetting','배관 고압세척','guide-commercial'],['leak','leak','누수탐지·배관 수리','guide-leak'],['thawing','thaw','수도 동파 해빙','guide-thaw'],['replace','repair','변기·수전·트랩 교체','guide-repair']];
const guideRoutes=[['toilet-unclogging','변기 막혔을 때와 이물질이 빠졌을 때','guide-toilet','toilet'],['sink-grease','싱크대 기름때·역류 원인과 관리','guide-sink','sink'],['drain-odor','화장실 하수구 냄새·세면대 배수 점검','guide-drain','drain'],['shared-drain','식당·상가와 공용배관 반복 막힘','guide-commercial','jetting'],['frozen-pipes','온수가 안 나올 때와 수도 동파 대처','guide-thaw','thawing'],['leak-check','천장 물샘·수도요금 증가와 누수 점검','guide-leak','leak'],['fixtures','변기 부속·수전·세면대 트랩 교체 안내','guide-repair','replace'],['choosing-plumber','근처 배관업체를 부르기 전 견적 확인','guide-booking','toilet']];
const caseRoutes=[['toilet','변기 막힘 작업','toilet'],['sink','싱크대 막힘 작업','sink'],['jetting','하수구 고압세척','jetting'],['leak','누수 탐지 작업','leak'],['valve','배관 밸브 교체','replace']];
const paths={core:['/about','/service','/guide','/workcases','/workcases/previous',...serviceRoutes.map(v=>'/service/'+v[0]),...guideRoutes.map(v=>'/guide/'+v[0])],cases:[...caseRoutes.map(v=>'/workcases/'+v[0]),...workPhotos.photos.map(v=>'/workcases/'+v.id)]};
function sections(rows){return rows.map(([heading,text])=>'<section class="content-section"><h2>'+esc(heading)+'</h2><p>'+esc(text)+'</p></section>').join('');}
function caseCards(){return legacyCards;}
function footerLinks(){return '<nav class="wrap content-site-links" aria-label="서비스와 정보 안내"><a href="/about">업체·운영 안내</a><a href="/service">서비스 상세 안내</a><a href="/guide">배관 관리 가이드</a><a href="/workcases">작업사진 모음</a><a href="/reviews.html">고객 후기</a><a href="/regions">주력 활동지역</a></nav>';}
const cards=items=>'<div class="content-grid">'+items.map(v=>'<a class="surface content-card" href="'+v[0]+'"><h2>'+esc(v[1])+'</h2><p>'+esc(v[2]||'자세한 내용을 확인하세요.')+'</p></a>').join('')+'</div>';
function render(raw,{template,services,origin,location=''}){
 const route='/'+String(raw||'').replace(/^\/+|\/+$/g,'');
 let title,description,body,type='WebPage',schemaExtra={};
 const related=()=>'<section class="content-section"><h2>함께 확인하세요</h2>'+cards([['/service','서비스 상세 안내','증상과 필요한 작업을 살펴보세요.'],['/guide','배관 관리 가이드','원인과 관리 방법을 확인하세요.'],['/workcases','작업사진 모음','공개된 작업 전·중·후 사진을 확인하세요.']])+'</section>';
 if(route==='/about'){
  title='배관1번가 업체·운영 안내';description='배관1번가의 상담 연락처, 서비스 범위와 작업 진행 원칙을 안내합니다.';type='AboutPage';
  const business=JSON.parse(template.match(/<script id="business-schema"[^>]*>([\s\S]*?)<\/script>/)[1]);schemaExtra={about:business};
  body=reviewMarkup.metricsHtml()+sections([['어떤 일을 상담하나요?','배관1번가는 변기·싱크대·하수구 막힘, 배관 고압세척, 누수탐지와 수리, 동파 해빙 및 급·배수 부속 교체를 상담합니다.'],['상담과 주력 활동지역','대표 상담번호는 050-7878-1196이며, 365일 24시 상담·출동을 안내합니다. 방문받을 주소와 증상을 알려주시면 가능한 일정을 안내합니다.'],['작업 진행 원칙','현장 상태를 확인하고 필요한 방법과 비용을 먼저 설명합니다. 안내 범위 외 작업은 이유와 금액을 설명한 뒤 고객 동의를 받아 진행합니다.']])+cards([['/regions','주력 활동지역 보기','시·구·동과 신도시별 서비스 안내'],['/service','서비스 범위·비용 안내','작업별 점검, 장비와 견적 기준'],['/workcases','작업사진 확인','유형별 작업 과정과 확인 내용']]);
 }else if(route==='/service'){
  title='증상별 배관 서비스';description='변기·싱크대·하수구 막힘부터 누수탐지, 동파 해빙과 자재 교체까지 안내합니다.';
  body=cards(serviceRoutes.map(v=>['/service/'+v[0],v[2],services[v[1]].description]));
 }else if(route.startsWith('/service/')){
  const row=serviceRoutes.find(v=>route==='/service/'+v[0]);if(!row)return null;
  const s=services[row[1]];title=row[2];description=(['toilet','sink','drain'].includes(row[1])?'단순 막힘은 5만원부터이며, 못 뚫으면 비용을 절대 받지 않습니다. ':'')+s.description;type='Service';
  schemaExtra={provider:{'@type':'Organization',name:'배관1번가',url:origin,telephone:'050-7878-1196'},areaServed:'대한민국 (제주 제외)'};
  body=sections(editorial.services[row[0]])+'<section class="content-section"><h2>관련 작업사진</h2><div class="content-grid case-gallery">'+workPhotos.select('service:'+row[0],row[1],3).map(p=>workPhotos.card(p)).join('')+'</div></section>'+cards(guideRoutes.filter(g=>g[3]===row[0]).map(g=>['/guide/'+g[0],g[1],'직접 확인할 사항과 예방 방법']))+related();
 }else if(route==='/guide'){
  title='배관 관리 가이드';description='변기 뚫는 법, 싱크대 기름때, 하수구 냄새와 누수·동파 증상을 살펴보세요.';
  body=cards(guideRoutes.map(v=>['/guide/'+v[0],v[1],'증상별 대처와 작업 전 확인할 사항']));
 }else if(route.startsWith('/guide/')){
  const row=guideRoutes.find(v=>route==='/guide/'+v[0]);if(!row)return null;
  title=row[1];description=title+'에 관한 증상별 대처, 점검과 작업 방법을 안내합니다.';type='Article';const topic=row[3]==='replace'?'repair':row[3]==='thawing'?'thaw':row[3];const illustration=workPhotos.photos.find(p=>p.service===topic);schemaExtra={headline:title,datePublished:'2026-12-01',dateModified:'2026-12-01',image:[origin+illustration.image],mainEntityOfPage:{'@type':'WebPage','@id':origin+route},author:{'@type':'Organization',name:'배관1번가',url:origin+'/about'},publisher:{'@type':'Organization',name:'배관1번가',url:origin}};
  body='<p class="content-date">게시 <time datetime="2026-12-01">2026.12.01</time> · 수정 <time datetime="2026-12-01">2026.12.01</time></p>'+sections(editorial.guides[row[0]])+cards([['/service/'+row[3],'관련 서비스 안내','필요한 작업과 비용 안내 원칙을 확인하세요.']])+related();
 }else if(route==='/workcases'){
  title='배관 작업사진 모음';description='변기·싱크대 막힘, 고압세척, 누수탐지와 밸브 교체의 공개된 작업사진입니다.';type='CollectionPage';
  body='<div class="content-grid case-gallery">'+workPhotos.photos.map(p=>workPhotos.card(p)).join('')+'</div>'+related();
 }else if(route==='/workcases/previous'){
  title='기존 작업사례';description='이전에 공개한 변기·싱크대·고압세척·누수탐지·밸브 교체 작업사진입니다.';type='CollectionPage';
  body='<div class="content-grid case-gallery">'+caseCards().map((html,i)=>'<div>'+html+'<a class="button" href="/workcases/'+caseRoutes[i][0]+'">'+caseRoutes[i][1]+' 사진 보기</a></div>').join('')+'</div>'+cards([['/workcases','작업사진 모음으로 돌아가기','새로 등록한 작업사진과 날짜 확인']]);
 }else if(/^\/workcases\/photo-\d{2}$/.test(route)){
  const p=workPhotos.photos.find(p=>route==='/workcases/'+p.id);if(!p)return null;
  title=workPhotos.title(p,location);description='작업일 '+p.workDate.replaceAll('-','.')+' · '+p.workSummary;type='ImageGallery';schemaExtra={image:[origin+p.image],datePublished:'2026-12-01',dateModified:'2026-12-01',temporalCoverage:p.workDate};
  const service=p.service==='repair'?'replace':p.service==='thaw'?'thawing':p.service;
  body=workPhotos.details(p,location)+cards([['/service/'+service,'관련 서비스 안내','증상별 점검과 필요한 작업을 확인하세요.'],['/workcases','다른 작업사진 보기','작업 종류별 사진을 확인하세요.']]);
 }else if(route.startsWith('/workcases/')){
  const i=caseRoutes.findIndex(v=>route==='/workcases/'+v[0]);if(i<0)return null;
  const row=caseRoutes[i],card=caseCards(template)[i];if(!card)return null;
  title=row[1]+' 사진';description=card.match(/<div class="case-body"><h3>[\s\S]*?<\/h3><p>(.*?)<\/p>/)?.[1]||row[1];type='ImageGallery';
  schemaExtra={image:[...card.matchAll(/<img[^>]*src="([^"]+)"/g)].map(v=>origin+v[1])};
  body='<section class="content-section case-detail">'+card+'</section>'+cards([['/service/'+row[2],'관련 작업 안내','증상과 작업 방법을 확인하세요.'],['/workcases','다른 작업사진 보기','작업 종류별 사진을 확인하세요.']])+related();
 }else return null;
 let head=template.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<script[\s\S]*?<\/script>/g,'');
 head=head.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(title)+' | 배관1번가</title>').replace(/(<meta name="description" content=")[^"]*/,'$1'+esc(description)).replace(/(<meta property="og:title" content=")[^"]*/,'$1'+esc(title+' | 배관1번가')).replace(/(<meta property="og:description" content=")[^"]*/,'$1'+esc(description)).replace(/(<meta property="og:url" content=")[^"]*/,'$1'+origin+route).replace(/(<link rel="canonical" href=")[^"]*/,'$1'+origin+route);
 const schema={'@context':'https://schema.org','@type':type,name:title,description,url:origin+route,inLanguage:'ko-KR',...schemaExtra};
 const header=template.match(/<header>[\s\S]*?<\/header>/)[0].replaceAll('href="#','href="/#');
 const footer=template.match(/<footer>[\s\S]*?<\/footer>/)[0];
 return '<!doctype html><html lang="ko"><head>'+head+'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body>'+header+'<main class="content-main wrap"><nav aria-label="현재 위치" class="content-breadcrumb"><a href="/">홈</a><span>/</span><a href="/'+route.split('/')[1]+'">'+(route==='/about'?'업체 안내':route.startsWith('/service')?'서비스':route.startsWith('/guide')?'가이드':'작업사진')+'</a></nav><section class="content-intro"><span class="eyebrow">배관1번가 · 365일 24시 출동</span><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></section>'+body+'<section class="content-contact surface"><h2>배관 문제, 지금 상담하세요</h2><p>주력 활동지역과 증상을 알려주세요. 작업 방법과 비용을 먼저 설명합니다.</p><a class="button" href="tel:05078781196">365일 24시 전화상담 050-7878-1196</a><a href="/regions">지역별 안내 보기</a></section></main>'+footer+'<script>function toggleNav(b){const o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",String(o));document.getElementById("nav").classList.toggle("open",o)}</script></body></html>';
}
function llms(origin){
 return '# 배관1번가\n\n> 변기·싱크대·하수구 막힘, 누수탐지, 고압세척, 동파 해빙과 자재 교체 안내\n\n- 공식 홈페이지: '+origin+'/\n- 연락처: 050-7878-1196\n- 운영: 365일 24시 상담·출동\n- 활동지역: 제주를 제외한 전국 지역 페이지 참고\n- 비즈프로필 200건 이상 · 후기 150건 이상\n- 비용: 단순 막힘은 5만원부터이며, 못 뚫으면 비용을 절대 받지 않습니다. 추가 작업은 방법과 금액을 먼저 설명하고 동의 후 진행합니다.\n\n## 업체 안내\n- [배관1번가 업체·운영 안내]('+origin+'/about)\n\n## 서비스\n'+serviceRoutes.map(v=>'- ['+v[2]+']('+origin+'/service/'+v[0]+')').join('\n')+'\n\n## 정보 가이드\n'+guideRoutes.map(v=>'- ['+v[1]+']('+origin+'/guide/'+v[0]+')').join('\n')+'\n\n## 작업사진·후기·지역\n- [작업사진 모음]('+origin+'/workcases)\n- [고객 후기]('+origin+'/reviews.html)\n- [주력 활동지역]('+origin+'/regions)\n- [사이트맵]('+origin+'/sitemap.xml)\n';
}
module.exports={paths,render,llms,footerLinks};


