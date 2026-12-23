const fs=require('node:fs');
const path=require('node:path');
const {data,regions,areaAliases,serviceScopes}=require('./region-registry.cjs');
const prices=require('./price-policy.cjs');
const livingAreas=require('./living-areas.cjs');
const contentPages=require('./content-pages.cjs');
const drainGuide=require('./drain-guide.cjs');
const regionalPresentation=require('./regional-presentation.cjs');
const buildingTypes=require('./building-types.cjs');
const workPhotos=require('./work-photos.cjs');
const {businessRef,blogServicePairs}=require('./seo-identity.cjs');
const {matching:matchingProfiles}=require('./review-markup.cjs');
const {profileByKey}=require('./region-context.cjs');
const coreAreaInsights=require('./core-area-insights.cjs');
const origin='https://www.baegwan1.co.kr';
const services={
 toilet:{name:'변기막힘',short:'변기 막힘',headline:'변기가 막혔나요?',terms:'변기 뚫는 곳·변기 역류·이물질 제거',description:'변기 물이 안 내려가거나 넘칠 때, 물티슈로 막히거나 칫솔·장난감 등 물건이 들어갔을 때 제거 방법을 안내합니다. 변기 부속 교체와 물통 수리도 함께 상담하실 수 있습니다.',symptom:'변기에 물건이 빠졌을 때도 가능한가요?',answer:'변기 칫솔 빠짐, 장난감과 물티슈 등 이물질은 종류와 위치에 따라 제거 방법이 다릅니다. 물을 반복해 내리지 말고 들어간 물건과 현재 물 높이를 알려주세요. 관통이나 회수, 변기 탈거가 필요한지 확인한 뒤 작업 범위와 비용을 안내합니다. 물이 천천히 내려가거나 뚫어뻥으로도 해결되지 않을 때에는 물을 계속 내리지 마세요. 물티슈·생리대처럼 엉키는 물질과 칫솔·플라스틱 같은 단단한 물건은 제거 방법이 달라, 빠진 물건을 먼저 확인합니다.',cost:`${prices.simple('toilet')}입니다. 못 뚫으면 비용을 절대 받지 않습니다. 변기 뚫는 비용은 막힌 위치, 이물질 회수나 변기 탈거, 장비 사용 여부에 따라 달라집니다. 작업 시작 전 현장 견적을 설명합니다.`},
 sink:{name:'싱크대막힘',short:'싱크대 막힘',headline:'싱크대 물이 안 빠지나요?',terms:'싱크대 역류·세면대 막힘·배수구 교체',description:'싱크대 물이 안 빠지거나 물이 올라오는 증상, 기름때·음식물로 인한 배수 불량을 확인합니다. 세면대 물 안 빠짐과 세면대 배수구·트랩 교체도 상담해 드립니다.',symptom:'싱크대가 자꾸 역류하는 이유는 무엇인가요?',answer:'싱크대 기름때나 음식물, 트랩과 연결관의 상태 등 여러 원인이 있을 수 있습니다. 언제 물이 올라오는지와 다른 배수구의 상태를 알려주시면 점검에 도움이 됩니다. 필요한 경우 배관 내시경으로 확인한 뒤 관통·세척 또는 부품 교체 방법을 안내합니다. 주름관과 하부장 누수인지, 배관 안의 기름때 막힘인지 먼저 구분합니다. 물을 쓰지 않아도 역류한다면 공용관 문제도 살펴보고, 석션·관통·배관 세척 중 필요한 방법을 안내합니다.',cost:`${prices.simple('sink')}입니다. 못 뚫으면 비용을 절대 받지 않습니다. 싱크대 막힘 비용은 배관 길이와 오염 상태, 관통 또는 세척 범위에 따라 달라집니다. 세면대 단순 막힘은 ${prices.short('basin')}부터이며, 세면대 트랩과 배수구 교체는 제품·부품과 설치 조건을 확인해 별도 견적을 안내합니다.`},
 drain:{name:'하수구막힘',short:'하수구 막힘',headline:'하수구 물이 올라오나요?',terms:'하수구 뚫는 곳·하수구 역류·배수구 악취',description:'욕실 배수구 막힘, 화장실 바닥 물 고임, 베란다 우수관 막힘과 세탁실 배수구 역류를 점검합니다. 식당 하수구 막힘과 상가 하수구 역류, 오수관·맨홀·빌라 공동배관 문제도 작업 범위를 확인해 안내합니다.',symptom:'하수구 악취나 벌레도 상담할 수 있나요?',answer:'하수구 악취나 화장실 찌린내는 막힘 외에 트랩, 봉수와 연결부의 문제일 수 있습니다. 머리카락 등 이물질과 물 흐름을 확인하고, 하수구 트랩 설치나 벌레 차단 부품이 필요한지 살펴봅니다. 정화조 역류나 건물 공용관 문제는 현장 진단 후 작업 가능 범위부터 안내합니다. 세탁기 탈수 때만 넘치는지, 다른 배수구도 함께 막히는지 확인하면 점검에 도움이 됩니다. 악취는 트랩과 봉수를 살펴보며, 배수관 세정제와 락스 등 약품을 섞어 사용하지 마세요.',cost:`${prices.simple('drain')}입니다. 못 뚫으면 비용을 절대 받지 않습니다. 하수구 뚫는 가격은 막힌 위치와 깊이, 오수관·우수관·맨홀 등 작업 구간, 사용 장비에 따라 달라집니다. 고압세척이나 공동배관 작업은 현장 확인 후 별도 견적입니다.`},
 jetting:{name:'고압세척',short:'배관 고압세척',headline:'배관 세척이 필요한가요?',terms:'하수구 고압세척·배관 내시경·관로 탐지',description:'배관 고압세척과 하수구 고압세척으로 쌓인 기름때·퇴적물의 세척 범위를 확인합니다. 식당 주방 그리스트랩 청소, 맨홀 고압세척, 빌라 공동배관과 아파트 횡주관 세척은 현장 구조와 관리 주체를 확인해 안내합니다.',symptom:'내시경 촬영이나 관로 탐지는 언제 필요한가요?',answer:'막힘이 반복되거나 배관 내부와 문제 구간의 확인이 필요할 때 배관 내시경 촬영과 하수구 관로 탐지를 검토합니다. 검사로 확인 가능한 범위와 장비 접근 조건을 설명한 뒤 진행하며, 모든 현장에 같은 장비나 세척 방법을 적용하지는 않습니다. 식당의 기름 슬러지, 카페의 커피 찌꺼기, 소변기 요석처럼 원인에 따라 작업 방법이 달라집니다. 영업 전 작업이 필요하면 희망 시간을 알려주시고, 공용배관은 관리사무소·관리자와 작업 범위를 확인해 주세요.',cost:'고압세척 비용은 배관 길이와 굵기, 오염·퇴적 정도, 장비 설치 공간과 세척 범위에 따라 결정됩니다. 그리스트랩과 공용 횡주관·맨홀 청소는 배출물 처리 등 필요한 조건까지 확인하고 작업 전 견적을 안내합니다.'},
 leak:{name:'누수탐지',short:'누수 탐지·수리',headline:'물이 새고 있나요?',terms:'수도 누수·천장 누수·난방배관 누수',description:'윗집 물샘이나 아랫집에서 물이 샌다는 연락, 천장 물방울과 화장실 누수 증상을 상담합니다. 수도계량기가 계속 돌아가거나 수도요금이 갑자기 늘어난 경우, 온수·직수·난방배관과 분배기의 누수 의심 구간을 확인합니다.',symptom:'아랫집에서 물이 샌다고 하는데 어디를 확인하나요?',answer:'천장에 물이 보인다고 해서 바로 윗집 특정 배관이 원인이라고 단정할 수는 없습니다. 물이 보이는 위치와 발생 시점, 물 사용과의 관계를 확인한 뒤 탐지 범위를 안내합니다. 보일러 배관 누수와 난방배관 누수, 분배기 누수도 현장 조건에 맞춰 점검합니다. 수도요금 증가나 보일러 물 보충 오류가 있다면 발생 시점도 알려주세요. 탐지비와 수리비, 원인을 찾지 못했을 때의 비용 조건을 사전에 설명합니다. 보험 접수용 자료는 상담 시 요청해 주세요.',cost:'누수탐지 비용은 탐지 범위, 배관 종류와 현장 접근 조건에 따라 달라집니다. 원인을 확인한 뒤 수리·굴착·마감 복구가 필요한 경우 해당 범위의 비용도 먼저 설명합니다. 사진만으로 정확한 최종 금액을 확정하기 어려운 이유입니다.'},
 thaw:{name:'동파해빙',short:'동파 해빙',headline:'수도관이 얼었나요?',terms:'수도 동파·계량기 동파·언 수도 녹임',description:'수도 동파, 계량기 동파와 보일러 동파 의심 증상을 확인합니다. 언 수도 녹임, 언 하수구 녹임과 배관 해빙 작업은 얼어 있는 구간과 배관 재질, 파손 여부에 맞춰 안내합니다.',symptom:'얼어 있는 배관은 어떻게 작업하나요?',answer:'급수가 멈춘 구간과 노출된 배관·계량기 상태를 먼저 확인합니다. 배관 재질과 전기·장비 접근 조건에 맞는 방법을 설명하고 해빙을 진행합니다. 물이 다시 나온 뒤에도 파손과 누수 여부를 점검하며, 계량기 자체 교체 등 관리 기관이 처리할 범위는 구분해 안내합니다. 냉수와 온수 중 어느 쪽이 나오지 않는지 알려주세요. 배관에 불꽃이나 끓는 물을 사용하지 말고, 계량기가 깨졌다면 관할 수도사업소에 먼저 문의하세요. 해빙 후에는 누수도 확인합니다.',cost:'배관 해빙 비용은 얼어 있는 구간과 길이, 장비 사용과 배관 파손 여부에 따라 달라집니다. 부품 교체나 추가 수리가 필요하면 사유와 비용을 먼저 설명하고 동의 후 진행합니다.'},
 repair:{name:'수전교체',short:'배관·자재 교체',headline:'수전·부속을 바꾸고 싶나요?',terms:'세면대 트랩·변기 부속·수도꼭지 누수',description:'싱크대 수전 교체, 화장실·샤워기 수전 교체와 수도꼭지 누수를 상담합니다. 변기 부속 교체와 물통 수리, 세면대 배수구·트랩 교체, 변기·세면대 교체는 제품과 연결 상태를 확인해 안내합니다.',symptom:'변기에서 물 새는 소리가 나거나 부속이 고장 났어요',answer:'변기 물통 안의 급수·배수 부속, 연결부와 수전의 상태를 살펴봅니다. 물 새는 소리와 누수 위치, 제품 사진을 알려주시면 부품 확인에 도움이 됩니다. 설치 가능한 부속이나 교체 제품, 철거와 연결 작업의 범위를 먼저 설명합니다. 변기 물통에서 물이 계속 흐르거나 세면대 팝업·앵글밸브에서 물이 새면 제품 사진을 보내주세요. 부속만 교체할 수 있는지와 제품 전체 교체가 필요한지 확인해 자재·시공 범위를 안내합니다.',cost:'변기 교체 비용과 수전·세면대 교체 가격은 제품, 부품, 철거와 설치 조건에 따라 달라집니다. 고객님이 준비한 제품의 설치를 원하시는 경우에도 규격과 연결 상태를 확인한 뒤 작업 견적을 안내합니다.'}
};

