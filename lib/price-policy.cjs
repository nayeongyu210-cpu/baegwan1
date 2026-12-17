'use strict';
// 배관1번가 전용 가격. 하수구해결대 가격과 공유하지 않는다.
const minimums=Object.freeze({toilet:50000,basin:50000,drain:50000,sink:70000});
const labels=Object.freeze({toilet:'변기',basin:'세면대',drain:'하수구',sink:'싱크대'});
const won=n=>n.toLocaleString('ko-KR')+'원';
const short=k=>minimums[k]/10000+'만원';
const simple=k=>labels[k]+' 단순 막힘 '+short(k)+'부터';
const basic50='변기·세면대·하수구 단순 막힘 '+short('toilet')+'부터';
const summary=basic50+', '+simple('sink');
const clogKeys=new Set(['toilet','sink','drain']);
function regionalCost(k){return !k?summary:clogKeys.has(k)?simple(k):'';}
module.exports={minimums,labels,won,short,simple,basic50,summary,regionalCost};
