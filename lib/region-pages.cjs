const fs=require('node:fs');
const path=require('node:path');
const data=require('./region-data.cjs');
const livingAreas=require('./living-areas.cjs');
const buildingTypes=require('./building-types.cjs');
const {profileByKey}=require('./region-context.cjs');
const faqGroups=require('./faq-library.cjs');
const origin='https://www.baegwan1.co.kr';
const services={
 toilet:{name:'변기막힘',short:'변기 막힘',headline:'변기가 막혔나요?',terms:'변기 뚫는 곳·변기 역류·이물질 제거',description:'변기 물이 안 내려가거나 넘칠 때, 물티슈로 막히거나 칫솔·장난감 등 물건이 들어갔을 때 제거 방법을 안내합니다. 변기 부속 교체와 물통 수리도 함께 상담하실 수 있습니다.',symptom:'변기에 물건이 빠졌을 때도 가능한가요?',answer:'변기 칫솔 빠짐, 장난감과 물티슈 등 이물질은 종류와 위치에 따라 제거 방법이 다릅니다. 물을 반복해 내리지 말고 들어간 물건과 현재 물 높이를 알려주세요. 관통이나 회수, 변기 탈거가 필요한지 확인한 뒤 작업 범위와 비용을 안내합니다.',cost:'단순 막힘 작업은 5만원부터 안내합니다. 변기 뚫는 비용은 막힌 위치, 이물질 회수나 변기 탈거, 장비 사용 여부에 따라 달라집니다. 작업 시작 전 현장 견적을 설명합니다.'},
 sink:{name:'싱크대막힘',short:'싱크대 막힘',headline:'싱크대 물이 안 빠지나요?',terms:'싱크대 역류·세면대 막힘·배수구 교체',description:'싱크대 물이 안 빠지거나 물이 올라오는 증상, 기름때·음식물로 인한 배수 불량을 확인합니다. 세면대 물 안 빠짐과 세면대 배수구·트랩 교체도 상담해 드립니다.',symptom:'싱크대가 자꾸 역류하는 이유는 무엇인가요?',answer:'싱크대 기름때나 음식물, 트랩과 연결관의 상태 등 여러 원인이 있을 수 있습니다. 언제 물이 올라오는지와 다른 배수구의 상태를 알려주시면 점검에 도움이 됩니다. 필요한 경우 배관 내시경으로 확인한 뒤 관통·세척 또는 부품 교체 방법을 안내합니다.',cost:'단순 막힘 작업은 5만원부터 안내합니다. 싱크대 막힘 비용은 배관 길이와 오염 상태, 관통 또는 세척 범위에 따라 달라집니다. 세면대 트랩과 배수구 교체는 제품·부품과 설치 조건을 확인해 별도 견적을 안내합니다.'},
 drain:{name:'하수구막힘',short:'하수구 막힘',headline:'하수구 물이 올라오나요?',terms:'하수구 뚫는 곳·하수구 역류·배수구 악취',description:'욕실 배수구 막힘, 화장실 바닥 물 고임, 베란다 우수관 막힘과 세탁실 배수구 역류를 점검합니다. 식당 하수구 막힘과 상가 하수구 역류, 오수관·맨홀·빌라 공동배관 문제도 작업 범위를 확인해 안내합니다.',symptom:'하수구 악취나 벌레도 상담할 수 있나요?',answer:'하수구 악취나 화장실 찌린내는 막힘 외에 트랩, 봉수와 연결부의 문제일 수 있습니다. 머리카락 등 이물질과 물 흐름을 확인하고, 하수구 트랩 설치나 벌레 차단 부품이 필요한지 살펴봅니다. 정화조 역류나 건물 공용관 문제는 현장 진단 후 작업 가능 범위부터 안내합니다.',cost:'단순 막힘 작업은 5만원부터 안내합니다. 하수구 뚫는 가격은 막힌 위치와 깊이, 오수관·우수관·맨홀 등 작업 구간, 사용 장비에 따라 달라집니다. 고압세척이나 공동배관 작업은 현장 확인 후 별도 견적입니다.'},
 jetting:{name:'고압세척',short:'배관 고압세척',headline:'배관 세척이 필요한가요?',terms:'하수구 고압세척·배관 내시경·관로 탐지',description:'배관 고압세척과 하수구 고압세척으로 쌓인 기름때·퇴적물의 세척 범위를 확인합니다. 식당 주방 그리스트랩 청소, 맨홀 고압세척, 빌라 공동배관과 아파트 횡주관 세척은 현장 구조와 관리 주체를 확인해 안내합니다.',symptom:'내시경 촬영이나 관로 탐지는 언제 필요한가요?',answer:'막힘이 반복되거나 배관 내부와 문제 구간의 확인이 필요할 때 배관 내시경 촬영과 하수구 관로 탐지를 검토합니다. 검사로 확인 가능한 범위와 장비 접근 조건을 설명한 뒤 진행하며, 모든 현장에 같은 장비나 세척 방법을 적용하지는 않습니다.',cost:'고압세척 비용은 배관 길이와 굵기, 오염·퇴적 정도, 장비 설치 공간과 세척 범위에 따라 결정됩니다. 그리스트랩과 공용 횡주관·맨홀 청소는 배출물 처리 등 필요한 조건까지 확인하고 작업 전 견적을 안내합니다.'},
 leak:{name:'누수탐지',short:'누수 탐지·수리',headline:'물이 새고 있나요?',terms:'수도 누수·천장 누수·난방배관 누수',description:'윗집 물샘이나 아랫집에서 물이 샌다는 연락, 천장 물방울과 화장실 누수 증상을 상담합니다. 수도계량기가 계속 돌아가거나 수도요금이 갑자기 늘어난 경우, 온수·직수·난방배관과 분배기의 누수 의심 구간을 확인합니다.',symptom:'아랫집에서 물이 샌다고 하는데 어디를 확인하나요?',answer:'천장에 물이 보인다고 해서 바로 윗집 특정 배관이 원인이라고 단정할 수는 없습니다. 물이 보이는 위치와 발생 시점, 물 사용과의 관계를 확인한 뒤 탐지 범위를 안내합니다. 보일러 배관 누수와 난방배관 누수, 분배기 누수도 현장 조건에 맞춰 점검합니다.',cost:'누수탐지 비용은 탐지 범위, 배관 종류와 현장 접근 조건에 따라 달라집니다. 원인을 확인한 뒤 수리·굴착·마감 복구가 필요한 경우 해당 범위의 비용도 먼저 설명합니다. 사진만으로 정확한 최종 금액을 확정하기 어려운 이유입니다.'},
 thaw:{name:'동파해빙',short:'동파 해빙',headline:'수도관이 얼었나요?',terms:'수도 동파·계량기 동파·언 수도 녹임',description:'수도 동파, 계량기 동파와 보일러 동파 의심 증상을 확인합니다. 언 수도 녹임, 언 하수구 녹임과 배관 해빙 작업은 얼어 있는 구간과 배관 재질, 파손 여부에 맞춰 안내합니다.',symptom:'얼어 있는 배관은 어떻게 작업하나요?',answer:'급수가 멈춘 구간과 노출된 배관·계량기 상태를 먼저 확인합니다. 배관 재질과 전기·장비 접근 조건에 맞는 방법을 설명하고 해빙을 진행합니다. 물이 다시 나온 뒤에도 파손과 누수 여부를 점검하며, 계량기 자체 교체 등 관리 기관이 처리할 범위는 구분해 안내합니다.',cost:'배관 해빙 비용은 얼어 있는 구간과 길이, 장비 사용과 배관 파손 여부에 따라 달라집니다. 부품 교체나 추가 수리가 필요하면 사유와 비용을 먼저 설명하고 동의 후 진행합니다.'},
 repair:{name:'수전교체',short:'배관·자재 교체',headline:'수전·부속을 바꾸고 싶나요?',terms:'세면대 트랩·변기 부속·수도꼭지 누수',description:'싱크대 수전 교체, 화장실·샤워기 수전 교체와 수도꼭지 누수를 상담합니다. 변기 부속 교체와 물통 수리, 세면대 배수구·트랩 교체, 변기·세면대 교체는 제품과 연결 상태를 확인해 안내합니다.',symptom:'변기에서 물 새는 소리가 나거나 부속이 고장 났어요',answer:'변기 물통 안의 급수·배수 부속, 연결부와 수전의 상태를 살펴봅니다. 물 새는 소리와 누수 위치, 제품 사진을 알려주시면 부품 확인에 도움이 됩니다. 설치 가능한 부속이나 교체 제품, 철거와 연결 작업의 범위를 먼저 설명합니다.',cost:'변기 교체 비용과 수전·세면대 교체 가격은 제품, 부품, 철거와 설치 조건에 따라 달라집니다. 고객님이 준비한 제품의 설치를 원하시는 경우에도 규격과 연결 상태를 확인한 뒤 작업 견적을 안내합니다.'}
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
      "변기 막힘 출장 상담은 050-7878-1196으로 연락하시면 됩니다. 방문받을 시·군·구와 동 이름, 물이 넘치는지와 들어간 물건을 알려주세요. 가까운 지역의 방문 가능 일정부터 확인해 안내합니다."
    ],
    [
      "변기 뚫는 데 얼마예요? 자꾸 막히면 변기를 바꿔야 하나요?",
      "단순 변기 막힘은 5만원부터 안내하지만 이물질 회수, 변기 탈거와 장비 사용에 따라 비용이 달라집니다. 변기가 자꾸 막히거나 물 내릴 때 꿀렁거리는 경우 내부 트랩과 연결 배관을 먼저 확인하며, 반복 막힘만으로 변기 교체를 결정하지 않습니다."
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
      "단순 싱크대 막힘은 5만원부터 안내합니다. 반복 역류나 꿀렁 소리, 물이 늦게 빠지는 증상은 기름 퇴적과 배관 구조 등을 점검해야 합니다. 관통으로 가능한지 내시경 검사나 고압세척이 필요한지 확인한 뒤 추가 작업과 비용을 먼저 설명합니다."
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
const regions=new Map(data.regions.map(r=>[r.key,r]));
const areaGuides=new Map(Object.entries(livingAreas).map(([key,area])=>[
  'living-areas/'+key,{key:'living-areas/'+key,name:area.name+' 생활권',area}
]));
const buildingGuide={key:'building-types',name:'건물 유형별 배관 상담'};
const faqGuides=new Map(faqGroups.map(group=>['faq/'+group.key,{key:'faq/'+group.key,name:group.title+' 질문과 답변',faq:group}]));
const guides=new Map([...areaGuides,[buildingGuide.key,buildingGuide],...faqGuides]);
const guideByProvince=new Map([...areaGuides.values()].flatMap(guide=>
  guide.area.provinces.map(province=>[province,guide])
));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urlPath=(r,service='')=>'/regions/'+r.key.split('/').map(encodeURIComponent).join('/')+(service?'/'+service:'');
function parseRoute(raw){let value;try{value=decodeURIComponent(String(raw||''));}catch{return null;}const parts=value.replace(/^\/+|\/+$/g,'').split('/').filter(Boolean);const guide=guides.get(parts.join('/'));if(guide)return {guide};let service='';if(Object.hasOwn(services,parts.at(-1)))service=parts.pop();const region=regions.get(parts.join('/'));return region?{region,service}:null;}
const link=(r,text,service='')=>`<a href="${urlPath(r,service)}">${esc(text)}</a>`;
function guideLinks(region){
  const guide=guideByProvince.get(region.key.split('/')[0]);
  return [guide&&link(guide,guide.name+' 안내'),link(buildingGuide,buildingGuide.name)].filter(Boolean).join(' · ');
}
function nearby(r){return data.regions.filter(v=>v.key!==r.key&&(r.kind==='province'?v.province===r.province&&v.kind==='city':!r.city?v.province===r.province:v.province===r.province&&(v.city===r.city||v.city.startsWith(r.city+' '))&&v.kind==='town'));}

const regionalQuestionIds={
  toilet:[5,9,14,18],sink:[19,25,29,30],drain:[42,44,46,47],
  jetting:[51,55,59,60],thaw:[62,65,66,67],leak:[73,75,79,80],repair:[81,83,86,88]
};
function faqQuestionText(text,r){return text.replace(/○○[동구]/g,r?r.name:'우리 동네');}
function libraryLinks(groupKeys=faqGroups.map(g=>g.key)){
  return groupKeys.map(key=>{const guide=faqGuides.get('faq/'+key);return link(guide,guide.faq.title+' FAQ ('+guide.faq.items.length+'개)');}).join(' · ');
}

// Regional content uses actual hierarchy, address variants and cited place context.
// Do not spin synonyms or invent local incidents to make pages look different.
const regionRows=data.regions;
const cityRows=regionRows.filter(r=>r.kind==='city');
const childrenCache=new Map();
function regionChildren(r){
  if(!childrenCache.has(r.key)){
    const rows=r.kind==='province'
      ?cityRows.filter(v=>v.province===r.province)
      :regionRows.filter(v=>v.kind==='town'&&v.province===r.province&&(v.city===r.city||v.city.startsWith(r.city+' ')));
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
function faqs(r,service){
  const s=services[service],full=[r.province,r.city,r.kind==='town'||r.kind==='life'?r.name:''].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' ');
  const child=regionChildren(r),family=familyRegions(r),profile=profileByKey.get(r.key),names=localPlaceNames(r);
  const parent=regions.get(r.key.split('/').slice(0,2).join('/'));
  const rows=[];
  if(r.kind==='province'){
    rows.push([r.name+'의 시·군·구별 방문 주소 선택',
      esc(r.province)+' 지역 안내에는 '+child.length+'개의 시·군·구 항목이 등록되어 있습니다. 아래에서 실제 주소의 시·군·구를 선택하면 그 안의 읍·면·동과 작업 안내로 이동합니다.',
      child.map(v=>link(v,v.name)).join(' · ')]);
    const guide=guideByProvince.get(r.key.split('/')[0]);
    if(guide)rows.push([guide.name+' 생활권·단지 이름으로 문의하실 때',
      '등록된 생활권 목록은 주소를 설명할 때 참고하는 이름입니다. 단지·역·산업단지 이름만으로 작업 이력이나 방문 시간을 확정하지 않습니다.',
      link(guide,guide.name+' 생활권 목록')+' · '+link(buildingGuide,'건물 유형별 접수 준비')]);
  }else if(r.kind==='city'){
    rows.push([r.name+'의 읍·면·동별 주소 안내',
      esc(full)+'에서 상담할 수 있는 지역명 '+child.length+'개를 안내합니다. 행정동과 법정동 이름이 함께 있을 수 있으므로 실제 도로명 주소와 건물명을 기준으로 접수합니다.',
      child.map(v=>link(v,v.name)).join(' · ')]);
    if(names.length)rows.push([r.name+' 생활권·건물명과 주소를 함께 알려주세요',
      '사업자가 제공한 생활권 목록 중 이 도시 이름과 연결되는 항목은 '+esc(names.join(' · '))+'입니다.',
      '이는 주소 설명을 위한 참고 목록입니다. 개별 단지의 배관 상태나 시공 실적을 뜻하지 않습니다. 건물명과 함께 실제 도로명·층수를 알려주세요.']);
  }else{
    rows.push([r.name+' 방문 상담의 주소 확인',
      esc(full)+'에 관한 배관 상담 안내입니다. '+(r.kind==='life'?'생활권·역·공단 이름은 행정구역 주소와 다를 수 있어 실제 방문할 도로명 주소를 함께 확인합니다.':/[읍면]$/.test(r.name)?'리·마을 이름으로 문의하실 때에는 읍·면과 도로명·번지, 실내 배수구인지 외부 맨홀인지 함께 알려주세요.':'건물명과 도로명·번지, 동·호수 또는 점포 층수로 방문 위치를 확인합니다.'),
      parent?link(parent,r.city+' 전체 지역 안내'):guideLinks(r)]);
    if(family.length)rows.push([r.name+'와 함께 쓰이는 동 이름 구분',
      '현재 지역 목록에는 '+esc([r.name,...family.map(v=>v.name)].join(' · '))+'이 함께 등록되어 있습니다. 숫자가 붙은 동 이름과 주소에 쓰는 동 이름이 다를 수 있으므로 한 이름만으로 방문지를 확정하지 않습니다.',
      family.map(v=>link(v,v.name+' 주소 안내')).join(' · ')]);
    const same=regionRows.filter(v=>v.kind==='town'&&v.name===r.name&&v.province!==r.province);
    if(same.length)rows.push([r.name+'라는 같은 이름의 다른 지역과 구분',
      '이 페이지는 '+esc(full)+' 안내입니다. 다른 도시의 동명 지역과 혼동하지 않도록 상담 시 시·군·구까지 말씀해 주세요.',
      same.slice(0,10).map(v=>link(v,[v.shortProvince,v.city,v.name].join(' '))).join(' · ')]);
    if(names.length&&!profile)rows.push([r.city+' 생활권 이름을 사용할 때',
      esc(names.join(' · '))+' 등의 이름으로 위치를 설명하시더라도 실제 건물 주소를 함께 알려주세요.',
      '목록에 있는 시설에서 배관1번가가 작업했다는 의미는 아닙니다. 공용시설 작업은 해당 관리자의 확인을 받아 범위를 안내합니다.']);
  }
  if(profile)rows.push([profile.title,esc(profile.intro),
    profile.points.map(esc).join('<br>')+'<br>지역 정보 출처: '+profile.sources.map(([title,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>').join(' · ')]);
  if(s){
    rows.push([r.name+' '+s.short+' 증상과 점검 범위',esc(s.description),esc(s.answer)]);
    rows.push([r.name+' '+s.short+' 비용을 결정하는 항목',esc(s.cost),'안내한 범위 외에 추가 작업이 필요하면 이유와 견적을 설명하고 동의 후 진행합니다.']);
    rows.push(...searchIntents[service].map(([q,a])=>[q,esc(a),'']));
  }else{
    rows.push([r.name+'에서 필요한 작업 안내를 선택하세요',
      '증상별 점검 방법과 비용 조건은 아래의 작업 안내에 정리했습니다. 현장 종류와 실제 증상을 기준으로 필요한 작업을 상담합니다.',
      Object.entries(services).map(([key,value])=>link(r,value.short+' 상세 안내',key)).join(' · ')]);
    rows.push([r.name+' 방문 일정·비용 상담에 필요한 정보',
      esc(full)+'의 주소, 건물 종류, 물이 안 빠지거나 새는 위치를 알려주세요. 24시간 상담 후 해당 지역의 실제 이동 일정과 현장 조건을 확인합니다.',
      '단순 막힘은 5만원부터 안내하며, 공용관·고압세척·누수탐지·제품 교체는 작업 범위에 따라 견적이 달라집니다. 고정 도착 시간이나 실제 기록이 없는 평균 출동 시간은 약속하지 않습니다.']);
  }
  const selectedIds=s?regionalQuestionIds[service]:[89,90];
  const selected=faqGroups.flatMap(group=>group.items).filter(item=>selectedIds.includes(item.id));
  rows.push(...selected.map(item=>[faqQuestionText(item.q,r),esc(item.a),'']));
  rows.push(['증상·작업별 질문 100개 더 보기','자가 조치, 장비·비용, 공용배관, 동파·누수와 업체 선택 질문을 작업별로 확인하세요.',libraryLinks(s?faqGroups.filter(g=>g.services.includes(service)).map(g=>g.key).concat('booking'):undefined)]);
  rows.push(['작업사례·고객 후기와 공통 작업 안내',
    '메인 페이지에서 공개한 작업 사진과 고객 후기는 전체 서비스 자료입니다. 이 지역에서 수행한 작업으로 자동 분류하지 않습니다.',
    '<a href="/#cases">작업 사진 보기</a> · <a href="/#reviews">고객 후기 원문 보기</a> · '+link(buildingGuide,'건물 유형별 점검 준비')]);
  return rows.map(([q,a,b])=>detail(q,a,b)).join('');
}
let template;
function getTemplate(){if(!template)template=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');return template;}
const faqSection=/(<div class="faq-list">)[\s\S]*?(<\/div><\/div><\/section>)/;

function detail(title,lead,content='',open=false){
  return `<details${open?' open':''}><summary>${esc(title)}</summary><p class="faq-answer-lead">${lead}</p>${content?'<p>'+content+'</p>':''}</details>`;
}

function faqSchema(html){
  const text=value=>String(value).replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
  return {'@context':'https://schema.org','@type':'FAQPage',mainEntity:[...html.matchAll(/<details[^>]*><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(m=>({'@type':'Question',name:text(m[1]),acceptedAnswer:{'@type':'Answer',text:text(m[2])}}))};
}

function renderPage({title,description,canonical,pageUrl=canonical,heading,subtitle,sections,context,service}){
  const schema={'@context':'https://schema.org','@type':'WebPage',name:title,description,url:pageUrl,inLanguage:'ko-KR'};
  if(service) schema.about=service;
  return getTemplate()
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
    .replace('</head>',`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>${context?`<script id="regional-context" type="application/json">${JSON.stringify(context).replace(/</g,'\\u003c')}</script>`:''}</head>`);
}

const serviceSummaries={
  toilet:'변기 물이 넘치거나 이물질이 빠졌을 때, 막힘 점검과 이물질 제거를 안내합니다.',
  sink:'싱크대 물이 느리게 빠지거나 역류할 때, 배수관 점검과 수리를 상담합니다.',
  drain:'욕실·베란다·세탁실 하수구의 막힘과 역류, 악취 원인을 점검합니다.',
  jetting:'기름때나 퇴적물로 배수가 느릴 때, 배관 고압세척이 필요한지 확인합니다.',
  leak:'수도·천장·난방 배관 등 물이 새는 위치를 확인하고 수리 범위를 안내합니다.',
  thaw:'수도관이나 계량기 동파가 의심될 때, 해빙 방법과 수리 범위를 안내합니다.',
  repair:'싱크대 수전, 변기 부속, 세면대 트랩의 점검과 교체를 상담합니다.',
};

function render(region,service=''){
  const s=services[service];
  const loc=region.name;
  const searchLocation=[region.shortProvince,region.city,region.kind==='town'||region.kind==='life'?loc:'']
    .filter((v,i,a)=>v&&a.indexOf(v)===i).join(' ')||loc;
  const title=s?`${searchLocation} ${s.name}·${s.terms.split('·')[0]} | 배관1번가`:`${searchLocation} 변기·싱크대·하수구막힘, 누수탐지 | 배관1번가`;
  return renderPage({
    title,
    description:`${searchLocation} ${s?serviceSummaries[service]:'배관1번가에서 변기·싱크대·하수구 막힘과 누수, 고압세척을 24시간 상담합니다.'}`,
    canonical:origin+urlPath(region),
    pageUrl:origin+urlPath(region,service),
    heading:`${esc(loc)} ${s?esc(s.short):'배관 문제'},<br><em>${s?esc(s.headline):'더 이상 고민하지 마세요'}</em>`,
    subtitle:`${s?s.terms:'막힘 · 누수 · 역류 · 동파'}, 원인부터 꼼꼼하게.`,
    sections:faqs(region,service),
    context:{province:region.province,city:region.city,dong:region.kind==='town'?loc:'',key:region.key},
    service:{
      '@type':'Service',name:s?s.short:'배관 서비스',
      areaServed:{'@type':'Place',name:[region.province,region.city,loc].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' ')},
      provider:{'@type':'Organization',name:'배관1번가',url:origin,telephone:'050-7878-1196'},
    },
  });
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

function renderFaqGuide(guide){
  const group=guide.faq;
  const sections=detail('질문을 선택해 답변을 확인하세요',
    esc(group.title)+'에 관한 '+group.items.length+'개 질문입니다. 실제 증상과 작업 조건에 따라 적용 방법·비용이 달라집니다.',
    libraryLinks(),true)
    +group.items.map(item=>detail(faqQuestionText(item.q),esc(item.a)).replace('<details','<details id="question-'+item.id+'"')).join('')
    +(group.sources.length?detail('관련 공공·제조사 안내',
      '안전·보험·비용 부담은 제품 안내, 가입 약관과 개별 상황을 함께 확인하세요.',
      group.sources.map(([name,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>').join(' · ')):'')
    +detail('지역별 방문 상담','방문받을 지역과 증상, 사용한 약품이나 앞선 작업 이력을 알려주세요.','<a href="/regions">전국 지역 안내</a> · <a href="tel:05078781196">전화 상담 050-7878-1196</a>');
  return renderPage({title:group.title+' FAQ | 배관1번가',description:group.title+'에 대한 질문 '+group.items.length+'개와 답변입니다. 대처 방법·작업 범위·견적 조건을 확인하세요.',canonical:origin+urlPath(guide),heading:esc(group.title)+' FAQ',subtitle:'실제 증상에 맞는 대처와 작업 전 확인 사항을 안내합니다.',sections});
}

function renderGuide(guide){
  if(guide.faq)return renderFaqGuide(guide);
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
  });
}

function sitemapPaths(){
  return ['/', '/regions', ...[...guides.values()].map(guide=>urlPath(guide)), ...data.regions.map(region=>urlPath(region))];
}

function directory(){
  const provinceLinks=data.regions.filter(region=>region.kind==='province').map(region=>link(region,region.name));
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
      +detail('배관 질문 100개',libraryLinks(),'증상·비용·야간 방문·임대차 질문을 서비스별로 확인하세요.',true)
      +detail('건물 유형별 상담',link(buildingGuide,buildingGuide.name),'집, 가게, 사업장에서 접수 전에 확인할 사항을 안내합니다.',true),
  });
}

module.exports={data,regions,services,guides,parseRoute,render,renderGuide,buildingGuideFeedItem,directory,sitemapPaths,urlPath,origin};
