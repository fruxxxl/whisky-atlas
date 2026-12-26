import {R,tastes,places,areaOf,colors,releases,nameOf} from './catalog.js';
import {$,escapeText,external,money,plural} from './ui.js';
import {createMap,coords,peaks} from './map.js';
import {bindSearch} from './search.js';
import {initPrices,refreshPrices,bindPanels,renderPrices,offer,rubles,city,setCity,domain} from './prices.js';
import {area,regionId,bands,notes,sorted,geography,items,results,setBudget,setNotes,inBudget,makeHash,readHash,trip,trips,setTrip} from './state.js';
import {controls,similar,profile,initLibrary,refreshLibrary} from './library.js';

const query=$('#q'),budget=$('#budget'),taste=$('#taste');
const smallScreen=matchMedia('(max-width:850px)');
let active=null,drink=null,view=[],restoring=false,loadingLink=false;
const {map,setPlaces,setActive,setBase,getBase,drawLabels,showAll,focusPlace,showPeak,zoomInfo,heightAt}=createMap(select,writeHash);

map.on('zoomend',()=>{
 if(!restoring)queueMicrotask(()=>writeHash(false));
});

async function share(){
 if(!loadingLink)writeHash(false);
 const url=location.href;let ok=false;
 try{await navigator.clipboard.writeText(url);ok=true}
 catch{const t=document.createElement('textarea');t.value=url;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}
 if(!$('#share'))return;
 $('#share').textContent=ok?'Ссылка скопирована':'Не удалось скопировать';
 setTimeout(()=>{const b=$('#share');if(b)b.textContent='Поделиться'},2000)
}
function streetView(d){
 return external('https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+encodeURIComponent(d.a+','+d.b),'Street View');
}
function placeExtras(d){
 const fact=d.story,view=d.panorama;
 return (fact?'<details class="fact"><summary>Из истории '+escapeText(d.n)+'</summary><p>'+escapeText(fact[0])+' '+external(fact[1],'Источник')+'</p></details>':'')+
  (view?'<details class="pano"><summary>Панорама Street View</summary><iframe title="Панорама '+escapeText(d.n)+'" loading="lazy" data-src="'+escapeText(view)+'" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></details>':'');
}

function nearby(d){
 const close=view.filter(o=>o!==d).map(o=>({o,km:map.distance(coords(d),coords(o))/1000}))
  .filter(r=>r.km<=150).sort((a,b)=>a.km-b.km).slice(0,3);
 if(!close.length)return '';
 return '<section class="nearby"><h3>Рядом <small>по прямой</small></h3>'+
  close.map(({o,km})=>'<button data-place="'+o.id+'">'+escapeText(o.n)+'<span>'+
   km.toLocaleString('ru-RU',{maximumFractionDigits:1})+' км</span></button>').join('')+'</section>';
}
function product(p,selected){
 const image=p.photo?'<a href="'+p.src+'" target="_blank" rel="noopener"><img loading="lazy" alt="'+escapeText(p.n)+'" src="'+p.photo+'"></a>':'';
 const note=p.note?'<p>'+p.note+(p.noteUrl?' '+external(p.noteUrl,new URL(p.noteUrl).hostname.replace(/^www\./,'')):'')+'</p>':'';
 const flavors=p.taste?'<div class="profile">'+profile(p)+external(p.tasteUrl||p.url,'Источник вкуса ↗')+'</div>':'';
 const video=(id,label)=>'<div class="review"><a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener" aria-label="YouTube · '+escapeText(label)+'">'+escapeText(label)+'</a></div>';
 const original=(p.videos||[]).map((v,i)=>video(v,'alcorithm'+(p.videos.length>1?' · '+(i+1):''))).join('');
 const reviews=[p.review,...p.moreReviews||[]].filter(Boolean);
 const other=reviews.map(r=>video(r.id,r.author+' — '+r.title)).join('');
 const guide=p.guide?external(p.guide,domain(p.guide)==='distiller.com'?'Distiller':'Whiskybase'):
  external('https://yandex.ru/search/?text=site%3Adistiller.com%2Fspirits%20'+encodeURIComponent(p.n.split(' · ')[0]),'Поиск по Distiller');
 const count=(p.videos?.length||0)+reviews.length;
 return '<article'+(p===selected?' class="highlight"':'')+'><div class="bottle">'+image+
  '<div><h4>'+escapeText(p.n)+'</h4><span class="meta">('+p.pron+')</span>'+'<div class="guide">'+guide+' ↗</div></div></div>'+
  flavors+controls(p)+'<details class="prices" data-index="'+p.id+'">'+offer(p)+'</details>'+
  '<details><summary>Обзоры · '+count+'</summary>'+original+other+note+'</details>'+similar(p)+'</article>';
}
function detail(selected){
 const out=$('#detail'),d=active;
 $('aside').scrollTop=0;
 $('#cardNav').hidden=!d;
 if(!d){out.replaceChildren();return}
 const dist=p=>map.distance(coords(d),p.slice(1,3));
 const peak=areaOf[d.r]===0?[...peaks].sort((a,b)=>dist(a)-dist(b))[0]:null;
 const list=items(d);
 if(selected)list.sort((a,b)=>Number(b===selected)-Number(a===selected));
 out.innerHTML='<div class="kicker">'+nameOf(d)+'</div><h2>'+d.n+'</h2><span class="meta">('+d.pron+')</span>'+
  '<section class="location"><h3>Расположение</h3><p>'+d.loc+'</p>'+
  '<div class="muted">'+d.type+' · <span id="height">Определяю высоту…</span></div>'+
  '<div class="actions"><button id="building">Приблизить</button><button id="share">Поделиться</button>'+streetView(d)+'</div>'+
  (peak?'<button class="peakLink" aria-pressed="false">▲ '+peak[0]+' · '+peak[3]+' м · в '+Math.round(dist(peak)/1000)+' км</button>':'')+
  '<div class="muted" id="zoomInfo"></div></section>'+
  '<section class="story"><h3>О производителе</h3><p>'+d.about+' '+external(d.source,'Источник')+'</p>'+placeExtras(d)+'</section>'+
  '<div id="neighbors">'+nearby(d)+'</div><h3 id="drinks" tabindex="-1">Напитки · '+list.length+'</h3>'+
  list.map(p=>product(p,selected)).join('');
 $('#building').onclick=()=>{focusPlace(d,Math.min(map.getMaxZoom(),Math.max(17,map.getZoom()+2)));$('#mapPane').scrollIntoView({block:'nearest'})};
 zoomInfo();
 $('#share').onclick=share;
 const pano=out.querySelector('.pano');
 if(pano)pano.ontoggle=()=>{
  const frame=pano.querySelector('iframe');
  if(pano.open&&!frame.hasAttribute('src'))frame.src=frame.dataset.src;
 };
 bindPanels(out);
 refreshLibrary();
 $('#neighbors').onclick=e=>{
  const button=e.target.closest('[data-place]');
  if(button)select(view.find(o=>o.id===button.dataset.place));
 };
 if(peak)$('.peakLink').onclick=()=>showPeak(peak);
 if(d.h!=null)$('#height').innerHTML=external(d.hsrc,'≈ '+d.h+' м над морем');
 else heightAt(d.a,d.b,$('#height'));
}
function backToList(){
 const id='#place-'+active.id;
 select(null,false);
 showAll();
 const button=$(id);
 button.focus({preventScroll:true});
 button.scrollIntoView({block:'nearest'});
}
$('#backList').onclick=backToList;
$('#toMap').onclick=()=>window.scrollTo(0,0);
function jumpToDrinks(){
 $('#drinks').focus({preventScroll:true});
 $('#drinks').scrollIntoView({block:'start'});
}
$('#toDrinks').onclick=jumpToDrinks;
function select(d,focus=true,selected=null){
 query.value='';
 active=d;
 drink=d&&items(d).includes(selected)?selected:null;
 setActive(d,focus);
 renderList();
 detail(drink);
 if(d&&!restoring&&(smallScreen.matches||drink&&focus)&&(focus||!$('#filters').contains(document.activeElement))){
  if(drink)jumpToDrinks();
  else $('#cardNav').scrollIntoView({block:'start'});
 }
 writeHash(true);
}

function filter(fit){
 view=results();
 setPlaces(view,fit,trip);
 renderFilters();
}
function renderFilters(){
 const panel=$('#applied');
 panel.replaceChildren();
 function add(label,remove){
  const b=document.createElement('button');
  b.textContent=label;
  b.setAttribute('aria-label','Убрать фильтр «'+label+'»');
  b.onclick=remove;
  panel.append(b);
 }
 if(trip)add(trip.name,()=>{setTrip(null);changeFilters(true)});
 if(area>=0)add(R[regionId]||places[area],()=>{geography();changeFilters(false)});
 for(const r of bands)add(r.label,()=>{r.box.checked=false;changeBudget()});
 for(const key of notes)add(tastes[key],()=>changeTaste(notes.filter(k=>k!==key)));
 $('#filterToggle').textContent='Фильтры'+(panel.childElementCount?' · '+panel.childElementCount:'');
 $('#empty').hidden=!!view.length;
}
function listed(){
 return active&&!trip?view.filter(d=>d.r===active.r):view;
}
function renderList(){
 const focused=$('#list :focus')?.id;
 const list=listed();
 const n=list.length,total=list.reduce((sum,d)=>sum+items(d).length,0);
 $('#count').textContent=(active&&!trip?R[active.r]+' · ':'')+(n?n+' '+plural(n,'место','места','мест')+' · '+total+' '+plural(total,'напиток','напитка','напитков'):'Нет совпадений');
 $('#list').replaceChildren(...list.map(d=>{
  const b=document.createElement('button'),matches=items(d);
  const priced=matches.map(p=>({p,price:rubles(p)})).filter(o=>o.price!=null).sort((a,b)=>a.price-b.price);
  const best=priced[0];
  const preview=(best||notes.length||bands.length)?'<small class="matching">'+escapeText((best?.p||matches[0]).n)+
   (best?'<b class="minimum">'+money(best.price)+'</b>':'')+'</small>':'';
  b.id='place-'+d.id;
  if(d===active)b.setAttribute('aria-current',true);
  b.innerHTML='<span><i style="background:'+colors[d.r]+'"></i>'+(trip?(trip.stops.indexOf(d.id)+1)+'. ':'')+
   escapeText(d.n)+'<small>'+nameOf(d)+(matches.length>1?' · '+matches.length+' '+plural(matches.length,'напиток','напитка','напитков'):'')+
   '</small>'+preview+'</span>';
  b.onclick=()=>select(d);
  return b;
 }));
 if(focused)document.getElementById(focused)?.focus({preventScroll:true});
}
function changeFilters(fit){
 notice('');
 filter(fit);
 select(!fit&&view.includes(active)?active:null,false,drink);
 if(!fit&&!active)showAll();
}
function changeBudget(keys){
 setBudget(keys);
 changeFilters(false);
}
$('#ranges').onchange=()=>changeBudget();
$('#clearBudget').onclick=()=>changeBudget([]);
function changeTaste(keys){
 setNotes(keys);
 changeFilters(false);
}
$('#notes').onchange=()=>changeTaste();
$('#clearTaste').onclick=()=>changeTaste([]);
for(const menu of [taste,budget]){
 document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
 menu.onkeydown=e=>{
  if(e.key==='Escape'){e.stopPropagation();menu.open=false;menu.querySelector('summary').focus()}
 };
}
$('#filterToggle').onclick=()=>$('#filterToggle').setAttribute('aria-expanded',$('#filters').classList.toggle('open'));
function reset(){
 setTrip(null);notice('');
 geography();setBudget([]);setNotes([]);changeFilters(true);
 window.scrollTo(0,0);
}
$('#reset').onclick=$('#home').onclick=reset;


function chooseRegion(c){
 setTrip(null);
 geography(c.a,c.r);
 changeFilters(true);
}
function choose(c){
 if(c.d){
  if(!view.includes(c.d)||(c.p&&!items(c.d).includes(c.p))){
   if(trip&&!trip.stops.includes(c.d.id))setTrip(null);
   if((area>=0&&area!==areaOf[c.d.r])||(regionId>=0&&regionId!==c.d.r))geography();
   const candidates=c.p?[c.p]:c.d.items.map(i=>releases.get(i));
   if(!candidates.some(p=>notes.every(key=>p.taste?.includes(key))))setNotes([]);
   if(!items(c.d).length||(c.p&&!items(c.d).includes(c.p)))setBudget([]);
   filter(false);
  }
  select(c.d,true,c.p);
 }else{
  setTrip(null);geography(c.a??areaOf[c.r],c.r);
  changeFilters(true);
 }
 query.value=c.label;
}
bindSearch(sorted,choose,chooseRegion,()=>R[regionId]||places[area]||'');
initLibrary(choose);
const routeMenu=$('#trips');
function showTrips(open){
 routeMenu.hidden=!open;
 $('#routes').setAttribute('aria-expanded',open);
}
$('#routes').onclick=()=>showTrips(routeMenu.hidden);
for(const t of trips){
 const button=document.createElement('button');
 button.textContent=t.name+' · '+t.stops.length+' мест';
 button.onclick=()=>{
  showTrips(false);
  geography();setBudget([]);setNotes([]);setTrip(t.id);
  changeFilters(true);
  $('#mapPane').scrollIntoView({block:'nearest'});
 };
 routeMenu.append(button);
}
document.addEventListener('click',e=>{if(!e.target.closest('#tools'))showTrips(false)});
document.addEventListener('keydown',e=>{
 if($('#library').open)return;
 if(e.key==='Escape'&&!routeMenu.hidden){showTrips(false);$('#routes').focus();return}
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
 if(e.key==='/'){e.preventDefault();query.focus();query.select();return}
 if(e.key==='Escape'){
  if(taste.open||budget.open){taste.open=budget.open=false}
  else if(active)backToList();
  else query.value='';
  return;
 }
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||!view.length||e.target.closest('#map'))return;
 e.preventDefault();
 const list=listed(),i=list.indexOf(active),next=list[i<0?0:(i+(e.key==='ArrowRight'?1:-1)+list.length)%list.length];
 query.value='';
 select(next);
 if(e.target.closest('#list'))$('#list [aria-current=true]').focus({preventScroll:true});
});

