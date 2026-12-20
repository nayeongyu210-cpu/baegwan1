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

// Keep previously linked paths usable without listing the same area in two districts.
for(const name of ['용현학익지구','시티오씨엘','도화지구','주안']){
  areaAliases.routes.set('incheon/제물포구/'+name,'incheon/미추홀구/'+name);
}

module.exports = {data,regions,areaAliases,serviceScopes};