const searchIntents={
  "toilet": [
    [
      "변기업체·변기 뚫는 업체를 찾고 있어요",
      "변기막힘 업체나 변기 뚫는 곳을 찾으시면 현재 증상과 주소를 알려주세요. 변기 수리 업체가 필요한 부속 고장인지, 막힘 제거가 필요한지 확인하고 방문 일정과 작업 범위를 안내합니다."
    ],
    [
      "변기 막혔을 때, 뚫어뻥으로도 안 뚫리면 어떻게 하나요?",
      "변기 물이 안 내려가요, 물이 차올라요, 물이 천천히 내려가요 같은 증상은 막힘 위치와 이물질에 따라 점검 방법이 다릅니다. 물이 넘칠 것 같으면 물을 더 내리지 마세요. 뚫어뻥으로 해결되지 않으면 약품이나 도구를 반복 사용하기보다 물 높이와 빠진 물건을 알려주시면 필요한 관통·회수 작업을 안내합니다."
    ],
    [
      "변기 막혔는데 어디에 전화해야 하나요? 근처 뚫는 곳 있나요?",
      "변기 막힘 출장 상담은 070-4506-9113으로 연락하시면 됩니다. 방문받을 시·군·구와 동 이름, 물이 넘치는지와 들어간 물건을 알려주세요. 가까운 지역의 방문 가능 일정부터 확인해 안내합니다."
    ],
    [
      "변기 뚫는 데 얼마예요? 자꾸 막히면 변기를 바꿔야 하나요?",
      `단순 변기 막힘은 ${prices.short('toilet')}부터 안내하지만 이물질 회수, 변기 탈거와 장비 사용에 따라 비용이 달라집니다. 변기가 자꾸 막히거나 물 내릴 때 꿀렁거리는 경우 내부 트랩과 연결 배관을 먼저 확인하며, 반복 막힘만으로 변기 교체를 결정하지 않습니다.`
    ]
  ],
  "sink": [
    [
      "근처 싱크대 뚫는 곳 있나요? 세면대 막힘도 상담되나요?",
      "싱크대막힘 업체, 싱크대 수리 업체나 세면대막힘 업체를 찾으시면 물이 고이는 위치와 역류 여부를 알려주세요. 배수관 막힘 제거와 트랩·호스 교체 중 필요한 작업을 확인합니다."
    ],
    [
      "싱크대 물이 안 내려가요, 세면대 물이 천천히 빠져요",
      "싱크대 물 안 빠짐, 설거지할 때 물이 올라오는 증상, 세면대 배수 불량은 기름때·음식물·머리카락이나 연결관 상태 등을 확인해야 합니다. 아래장에 물이 새면 사용을 멈추고 사진을 보내주세요. 반복되는 막힘은 연결 배관과 공용관 점검이 필요한지도 안내합니다."
    ],
    [
      "싱크대 밑에서 물이 새는데 어디 불러야 해요?",
      "싱크대 하부장 물샘은 수전 급수 연결부, 배수 호스와 트랩 등에서 발생할 수 있습니다. 설거지할 때만 새는지, 물을 안 써도 새는지 확인해 알려주세요. 사용을 멈추고 젖은 위치와 연결부 사진을 보내주시면 점검·교체 범위를 상담합니다."
    ],
    [
      "싱크대 뚫는 비용이 얼마예요? 뚫어도 다시 막혀요",
      `단순 싱크대 막힘은 ${prices.short('sink')}부터 안내합니다. 반복 역류나 꿀렁 소리, 물이 늦게 빠지는 증상은 기름 퇴적과 배관 구조 등을 점검해야 합니다. 관통으로 가능한지 내시경 검사나 고압세척이 필요한지 확인한 뒤 추가 작업과 비용을 먼저 설명합니다.`
    ]
  ],
  "drain": [
    [
      "하수구업체·하수구 뚫는 업체는 어떤 작업을 하나요?",
      "하수구막힘 업체나 배수구 뚫는 곳을 찾으시면 욕실·주방·베란다 등 막힌 위치를 알려주세요. 하수구 청소 업체가 필요한 퇴적 문제인지, 배관 수리나 공동배관 점검이 필요한지 확인한 뒤 작업을 안내합니다."
    ],
    [
      "화장실 하수구가 막혔어요, 바닥에서 물이 올라와요",
      "화장실 배수구 물 안 빠짐, 하수구 물 역류, 세탁기 돌릴 때 배수구 넘침은 영향을 받는 구간부터 확인합니다. 물 사용을 줄이고 다른 배수구나 다른 세대도 함께 역류하는지 알려주세요. 하수구 냄새와 벌레는 트랩·봉수 상태를 함께 점검합니다."
    ],
    [
      "하수구가 역류하는데 지금 어디 불러야 해요?",
      "하수구 역류나 화장실 바닥 물 넘침이 생기면 연결된 물 사용을 줄이고 역류한 물과의 접촉을 피해주세요. 아파트·빌라에서 여러 세대가 함께 겪는다면 관리사무소에도 알리는 것이 좋습니다. 주소와 역류 위치를 알려주시면 당일·야간 방문 가능 일정을 확인합니다."
    ],
    [
      "화장실 냄새가 심해요. 하수구를 뚫으면 없어지나요?",
      "화장실 하수구 냄새, 싱크대 하수구 냄새와 배수구 벌레는 막힘뿐 아니라 봉수 부족, 트랩·연결부 문제에서도 생깁니다. 냄새만으로 고압세척을 결정하지 않고 물 흐름과 부품 상태부터 확인합니다. 필요한 악취 차단 트랩 설치나 수리 범위와 비용을 안내합니다."
    ]
  ],
  "jetting": [
    [
      "고압세척 업체·배관 청소 업체를 찾고 있어요",
      "하수구 고압세척 업체, 배관 세척 업체나 횡주관 청소 업체를 찾으시면 건물 종류와 반복되는 증상을 알려주세요. 공용관 관리 주체, 장비 접근 공간과 배출물 처리 조건을 확인하고 작업 범위·견적을 안내합니다."
    ],
    [
      "배관 내시경 업체·관로 탐지는 언제 필요한가요?",
      "자꾸 막히는 하수구, 식당 기름 배관 막힘, 공용 배수관 역류는 내부 상태와 문제 구간 확인이 필요할 수 있습니다. 배관 내시경 검사와 관로 탐지로 확인 가능한 범위를 설명하며, 고압세척이 적절한지 현장 상태에 따라 안내합니다."
    ],
    [
      "식당 하수구가 자꾸 막혀요. 고압세척 해야 하나요?",
      "음식점 주방 배관 기름 막힘이나 싱크대·바닥 배수구의 반복 역류는 퇴적 구간을 확인해야 합니다. 그리스트랩과 연결 배관, 공용관의 상태에 따라 관통이나 고압세척을 검토하고 영업 일정과 장비 설치 조건에 맞춰 상담합니다."
    ],
    [
      "고압세척 가격은 얼마예요? 배관 길이에 따라 달라지나요?",
      "배관 고압세척 견적은 길이뿐 아니라 굵기, 퇴적 상태, 꺾임과 장비 접근 조건, 세척·배출물 처리 범위에 따라 달라집니다. 건물 유형과 배관 위치, 반복된 작업 이력을 알려주시면 현장 점검 후 필요한 작업과 비용을 먼저 설명합니다."
    ]
  ],
  "leak": [
    [
      "누수업체·누수탐지 업체·수도 수리 업체도 상담되나요?",
      "누수 수리 업체, 누수탐지 전문업체나 수도설비 업체를 찾으시면 물이 보이는 위치와 발생 시점을 알려주세요. 탐지와 수리·복구는 범위가 다르므로 필요한 작업과 견적을 먼저 안내합니다."
    ],
    [
      "천장에서 물이 떨어져요, 수도요금이 갑자기 많이 나와요",
      "아랫집 천장 물샘, 화장실 물샘, 보일러 배관 누수 의심 증상이나 수도계량기가 계속 도는 상황을 상담합니다. 눈에 보이는 물자국만으로 원인을 확정하지 않고 물 사용과의 관계, 급수·온수·난방 배관 상태를 확인합니다."
    ],
    [
      "아랫집에서 물 샌다고 연락 왔어요. 누구를 불러야 하나요?",
      "누수탐지 상담 시 아랫집 물자국 사진, 물이 새는 시간과 윗집 물 사용 상황을 함께 알려주세요. 아파트라면 관리사무소에도 공유해 공용관과 세대 배관 점검 범위를 확인할 수 있습니다. 원인이 확인되기 전에는 어느 집 책임인지 단정하지 않습니다."
    ],
    [
      "누수탐지 얼마예요? 탐지하면 수리까지 해주나요?",
      "누수 검사 비용은 탐지할 공간과 배관 종류, 접근 조건에 따라 달라집니다. 탐지와 누수 수리, 굴착·마감 복구는 작업 범위가 다를 수 있으므로 포함 항목과 별도 견적을 작업 전에 설명합니다. 온수·수도·난방 중 의심되는 배관을 알려주세요."
    ]
  ],
  "thaw": [
    [
      "해빙 업체·동파 수리 업체·언 수도 녹이는 곳을 찾고 있어요",
      "수도 해빙 업체, 배관 해빙 업체나 동파해빙 업체를 찾으시면 물이 안 나오는 범위와 배관 위치를 알려주세요. 계량기·배관의 동결과 파손 여부를 확인하고 해빙 또는 수리 가능 범위를 안내합니다."
    ],
    [
      "추운 날 수도가 안 나와요, 보일러 온수가 안 나와요",
      "수도가 얼었을 때나 겨울철 온수 안 나옴은 동결 외에 설비 고장 등 다른 원인도 있을 수 있습니다. 찬물·온수 중 어느 쪽이 멈췄는지 알려주시고 불이나 끓는 물로 배관을 직접 가열하지 마세요. 점검 후 현장에 맞는 해빙 방법을 설명합니다."
    ],
    [
      "수도가 얼었는데 어디 전화해요? 오늘 녹일 수 있나요?",
      "수도관 동결이나 계량기 동파가 의심되면 주소와 건물 유형, 집 전체인지 일부 수도만 안 나오는지 알려주세요. 24시간 상담 후 해당 지역 일정과 현장 조건을 확인해 당일 해빙 가능 여부를 안내합니다. 정확한 도착 시간은 접수 시 확인해야 합니다."
    ],
    [
      "언 수도 녹이는 비용이 얼마예요? 녹였는데 물이 새요",
      "해빙 비용은 동결 위치·길이와 장비 사용 조건에 따라 달라집니다. 해빙 후 물이 새면 동파로 파손된 배관이나 연결부 점검이 필요할 수 있어 해당 수도 사용을 중단하고 상태를 알려주세요. 추가 수리가 필요하면 범위와 비용을 먼저 안내합니다."
    ]
  ],
  "repair": [
    [
      "변기 교체 업체·수전 교체 업체·배관 수리 업체를 찾고 있어요",
      "변기 설치 업체, 세면대 교체 업체, 수도꼭지 교체 업체나 배관설비 업체를 찾으시면 제품과 연결부 사진을 보내주세요. 부속 수리로 가능한지 제품 교체가 필요한지 확인하고 자재·철거·설치 비용을 안내합니다."
    ],
    [
      "변기 물이 계속 나와요, 수도꼭지에서 물이 새요",
      "변기 물통 물 안 참, 변기 물이 계속 흐름, 변기 레버 고장이나 싱크대 수전 물샘은 부품 상태를 확인합니다. 샤워기 수전 교체, 세면대 팝업·트랩 교체도 제품 규격과 연결 조건에 맞춰 상담합니다."
    ],
    [
      "변기 물이 안 차요. 변기 고장 나면 어디 불러야 해요?",
      "변기 물통에 물이 안 차거나 물이 멈추지 않는 증상은 급수 밸브와 물통 부속 등의 상태를 확인합니다. 레버가 헛돌거나 변기에서 물소리가 계속 나는 경우에도 제품과 물통 내부 사진을 보내주시면 부품 수리·교체 가능 범위를 상담합니다."
    ],
    [
      "수전 교체 비용은 얼마예요? 제가 산 제품도 설치되나요?",
      "싱크대 수도꼭지, 욕실 샤워 수전과 세면대 수전 교체는 제품 규격·연결 조건, 철거와 설치 범위에 따라 견적이 달라집니다. 직접 구매한 제품은 모델명과 기존 연결부 사진으로 설치 가능 여부부터 확인하며, 별도 부품이 필요하면 비용을 먼저 안내합니다."
    ]
  ]
};
// Keep the selector and resolve endpoint on the same registry.
const selector={};
for(const r of data.regions){
  if(!['town','life'].includes(r.kind))continue;
  const city=r.city==='(직할)'?'세종시':r.city;
  const names=(selector[r.province]??={})[city]??=[];
  if(!names.includes(r.name))names.push(r.name);
  data.lookup[[r.province,city,r.name].join('|')]??=r.key;
}
const areaGuides=new Map(Object.entries(livingAreas).map(([key,area])=>[
  'living-areas/'+key,{key:'living-areas/'+key,name:area.name+' 생활권',area}
]));
const buildingGuide={key:'building-types',name:'건물 유형별 배관 상담'};
const guides=new Map([...areaGuides,[buildingGuide.key,buildingGuide]]);
const guideByProvince=new Map([...areaGuides.values()].flatMap(guide=>
  guide.area.provinces.map(province=>[province,guide])
));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urlPath=(r,service='')=>'/regions/'+r.key.split('/').map(encodeURIComponent).join('/')+(service?'/'+service:'');
function parseRoute(raw){let value;try{value=decodeURIComponent(String(raw||''));}catch{return null;}const parts=value.replace(/^\/+|\/+$/g,'').split('/').filter(Boolean);const guide=guides.get(parts.join('/'));if(guide)return {guide};let service='';if(Object.hasOwn(services,parts.at(-1)))service=parts.pop();const key=parts.join('/'),region=regions.get(key);if(region)return {region,service};const target=regions.get(areaAliases.routes.get(key));return target?{region:target,service,redirect:true}:null;}
const link=(r,text,service='')=>`<a href="${urlPath(r,service)}">${esc(text)}</a>`;
function guideLinks(region){
  const guide=guideByProvince.get(region.key.split('/')[0]);
  return [guide&&link(guide,guide.name+' 안내'),link(buildingGuide,buildingGuide.name)].filter(Boolean).join(' · ');
}
function nearby(r){return data.regions.filter(v=>v.key!==r.key&&(r.kind==='province'?v.province===r.province&&v.kind==='city':!r.city?v.province===r.province:v.province===r.province&&(v.city===r.city||v.city.startsWith(r.city+' '))&&v.kind==='town'));}

