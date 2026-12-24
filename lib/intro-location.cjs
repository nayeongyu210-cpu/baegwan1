'use strict';

const {districts,date} = require('./address-names.json');
const {data,regions,areaAliases} = require('./region-registry.cjs');
const unique = values => [...new Set(values.filter(Boolean))];
const examples = (names,n=3) => names.slice(0,n).join('·') + (names.length>n ? ' 등' : '');
function subject(word) {
  return word+(/[가리로]$/.test(word)?'가':'이');
}
const groupKey = r => r.key.split('/').slice(0,2).join('/');
const compact = s => s.replace(/[.,·\s]/g,'');
const byDistrict = new Map();
for (const [key,[offices,villages]] of Object.entries(districts)) {
  const names = new Map(), legal = new Map();
  for (const [office,towns] of Object.entries(offices)) {
    // Only normalize the administrative spelling. 홍제제1동 → 홍제1동.
    names.set(compact(office).replace(/제(?=\d)/,''),office);
    names.set(compact(office),office);
    for (const town of towns) {
      if (!legal.has(town)) legal.set(town,[]);
      legal.get(town).push(office);
    }
  }
  byDistrict.set(key,{names,legal,offices,villages});
}

const cities = data.regions.filter(r=>r.kind==='city');
const townsByName = new Map();
for(const r of data.regions) {
  if(r.kind!=='town'||r.overviewOf) continue;
  const id=r.province+'|'+r.name;
  if(!townsByName.has(id)) townsByName.set(id,[]);
  townsByName.get(id).push(r);
}

