const work=require('./work-photos.cjs');
const prices=require('./price-policy.cjs');

function questions(r){
 return [
  [r.name+' 하수구가 역류하는데 지금 출장되나요?', '365일 24시간 접수합니다. 물 사용을 잠시 멈추고 주소, 건물 층수, 물이 올라오는 배수구 위치를 알려주세요. 출동 가능한 시간과 점검 범위를 안내합니다.'],
  ['세탁기를 돌릴 때만 물이 넘치는 이유가 뭔가요?', '평소에는 물이 빠져도 탈수할 때 한꺼번에 나오는 물을 배관이 감당하지 못할 수 있습니다. 호스 연결부에서 새는지, 바닥 배수구에서 올라오는지에 따라 점검 위치가 달라집니다.'],
  ['물은 잘 빠지는데 하수구 냄새가 나면 뚫어야 하나요?', '냄새만으로 막힘을 판단하기는 어렵습니다. 하수구 냄새를 막는 트랩에 물이 남아 있는지, 배관 연결부에 틈이 있는지부터 확인합니다.'],
  ['여러 세대에서 동시에 역류하면 누구에게 알려야 하나요?', '관리사무소나 건물 관리인에게 발생 시각과 피해 층을 공유해 주세요. 공용 배관 점검구 위치와 출입 가능 여부를 확인하면 세대 안쪽과 공용 구간을 나눠 점검할 수 있습니다.'],
  ['하수구가 자꾸 막히면 고압세척을 해야 하나요?', '한 지점에 걸린 이물질은 해당 부분만 제거해도 됩니다. 막힘이 반복되면 배관 안쪽에 기름이나 침전물이 쌓인 길이와 배관 상태를 확인한 뒤 세척 방법을 정합니다.'],
  [r.name+' 하수구 뚫는 비용에 고압세척도 포함되나요?', prices.simple('drain')+'입니다. 고압세척과 내시경 점검, 공용 배관 작업은 별도 견적입니다. 추가 작업은 필요한 이유와 금액을 안내하고 동의하신 뒤 진행합니다.']
 ];
}
const symptoms=[
 ['욕실 바닥에 물이 고여요','샤워할 때만 고이면 배수구 입구와 트랩에 걸린 머리카락이나 비누 찌꺼기를 살핍니다. 세면대 물까지 바닥으로 올라오면 두 배관이 만나는 지점도 확인합니다.'],
 ['베란다나 세탁실이 넘쳐요','세탁기 탈수 때 넘치는지, 비가 올 때만 물이 차는지 알려주세요. 세탁기 배수 호스와 바닥 배수관, 빗물이 빠지는 우수관을 구분해 점검합니다.'],
 ['식당 주방에서 물이 역류해요','설거지가 몰리는 시간에 주방 바닥 배수로가 넘친다면 기름을 거르는 통과 그 뒤쪽 배관을 확인합니다. 마지막 청소 후 얼마 만에 다시 막혔는지도 중요합니다.'],
 ['저층 세대나 외부 맨홀이 넘쳐요','위층에서 물을 쓸 때 아래층으로 역류하면 여러 세대가 함께 쓰는 오수관도 살핍니다. 맨홀은 직접 열지 마시고 관리인에게 역류한 위치를 알려주세요.']
];
function examples(r,esc){
 const [province,city]=r.key.split('/');
 const local=work.select(r.key,'jetting',2);
 const nearby=city?work.select(province+'/'+city,'jetting',1):[];
 const broad=work.select(province,'jetting',1);
 const jets=local.length?local:nearby.length?nearby:broad.length?broad:work.regionalCases.filter(p=>p.service==='jetting').slice(0,1);
 const jobs=[...work.select(r.key,'drain',1),...jets];
 return jobs.map(p=>{
  const scope=work.scope(p,r.key)==='local'?'local':'other';
  return `<a class="dg-case" data-area="${scope}" href="/workcases/${esc(p.id)}"><span>${scope==='local'?'해당 지역':'다른 지역'} · ${p.service==='jetting'?'고압세척':'하수구막힘'} 작업사례</span><strong>${esc(p.fullRegion)} · ${esc(p.building)}</strong>${esc(p.cause)}<b>작업 과정과 결과 보기 →</b></a>`;
 }).join('');
}
function render(r,esc){
 return `<section class="section drain-guide" aria-labelledby="dg-heading"><div class="wrap">
 <div class="section-heading"><span class="eyebrow">${esc(r.name)} 하수구막힘</span><h2 id="dg-heading">어디에서 물이 올라오나요?</h2><p>한 곳만 막혔는지, 다른 곳에서 물을 쓸 때도 역류하는지에 따라 점검할 구간이 달라집니다.</p></div>
 <div class="dg-grid">${symptoms.map(([title,text])=>`<div><h3>${title}</h3><p>${text}</p></div>`).join('')}</div>
 <div class="dg-cost"><h3>${esc(prices.simple('drain'))}</h3><p>작업 시 출장비와 점검비는 무료이며, 못 뚫으면 0원입니다. 내시경 점검과 공용 배관 작업, 고압세척은 현장 확인 후 별도로 견적을 안내합니다.</p></div>
 <h3>단순 막힘과 고압세척은 어떻게 다른가요?</h3>
 <p>배수구 한 곳에 걸린 이물질은 꺼낸 뒤 물이 잘 빠지는지 확인합니다. 배관 벽을 따라 기름때가 두껍게 쌓여 물길이 다시 좁아지는 경우에는 배관 상태와 작업 구간을 확인한 뒤 고압세척을 검토합니다.</p>
 <div class="dg-jobs">${examples(r,esc)}</div>
 <div class="dg-more"><a href="/workcases/jetting">고압세척 작업사례 더 보기 →</a><a href="/guide/drain-odor">배수는 잘되는데 냄새가 난다면 →</a></div>
 </div></section>`;
}
const styles=`
.drain-guide{background:#f4f8fe;color:#142f52;word-break:keep-all;overflow-wrap:anywhere}
.drain-guide h3{font-size:clamp(18px,2vw,22px);line-height:1.45;margin:0 0 7px}
.drain-guide p,.dg-case{font-size:16px;line-height:1.7;color:#415673;margin:0}
.dg-grid,.dg-jobs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.dg-grid>div,.dg-case,.dg-cost{padding:clamp(18px,2vw,26px);border-radius:18px;background:white;border:1px solid #dce6f6}
.dg-cost{margin:16px 0 30px;background:#e5efff}
.dg-jobs{grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));margin:18px 0 12px}
.dg-case{display:flex;flex-direction:column;gap:6px;text-decoration:none}
.dg-case strong{color:#142f52;font-size:18px}
.dg-case span,.dg-case b,.dg-more a{font-size:15px;font-weight:700;color:#1457ad}
.dg-case[data-area=other] span{color:#5b6270}
.dg-case b{margin-top:auto;padding-top:8px}
.dg-case:hover,.dg-case:focus-visible{border-color:#1457ad}
.dg-more{display:flex;gap:0 24px;flex-wrap:wrap}
.dg-more a{padding:12px 0}
@media(max-width:700px){.dg-grid,.dg-jobs{grid-template-columns:1fr}}
`;
module.exports={questions,render,styles};