// Regional content uses actual hierarchy, address variants and cited place context.
// Do not spin synonyms or invent local incidents to make pages look different.
const regionRows=data.regions;
const provinceOrder=["seoul","gyeonggi","incheon","gangwon","daejeon","sejong","chungbuk","chungnam","jeonnam-gwangju","jeonbuk","busan","daegu","ulsan","gyeongbuk","gyeongnam"];
const provinceRows=regionRows.filter(r=>r.kind==='province').sort((a,b)=>provinceOrder.indexOf(a.key)-provinceOrder.indexOf(b.key));
const cityRows=regionRows.filter(r=>r.kind==='city');
const childrenCache=new Map();
function regionChildren(r){
  if(!childrenCache.has(r.key)){
    const rows=r.kind==='province'
      ?cityRows.filter(v=>v.province===r.province)
      :regionRows.filter(v=>v.kind==='town'&&v.province===r.province&&(v.city===r.city||v.city.startsWith(r.city+' ')));
    if(r.kind==='province'||r.kind==='city'){
      rows.push(...regionRows.filter(v=>v.kind==='life'&&v.key.slice(0,v.key.lastIndexOf('/'))===r.key));
    }
    childrenCache.set(r.key,rows);
  }
  return childrenCache.get(r.key);
}
function familyRegions(r){
  if(r.kind!=='town')return [];
  const base=r.name.replace(/(?:제)?\d+동$/,'동');
  return regionChildren(r).filter(v=>v.key!==r.key&&v.name.replace(/(?:제)?\d+동$/,'동')===base);
}
function localPlaceNames(r){
  const guide=guideByProvince.get(r.key.split('/')[0]);
  if(!guide||!r.city)return [];
  const cityStem=r.city.split(' ')[0].replace(/시$/,'');
  const stem=r.name.replace(/(?:제)?\d+동$/,'').replace(/동$/,'');
  const candidates=guide.area.areas.flatMap(value=>value.split(/,\s*/));
  return [...new Set(candidates.filter(name=>name.startsWith(cityStem)||(r.kind==='town'&&stem.length>=2&&(name.startsWith(stem)||name.startsWith(cityStem+stem)))))].slice(0,12);
}
const customerFaqs=[
  [
    "근처에 변기·싱크대·하수구 뚫는 곳 있나요? 지금 올 수 있나요?",
    "배관1번가에서 365일 24시 상담합니다. 방문받을 지역과 주소, 물이 안 빠지거나 역류하는 위치를 알려주시면 야간·주말을 포함해 가능한 방문 일정과 작업 범위를 확인해 안내합니다."
  ],
  [
    "변기 막혔을 때 뚫어뻥으로도 안 뚫리면 어떻게 하나요?",
    "물을 계속 내리지 말고 물티슈나 칫솔·장난감 같은 이물질이 들어갔는지 알려주세요. 물이 천천히 내려가거나 넘칠 때도 위치를 확인해 관통·석션·회수 방법을 안내하고, 변기 탈거가 필요한 경우 먼저 설명합니다."
  ],
  [
    "싱크대 물이 안 내려가거나 기름때 때문에 자꾸 역류해요",
    "싱크대 주름관·트랩 문제인지 안쪽 배관의 기름때 막힘인지 살펴봅니다. 하부장 누수나 꾸르륵 소리, 물을 쓰지 않는데 역류하는 증상도 알려주세요. 내시경·스케일링·고압세척은 필요한 범위를 확인해 안내합니다."
  ],
  [
    "화장실·세탁실·베란다 하수구에서 물이 올라오면요?",
    "사용을 멈추고 한 곳만 막혔는지 여러 배수구가 함께 넘치는지 알려주세요. 머리카락 막힘과 악취·트랩 문제를 확인하며, 윗집 물 사용 때 역류하면 관리사무소·관리자와 공용배관 점검 범위를 확인합니다."
  ],
  [
    "하수구 뚫는 비용과 추가 작업은 어떻게 안내하나요?",
    `${prices.summary}입니다. 못 뚫으면 비용을 절대 받지 않습니다. 내시경·변기 탈거·고압세척·자재 교체가 필요하면 작업 방법과 비용을 먼저 설명하고, 고객 동의 후 진행합니다.`
  ],
  [
    "누수탐지·동파 해빙이나 수전·변기 부속 교체도 되나요?",
    "아랫집 천장 물샘, 수도요금 증가, 보일러 물 보충 오류와 온수만 안 나오는 증상도 상담합니다. 수도관 해빙과 수도꼭지·샤워기 수전·세면대 팝업·트랩·변기 부속 교체는 상태와 제품 규격을 확인해 비용을 안내합니다."
  ]
];
const serviceCustomerFaqs={
  "toilet": [
    [
      "뚫어뻥 없이 페트병이나 샴푸로 뚫어도 되나요?",
      "이물질 종류에 따라 효과가 없고 넘침이나 손상이 생길 수 있습니다. 끓는 물·약품을 섞어 넣지 말고, 사용한 제품과 빠진 물건을 알려주세요."
    ],
    [
      "뚫고 나서 또 막히거나 변기 탈거를 해야 한다면요?",
      "반복 막힘은 남은 이물질과 배관 상태를 확인합니다. 변기 탈거·재설치·백시멘트 마감이 필요하면 사유, 비용과 작업 후 사용 시점을 먼저 안내합니다."
    ]
  ],
  "sink": [
    [
      "주름관만 교체하면 되나요, 고압세척까지 해야 하나요?",
      "싱크대 밑 연결관 누수와 안쪽 기름때 막힘은 작업이 다릅니다. 석션·스케일링·고압세척 중 필요한 범위를 확인하며 모든 현장에 고압세척을 권하지는 않습니다."
    ],
    [
      "우리 집은 물을 안 쓰는데 싱크대에서 역류해요",
      "윗집 물 사용 시점과 다른 배수구 상태를 알려주세요. 전용관과 공용관을 구분해 점검하고 공용배관이 의심되면 관리사무소·관리자에게도 알려주세요."
    ]
  ],
  "drain": [
    [
      "화장실 하수구 냄새와 날파리도 트랩으로 해결되나요?",
      "트랩·봉수와 연결부 문제인지 배관 막힘인지 먼저 살펴봅니다. 원인에 따라 배관 청소, 세면대 팝업·배수관 교체나 냄새 차단 트랩 설치를 안내합니다."
    ],
    [
      "세탁기 탈수 때 세탁실·베란다 하수구가 넘쳐요",
      "세탁기 사용을 멈추고 거품과 물이 올라오는 위치를 알려주세요. 여러 배수구가 함께 막히거나 비 오는 날 우수관이 역류하면 관리 주체와 공용구간도 확인합니다."
    ]
  ],
  "jetting": [
    [
      "식당·카페·상가 배관은 얼마나 자주 세척해야 하나요?",
      "기름·음식물·커피 찌꺼기·요석 등 쌓이는 물질과 사용량이 달라 현장 상태에 맞춰 관리 주기를 상담합니다. 그리스트랩·주방 트렌치·횡주관 작업은 영업 시간과 설치 공간도 확인합니다."
    ],
    [
      "빌라 공용 오수관이나 맨홀도 고압세척하나요?",
      "배관 길이와 굵기, 퇴적 상태·배출 경로를 확인해 작업 범위를 안내합니다. 공용관 비용 분담은 관리사무소·관리자와 원인 및 관리 규약을 확인해 협의하세요."
    ]
  ],
  "leak": [
    [
      "수도 계량기 별침이 돌거나 보일러 물 보충 오류가 나요",
      "수도요금 변화, 물 사용 상태와 오류 시점을 알려주세요. 급수·온수·난방배관과 분배기, 방수·배수 문제를 구분해 탐지 범위를 설명합니다."
    ],
    [
      "아랫집 피해 보험 처리에 필요한 서류도 받을 수 있나요?",
      "보험 청구용 견적서·영수증·작업 사진·원인 설명 자료가 필요하면 접수 시 요청해 주세요. 일상생활배상책임보험 적용 여부는 가입 약관과 사고 원인에 따라 보험사에 확인해야 합니다."
    ]
  ],
  "thaw": [
    [
      "냉수는 나오는데 온수만 안 나와도 동파인가요?",
      "동결 외에 밸브·급수·보일러 문제일 수도 있습니다. 수도꼭지별 냉수·온수 상태와 보일러·베란다 노출 배관을 확인해 점검 범위를 안내합니다."
    ],
    [
      "계량기가 깨졌거나 해빙 후 물이 새면 어떻게 하나요?",
      "계량기 동파는 관할 수도사업소에 먼저 문의하세요. 해빙 후에는 파손·누수 여부를 살펴보고 추가 수리와 보온재 작업이 필요한지 확인합니다."
    ]
  ],
  "repair": [
    [
      "변기에서 물이 계속 새는데 부속만 바꿀 수 있나요?",
      "급수·배수 부속과 레버, 연결부를 살펴봅니다. 부속 교체로 가능한지 변기 전체 교체가 필요한지 제품 상태와 규격에 맞춰 설명합니다."
    ],
    [
      "제가 준비한 수전이나 세면대 부품도 설치되나요?",
      "제품 사진과 규격을 먼저 알려주세요. 싱크대·샤워기 수전, 앵글밸브, 세면대 팝업·트랩은 연결 조건을 확인해 출장·철거·설치 견적을 안내합니다."
    ]
  ]
};
function coverageArea(r){
  const name=r.name;
  if(name.split(' ').at(-1)==='동탄구')return '동탄구';
  return name.includes(' ')||!/[구군]$/.test(name)?name:[r.shortProvince,name].filter(Boolean).join(' ');
}
function coverageMessage(r){
  if(r.kind==='city')return '서비스 지역 · '+coverageArea(r)+' 전역';
  const label=areaAliases.display(r);
  const location=[r.city&&!label.includes(r.city)?r.city:'',label].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' ');
  return location+' 주력 활동지역';
}
function faqs(r,service){
  const s=services[service];
  const full=[r.shortProvince,r.city,r.kind==='town'||r.kind==='life'?r.name:''].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' ')||r.name;
  const rows=customerFaqs.map(pair=>pair.slice());
  const searchName=r.kind==='town'?r.name:areaAliases.searchName(r);
  rows[0]=[searchName+' 주변 '+(s?s.short+' 업체':'배관업체')+'를 찾는데 지금 출장 가능한가요?',
    coverageMessage(r)+'. '+searchName+' 출장업체나 근처 변기·싱크대·하수구 뚫는 곳을 찾으시면 주소와 증상을 알려주세요. 365일 24시 출동합니다. 야간·주말·공휴일에도 접수하며, 현장 주소와 증상을 확인해 출동 가능한 시간과 작업 범위를 안내합니다.'];
  if(service==='drain'){
    rows.splice(0,rows.length,...drainGuide.questions(r));
  }else if(s){
    const summary=s.answer.split(/(?<=\.)\s+/).slice(0,2).join(' ');
    rows.splice(1,3,[s.symptom,summary],...serviceCustomerFaqs[service]);
    rows[4]=[r.name+' '+s.short+' 비용과 추가금은 어떻게 확인하나요?',s.cost+' 추가 작업은 사유와 금액을 설명한 뒤 고객 동의 후 진행합니다.'];
    rows[5]=['작업 후 다시 문제가 생기면 어떻게 하나요?','작업 담당자에게 당시 작업 내용과 현재 증상을 알려주세요. 작업 후 문의도 이어서 상담합니다.'];
  }
  const insight=['town','life'].includes(r.kind)?coreAreaInsights.dongInsights[r.key]:coreAreaInsights.find(r);
  if(insight&&Array.isArray(insight.faqs)){
    for(const pair of insight.faqs)rows.push(pair);
  }
  return rows.map(([q,a])=>detail(q,esc(a))).join('');
}
function pageLocationName(r){
  if(r.kind==='life' && r.parentKey==='sejong')return '세종시 '+r.name;
  const displayName=areaAliases.display(r);
  return [r.shortProvince,r.kind==='city'?displayName:r.city,r.kind==='town'||r.kind==='life'?displayName:'']
    .filter((v,i,a)=>v&&a.indexOf(v)===i).join(' ')||r.name;
}
const livingRows=regionRows.filter(r=>r.kind==='life');
function livingAddressGuide(r){
  if(!r.parentKey || r.kind!=='life')return '';
  // These links help visitors select an address. They never reassign jobs or reviews.
  const towns=new Map();
  for(const key of r.officialKeys){
    const town=regions.get(areaAliases.routes.get(key)||key);
    if(town?.kind==='town'&&!towns.has(town.name))towns.set(town.name,town);
  }
  const others=livingRows.filter(v=>v.name===r.name&&v.key!==r.key);
  const prompt=/역$|시장|거리|상권|로데오/.test(r.name)
    ? '가까운 출입구와 건물명, 매장 층을 알려주시면 방문 위치를 확인하기 쉬워요.'
    : /산단|공단|산업단지/.test(r.name)
      ? '사업장 이름과 작업할 건물 번호, 장비 차량이 들어갈 수 있는 출입구를 알려주세요.'
      : '도로명 주소와 건물명을 알려주세요. 아파트는 단지명과 동 번호도 함께 알려주시면 방문 위치를 확인하기 쉬워요.';
  const related=[...towns.values()].map(t=>link(t,t.name)).join(' · ');
  const choices=others.map(t=>link(t,pageLocationName(t))).join(' · ');
  return `<div class="living-address" style="margin-top:16px">
    <h3>${esc(r.name)} 출장 주소 확인</h3><p>${prompt}</p>
    ${related?'<p><strong>주소에 해당하는 동네로 찾기</strong><br>'+related+'</p>':''}
    ${choices?'<p><strong>같은 이름의 다른 지역</strong><br>'+choices+'</p>':''}
  </div>`;
}
function localContextSection(r){
  const fullLoc=pageLocationName(r);
  const nearList=['town','life'].includes(r.kind)?[]:nearby(r).slice(0,10);
  const nearLinks=nearList.map(v=>link(v,v.name)).join(' · ');
  const local=r.kind==='town'||r.kind==='life';
  const places=local?[]:localPlaceNames(r);
  const insight=['town','life'].includes(r.kind)?coreAreaInsights.dongInsights[r.key]:coreAreaInsights.find(r);
  const insightHtml=insight
    ? `<div class="core-area-guide" style="margin-top:18px;padding-top:18px;border-top:1px solid rgba(15,23,42,.1)"><h3 style="margin:0 0 8px;font-size:1.1rem">${esc(insight.title)}</h3><p>${esc(insight.summary)}</p><ul style="margin:10px 0 10px 18px;line-height:1.75">${insight.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p style="margin-top:8px"><strong>주요 출동 거점:</strong> ${esc(insight.landmarks)}</p></div>`
    : '';
  const pubProfile=profileByKey.get(r.key);
  const pubHtml=pubProfile
    ? `<div class="public-area-note" style="margin-top:16px;padding-top:14px;border-top:1px solid rgba(15,23,42,.08)"><h3 style="margin:0 0 6px;font-size:1.02rem">${esc(pubProfile.title)}</h3><p>${esc(pubProfile.intro)}</p><ul style="margin:8px 0 0 18px;line-height:1.7">${pubProfile.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>`
    : '';
  return `<section id="local-coverage" class="section"><div class="wrap"><div class="surface" style="padding:24px"><h2>${esc(fullLoc)}, 어떤 지역과 증상을 출동하나요?</h2><p>${esc(fullLoc)} 일대 아파트·빌라·단독주택·오피스텔·원룸부터 식당·상가·카페·사무실·공장까지 365일 24시 배관 내시경·플렉스 샤프트·고압세척·누수탐지 장비를 싣고 직접 출동합니다.${places.length?` 주요 생활권(${esc(places.slice(0,6).join(', '))}) 및 인근 전역 빠른 방문이 가능합니다.`:''}</p>${livingAddressGuide(r)}${insightHtml}${pubHtml}${nearLinks?`<p style="margin-top:12px"><strong>인근 출동 지역:</strong> ${nearLinks}</p>`:''}</div></div></section>`;
}
function regionalNavigation(r,hasShortcuts){
  const parent=regions.get(r.parentKey || r.key.split('/').slice(0,-1).join('/'));
  const targets=hasShortcuts?[]:r.kind==='province'||r.kind==='city'?regionChildren(r):familyRegions(r);
  const aliasLinks=areaAliases.forRegion(r).flatMap(record=>record.names.map(name=>regions.get(record.parentKey+'/'+name)))
    .filter(v=>v && v.key!==r.key).map(v=>link(v,v.name));
  const items=[parent&&parent.key!==r.key?link(parent,parent.name+' 전체 지역'):null,...new Set([...targets.map(v=>link(v,v.name)),...aliasLinks]),'<a href="/regions">전국 지역 안내</a>',guideLinks(r)].filter(Boolean);
  return '<section id="'+(hasShortcuts?'regional-related':'regional-areas')+'" class="section"><div class="wrap"><nav aria-label="'+esc(r.name)+' 관련 지역"><details class="guide-fold"><summary>'+esc(hasShortcuts?'관련 지역과 생활권 안내':r.kind==='city'?coverageMessage(r)+' 안내':r.name+' 주력 활동지역 안내')+'</summary><p style="line-height:2;margin-top:16px">'+items.join(' · ')+'</p></details></nav></div></section>';
}
let template,regionalTemplate;
function getTemplate(){if(!template)template=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');return template;}
const faqSection=/(<div class="faq-list">)[\s\S]*?(<\/div><\/div><\/section>)/;

function detail(title,lead,content='',open=false){
  return `<details${open?' open':''}><summary>${esc(title)}</summary><p class="faq-answer-lead">${lead}</p>${content?'<p>'+content+'</p>':''}</details>`;
}

function faqSchema(html){
  const text=value=>String(value).replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
  return {'@context':'https://schema.org','@type':'FAQPage',mainEntity:[...html.matchAll(/<details[^>]*><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(m=>({'@type':'Question',name:text(m[1]),acceptedAnswer:{'@type':'Answer',text:text(m[2])}}))};
}

function renderPage({title,description,canonical,pageUrl=canonical,heading,subtitle,sections,context,service,breadcrumbs}){
  const schema={'@context':'https://schema.org','@type':'WebPage',name:title,description,url:pageUrl,inLanguage:'ko-KR',isPartOf:{'@id':origin+'/#website'},about:businessRef()};
  if(service) schema.mainEntity={...service,provider:businessRef()};
  const crumbScript=Array.isArray(breadcrumbs)&&breadcrumbs.length?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:breadcrumbs.map((b,i)=>({'@type':'ListItem',position:i+1,name:b[0],item:b[1]}))}).replace(/</g,'\\u003c')}</script>`:'';
  const layout=context?(regionalTemplate??=regionalPresentation.regionalTemplate(getTemplate().replace(/<nav class="province-shortcuts"[^>]*>[\s\S]*?<\/nav>/,''))):getTemplate();
  return layout
    .replace(/(<article class="price-promise">[\s\S]*?<div>)[\s\S]*?(<\/div><\/article>)/,(_,a,b)=>a+'<h3>변기·세면대·하수구 단순 막힘</h3><strong>'+prices.short('toilet')+'부터</strong><p class="price-secondary">'+prices.simple('sink')+'</p>'+b)
    .replace(/<title>[\s\S]*?<\/title>/,`<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(description)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${canonical}">`)
    .replace(/<h1>[\s\S]*?<\/h1>/,`<h1>${heading}</h1>`)
    .replace(/<p class="hero-sub">[\s\S]*?<\/p>/,`<p class="hero-sub">${esc(subtitle)}</p>`)
    .replace(faqSection,(_,a,b)=>a+sections+b)
    .replace(/<script id="page-faq-schema" type="application\/ld\+json">[\s\S]*?<\/script>/,()=>'<script id="page-faq-schema" type="application/ld+json">'+JSON.stringify(faqSchema(sections)).replace(/</g,'\\u003c')+'</script>')
    .replace('현장에서 확인하는 전문성','배관1번가 작업 안내')
    .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${esc(description)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${pageUrl}">`)
    .replace('</head>',`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>${crumbScript}${context?`<script id="regional-context" type="application/json">${JSON.stringify(context).replace(/</g,'\\u003c')}</script>`:''}</head>`);
}

// Disambiguate identical neighborhood names without repeating long addresses in every title.
const repeatedNames=new Set();
const seenNames=new Set();
for(const r of regionRows){
  if(seenNames.has(r.name))repeatedNames.add(r.name);
  seenNames.add(r.name);
}
const serviceSearchCopy={
  toilet:['변기막힘 뚫는 업체','변기막힘·변기 역류·이물질 제거. 단순 막힘 '+prices.short('toilet')+'부터, 이물질 석션 7만원부터.'],
  sink:['싱크대막힘 뚫는 업체','싱크대막힘·주방 배수구 역류. 단순 막힘 '+prices.short('sink')+'부터. 기름때로 인한 배관 세척은 별도 견적입니다.'],
  drain:['하수구막힘 뚫는 업체','하수구막힘·욕실 배수구 역류·베란다 물 고임. 단순 막힘 '+prices.short('drain')+'부터. 공용 배관과 고압세척은 별도 견적입니다.'],
  jetting:['배관 고압세척 업체','배관 고압세척과 하수구 세척을 상담합니다. 식당 주방 기름때나 공용 배관의 반복 역류는 배관 길이와 세척 범위를 확인해 작업 전 견적을 안내합니다.'],
  leak:['누수탐지 업체','누수탐지와 수도·난방 배관 수리를 상담합니다. 천장 물샘이나 계량기 이상이 있다면 증상을 알려주세요. 탐지비와 수리비를 나눠 사전에 안내합니다.'],
  thaw:['수도 동파해빙 업체','수도 동파해빙과 언 배관 점검을 상담합니다. 냉수와 온수 중 어느 쪽이 나오지 않는지 알려주세요. 해빙 구간과 파손 여부를 확인해 비용을 먼저 안내합니다.'],
  repair:['수전교체·배관 수리 업체','싱크대·샤워기 수전 교체, 변기 부속 수리와 세면대 트랩 교체를 상담합니다. 제품 사진과 설치 위치를 확인해 부품비와 작업비를 미리 안내합니다.'],
};
function serviceSearchMeta(r,service){
  const province=r.key.startsWith('jeonnam-gwangju/')?(/구$/.test(r.city)?'광주':'전남'):r.shortProvince;
  const full=[...new Set([province,r.city,r.name].filter(Boolean))].join(' ').replace(/^세종 세종시/,'세종시');
  const name=repeatedNames.has(r.name)?full:r.name;
  const [subject,copy]=serviceSearchCopy[service];
  const blockage=blockageTopics.includes(service);
  const offer=blockage?prices.short(service)+'부터·24시 출장':'24시 출장·사전 견적';
  const terms=blockage?' 작업 시 출장비·점검비 무료, 못 뚫으면 0원.':'';
  return {
    title:`${name} ${subject} | ${offer} 배관1번가`,
    description:`${full} ${copy}${terms} 배관1번가 365일 24시간 상담.`,
  };
}

function render(region,service=''){
  const s=services[service];
  const loc=region.name,displayName=areaAliases.display(region);
  const searchLocation=pageLocationName(region);
  const pageLocation=region.kind==='city'?coverageArea(region)+' 전역':searchLocation;
  const {title,description}=s?serviceSearchMeta(region,service):{
    title:`${pageLocation} 하수구막힘·싱크대막힘·변기막힘·누수탐지 · 365일 24시 출동 | 배관1번가`,
    description:`출장비 작업 시 무료, 못 뚫으면 비용 0원. ${prices.regionalCost('')}. ${searchLocation} 배관1번가. ${coverageMessage(region)}. 하수구막힘·싱크대막힘·변기막힘·역류·고압세척·누수탐지·동파해빙을 365일 24시 출동 안내합니다.`,
  };
  const keyParts=region.key.split('/');
  const breadcrumbs=[['홈',origin+'/'],['전국 지역 안내',origin+'/regions']];
  const provReg=regions.get(keyParts[0]);
  if(provReg)breadcrumbs.push([provReg.name,origin+urlPath(provReg)]);
  if(keyParts.length>=2){const cityReg=regions.get(keyParts.slice(0,2).join('/'));if(cityReg&&cityReg.key!==provReg?.key)breadcrumbs.push([cityReg.name,origin+urlPath(cityReg)]);}
  if(keyParts.length>=3)breadcrumbs.push([displayName,origin+urlPath(region)]);
  if(s)breadcrumbs.push([s.short,origin+urlPath(region,service)]);
  return regionalPresentation.apply(renderPage({
    title,
    description,
    canonical:origin+urlPath(region,service),
    pageUrl:origin+urlPath(region,service),
    heading:region.kind==='city'?`${esc(coverageArea(region))} 전역 ${s?esc(s.short):'하수구·싱크대·변기 막힘'} <br><em>365일 24시 출동, 배관1번가</em>`:`${esc(displayName)} ${s?esc(s.short):'하수구·싱크대·변기 막힘'}, <br><em>365일 24시 출동, 배관1번가</em>`,
    subtitle:service==='drain'?`${region.name} 욕실·세탁실 배수구부터 식당 주방과 공용 오수관까지, 물이 올라오는 위치와 막힘이 반복되는 시점을 알려주세요.`:`${coverageMessage(region)} · 365일 24시 즉시 출동. ${s?s.short:'하수구막힘·싱크대막힘·변기막힘·고압세척·누수탐지'} 증상과 주소를 알려주시면 빠르게 방문합니다.`,
    sections:faqs(region,service),
    breadcrumbs,
    context:{province:region.province,city:region.city,dong:['town','life'].includes(region.kind)?loc:'',key:region.key},
    service:{
      '@type':'Service',name:s?s.short:'배관 서비스',
      description:(prices.regionalCost(service)?prices.regionalCost(service)+'. ':'')+coverageMessage(region)+'. 365일 24시 출동, 방문 시간은 접수 후 확인합니다.',
      areaServed:{'@type':'Place',name:[region.province,region.city,loc].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' ')},
      provider:businessRef(),
    },
  }).replace('</head>',`<style>
${service==='drain'?drainGuide.styles:''}
.area-shortcuts{scroll-margin-top:100px;margin:0 auto 28px;padding:18px;border-radius:16px;background:#fff;border:1px solid #dce6f6;text-align:left}
.area-shortcuts h3{font-size:18px;margin:0 0 12px;color:#132d53;word-break:keep-all}
.area-shortcuts ul{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0}
.area-shortcuts li{display:flex;align-items:stretch;flex-wrap:wrap;background:#f2f6fd;border-radius:9px;max-width:100%;margin:0;padding:0}
.area-shortcuts a{display:flex;align-items:center;justify-content:center;min-height:44px;padding:6px 10px;font-size:14px;line-height:1.4;color:#1655b8;font-weight:600;border-radius:8px;overflow-wrap:anywhere}
.area-shortcuts .area-name{font-weight:750;font-size:15px;color:#152f54}
.area-shortcuts a:is(:hover,:focus-visible){background:#1655b8;color:white}
@media(max-width:600px){.area-shortcuts{padding:12px}.area-shortcuts ul{gap:6px}.area-shortcuts a{padding:6px 8px}.area-shortcuts li:has(a+a){width:100%}.area-shortcuts li:has(a+a) .area-name{justify-content:flex-start;width:100%;min-height:40px}}
.region-service-links{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:0 auto 24px}
.region-service-links a{display:inline-flex;align-items:center;justify-content:center;text-align:center;min-height:44px;padding:9px 14px;border:1px solid #cbdcf6;border-radius:8px;background:#fff;color:#104fb7;font-size:15px;font-weight:700;line-height:1.4;word-break:keep-all;overflow-wrap:anywhere}
.region-service-links a:hover,.region-service-links a:focus-visible{background:#1260E5;color:#fff;border-color:#1260E5}
@media(max-width:600px){.region-service-links{gap:6px;margin-bottom:18px}.region-service-links a{flex:1 1 42%;padding:8px;font-size:14px}}
</style></head>`).replace('<section id="services"',match=>service==='drain'?drainGuide.render(region,esc)+match:match)
    .replace('<div class="symptoms">',match=>serviceNavigation(region,service)+(service?'':areaShortcuts(region))+match)
    .replace('<section id="faq"',localContextSection(region)+regionalNavigation(region,!service && ['province','city'].includes(region.kind) && regionChildren(region).length>0)+'<section id="faq"'),{key:region.key,service,location:searchLocation,region,serviceName:s?.short});
}