function writeHash(push){
 if(restoring)return;
 if(loadingLink){loadingLink=false;notice('')}
 const hash=makeHash(active,drink,city,getBase(),map.getZoom());
 if(location.hash!==hash)history[push?'pushState':'replaceState'](null,'',hash);
}
function restore(){
 restoring=true;
 try{
  const {d,selected,z,city:sharedCity,base,zones}=readHash(location.hash);
  setCity(sharedCity);
  // До получения сводки показываем карту без предварительной фильтрации по цене.
  if(loadingLink)setBudget([]);
  if(d&&bands.length&&(selected?!inBudget(selected):!items(d).length)){
   setBudget([]);
   notice('Цена изменилась или недоступна. Показываем карточку без ограничения цены.');
  }
  filter(false);
  setBase(base);
  $('#zones').checked=zones;
  $('#zones').onchange();
  if(d&&view.includes(d))focusPlace(d,z||12);
  else{
   showAll();
   if(z&&view.length)map.setZoom(z);
  }
  select(view.includes(d)?d:null,false,selected);
  drawLabels();
  if(drink&&!loadingLink)jumpToDrinks();
 }finally{restoring=false}
}
function notice(message){
 $('#notice').hidden=!message;
 $('#notice').textContent=message;
}
function updatePrices(cityChanged=false){
 if(loadingLink&&!cityChanged)return;
 const hadBudget=bands.length>0;
 if(hadBudget){
  if(active){
   const shown=[...document.querySelectorAll('.prices')].map(el=>releases.get(el.dataset.index));
   if(shown.some(p=>!inBudget(p))){
    setBudget([]);
    notice('Цена изменилась или недоступна. Ограничение цены снято.');
   }
  }
  filter(!active&&(cityChanged||!view.length));
  if(active)$('#neighbors').innerHTML=nearby(active);
  if(active&&items(active).length!==document.querySelectorAll('.prices').length){
   const opened=[...document.querySelectorAll('.prices[open]')].map(panel=>panel.dataset.index);
   select(active,false,drink);
   for(const id of opened)document.querySelector('.prices[data-index="'+id+'"]').open=true;
   return;
  }
 }
 renderList();
 renderPrices();
 refreshLibrary();
 if(hadBudget||cityChanged)writeHash(false);
}

initPrices(updatePrices);
window.addEventListener('popstate',()=>{
 loadingLink=false;
 notice('');
 restore();
});
const initialPrices=refreshPrices();
if(/\/(ranges|price)-/.test(location.hash)){
 loadingLink=true;
 restore();
 notice('Загружаем цены для выбранного диапазона…');
 await initialPrices.catch(()=>{});
 if(loadingLink){
  loadingLink=false;
  notice('');
  restore();
 }
}else{
 restore();
 initialPrices.catch(()=>{});
}
