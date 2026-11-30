(() => {
 const province=document.getElementById('profile-province');
 if(!province)return;
 const city=document.getElementById('profile-city'),dong=document.getElementById('profile-dong'),status=document.getElementById('profile-filter-status');
 const rows=Array.from(document.querySelectorAll('#profile-filter-results>li'));
 function fill(select,values,placeholder){select.replaceChildren(new Option(placeholder,''));values.forEach(([value,label])=>select.add(new Option(label,value)));select.disabled=!values.length;}
 const unique=(items,key)=>[...new Set(items.map(row=>row.dataset[key]))].sort((a,b)=>a.localeCompare(b,'ko'));
 function show(){let n=0;rows.forEach(row=>{const visible=Boolean(province.value&&city.value&&row.dataset.province===province.value&&row.dataset.city===city.value&&(!dong.value||row.dataset.dong===dong.value));row.hidden=!visible;if(visible)n++;});status.textContent=city.value?n+'개 비즈프로필 · 당근에서 후기 확인':'시·도와 시·군·구를 선택해 주세요.';}
 function changeCity(){const matching=rows.filter(row=>row.dataset.province===province.value&&row.dataset.city===city.value);fill(dong,unique(matching,'dong').map(v=>[v,v]),'동·읍·면 전체');show();}
 function changeProvince(){const matching=rows.filter(row=>row.dataset.province===province.value);const cities=unique(matching,'city');fill(city,cities.map(v=>[v,v]),'시·군·구 선택');if(cities.length===1)city.value=cities[0];changeCity();}
 const provinceOrder=['seoul','gyeonggi','incheon','gangwon','daejeon','sejong','chungbuk','chungnam','gwangju','jeonbuk','jeonnam','busan','daegu','ulsan','gyeongbuk','gyeongnam','jeju'];
 const provinces=unique(rows,'province').sort((a,b)=>{const ai=provinceOrder.indexOf(a),bi=provinceOrder.indexOf(b);return (ai<0?provinceOrder.length:ai)-(bi<0?provinceOrder.length:bi)||a.localeCompare(b,'ko');});fill(province,provinces.map(v=>[v,rows.find(row=>row.dataset.province===v).dataset.provinceLabel]),'시·도 선택');
 province.addEventListener('change',changeProvince);city.addEventListener('change',changeCity);dong.addEventListener('change',show);
 if(provinces.length===1)province.value=provinces[0];changeProvince();
})();