const areaCategories=[
  ['신도시·택지지구','신도시나 택지지구에서 접수할 때는 실제 입주 주소와 단지 또는 건물명을 함께 알려주세요.'],
  ['주요 아파트 단지','단지 이름과 동·호수, 물이 새거나 역류한 위치를 알려주세요. 여러 세대에서 같은 문제가 생기면 관리사무소에 먼저 공유해 주세요.'],
  ['역·번화가·대학·시장·IC','역이나 상권 이름을 먼저 알려주시고, 실제 작업할 건물의 주소와 층을 함께 말씀해 주세요.'],
  ['공단·산업단지','산업단지와 사업장 이름, 작업 구간의 동 번호나 출입구, 장비 차량 진입 가능 여부를 알려주세요.'],
];

const buildingGuideIntro='방문받을 주소, 건물 유형, 문제가 시작된 위치와 시점을 알려주세요. 같은 문제가 다른 세대나 배수구에도 있는지 말씀해 주시면 점검 범위를 안내하는 데 도움이 됩니다.';

function buildingGuideFeedItem(){
  const url=origin+urlPath(buildingGuide);
  const html=`<p>${esc(buildingGuideIntro)}</p>`+buildingTypes.map(({title,types,advice})=>
    `<h2>${esc(title)}</h2><p>${esc(advice)}</p><p>${esc(types)}</p>`
  ).join('');
  return {title:buildingGuide.name+' 안내',url,html};
}

