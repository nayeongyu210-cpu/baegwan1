'use strict';

const location = require('./intro-location.cjs');
const recorded = require('./intro-records.cjs');
const work = require('./work-photos.cjs');
const {blogPostsFor} = require('./seo-identity.cjs');
const prices = require('./price-policy.cjs');

// Questions concern the caller's property. Do not infer local building stock,
// job frequency or a cause from a place name, review or a company photograph.
const questions = {
  toilet:['변기 수위가 차오른 뒤 물이 천천히 빠지나요?',
    '휴지 외에 빠진 물건이 있다면 크기와 모양을 말씀해 주세요. 다른 변기도 동시에 막혔는지에 따라 확인할 구간이 달라집니다.'],
  sink:['싱크볼에 물이 고이나요, 하부장 바닥으로 물이 올라오나요?',
    '싱크대 물을 뺄 때 주름관 연결부와 바닥 배수구 중 먼저 젖은 곳을 알려주세요. 식기세척기와 배수관을 함께 쓰면 그 연결부도 살핍니다.'],
  drain:['세탁기 물이 빠질 때 욕실이나 베란다 바닥까지 넘치나요?',
    '샤워를 멈추자 고인 물이 빠졌는지, 물을 쓰지 않는 동안에도 다시 올라왔는지 알려주세요. 한 곳만 막혔는지 여러 배수구가 만나는 곳까지 살펴야 할지 판단하는 단서입니다.'],
  jetting:['배수관을 뚫고 얼마 만에 같은 곳이 다시 넘쳤나요?',
    '식당 주방의 바닥 배수로와 건물 밖 오수관은 장비를 넣는 위치가 다릅니다. 마지막으로 청소한 구간과 점검구가 있는 곳을 알려주세요.'],
  leak:['벽이나 천장에 생긴 물 자국이 언제부터 넓어졌나요?',
    '처음 젖은 위치와 물방울이 맺힌 시간대를 알려주세요. 아래층에서 발견했다면 위층 물 사용과 겹치는지 확인한 내용도 도움이 됩니다.'],
  thaw:['냉수와 온수 중 어느 쪽이 나오지 않나요?',
    '주방과 욕실의 상태가 같은지, 실외 수도까지 멈췄는지 알려주세요. 물이 마지막으로 나온 시각과 계량기 위치도 점검 범위를 정하는 단서입니다.'],
  repair:['수전이나 배수관의 어느 연결부에서 물이 떨어지나요?',
    '물을 틀었을 때만 새는지 잠근 뒤에도 계속 젖는지 확인한 내용을 알려주세요. 제품 전체와 연결 부분이 보이는 사진이 있으면 부속 규격을 맞추기 쉽습니다.']
};
const context = {
  village:['집 안 하수구와 마당 배수로 중 어디에 물이 고였나요?',
    '주방이나 욕실에서 물을 쓸 때만 마당 쪽으로 넘치는지, 비가 온 뒤에만 물이 고이는지 구분해 주세요. 대문에서 배수구까지 장비를 옮길 길도 함께 확인합니다.'],
  numbered:['세탁기에서 물이 빠질 때 바닥 배수구도 넘치나요?',
    '세탁기 주변이 젖었다면 배수 호스에서 흐른 물인지 바닥 배수구에서 올라온 물인지 말씀해 주세요. 거품이나 냄새가 처음 생긴 곳도 도움이 됩니다.'],
  legal:['욕실과 주방 중 어느 쪽에서 물이 먼저 올라왔나요?',
    '주방에서 물을 흘린 뒤 욕실 바닥까지 젖었는지, 한 곳에서만 물이 늦게 빠지는지 알려주세요. 증상이 함께 나타난다면 두 배관이 만나는 구간을 살핍니다.'],
  admin:['싱크대 물이 안 빠지거나 바닥까지 젖었나요?',
    '싱크볼에 물이 고일 때 하부장 문 안쪽도 젖었는지 알려주세요. 호스 연결부의 물샘과 안쪽 배수관의 막힘을 구분하는 데 도움이 됩니다.'],
  same:['변기나 바닥 배수구에서 물이 거꾸로 올라오나요?',
    '변기만 불편한지, 물을 내릴 때 바닥 배수구에서도 소리가 났는지 말씀해 주세요. 같은 건물 다른 화장실도 불편하다면 공용 배관 점검까지 고려합니다.'],
  overview:['한 곳만 막혔나요? 다른 배수구에서도 소리가 났나요?',
    '처음 불편했던 곳과 가장 최근에 넘친 곳을 구분해 주세요. 다른 층에서도 같은 증상이 있었다면 관리실이나 건물주에게 들은 점검 내용도 참고합니다.'],
  station:['매장 주방과 공용 화장실 중 어디가 막혔나요?',
    '점포 안 배수로에만 물이 차는지, 옆 매장이나 복도까지 물이 번졌는지 말씀해 주세요. 장비를 옮길 수 있는 입구와 영업 중 작업 가능한 시간도 확인합니다.'],
  plant:['작업장 바닥 배수로와 건물 화장실 중 어디가 불편한가요?',
    '식당이나 사무동에서 생활하수가 역류했다면 처음 넘친 배수구와 영향을 받은 층을 알려주세요. 점검구가 실내인지 건물 밖인지도 확인합니다.'],
  campus:['건물 한 층에서만 화장실 사용이 어렵나요?',
    '화장실 여러 칸이 함께 막혔는지, 세면대에서도 배수가 느려졌는지 알려주세요. 건물 담당자와 확인한 출입 가능 시간도 함께 받습니다.'],
  life:['아파트 세대 안에서 막혔나요, 상가 공용부에서 넘쳤나요?',
    '집 안에서만 물이 고인다면 불편한 곳과 마지막 물 사용 시간을 알려주세요. 상가라면 옆 점포에서도 동시에 물이 올라왔는지와 작업 가능한 시간을 확인합니다.'],
  district:['변기·싱크대·하수구 중 어디가 불편한가요?',
    '물이 천천히 내려가는지, 물을 쓰지 않을 때도 역류하는지 알려주세요. 최근 뚫은 곳이 다시 막혔다면 마지막 작업 시점과 손본 배관도 참고합니다.'],
  wide:['배관이 막혔다면 처음 물이 넘친 위치부터 알려주세요.',
    '한 가구 안의 문제인지 여러 층에 같은 불편이 있는지 확인합니다. 음식점은 주방 배수로와 기름 분리조 중 어디에 물이 차는지 알려주시면 점검할 순서를 정할 수 있습니다.']
};

