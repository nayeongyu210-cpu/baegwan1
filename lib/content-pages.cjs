const reviewMarkup=require('./review-markup.cjs');
const legacyCards=require('./legacy-workcases.json');
const editorial=require('./editorial-content.json');
const prices=require('./price-policy.cjs');
const workPhotos=require('./work-photos.cjs');
const {businessRef,blogUrl,blogTelephone,blogPostsFor,blogServicePairs}=require('./seo-identity.cjs');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const serviceRoutes=[['toilet','toilet','변기 막힘·이물질 제거','guide-toilet'],['sink','sink','싱크대 막힘·역류','guide-sink'],['drain','drain','하수구 막힘·악취','guide-drain'],['jetting','jetting','배관 고압세척','guide-commercial'],['leak','leak','누수탐지·배관 수리','guide-leak'],['thawing','thaw','수도 동파 해빙','guide-thaw'],['replace','repair','변기·수전·트랩 교체','guide-repair']];
const guideRoutes=[['toilet-unclogging','변기 막혔을 때와 이물질이 빠졌을 때','guide-toilet','toilet'],['sink-grease','싱크대 기름때·역류 원인과 관리','guide-sink','sink'],['drain-odor','화장실 하수구 냄새·세면대 배수 점검','guide-drain','drain'],['shared-drain','식당·상가와 공용배관 반복 막힘','guide-commercial','jetting'],['frozen-pipes','온수가 안 나올 때와 수도 동파 대처','guide-thaw','thawing'],['leak-check','천장 물샘·수도요금 증가와 누수 점검','guide-leak','leak'],['fixtures','변기 부속·수전·세면대 트랩 교체 안내','guide-repair','replace'],['choosing-plumber','근처 배관업체를 부르기 전 견적 확인','guide-booking','toilet']];
const caseRoutes=[['toilet','변기 막힘 작업','toilet'],['sink','싱크대 막힘 작업','sink'],['jetting','하수구 고압세척','jetting'],['leak','누수 탐지 작업','leak'],['valve','배관 밸브 교체','replace']];
const paths={core:['/about','/contact','/faq','/privacy','/service','/guide','/workcases','/workcases/previous',...serviceRoutes.map(v=>'/service/'+v[0]),...guideRoutes.map(v=>'/guide/'+v[0])],cases:[...caseRoutes.map(v=>'/workcases/'+v[0]),...workPhotos.regionalCases.map(v=>'/workcases/'+v.id),...workPhotos.photos.map(v=>'/workcases/'+v.id)]};
function sections(rows){return rows.map(([heading,text])=>'<section class="content-section"><h2>'+esc(heading)+'</h2><p>'+esc(text)+'</p></section>').join('');}
function caseCards(){return legacyCards;}
function footerLinks(){return '<nav class="wrap content-site-links" aria-label="서비스와 정보 안내"><a href="/about">업체·운영 안내</a><a href="/service">서비스 상세 안내</a><a href="/guide">배관 관리 가이드</a><a href="/workcases">작업사진 모음</a><a href="/reviews.html">고객 후기</a><a href="/regions">주력 활동지역</a><a href="/contact">문의·출장 안내</a><a href="/faq">자주 묻는 질문</a><a href="/privacy">개인정보처리방침</a><a href="'+blogUrl+'" target="_blank" rel="noopener noreferrer">네이버 블로그</a></nav>';}
const teamByline='<p class="content-date">작성: <a href="/about">배관1번가 운영팀</a></p>';
const teamAuthor=()=>({'@type':'Organization',name:'배관1번가 운영팀',url:'https://www.baegwan1.co.kr/about',parentOrganization:businessRef()});
const routeLabel=route=>({'/about':'업체 안내','/contact':'문의·출장 안내','/faq':'자주 묻는 질문','/privacy':'개인정보처리방침'}[route]||(route.startsWith('/service')?'서비스':route.startsWith('/guide')?'가이드':'작업사례'));
const privacyRows=[
 ['개인정보 처리 목적 및 항목','배관1번가는 전화·카카오톡 상담으로 접수하는 고객의 이름, 연락처, 출장 주소 및 요청 증상 정보를 상담, 견적 안내, 예약, 현장 출장·작업 및 사후처리에 이용합니다. 상담이나 예약에 필요한 범위에서만 정보를 요청합니다.'],
 ['처리 근거 및 보유기간','예약 및 배관 서비스 제공을 위해 필요한 개인정보는 계약 체결 또는 이행에 필요한 범위에서 처리합니다. 작업·상담 종료 및 사후처리 완료 후 지체 없이 삭제하며, 관련 법령이 보존을 요구하는 자료는 해당 법정 보존기간 동안 별도로 보관하고 기간 만료 후 파기합니다. 예를 들어 세금계산서·영수증 등 세법상 거래 증빙에 포함된 거래 관련 정보는 국세기본법 제85조의3에 따라 해당 국세의 법정신고기한 경과 후 원칙적으로 5년간 보존합니다.'],
 ['개인정보 이용 및 제공','배관1번가 운영팀과 소속 현장기사만 업무 수행에 필요한 정보를 이용합니다. 고객 상담·예약 정보를 외부 협력업체에 제공하지 않습니다. 법령에 따라 제공이 의무화된 경우는 예외입니다.'],
 ['개인정보 파기 및 보호','보유기간이 끝났거나 처리 목적이 달성된 정보는 지체 없이 파기합니다. 전자파일은 복구하기 어려운 방법으로 삭제하고, 종이 문서가 있는 경우 분쇄 또는 이에 준하는 방법으로 파기합니다. 업무에 필요한 담당자에게만 접근을 허용하도록 관리합니다.'],
 ['정보주체의 권리와 문의','고객은 개인정보 열람·정정·삭제·처리정지 등을 요청할 수 있습니다. 배관1번가 운영팀(대표 상담전화 050-7878-1196)에 연락하면 본인 확인 후 관련 법령에 따라 요청을 처리합니다.'],
 ['홈페이지와 외부 상담 채널','홈페이지는 별도 회원가입이나 예약 입력 양식 없이 전화 및 카카오톡 상담 연결을 제공합니다. 카카오톡·네이버 등 외부 서비스 이용 시 해당 서비스의 개인정보처리방침이 적용될 수 있습니다. 웹 호스팅 과정에서 기술적인 접속 정보가 처리될 수 있습니다.']
];
const cards=items=>'<div class="content-grid">'+items.map(v=>'<a class="surface content-card" href="'+v[0]+'"><h2>'+esc(v[1])+'</h2><p>'+esc(v[2]||'자세한 내용을 확인하세요.')+'</p></a>').join('')+'</div>';
const aboutEquipments=[
 ['배관 내시경 카메라','고화질 방수 LED 카메라로 배관 내부 막힘 위치·기름 슬러지·이물질·균열 상태를 실시간으로 확인합니다.'],
 ['플렉스 샤프트 스케일러','고속 회전 체인 노커로 배관 내벽에 돌처럼 굳은 기름때와 석회 스케일을 배관 손상 없이 분쇄 세척합니다.'],
 ['초고압 세척 차량','강력한 초고압 물줄기로 식당 주방 트렌치·그리스트랩·건물 공용 오수관·외부 맨홀까지 끝까지 밀어냅니다.'],
 ['강력 석션기·관통기','변기·세면대·욕실 배수구에 걸린 이물질과 머리카락 뭉치를 도기 손상 없이 안전하게 회수·관통합니다.'],
 ['열화상·청음·가스 누수탐지기','공압 테스트로 누수 라인을 구분한 뒤 열화상·청음·혼합가스 탐지로 최소 굴착 지점을 정밀 특정합니다.'],
 ['스팀·전기 동파해빙기','겨울철 얼어붙은 냉·온수 수도관과 보일러 배관을 과열·파열 위험 없이 안전하게 녹여 정상 통수시킵니다.']
];
const standardProcess=[
 ['01','24시 접수·출동','전화 또는 카카오톡으로 주소와 증상을 알려주시면 가장 가까운 전담 장비 차량이 신속히 출동합니다.'],
 ['02','내시경 원인 진단','눈대중 추측 대신 배관 내시경·공압 장비로 막힘 위치와 원인을 고객님 눈으로 직접 확인시켜 드립니다.'],
 ['03','사전 견적 후 시공','현장 상태에 꼭 필요한 작업 범위와 투명한 비용을 먼저 설명하고, 고객님 동의 후에만 시공합니다.'],
 ['04','전후 확인·깔끔 마감','시공 후 배관 내부 통수 상태와 물샘 여부를 반복 점검하고 주변 물기 정리까지 마칩니다.']
];
const renderStepsHtml=items=>'<div class="step-grid-4">'+items.map(([n,h,t])=>'<article class="step-card"><span class="step-badge">'+esc(n)+'</span><h3>'+esc(h)+'</h3><p>'+esc(t)+'</p></article>').join('')+'</div>';
const renderEquipHtml=()=>'<div class="equip-grid-3">'+aboutEquipments.map(([h,t],i)=>'<article class="step-card"><span class="step-badge">0'+(i+1)+'</span><h3>'+esc(h)+'</h3><p>'+esc(t)+'</p></article>').join('')+'</div>';