function renderGuide(guide){
  const area=guide.area;
  const description=area
    ? area.name+' 신도시·택지지구, 아파트 단지, 역·상권과 산업단지에서 배관 상담을 접수할 때 참고할 주소 안내입니다.'
    : '아파트·주택, 식당·상가, 공장·창고, 병원 등 건물 유형에 따라 막힘·역류·누수 상담 전에 확인할 사항을 안내합니다.';
  const regionalDirectory='<a href="/regions">전국 지역 안내</a>';
  let sections;
  if(area){
    const provinceLinks=area.provinces.map(key=>link(regions.get(key),regions.get(key).name+' 지역 안내'));
    sections=detail(area.name+'에서 방문 상담을 받으려면',
      '전화나 카카오톡으로 실제 주소와 증상을 알려주세요. 아래에 있는 생활권이나 단지 이름을 함께 말씀해 주시면 방문 위치를 확인하기 쉽습니다.',
      [...provinceLinks,link(buildingGuide,buildingGuide.name),regionalDirectory].join(' · '),true)
      +areaCategories.map(([title,advice],index)=>detail(title,esc(advice),esc(area.areas[index]))).join('');
  }else{
    sections=detail('배관 상담 전에 무엇을 알려주면 되나요?',
      buildingGuideIntro,
      regionalDirectory,true)
      +buildingTypes.map(({title,types,advice})=>detail(title,esc(advice),esc(types))).join('');
  }
  return renderPage({
    title:guide.name+' 안내 | 배관1번가',
    description,
    canonical:origin+urlPath(guide),
    heading:esc(guide.name),
    subtitle:description,
    sections,
  }).replace(/(<div class="cases-rail" id="casesRail">)[\s\S]*?(<\/div><\/div><\/section>)/,(_,start,end)=>start+workPhotos.photos.slice(0,6).map(p=>workPhotos.card(p)).join('')+end).replace(/(<section id="cases"[\s\S]*?<h2>)[\s\S]*?(<\/h2>)/,(_,start,end)=>start+esc(area?area.name+' 배관 작업 안내':'건물 유형별 배관 작업 안내')+end);
}

