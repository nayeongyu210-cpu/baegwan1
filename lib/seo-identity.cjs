'use strict';
// Public entity identity and curated links. Add blog numbers only when confirmed by the owner.
const origin='https://www.baegwan1.co.kr';
const businessId=origin+'/#business';
const blogUrl='https://blog.naver.com/xwe733676';
const blogTelephone='070-4506-9113';
const regionBlogPosts=Object.freeze({
 'seoul/관악구/신림동':[{service:'drain',title:'서울 관악구 신림동 하수구 막힘, 욕실 배수구 역류 원인과 해결 기준',url:blogUrl+'/224520610471'}],
 'gyeonggi/수원시-팔달구/인계동':[{service:'toilet',title:'경기 수원시 팔달구 인계동 변기 막힘, 변기 탈거와 오수관 내시경 해결 기준',url:blogUrl+'/224522387499'}],
 'seoul/송파구/잠실동':[{service:'sink',title:'서울 송파구 잠실동 싱크대 막힘, 기름 슬러지와 배관 내시경 해결 기준',url:blogUrl+'/224524354997'}],
 'gyeonggi/부천시-원미구/중동':[{service:'drain',title:'경기 부천시 원미구 중동 식당 하수구 막힘, 주방 트렌치 기름 슬러지 고압세척 해결 기준',url:blogUrl+'/224527754424'}],
 'seoul/강북구/수유동':[{service:'drain',title:'서울 강북구 수유동 하수구 막힘, 빌라 공용배관·외부 맨홀 역류 플렉스 샤프트 해결',url:blogUrl+'/224529823864'}],
 'gyeonggi/용인시-수지구/죽전동':[{service:'sink',title:'경기 용인시 수지구 죽전동 싱크대 막힘, 배관 속 굳은 기름 덩어리 내시경·플렉스 샤프트 해결',url:blogUrl+'/224530866546'}]
});
const businessRef=()=>({'@id':businessId,name:'배관1번가',url:origin+'/'});
const blogPostsFor=(key,service='')=>(regionBlogPosts[key]||[]).filter(p=>!service||p.service===service);
const blogServicePairs=()=>Object.entries(regionBlogPosts).flatMap(([key,posts])=>posts.map(p=>[key,p.service]));
module.exports={origin,businessId,blogUrl,blogTelephone,businessRef,blogPostsFor,blogServicePairs};