function address(cue,detail,type,source=true) {
  return {cue,detail,type,credit:source?'주소 자료 출처 · 행정안전부 주민등록 행정기관 및 관할구역 · '+date+' 기준':''};
}
function townAddress(r) {
  const scope=byDistrict.get(groupKey(r));
  const n=r.name;
  if(r.overviewOf?.length) {
    const parts=unique(r.overviewOf.map(key=>regions.get(key)?.name));
    return address(n+' 배관 상담은 '+examples(parts)+'의 세부 주소로 접수합니다.',
      '이 안내는 '+parts.join('·')+'을 함께 다룹니다. 동 번호가 헷갈리면 도로명과 건물번호를 알려주세요.','overview',false);
  }
  const villages=scope?.villages[n];
  if(villages?.length) {
    const same= villages.filter(v=>v.includes('('));
    if(same.length>1) return address(n+'에는 '+same.join('·')+'처럼 한글 이름이 같은 리가 있습니다.',
      n+'에서 '+same.join('·')+'처럼 발음이 같은 주소는 도로명과 건물번호를 확인합니다. 건물 앞까지 차량이 들어갈 수 있는지도 알려주세요.','village');
    const sample=examples(villages);
    return address(n+' '+examples(villages,2)+'에서 방문을 원하시면 리 이름과 번지를 알려주세요.',
      n+'에 속한 법정리는 '+sample+'입니다. 도로명주소를 쓰시면 건물번호까지, 지번을 쓰시면 리 이름과 번지까지 알려주세요.','village');
  }
  const office = scope?.names.get(compact(n));
  const placeNames=scope?.offices[office]||[];
  const admins=scope?.legal.get(n)||[];
  const display=official=>{
    const simple=official.replace(/제(?=\d)/,'');
    return regions.has(groupKey(r)+'/'+simple) ? simple : official;
  };
  if(placeNames.length>1) {
    const parts=examples(placeNames);
    return address(n+'에서는 '+parts+'의 지번 주소로도 방문을 요청하실 수 있습니다.',
      '행정동 '+n+' 관할에는 '+subject(parts)+' 포함됩니다. 건물의 지번에 적힌 동 이름이나 도로명주소를 알려주세요.','admin');
  }
  if(placeNames.length===1 && placeNames[0]!==n) {
    const primary=placeNames[0];
    const related=(scope.legal.get(primary)||[]).filter(x=>x!==office).map(display);
    return address(n+'의 지번에 '+subject(primary)+' 적혀 있어도 그대로 접수하시면 됩니다.',
      '행정동 '+n+'의 법정동 이름은 '+primary+'입니다. '+(related.length
        ? examples(related)+'에서도 같은 법정동 이름을 쓰는 곳이 있어 도로명과 건물번호로 방문 위치를 확인합니다.'
        : '도로명주소로 요청하실 때는 건물번호와 출입구 위치를 알려주세요.'),'numbered');
  }
  if(admins.length>1) {
    const names=admins.map(display);
    return address(names.slice(0,2).join('·')+' 같은 행정동 이름 대신 '+n+' 지번으로도 방문을 요청하실 수 있습니다.',
      n+' 지번을 쓰는 곳은 주소에 따라 '+examples(names)+' 관할로 나뉩니다. 행정동을 모르셔도 도로명과 건물번호로 방문 위치를 확인할 수 있습니다.','legal');
  }
  if(admins.length===1 && admins[0]!==n) {
    const parent=display(admins[0]),siblings=scope.offices[admins[0]].filter(x=>x!==n);
    return address('지번 주소에 '+n+' 표기가 있는 곳은 '+parent+' 관할입니다.',
      (siblings.length?parent+' 관할에는 '+n+' 외에도 '+subject(examples(siblings))+' 있습니다. ':n+'은 '+parent+' 관할입니다. ')+
      '상담할 때 지번에 표시된 동 이름과 번지를 함께 말씀해 주세요.','legal');
  }
  const duplicates=(townsByName.get(r.province+'|'+n)||[]).filter(t=>t.city!==r.city);
  if(duplicates.length) {
    const locations=examples(unique([r.city,...duplicates.map(t=>t.city)]));
    return address(locations+'에 '+n+'이 있습니다. 방문할 시·군·구까지 알려주세요.',
      locations+'에 같은 이름의 '+n+'이 있어요. ‘'+r.city+' '+n+'’ 다음에 도로명과 건물번호를 적으면 위치를 구분하기 쉽습니다.','same');
  }
  if(office && admins.length) {
    const terms=unique(areaAliases.terms(r).filter(v=>v!==n && !n.startsWith(v) && v.length>1));
    if(terms.length) return address(examples(terms,2)+' 주변에서 '+n+'으로 출장을 요청하실 때는 건물명을 함께 알려주세요.',
      examples(terms,2)+' 주변이라면 건물 주소가 '+r.city+' '+n+'인지 확인해 주세요. '+n+'은 행정동과 법정동의 이름이 같습니다.','same');
    return address(r.city+' '+n+'은 행정동과 법정동 이름이 같습니다.',
      r.city+' '+n+'은 행정동과 지번의 동 이름이 같습니다. 상가와 주거동의 입구가 나뉘면 방문할 쪽도 알려주세요.','same');
  }
  return address(r.city+' '+n+' 출장 위치는 건물명과 도로명으로 확인합니다.',
    '건물번호와 방문할 층을 알려주시면 '+r.city+' '+n+'의 현장 주소를 확인합니다.','other',false);
}
function lifeAddress(r) {
  const keys=r.officialKeys||areaAliases.forRegion(r).flatMap(x=>x.officialKeys);
  const towns=unique(keys.map(k=>regions.get(areaAliases.routes.get(k)||k)).filter(t=>t?.kind==='town'&&t.province===r.province).map(t=>t.name));
  const n=r.name;
  const station=/역$|정류장|터미널|사거리|네거리|로데오|시장|거리$|길$/.test(n);
  const plant=/공단|산단|산업단지|테크노|밸리/.test(n);
  const campus=/대학교?$|대학$|캠퍼스|^(단국|백석|상명|나사렛|호서|선문|순천향)대$/.test(n);
  const prompt=station?'가까운 출구나 교차로에서 건물로 들어가는 방향과 매장 층수를 알려주세요.'
    :plant?'차량 출입이 가능한 문과 작업할 건물 번호, 사전 출입 등록 여부를 확인해 주세요.'
    :campus?'학교 안 건물이면 건물명과 층수, 학교 밖이라면 도로명과 건물번호를 알려주세요.'
    :'단지명과 동 번호, 상가인 경우 간판과 출입구가 있는 쪽을 알려주세요.';
  // Alias cross-references come from the site's directory, not official boundaries.
  const where=towns.length?examples(towns):r.city||r.shortProvince;
  return address(towns.length?n+' 주변은 '+where+' 주소로도 배관 상담을 받으실 수 있습니다.':n+' 일대는 방문할 건물과 출입구를 함께 확인합니다.',
    (towns.length?n+' 주변에서 '+where+' 주소로 방문을 요청하실 수 있습니다. ':n+' 일대는 도로명주소로 방문할 건물을 확인합니다. ')+prompt,
    station?'station':plant?'plant':campus?'campus':'life',false);
}
function broaderAddress(r) {
  const children=cities.filter(c=>r.kind==='province'?c.province===r.province:c.key.startsWith(r.key+'-'));
  if(children.length && r.key!=='sejong') {
    const names=unique(children.map(t=>r.kind==='province'?t.name.split(' ')[0]:t.name));
    const within=r.kind==='city'?names.map(x=>x.replace(r.name+' ','')):names;
    return address(r.name+' '+examples(within)+'에서 출동을 요청할 때는 동네까지 알려주세요.',
      r.name+'의 '+examples(within)+'에서 상담하실 때는 방문할 동이나 읍·면과 건물 이름을 알려주세요. 같은 이름의 단지가 있는 경우 도로명으로 위치를 확인합니다.','wide',false);
  }
  const scope=byDistrict.get(r.key==='sejong'?'sejong/세종시':r.key);
  const villages=Object.keys(scope?.villages||{}),towns=[...(scope?.legal.keys()||[])];
  const places=unique([towns[0],villages[0],towns[1],villages[1],towns[2],villages[2]]).slice(0,3);
  const names=places.join('·');
  return address(r.name+' '+names+' 등에서 방문을 요청하시면 상세 주소로 출동 위치를 확인합니다.',
    r.name+'에서는 '+names+' 등 방문할 지역을 먼저 확인합니다. '+(villages.length?'읍·면의 지번 주소는 리와 번지까지, 도로명주소는 건물번호까지 알려주세요.':'상가라면 출입구와 층수, 공동주택이라면 단지명과 동 번호를 알려주세요.'),
    'district',!!scope);
}
const cached=new Map();
module.exports = function location(r) {
  if(!cached.has(r.key)) cached.set(r.key,r.kind==='town'?townAddress(r):r.kind==='life'?lifeAddress(r):broaderAddress(r));
  return cached.get(r.key);
};