// Use the same canonical paths for navigation and the service sitemap.
const blockageTopics=['toilet','sink','drain'];
const regionalServiceUrls=(()=>{

  const cityServices=[...serviceScopes].filter(key=>regions.has(key)).flatMap(key=>
    ['drain','sink','toilet','jetting','leak'].map(s=>urlPath(regions.get(key),s)));
  // Preserve individual service links verified by a work record or local article.
  const evidenced=[...workPhotos.regionalCases.map(c=>[c.regionKey,c.service]),...blogServicePairs()]
    .filter(([key,service])=>regions.has(key)&&Object.hasOwn(services,service))
    .map(([key,service])=>urlPath(regions.get(key),service));
  const paths=new Set([...cityServices,...evidenced]);
  // Avoid publishing every possible location/service combination. Only expand
  // the three common blockage topics where the page has local information.
  for(const r of regionRows){
    if(r.kind!=='town' && r.kind!=='life')continue;
    if(!profileByKey.has(r.key) && !Object.hasOwn(coreAreaInsights.dongInsights,r.key)
        && !matchingProfiles(r).length)continue;
    for(const topic of blockageTopics)paths.add(urlPath(r,topic));
  }
  return paths;
})();

function drainForJob(job){
  for(const key of [job.regionKey,job.cityKey,job.provinceKey]){
    const r=regions.get(key);
    if(r && regionalServiceUrls.has(urlPath(r,'drain')))return [urlPath(r,'drain'),r.name+' 하수구막힘 안내','역류 증상별 점검 방법과 작업 비용'];
  }
}
const localTopics=new Map();
for(const path of regionalServiceUrls){
  const {region,service}=parseRoute(path.slice('/regions/'.length));
  if(!localTopics.has(region.key))localTopics.set(region.key,[]);
  localTopics.get(region.key).push(service);
}
function areaShortcuts(r){
  const province=r.kind==='province';
  if(!province && r.kind!=='city')return '';
  const rows=regionChildren(r).slice().sort((a,b)=>a.name.localeCompare(b.name,'ko'));
  if(!rows.length)return '';
  const label=province?'시·군·구와 생활권':'읍·면·동과 생활권';
  const links=rows.map(child=>{
    const name=esc(child.name);
    const section=child.kind==='city'?'#regional-areas':'';
    const area='<a class="area-name" href="'+urlPath(child)+section+'">'+name+'</a>';
    const topics=child.kind==='city'?[]:localTopics.get(child.key)||[];
    const shortcuts=topics.map(t=>'<a href="'+urlPath(child,t)+'" aria-label="'+name+' '+esc(services[t].short)+'">'+esc(services[t].short)+'</a>');
    return '<li>'+area+shortcuts.join('')+'</li>';
  });
  return '<nav id="regional-areas" class="area-shortcuts" aria-label="'+esc(r.name)+' 지역 선택"><h3>'+esc(r.name)+' '+label+' 찾기</h3><ul>'+links.join('')+'</ul></nav>';
}
function serviceNavigation(region,current){
  const parent=regions.get(region.parentKey || region.key.split('/').slice(0,-1).join('/'));
  const items=[];
  if(current)items.push(link(region,region.name+' 전체 서비스'));
  for(const topic of Object.keys(services)){
    if(topic===current)continue;
    // Prefer an exact local page. Label broader coverage with its real scope.
    const target=regionalServiceUrls.has(urlPath(region,topic)) ? region :
      parent && blockageTopics.includes(topic) && regionalServiceUrls.has(urlPath(parent,topic)) ? parent : null;
    if(target)items.push(link(target,target.name+' '+services[topic].short,topic));
  }
  if(!items.length)return '';
  return '<nav class="region-service-links" aria-label="'+esc(region.name)+' 증상별 상세 안내">'+items.join('')+'</nav>';
}
function sitemapGroups(){
  return {
    core:['/', '/regions', '/reviews.html', ...[...guides.values()].map(guide=>urlPath(guide)),...contentPages.paths.core],
    cases:contentPages.paths.cases,
    services:[...regionalServiceUrls],
    regions:data.regions.map(region=>urlPath(region)),
  };
}
function sitemapPaths(){
  const groups=sitemapGroups();
  return [...groups.core,...groups.cases,...groups.regions,...groups.services];
}