// Individual enquiries for places where a service can be ambiguous.
// These are advice, not incident reports.
const notes = {
  'seoul/강동구/천호동':['천호동 상가에서 주방 하수구가 다시 넘치나요?',
    '싱크대 아래에서 처음 넘쳤는지 마감 청소 때 바닥 배수로가 먼저 찼는지 알려주세요. 점포 안에서만 물이 고이면 주방 배관부터 살피고, 옆 매장도 불편하면 건물의 공용 배수관까지 점검할지 확인합니다.'],
  'seoul/관악구/신림동/drain':['신림동 원룸에서 물을 쓰지 않을 때도 욕실로 물이 올라오나요?',
    '저층에서 하수구가 넘쳤다면 위층에서 물을 쓰던 시점과 겹쳤는지, 같은 건물 다른 세대의 배수는 어떤지 알려주세요. 바닥 한 곳만 느리게 빠지는 경우와 구분해 점검합니다.'],
  'seoul/강북구/번동/toilet':['번동에서 변기만 막힌 건지 욕실 바닥도 넘친 건지 살펴보세요.',
    '물건이 빠진 직후 한 칸만 막혔다면 물건의 모양과 크기를 먼저 확인합니다. 변기 물을 내릴 때 바닥에서 소리가 났다면 어느 배수구였는지도 알려주세요.'],
  'seoul/강북구/수유동/drain':['수유동 빌라에서 주방 물을 뺄 때 다른 배수구까지 넘치나요?',
    '한 세대 안에서만 물이 고이는지, 같은 라인의 저층에서도 역류했는지에 따라 점검할 곳이 달라집니다. 관리실이나 집주인이 외부 맨홀을 점검한 적이 있다면 그 내용도 알려주세요.'],
  'seoul/강남구/개포동/toilet':['개포동 아파트에서 안방과 거실 중 어느 변기가 막혔나요?',
    '두 곳 중 한쪽만 차오르는지, 양쪽 수위가 함께 움직이는지 알려주세요. 방향제 걸이나 작은 물건이 빠졌다면 같은 제품 사진으로 회수 방법을 상담할 수 있습니다.'],
  'seoul/강서구/화곡동/toilet':['화곡동 다가구주택에서 변기 수위가 저절로 올라갔나요?',
    '집에서 물을 쓰지 않은 시간에도 물이 차올랐다면 방문할 층과 처음 증상이 나타난 때를 알려주세요. 건물 공용관을 확인해야 하는지 판단하는 데 도움이 됩니다.'],
  'gyeonggi/수원시-팔달구/인계동':['인계동 상가 화장실에서 한 칸만 막혔나요?',
    '단단한 물건이 빠진 뒤 변기 물이 멈췄다면 다시 물을 내리지 말고 물건의 종류부터 알려주세요. 다른 칸도 동시에 막혔다면 바닥 아래 오수관까지 확인할 필요가 있는지 살핍니다.'],
  'gyeonggi/수원시-팔달구/인계동/toilet':['인계동 변기 막힘은 물건이 빠진 시점과 수위 변화를 먼저 확인합니다.',
    '칫솔처럼 길고 단단한 물건은 위치와 방향에 따라 꺼내는 방법이 달라집니다. 변기 안에서 회수할 수 있는지 확인하고 탈거가 필요하면 작업 범위와 비용을 먼저 설명합니다.'],
  'seoul/송파구/잠실동/sink':['잠실동에서 싱크대 물이 빠질 때 하부장 쪽으로 역류하나요?',
    '식기세척기를 쓸 때와 싱크볼의 물을 뺄 때 중 어느 때 소리가 나는지 알려주세요. 두 기기가 같은 배수구를 쓰면 호스가 연결된 부분과 안쪽 배수관을 차례로 살핍니다.'],
  'gyeonggi/부천시-원미구/중동/drain':['부천 중동 음식점에서 설거지를 마칠 때 바닥으로 물이 차오르나요?',
    '주방 바닥 배수로의 어느 끝에서 물이 올라오는지, 기름 분리조 주변에도 물이 고였는지 말씀해 주세요. 매장 마감 시간에 맞춰 점검할 범위를 정합니다.'],
  'seoul/강남구/역삼동/toilet':['역삼동 사무실 화장실의 한 칸만 물이 내려가지 않나요?',
    '막힌 칸 옆 변기와 세면대의 배수 상태도 참고합니다. 건물 공용 화장실이라면 방문할 층과 시설 담당자가 출입을 안내할 수 있는 시간도 알려주세요.'],
  'chungnam/천안시-서북구/신불당':['신불당 아파트에서 식기세척기를 쓸 때 싱크대 배수구가 넘치나요?',
    '식기세척기가 배수할 때만 역류한다면 연결 호스가 보이는 사진이 도움이 됩니다. 평소 설거지 때도 물이 고이면 싱크볼 아래와 바닥 배관을 함께 확인합니다.'],
  'chungnam/천안시-서북구/구불당':['구불당에서 예전에 뚫었던 배수관이 다시 막혔나요?',
    '지난번 손본 곳이 싱크대 아래 호스인지 벽이나 바닥으로 이어지는 관인지 알려주세요. 이후 얼마 만에 배수가 느려졌는지에 따라 다시 확인할 범위를 정합니다.']
};

