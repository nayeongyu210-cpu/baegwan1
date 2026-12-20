'use strict';
// Links and photos are available in the initial HTML, even without scripting.
(()=>{
 const root=document.querySelector('#work-archive');
 if(!root)return;
 const chooser=root.querySelector('#archive-choice');
 const search=root.querySelector('.archive-search');
 const input=search.querySelector('input');
 const empty=root.querySelector('.archive-empty');
 const normalize=s=>s.normalize('NFC').toLowerCase().replace(/\s+/g,'');
 const target=hash=>{try{return decodeURIComponent(hash.slice(1))}catch{return ''}};
 const panels=[...root.querySelectorAll('.archive-panel')].map(node=>({
  node,id:node.id,nav:node.querySelector('.archive-parts'),
  photos:[...node.querySelectorAll('.archive-photo')].map(el=>({
   el,part:el.dataset.part,place:normalize(el.querySelector('strong').textContent)
  }))
 }));
 const destinations=new Map();
 for(const pane of panels){
  destinations.set(pane.id,pane);
  for(const photo of pane.photos)destinations.set(photo.part,pane);
 }
 const links=[...root.querySelectorAll('nav a[href^="#"]')];
 function display(){
  const requested=target(location.hash);
  const active=destinations.get(requested)||panels[0];
  const part=requested!==active.id&&destinations.has(requested)?requested:'';
  const terms=input.value.trim().split(/\s+/).filter(Boolean).map(normalize);
  const searching=terms.length>0;
  let any=false;
  for(const panel of panels){
   const available=searching?panel.id!=='by-service':panel===active;
   panel.node.hidden=!available;
   if(!available)continue;
   panel.nav.hidden=searching;
   let found=false;
   for(const row of panel.photos){
    const show=searching?terms.every(term=>row.place.includes(term)):!part||row.part===part;
    row.el.hidden=!show;
    if(show)found=true;
   }
   panel.node.hidden=!found;
   if(found)any=true;
  }
  empty.hidden=any;
  for(const a of links){
   const selected=a.closest('.archive-parts')?(part||active.id):active.id;
   if(!searching&&target(a.hash)===selected)a.setAttribute('aria-current','true');
   else a.removeAttribute('aria-current');
  }
 }
 search.hidden=false;
 input.addEventListener('input',display);
 const showFilters=()=>chooser.scrollIntoView({block:'start',behavior:'instant'});
 root.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  const key=target(a.hash);
  if(key==='archive-choice'){
   e.preventDefault();showFilters();return;
  }
  if(!destinations.has(key))return;
  e.preventDefault();
  input.value='';
  if(a.hash!==location.hash)history.pushState(null,'',a.hash);
  display();
  if(a.closest('.archive-parts')){
   destinations.get(key).node.scrollIntoView({block:'start',behavior:'instant'});
  }else if(chooser.getBoundingClientRect().top<0)showFilters();
 });
 const restore=()=>{input.value='';display()};
 window.addEventListener('hashchange',restore);
 window.addEventListener('popstate',restore);
 display();
 if(destinations.has(target(location.hash)))window.addEventListener('load',showFilters,{once:true});
})();