function livingDirectory(){
  const grouped=new Map();
  const keys=new Set(livingRows.map(r=>r.key));
  for(const {parentKey,names} of areaAliases.records){
    for(const name of names){const key=parentKey+'/'+name;if(regions.has(key))keys.add(key);}
  }
  for(const key of keys){
    const r=regions.get(key);
    const province=key.split('/')[0];
    if(!grouped.has(province))grouped.set(province,new Map());
    const cities=grouped.get(province);
    const city=r.city==='(직할)'?'세종시':r.city;
    if(!cities.has(city))cities.set(city,[]);
    cities.get(city).push(r);
  }
  const compare=new Intl.Collator('ko',{numeric:true}).compare;
  const blocks=provinceRows.filter(r=>grouped.has(r.key)).map(r=>{
    const cities=grouped.get(r.key);
    const list=[...cities.keys()].sort(compare).map(city=>{
      const links=cities.get(city).sort((a,b)=>compare(a.name,b.name)).map(v=>link(v,v.name));
      return '<p><strong>'+esc(city)+'</strong><br>'+links.join(' · ')+'</p>';
    });
    return '<details><summary>'+esc(r.name)+'</summary>'+list.join('')+'</details>';
  });
  return '<section class="section" id="living-areas"><div class="wrap"><div class="section-heading"><h2>신도시·생활권 이름으로 찾기</h2><p>시·도를 열고 방문 주소에 맞는 시·군·구에서 생활권을 선택해 주세요.</p></div><nav class="faq-list" aria-label="시도별 신도시와 생활권">'+blocks.join('')+'</nav></div></section>';
}