// A district's intake questions are useful for a new enquiry, even when
// this town has no job. Never use the district's story, address or photos.
const intake = {
  toilet:['변기 한 곳만 막혔나요, 욕실 바닥으로도 물이 올라오나요?',
    '변기 안에서 꺼낼 수 있는지 먼저 살피고, 도기를 분리해야 한다면 이유와 비용을 작업 전에 설명합니다.'],
  drain:['하수구가 막혔다면 물이 남아 있는 곳부터 확인합니다.',
    '한 곳에만 물이 남는지, 다른 배수구에서도 동시에 소리가 났는지에 따라 점검 범위가 달라집니다.'],
  sink:['싱크대가 막혔다면 물이 차기 직전에 무엇을 하고 계셨나요?',
    '싱크볼 아래 트랩과 호스부터 확인하고, 바닥 배관 문제라면 장비를 어디까지 넣어야 할지 설명합니다.'],
  jetting:['한번 뚫었던 하수구가 다시 막혔나요?',
    '부분적으로 뚫는 작업과 배관 전체를 씻어내는 작업은 범위가 달라서, 세척이 필요한 구간을 확인한 뒤 견적을 안내합니다.']
};
function districtAdvice(r,type) {
  const district = r.key.split('/').slice(0,2).join('/');
  const recent = work.select(district);
  const preferred = ({numbered:'drain',same:'toilet',admin:'sink',village:'jetting'})[type];
  const eligible = recent.filter(job=>intake[job.service] && recorded(job));
  const sample = eligible.find(job=>job.service===preferred) || eligible[0];
  if (!sample) return;
  const [lead,detail] = intake[sample.service];
  return [lead,recorded(sample).ask+' '+detail];
}

function makeIntro(r,service,short) {
  const place=location(r);
  const selected=work.select(r.key,service);
  const item=selected.find(c=>recorded(c));
  const copy=recorded(item);
  const note=notes[r.key+(service?'/'+service:'')];
  const post=blogPostsFor(r.key,service)[0];
  const topic=service||post?.service;
  const broad=r.kind==='city'||r.kind==='province';
  const [lead,advice]=note||questions[topic]||(!copy&&r.kind==='town'&&districtAdvice(r,place.type))||context[place.type]||context.district;
  const name=r.name;
  let hero,body,summary;
  if(copy) {
    const where=item.fullRegion.replace(/^세종 세종시 /,'세종시 ');
    const story=where+' 작업 사례 · '+copy.note;
    const follow=selected.find(c=>c!==item && c.regionKey===item.regionKey && c.service!==item.service && recorded(c));
    hero=broad ? lead+' '+place.cue : name+' '+(short||work.labels[item.service])+' 상담 · '+copy.ask;
    body=story+' '+(follow?'같은 동네의 다른 작업 사례 · '+recorded(follow).note+' ':'')+place.detail;
    summary=broad?place.cue:copy.ask;
  } else {
    hero=note?lead:lead+' '+place.cue;
    body=advice+' '+place.detail;
    summary=note?lead:service?place.cue:lead+' '+place.cue;
  }
  const price=prices.regionalCost(service);
  const terms=price ? price+'. 작업 시 출장·점검비 무료, 못 뚫으면 0원.' : '작업 범위와 비용은 현장 확인 후 먼저 안내합니다.';
  return {hero,body,summary,terms,credit:place.credit};
}
module.exports=makeIntro;