function render(raw,{template,services,origin,location=''}){
 const route='/'+String(raw||'').replace(/^\/+|\/+$/g,'');
 let title,description,body,type='WebPage',schemaExtra={};
 const related=()=>'<section class="content-section"><h2>함께 확인하세요</h2>'+cards([['/service','서비스 상세 안내','증상과 필요한 작업을 살펴보세요.'],['/guide','배관 관리 가이드','원인과 관리 방법을 확인하세요.'],['/workcases','작업사진 모음','공개된 작업 전·중·후 사진을 확인하세요.']])+'</section>';
 if(route==='/about'){
  title='배관1번가 업체·운영 안내';description='배관1번가의 상담 연락처, 서비스 범위와 작업 진행 원칙을 안내합니다.';type='AboutPage';
  schemaExtra={about:businessRef()};
  body=teamByline+reviewMarkup.metricsHtml()+sections([['어떤 일을 상담하나요?','배관1번가는 변기·싱크대·하수구 막힘, 배관 고압세척, 누수탐지와 수리, 동파 해빙 및 급·배수 부속 교체를 상담합니다.'],['상담과 주력 활동지역','대표 상담번호는 050-7878-1196이며, 365일 24시 상담·출동을 안내합니다. 방문받을 주소와 증상을 알려주시면 가능한 일정을 안내합니다. 블로그 전용 상담번호는 '+blogTelephone+'이며 같은 배관1번가의 상담 채널입니다.'],['작업 진행 원칙','현장 상태를 확인하고 필요한 방법과 비용을 먼저 설명합니다. 안내 범위 외 작업은 이유와 금액을 설명한 뒤 고객 동의를 받아 진행합니다.']])+'<section class="content-section"><h2>보유 전문 장비 라인업</h2><p>가정집 단순 막힘부터 상가 주방 고압세척·정밀 누수탐지·동파해빙까지 전용 장비를 상시 탑재하고 출동합니다.</p>'+renderEquipHtml()+'</section><section class="content-section"><h2>표준 4단계 현장 시공 절차</h2>'+renderStepsHtml(standardProcess)+'</section>'+cards([['/regions','주력 활동지역 보기','시·구·동과 신도시별 서비스 안내'],['/service','서비스 범위·비용 안내','작업별 점검, 장비와 견적 기준'],['/workcases','작업사진 확인','유형별 작업 과정과 확인 내용']]);
 }else if(route==='/contact'){
  title='배관1번가 문의·출장 안내';description='365일 24시간 전화 및 카카오톡 상담, 출장 가능 지역과 예약 절차를 확인하세요.';type='ContactPage';schemaExtra={about:businessRef()};
  body='<section class="content-section"><h2>공식 상담 채널</h2><p>대표 상담전화: <a href="tel:05078781196">050-7878-1196</a></p><p>블로그 전용 상담전화: <a href="tel:07045069113">'+blogTelephone+'</a></p><p><a class="button" href="https://open.kakao.com/o/sn91CIXi" target="_blank" rel="noopener noreferrer">카카오톡 상담</a></p><p><a href="'+blogUrl+'" target="_blank" rel="noopener noreferrer">공식 네이버 블로그</a></p></section>'+sections([['출장 예약 방법','방문받을 지역과 주소, 막힘·역류·누수 등 증상을 알려주시면 가능한 일정과 작업 범위를 안내합니다.'],['출장 가능 지역','현장 출장 서비스로 운영합니다. 방문받을 지역을 선택하거나 상담 채널에서 출동 가능 여부를 확인해 주세요.']])+cards([['/regions','출장 가능 지역 확인','시·구·동별 안내'],['/faq','자주 묻는 질문','비용·예약·작업 안내'],['/privacy','개인정보처리방침','상담 및 예약 정보 처리 안내']]);
 }else if(route==='/faq'){
  title='배관1번가 자주 묻는 질문';description='배관 막힘과 역류, 출장 비용, 예약 및 작업 방법에 대한 자주 묻는 질문입니다.';
  const faqSection=template.match(/<section id="faq"[\s\S]*?<\/section>/)?.[0]||'';
  const faq=[...faqSection.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(m=>[m[1],m[2]]);
  if(!faq.length)return null;
  type='FAQPage';schemaExtra={mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))};
  body=teamByline+sections(faq)+cards([['/contact','문의·출장 안내','전화와 카카오톡 상담'],['/service','서비스·비용 안내','작업별 견적 기준'],['/guide','배관 관리 가이드','증상별 대처 방법']]);
 }else if(route==='/privacy'){
  title='배관1번가 개인정보처리방침';description='배관1번가의 상담·예약·출장을 위한 개인정보 처리 기준을 안내합니다.';
  body='<p class="content-date">시행일: <time datetime="2026-12-20">2026년 12월 20일</time></p>'+sections(privacyRows)+'<section class="content-section"><h2>외부 서비스 개인정보 안내</h2><p><a href="https://www.kakao.com/policy/privacy" target="_blank" rel="noopener noreferrer">카카오 개인정보처리방침</a> · <a href="https://policy.naver.com/rules/privacy.html" target="_blank" rel="noopener noreferrer">네이버 개인정보처리방침</a> · <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Vercel 개인정보 안내</a></p><p>권리침해 상담: <a href="https://privacy.kisa.or.kr/" target="_blank" rel="noopener noreferrer">개인정보침해 신고센터</a> (118)</p></section>';
 }else if(route==='/service'){
  title='증상별 배관 서비스';description='변기·싱크대·하수구 막힘부터 누수탐지, 동파 해빙과 자재 교체까지 안내합니다.';
  body=sections([['단순 막힘 기본 비용',prices.summary+'. 현장 확인 후 작업 범위와 견적을 안내합니다.']])+cards(serviceRoutes.map(v=>['/service/'+v[0],v[2],services[v[1]].description]));
 }else if(route.startsWith('/service/')){
  const row=serviceRoutes.find(v=>route==='/service/'+v[0]);if(!row)return null;
  const s=services[row[1]];title=row[2];description=(prices.regionalCost(row[1])?prices.regionalCost(row[1])+'입니다. 못 뚫으면 비용을 절대 받지 않습니다. ':'')+s.description;type='Service';
  schemaExtra={provider:businessRef(),areaServed:'대한민국 (제주 제외)'};
  const matchedPhotos=workPhotos.selectByService(row[1],6);
  body=sections(editorial.services[row[0]].map(([heading,body])=>['비용을 정하는 기준','견적에 포함할 항목','비용 기준'].includes(heading)&&prices.regionalCost(row[1])?[heading,prices.regionalCost(row[1])+'입니다. 못 뚫으면 비용을 절대 받지 않습니다. '+(row[1]==='sink'?prices.simple('basin')+'. ':'')+body]:[heading,body]))+'<section class="content-section"><h2>'+esc(row[2])+' 4단계 작업 진행 방식</h2>'+renderStepsHtml(standardProcess)+'</section>'+(matchedPhotos.length?'<section class="content-section"><h2>'+esc(row[2])+' 실제 작업사진 ('+matchedPhotos.length+'건)</h2><div class="content-grid case-gallery">'+matchedPhotos.map(p=>workPhotos.card(p)).join('')+'</div></section>':'')+cards(guideRoutes.filter(g=>g[3]===row[0]).map(g=>['/guide/'+g[0],g[1],'직접 확인할 사항과 예방 방법']))+related();
 }else if(route==='/guide'){
  title='배관 관리 가이드';description='변기 뚫는 법, 싱크대 기름때, 하수구 냄새와 누수·동파 증상을 살펴보세요.';
  body=cards(guideRoutes.map(v=>['/guide/'+v[0],v[1],'증상별 대처와 작업 전 확인할 사항']));
 }else if(route.startsWith('/guide/')){
  const row=guideRoutes.find(v=>route==='/guide/'+v[0]);if(!row)return null;
  title=row[1];description=title+'에 관한 증상별 대처, 점검과 작업 방법을 안내합니다.';type='Article';const topic=row[3]==='replace'?'repair':row[3]==='thawing'?'thaw':row[3];const illustration=workPhotos.photos.find(p=>p.service===topic);schemaExtra={headline:title,datePublished:'2026-12-01',dateModified:'2026-12-01',image:[origin+illustration.image],mainEntityOfPage:{'@type':'WebPage','@id':origin+route},author:teamAuthor(),publisher:businessRef()};
  body=teamByline+'<p class="content-date">게시 <time datetime="2026-12-01">2026.12.01</time> · 수정 <time datetime="2026-12-01">2026.12.01</time></p>'+sections(editorial.guides[row[0]])+cards([['/service/'+row[3],'관련 서비스 안내','필요한 작업과 비용 안내 원칙을 확인하세요.']])+related();
 }else if(route==='/workcases'){
  title='전국 지역별 배관 작업사례·사진 모음';description='전국 각 지역 하수구막힘·싱크대막힘·변기막힘·고압세척·누수탐지 실제 현장 작업사례와 사진 모음입니다.';type='CollectionPage';
  body='<section class="content-section"><h2>전국 지역별 실제 작업사례 ('+workPhotos.regionalCases.length+'건)</h2><div class="content-grid case-gallery">'+workPhotos.regionalCases.map(p=>workPhotos.card(p)).join('')+'</div></section><section class="content-section"><h2>증상·장비별 작업사진 ('+workPhotos.photos.length+'건)</h2><div class="content-grid case-gallery">'+workPhotos.photos.map(p=>workPhotos.card(p)).join('')+'</div></section>'+related();
 }else if(route==='/workcases/previous'){
  title='기존 작업사례';description='이전에 공개한 변기·싱크대·고압세척·누수탐지·밸브 교체 작업사진입니다.';type='CollectionPage';
  body='<div class="content-grid case-gallery">'+caseCards().map((html,i)=>'<div>'+html+'<a class="button" href="/workcases/'+caseRoutes[i][0]+'">'+caseRoutes[i][1]+' 사진 보기</a></div>').join('')+'</div>'+cards([['/workcases','작업사진 모음으로 돌아가기','새로 등록한 작업사진과 날짜 확인']]);
 }else if(/^\/workcases\/(photo-\d{2}|case-\d{3})$/.test(route)){
  const id=route.split('/').pop();
  const p=workPhotos.byId.get(id);if(!p)return null;
  const effLoc=p.fullRegion||'';
  title=workPhotos.title(p,effLoc);description='작업일 '+p.workDate.replaceAll('-','.')+' · '+p.workSummary;type='Article';schemaExtra={headline:title,image:[origin+p.image],datePublished:p.workDate||'2026-12-01',dateModified:p.workDate||'2026-12-01',mainEntityOfPage:{'@type':'WebPage','@id':origin+route},author:teamAuthor(),publisher:businessRef()};
  const service=p.service==='repair'?'replace':p.service==='thaw'?'thawing':p.service;
  const regionalPath=p.regionKey?'/regions/'+p.regionKey.split('/').map(encodeURIComponent).join('/'):'';
   const regLink=regionalPath?[[regionalPath,p.fullRegion+' 배관 안내','해당 지역 365일 24시 출동 안내와 자주 묻는 질문'],[regionalPath+'/'+p.service,p.fullRegion+' '+workPhotos.labels[p.service]+' 안내','해당 지역 및 증상별 작업 안내']]:[];
  const relatedPosts=blogPostsFor(p.regionKey,p.service);
   body=teamByline+workPhotos.details(p,effLoc)+(relatedPosts.length?'<section class="content-section"><h2>해당 지역·증상 관련 공식 블로그</h2>'+cards(relatedPosts.map(b=>[b.url,b.title,'관련 안내 글 보기']))+'</section>':'')+cards([...regLink,['/service/'+service,'관련 서비스 안내','증상별 점검과 필요한 작업을 확인하세요.'],['/workcases','전국 지역별 작업사례 더보기','전국 각 지역 현장 사진과 해결 과정을 확인하세요.']]);
 }else if(route.startsWith('/workcases/')){
  const i=caseRoutes.findIndex(v=>route==='/workcases/'+v[0]);if(i<0)return null;
  const row=caseRoutes[i],card=caseCards(template)[i];if(!card)return null;
  title=row[1]+' 사진';description=card.match(/<div class="case-body"><h3>[\s\S]*?<\/h3><p>(.*?)<\/p>/)?.[1]||row[1];type='ImageGallery';
  schemaExtra={image:[...card.matchAll(/<img[^>]*src="([^"]+)"/g)].map(v=>origin+v[1])};
  body='<section class="content-section case-detail">'+card+'</section>'+cards([['/service/'+row[2],'관련 작업 안내','증상과 작업 방법을 확인하세요.'],['/workcases','다른 작업사진 보기','작업 종류별 사진을 확인하세요.']])+related();
 }else return null;
 const originalHead=template.match(/<head>([\s\S]*?)<\/head>/)[1];
 const identityScripts=(originalHead.match(/<script id="(?:business|website)-schema"[^>]*>[\s\S]*?<\/script>/g)||[]).join('');
 let head=originalHead.replace(/<script[\s\S]*?<\/script>/g,'');
 head=head.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(title)+' | 배관1번가</title>').replace(/(<meta name="description" content=")[^"]*/,'$1'+esc(description)).replace(/(<meta property="og:title" content=")[^"]*/,'$1'+esc(title+' | 배관1번가')).replace(/(<meta property="og:description" content=")[^"]*/,'$1'+esc(description)).replace(/(<meta property="og:url" content=")[^"]*/,'$1'+origin+route).replace(/(<link rel="canonical" href=")[^"]*/,'$1'+origin+route);
 const schema={'@context':'https://schema.org','@type':type,name:title,description,url:origin+route,inLanguage:'ko-KR',isPartOf:{'@id':origin+'/#website'},...schemaExtra};
 const crumbSchema={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{ '@type':'ListItem',position:1,name:'홈',item:origin+'/'},{ '@type':'ListItem',position:2,name:routeLabel(route),item:origin+'/'+route.split('/')[1]},...(route.split('/').length>2?[{ '@type':'ListItem',position:3,name:title,item:origin+route}]:[])]};
 const header=template.match(/<header>[\s\S]*?<\/header>/)[0].replaceAll('href="#','href="/#');
 const footer=template.match(/<footer>[\s\S]*?<\/footer>/)[0];
 return '<!doctype html><html lang="ko"><head>'+head+identityScripts+'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script><script type="application/ld+json">'+JSON.stringify(crumbSchema).replace(/</g,'\\u003c')+'</script></head><body>'+header+'<main class="content-main wrap"><nav aria-label="현재 위치" class="content-breadcrumb"><a href="/">홈</a><span>/</span><a href="/'+route.split('/')[1]+'">'+routeLabel(route)+'</a></nav><section class="content-intro"><span class="eyebrow">배관1번가 · 365일 24시 출동</span><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></section>'+body+'<section class="content-contact surface"><h2>배관 문제, 지금 상담하세요</h2><p>주력 활동지역과 증상을 알려주세요. 작업 방법과 비용을 먼저 설명합니다.</p><a class="button" href="tel:05078781196">365일 24시 전화상담 050-7878-1196</a><a href="/regions">지역별 안내 보기</a></section></main>'+footer+'<script>function toggleNav(b){const o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",String(o));document.getElementById("nav").classList.toggle("open",o)}</script></body></html>';
}
function llms(origin,regionCount){
 const sampleRegions=workPhotos.regionalCases.slice(0,60).map(c=>'- '+c.fullRegion+' ('+workPhotos.labels[c.service]+'): '+origin+'/workcases/'+c.id+' | 지역 안내: '+origin+'/regions/'+c.regionKey).join('\n');
 return [
  '# 배관1번가 (baegwan1.co.kr)',
  '',
  '> 배관1번가는 대한민국 전국(제주 제외) 16개 시·도에서 하수구막힘, 싱크대막힘, 변기막힘, 배수구 역류, 오수관·맨홀 고압세척, 미세 누수탐지·누수수리, 겨울철 수도 동파해빙, 수전·트랩·변기 부속 교체를 전문으로 하는 365일 24시 긴급 출동 배관 케어 브랜드입니다.',
  '',
  '## 기본 정보',
  '- 브랜드명: 배관1번가',
  '- 공식 홈페이지: '+origin+'/',
   '- 공식 네이버 블로그: '+blogUrl,
   ...blogServicePairs().flatMap(([key,service])=>blogPostsFor(key,service).map(p=>'- 관련 블로그: ['+p.title+']('+p.url+') | [지역·증상 안내]('+origin+'/regions/'+key.split('/').map(encodeURIComponent).join('/')+'/'+service+')')),
   ...(blogTelephone?['- 블로그 전용 상담전화: '+blogTelephone]:[]),
  '- 대표 상담전화: 050-7878-1196 (365일 24시간 야간·주말·공휴일 상담 및 긴급 출동)',
  '- 카카오톡 오픈채팅 상담: https://open.kakao.com/o/sn91CIXi',
  '- 운영 원칙: 작업 시 출장비·점검비 무료 / 못 뚫으면 비용 0원 / 현장 검진 후 투명한 사전 견적 동의 후 시공',
  '- 전국 로컬 네트워크: 전국 주요 거점 당근 비즈프로필 운영 · 실제 고객 후기 다수 보유',
  '- 서비스 권역: 서울특별시, 경기도, 인천광역시, 대전광역시, 세종특별자치시, 충청남도, 충청북도, 광주광역시, 전라남도, 전북특별자치도, 대구광역시, 경상북도, 부산광역시, 울산광역시, 경상남도, 강원특별자치도 (지역 안내 '+Number(regionCount||0).toLocaleString('ko-KR')+'개)',
  '',
  '## 표준 가격 안내 (투명한 사전 견적 기준)',
  '- 출장·점검비: 작업 시 무료 (못 뚫으면 비용 0원 · 무조건 사전 동의 후 작업 진행)',
  `- 변기 막힘 (단순): ${prices.won(prices.minimums.toilet)}~ (단순 관통 기준 · 석션·탈거 시 검진 후 사전 안내)`,
  `- 하수구·욕실 막힘: ${prices.won(prices.minimums.drain)}~ (머리카락·이물질 기본 통수 · 현장 검진 후 견적)`,
  `- 세면대·세탁실 막힘: ${prices.won(prices.minimums.basin)}~ (배수구·트랩 기본 통수 · 부품 교체 시 사전 안내)`,
  `- 싱크대 막힘 (단순): ${prices.won(prices.minimums.sink)}~ (기본 통수 기준 · 기름때 샤프트 작업 시 사전 고지)`,
  '- 부품 교체 (공임별도): 100,000원~ (수전·트랩·배관 부품 교체 · 공임비 별도 · 검진 후 견적)',
  '- 배관 샤프트 작업: 150,000원~ (굳은 기름때·슬러지 플렉스 샤프트 분쇄 세척)',
  '- 변기 탈거 작업: 250,000원~ (단단한 이물질 완전 제거 및 변기 재시공 마감 포함)',
  '- 고압세척: 별도 문의 (배관 미터별·오염도별 상이 · 현장 검진 후 견적 안내)',
  '- 누수 탐지: 별도 문의 (공압·청음·가스식·열화상 전문 장비 정밀 탐지 · 현장 검진 후 견적 안내)',
  '- 누수 수리: 별도 문의 (원인 부위 최소 보수 및 마감 · 현장 검진 후 견적 안내)',
  '- 동파 해빙: 별도 문의 (수도관·온수관·하수관 동파 해빙 · 현장 검진 후 견적 안내)',
  '',
  '## 보유 전문 장비 및 시공 방식',
  '1. 접수 및 증상 파악: 365일 24시 전화 또는 카카오톡으로 주소, 건물 유형(아파트·빌라·단독주택·오피스텔·원룸·식당·상가·공장), 막힘/역류/누수 위치를 확인합니다.',
  '2. 배관 내시경(CCTV) 정밀 진단: 겉부분만 임시로 뚫지 않고 배관 내시경 카메라로 관내 막힘 지점, 기름때 슬러지 두께, 이물질 종류, 배관 역구배·파손 여부를 고객과 함께 확인합니다.',
  '3. 사전 견적 안내 및 동의: 현장 검진 결과를 바탕으로 필요한 작업 범위와 비용을 미리 설명하고, 고객 동의 후에만 시공을 진행합니다.',
  '4. 맞춤형 전문 장비 시공: 고출력 석션기, 전동 스프링 관통기, 플렉스 샤프트(체인 노커 스케일링), 고압세척기(횡주관·오수관·그리스트랩·외부 맨홀), 정밀 누수탐지기(청음·가스·열화상), 전문 해빙기를 현장 상태에 맞게 투입합니다.',
  '5. 통수·압력 테스트 및 재발 방지 안내: 작업 완료 후 대량 통수 테스트, 수세 테스트, 내시경 재확인 또는 압력 검사를 거쳐 정상 흐름을 확인하고 마무리합니다.',
  '',
  '## 출동 가능 건물 유형',
  '- 주거 공간: 아파트(대단지·구축·신축), 빌라·다세대·다가구, 오피스텔, 원룸·자취방, 단독주택, 반지하·1층 저층 세대',
  '- 상업·업소 공간: 고깃집, 중식당, 한식당, 일반 음식점, 카페, 미용실(샴푸대), 헬스장(샤워실), 병원, 학원, 사무실, 상가 건물',
  '- 대형·공용 시설: 건물 공용 횡주관, 외부 맨홀, 정화조 연결 오수관, 지하주차장 집수정, 공장·창고 배수로',
  '',
  '## 주요 서비스 상세 안내',
  ...serviceRoutes.map(v=>'- ['+v[2]+']('+origin+'/service/'+v[0]+')'),
  '',
  '## 증상별 배관 관리 가이드',
  ...guideRoutes.map(v=>'- ['+v[1]+']('+origin+'/guide/'+v[0]+')'),
  '',
  '## 자주 묻는 질문 핵심 요약',
  '- Q. 출장비나 점검비가 따로 있나요? -> 작업 진행 시 출장비·점검비는 무료이며, 못 뚫으면 비용을 받지 않습니다.',
  '- Q. 야간이나 주말·공휴일에도 출동하나요? -> 365일 24시간 상담 및 긴급 출동이 가능합니다.',
  '- Q. 단순 막힘과 고압세척·샤프트 작업의 차이는 무엇인가요? -> 휴지·머리카락 등 단순 막힘은 기본 통수로 해결하며, 기름 슬러지가 딱딱하게 굳어 재발하는 싱크대·식당 주방·오수관은 내시경 확인 후 플렉스 샤프트나 고압세척으로 관내벽까지 세척합니다.',
  '- Q. 아랫집 누수 피해 보험 처리 서류도 가능한가요? -> 일상생활배상책임보험 청구에 필요한 현장 사진, 원인 소견, 견적서·영수증 안내가 가능합니다.',
  '',
  '## 주요 링크 및 사이트맵',
  '- [배관1번가 업체·운영 안내]('+origin+'/about)',
  '- [문의·출장 안내]('+origin+'/contact)',
  '- [자주 묻는 질문]('+origin+'/faq)',
  '- [개인정보처리방침]('+origin+'/privacy)',
  '- [전국 지역별 실제 작업사례 '+workPhotos.regionalCases.length+'건 + 사진 모음]('+origin+'/workcases)',
  '- [실제 고객 후기]('+origin+'/reviews.html)',
  '- [전국 시·구·동 활동지역 디렉토리]('+origin+'/regions)',
  '- [전체 사이트맵]('+origin+'/sitemap.xml)',
  '- [작업사례 사이트맵 ('+paths.cases.length+'건)]('+origin+'/sitemap-cases.xml)',
  '- [전국 지역 사이트맵]('+origin+'/sitemap-regions.xml)',
  '',
  '## 전국 핵심 거점 지역별 실제 작업사례 (일부 발췌 · 총 '+workPhotos.regionalCases.length+'건)',
  sampleRegions
 ].join('\n')+'\n';
}
module.exports={paths,render,llms,footerLinks};