function directory(){
  const provinceLinks=provinceRows.map(region=>link(region,region.name));
  const livingAreaLinks=[...areaGuides.values()].map(guide=>link(guide,guide.name));
  return renderPage({
    title:'전국 배관 방문 상담 지역 안내 | 배관1번가',
    description:'배관1번가의 전국 지역 안내입니다. 방문받으실 시·군·구와 읍·면·동, 생활권 및 건물 유형별 상담 정보를 확인하세요.',
    canonical:origin+'/regions',
    heading:'전국 배관 방문 상담',
    subtitle:'방문받으실 지역과 건물 유형을 확인하세요.',
    sections:detail('방문 상담받으실 지역을 선택해 주세요',provinceLinks.join(' · '),
      '지역 선택에서 시·군·구와 읍·면·동을 고르면 해당 지역 안내를 확인하실 수 있습니다.',true)
      +detail('생활권·아파트 단지 안내',livingAreaLinks.join(' · '),'신도시와 아파트 단지, 역 주변 상권과 산업단지를 확인하실 수 있습니다.',true)
      +detail('건물 유형별 상담',link(buildingGuide,buildingGuide.name),'집, 가게, 사업장에서 접수 전에 확인할 사항을 안내합니다.',true),
  }).replace('<section id="faq"',livingDirectory()+'<section id="faq"');
}

module.exports={drainForJob,selector,data,regions,services,guides,parseRoute,render,renderGuide,buildingGuideFeedItem,directory,sitemapPaths,sitemapGroups,urlPath,origin,getTemplate};


