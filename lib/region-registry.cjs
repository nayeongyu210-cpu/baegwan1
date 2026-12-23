'use strict';
const base = require('./region-data.cjs');
const data = {...base, regions:base.regions.slice(), lookup:{...base.lookup}};
require('./dong-overviews.cjs')(data);

// Use the original towns for both address matching and existing page labels.
// A newly registered two-part area (e.g. 세종/1생활권) is not a new city.
const areaAliases = require('./area-aliases.cjs').buildIndex(data.regions);
const serviceScopes = new Set(data.regions.map(r=>r.key.split('/').slice(0,2).join('/')));
const regions = new Map(data.regions.map(r=>[r.key,r]));
for(const {parentKey,names,anchors,officialKeys} of areaAliases.records){
  const parent = regions.get(parentKey);
  const city = parentKey === 'sejong' ? '세종시' : parent.city;
  for(const name of names){
    const key = parentKey + '/' + name;
    if(regions.has(key)) continue;
    const region = {
      key, name, kind:'life', province:parent.province, shortProvince:parent.shortProvince,
      city, parentKey, officialKeys, aliases:[...new Set([...names,...anchors])]
    };
    regions.set(key,region);
    data.regions.push(region);
    areaAliases.routes.delete(key);
    data.lookup[[region.province,city,name].join('|')] = key;
  }
}

// Consolidate legacy Sejong paths and whitespace variants only within
// the same parent. Retain old URLs as aliases, including service suffixes.
const retired=new Map();
for(const r of data.regions){
  if(r.key==='sejong/(직할)' || r.key.startsWith('sejong/(직할)/')){
    const key=r.key.replace('sejong/(직할)','sejong/세종시');
    retired.set(r.key,key);
    if(!regions.has(key)){
      const town={...r,key,city:'세종시',aliases:['세종시',r.name]};
      regions.set(key,town);
      data.regions.push(town);
    }
  }else if(r.kind==='life' && /\s/.test(r.name)){
    const key=r.key.slice(0,r.key.lastIndexOf('/')+1)+r.name.replace(/\s/g,'');
    const other=regions.get(key);
    if(other?.kind==='life' && other.parentKey===r.parentKey &&
        JSON.stringify(other.officialKeys)===JSON.stringify(r.officialKeys))retired.set(r.key,key);
  }
}
for(const [old,key] of retired){
  regions.delete(old);
  serviceScopes.delete(old);
  areaAliases.routes.set(old,key);
}
data.regions=data.regions.filter(r=>!retired.has(r.key));
for(const [name,key] of Object.entries(data.lookup)){
  if(retired.has(key))data.lookup[name]=retired.get(key);
}

// Keep previously linked paths usable without listing the same area in two districts.
for(const name of ['용현학익지구','시티오씨엘','도화지구','주안']){
  areaAliases.routes.set('incheon/제물포구/'+name,'incheon/미추홀구/'+name);
}

module.exports = {data,regions,areaAliases,serviceScopes};
