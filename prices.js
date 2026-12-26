import {P,releases,releaseByKey,workerPath,marketItems,marketCities,promoCities,chainNames} from './catalog.js';
import {$,escapeText,external,money,norm,plural} from './ui.js';
import {combobox} from './search.js';

const offers=p=>p.price?[p,...p.offers||[]].filter(o=>!o.until||Date.now()<Date.parse(o.until)).sort((a,b)=>
 Number(a.status==='OutOfStock')-Number(b.status==='OutOfStock')||a.price-b.price):[];
export function rubles(p){
 return cityOffers(p).find(o=>o.status!=='OutOfStock')?.price??null;
}
const stores=[
 ['decanter.ru','Декантер','https://decanter.ru/search?q='],
 ['winelab.ru','ВинЛаб','https://www.winelab.ru/search?q='],
 ['vinoteki.ru','Винотеки.ру','https://vinoteki.ru/search?q='],
 ['vinowine.ru','Виновайн','https://www.vinowine.ru/search/?q='],
 ['cru.ru','Крю','https://www.cru.ru/search/?q='],
 ['lenta.com','Лента','https://lenta.com/search/'],
 ['auchan.ru','Ашан','https://www.auchan.ru/search/?query='],
 ['5ka.ru','Пятёрочка','https://5ka.ru/search/?text='],
 ['perekrestok.ru','Перекрёсток','https://www.perekrestok.ru/search?text='],
 ['magnit.ru','Магнит','https://magnit.ru/search?term='],
 ['myspar.ru','SPAR','https://yandex.ru/search/?text=site%3Amyspar.ru%20']
];
export const domain=url=>new URL(url).hostname.replace(/^www\./,'');
const availability={OutOfStock:'нет в наличии',BackOrder:'под заказ',InStoreOnly:'только в магазине'};
let updatePrices;
export function setCity(key){
 city=key||defaultCity;
 for(const field of document.querySelectorAll('.cityPicker input'))field.value=marketCities[city];
}
export function initPrices(onUpdate){
 updatePrices=onUpdate;
 $('#priceCity').innerHTML=cityPicker('filter');
 bindCity($('#priceCity'));
}
let defaultCity='msk';
try{
 const saved=localStorage.getItem('atlasCity');
 if(Object.hasOwn(marketCities,saved))defaultCity=saved;
}catch{}
export let city=defaultCity;
const sources=new Map(),pending=new Map();
const cityOptions=Object.entries(marketCities).map(([key,label])=>({key,label,keys:[norm(label)]}));
const worker='https://whisky-atlas-prices.whisky-atlas.workers.dev/';
function cityPicker(id){
 return '<div class="cityPicker"><label for="city-'+id+'">'+(id==='filter'?'Цены в городе':'Город')+'</label><input id="city-'+id+'" role="combobox" autocomplete="off" aria-expanded="false" aria-autocomplete="list" aria-controls="cities-'+id+'" value="'+marketCities[city]+'">'+
  '<div id="cities-'+id+'" role="listbox" aria-label="Города" hidden></div></div>';
}
function bindCity(picker){
 const input=picker.querySelector('input');
 combobox(input,picker.querySelector('[role=listbox]'),cityOptions,choice=>{
  if(city===choice.key)return;
  defaultCity=choice.key;
  setCity(choice.key);
  try{localStorage.setItem('atlasCity',city)}catch{}
  for(const panel of document.querySelectorAll('.prices')){
   panel.querySelector('.storeSearch').outerHTML=storeSearch(releases.get(panel.dataset.index));
   panel.querySelector('[role=status]').textContent='';
   if(panel.querySelector('.history').open)showHistory(panel);
  }
  updatePrices(true);
  const opened=document.querySelectorAll('.prices[open]');
  if(!opened.length)requestSource('promos/'+city,false).catch(()=>{});
  for(const panel of opened)checkPanel(panel);
 },false,()=>marketCities[city]);
}
function shopUrl(index){
 return 'https://'+(city==='msk'?'':city+'.')+'shopoclick.ru/items/alkogol/viski-i-burbony/'+marketItems[index];
}
function remember(key,data){
 if(!data?.prices||typeof data.prices!=='object'||Array.isArray(data.prices)!==key.startsWith('promos/'))return false;
 if(!Number.isFinite(data.checked)||Date.now()-data.checked>86400000||
  data.checked<=(sources.get(key)?.checked||0))return false;
 sources.set(key,data);
 return true;
}
function freshSource(key){
 const entry=sources.get(key);
 return entry&&Date.now()-entry.checked<86400000?entry:null;
}
function cityOffers(p){
 const i=p.id,byStore=new Map();
 function add(name,o){
  if(!Number.isFinite(o.price)||o.price<=0)return;
  const prior=byStore.get(name);
  if(!prior||prior.price>o.price)byStore.set(name,{...o,name});
 }
 const local=freshSource('promos/'+city);
 for(const item of local?.prices||[]){
  if(releaseByKey(item.id)!==p||!Object.hasOwn(chainNames,item.chain)||typeof item.path!=='string'||!item.path.startsWith('/'+promoCities[city]+'/p/'))continue;
  add(chainNames[item.chain],{price:item.price,url:'https://alkogolikam.ru'+item.path,checked:local.checked,source:'Алкоголикам.ру',address:item.address});
 }
 const market=freshSource('markets/'+city+'/'+i);
 if(marketItems[i]&&market)for(const [id,price] of Object.entries(market.prices)){
  if(Object.hasOwn(chainNames,id))add(chainNames[id],{price,url:shopUrl(i),checked:market.checked,source:'ShopoClick'});
 }
 if(city==='msk'&&!p.currency)for(const o of offers(p)){
  const host=domain(o.url);
  const name=stores.find(s=>s[0]===host)?.[1]||host;
  byStore.set(name,{...o,name});
 }
 return [...byStore.values()].sort((a,b)=>Number(a.status==='OutOfStock')-Number(b.status==='OutOfStock')||a.price-b.price);
}
function storeSearch(p){
 const index=p.id,name=p.n.split(' · ')[0],term=encodeURIComponent(name);
 const search=extra=>'https://yandex.ru/search/?text='+encodeURIComponent([extra,name,p.ml?p.ml+' мл':'',marketCities[city],'цена'].join(' '));
 const links=[external(search('виски'),'Яндекс'),external(search('site:edadeal.ru'),'Едадил через Яндекс'),external(search('site:alcomarket.org'),'Alcomarket через Яндекс')];
 if(marketItems[index])links.push(external(shopUrl(index),'ShopoClick'));
 links.push(external('https://alkogolikam.ru/'+promoCities[city]+'/viski/','Акции в городе'));
 const shops=stores.map(([host,label,url])=>external(host==='myspar.ru'?search('site:myspar.ru'):url+term+(host==='lenta.com'?'/':''),
  host==='myspar.ru'?'SPAR через Яндекс':label));
 if(p.currency&&p.url)shops.push(external(p.url,domain(p.url)+' · '+money(p.price,p.currency)));
 return '<div class="storeSearch"><small>Поиск · '+marketCities[city]+'</small>'+links.join('')+'<small>На сайте сети проверьте выбранный город</small>'+shops.join('')+'</div>';
}
function priceContent(p){
 const all=cityOffers(p),best=all.find(o=>o.status!=='OutOfStock');
 const info=[p.variant,p.ml&&(p.ml/1000).toLocaleString('ru-RU')+' л',availability[best?.status]].filter(Boolean).join(' · ');
 const summary='<span>Цены · '+marketCities[city]+'</span>'+(best?'<strong>≈ '+money(best.price)+'</strong>':'')+
  (info?'<small>'+escapeText(info)+'</small>':'');
 const rows=all.map(o=>{
  const date=o.checked?new Date(o.checked).toLocaleDateString('ru-RU'):(o.date||'2026-12-25').split('-').reverse().join('.');
  const label=[o.source,date,o.status==='InStock'?'в наличии':availability[o.status]].filter(Boolean).join(' · ');
  return '<div class="quote"><div>'+external(o.url,o.name)+'<small>'+label+'</small>'+
   (o.address?'<small>'+escapeText(o.address)+'</small>':'')+'</div><div><b>'+money(o.price)+'</b>'+
   (o.was?'<small><del>'+money(o.was)+'</del> −'+Math.round(100*(1-o.price/o.was))+'%</small>':'')+'</div></div>';
 }).join('');
 return {summary,rows};
}
export function offer(p){
 const {summary,rows}=priceContent(p);
 return '<summary>'+summary+'</summary>'+cityPicker(p.id)+
  '<div class="refresh"><button type="button">Обновить цены</button><span role="status"></span></div>'+
  '<div class="checks"></div>'+
  '<div class="stores">'+rows+'</div>'+
  '<details class="history"><summary>История цен</summary><div></div></details>'+
  '<details class="manual"><summary>Искать на сайтах магазинов</summary>'+storeSearch(p)+'</details>';
}
// Обновляем только суммы и наличие для уже проверенных ссылок и объёмов.
let pendingPrices;
export function refreshPrices(){
 if(!pendingPrices)pendingPrices=loadPrices().finally(()=>{pendingPrices=null});
 return pendingPrices;
}
async function priceData(url,timeout){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout);
 try{
  const response=await fetch(url,{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('HTTP '+response.status);
  return await response.json();
 }finally{
  clearTimeout(timer);
 }
}
async function requestSource(key,force){
 const saved=freshSource(key);
 if(!force&&key.startsWith('promos/')&&Date.now()-saved?.checked<60000)return {...saved,cached:true};
 if(!pending.has(key)){
  const url=worker+workerPath(key)+(force?'?refresh=1':'');
  const promise=priceData(url,9500).then(data=>{
   if(key.startsWith('prices/')){
    const p=releases.get(key.split('/')[1]);
    applyPrices(data.prices,[p],data.checked);
    return data;
   }
   if(remember(key,data)&&key.split('/')[1]===city)updatePrices();
   return freshSource(key)?data:null;
  }).finally(()=>pending.delete(key));
  pending.set(key,promise);
 }
 return pending.get(key);
}
function showChecks(panel,keys,results){
 const id=panel.dataset.index;
 const report=panel.querySelector('.checks');
 const lines=[];
 let matched=false;
 for(const [i,key] of keys.entries()){
  const result=results[i].value;
  const direct=key.startsWith('prices/');
  const promo=key.startsWith('promos/');
  const title=direct?'Карточки магазинов':promo?'Акции сетей на Алкоголикам.ру':'ShopoClick';
  const data=direct?result:freshSource(key);
  const line=document.createElement('div');
  let message='источник не ответил';
  if(data){
   const time=new Date(data.checked).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
   const stamp=(!result?'сохранённые данные':result.cached?'из кеша':'проверено')+' · '+time;
   const n=promo?data.prices.filter(o=>releaseByKey(o.id)?.id===id).length:Object.keys(data.prices).length;
   if(!direct&&n)matched=true;
   message=direct?'получено цен '+n+' из '+data.attempted:n?n+' '+plural(n,'предложение','предложения','предложений'):'нет совпадений по релизу и объёму';
   const networks=promo?data.scanned?.map(k=>chainNames[k]).filter(Boolean).join(', '):'';
   const detail=document.createElement('small');
   detail.textContent=[networks,stamp].filter(Boolean).join(' · ');
   line.append(detail);
  }
  line.prepend(title+' — '+message);
  lines.push(line);
 }
 if(!marketItems[id]){
  const line=document.createElement('div');
  line.textContent='ShopoClick — пропущен, нет ссылки на этот релиз';
  lines.splice(keys.includes('promos/'+city)?1:0,0,line);
 }
 report.replaceChildren(...lines);
 return matched;
}
async function checkPanel(panel,force=false){
 const button=panel.querySelector('.refresh button'),status=panel.querySelector('[role=status]');
 const id=panel.dataset.index,p=releases.get(id),region=city;
 const request=Symbol();
 panel.request=request;
 button.disabled=true;
 const keys=[];
 if(p.ml&&!p.currency&&!p.n.includes('·'))keys.push('promos/'+region);
 if(marketItems[id])keys.push('markets/'+region+'/'+id);
 if(region==='msk'&&!p.currency&&offers(p).some(o=>['decanter.ru','vinoteki.ru','vinowine.ru','cru.ru','alkowine.ru','alcoplaza.ru'].includes(domain(o.url))))keys.push('prices/'+id);
 const networks=keys.filter(k=>!k.startsWith('prices/'));
 button.hidden=!keys.length;
 const report=panel.querySelector('.checks');
 report.replaceChildren();
 status.textContent=networks.length?'Проверяем предложения сетей…':'Автопоиск по сетям для этого релиза недоступен';
 const results=await Promise.allSettled(keys.map(k=>requestSource(k,force)));
 if(region!==city||panel.request!==request)return;
 const failed=results.some((r,i)=>!r.value||(keys[i].startsWith('prices/')&&!Object.keys(r.value.prices).length));
 if(failed)await refreshPrices().catch(()=>{});
 if(region!==city||panel.request!==request)return;
 const matched=showChecks(panel,keys,results);
 const found=cityOffers(p).filter(o=>o.status!=='OutOfStock');
 const missing=networks.filter(key=>!results[keys.indexOf(key)].value).length;
 if(networks.length){
  status.textContent=missing===networks.length?'Не удалось обновить цены сетей':missing?'Проверена часть источников':
   matched?'В сетях есть предложения':'В проверенных каталогах совпадений нет';
 }
 if(!found.length)panel.querySelector('.manual').open=true;
 button.disabled=false;
}
async function loadPrices(){
 const data=await priceData('https://raw.githubusercontent.com/fruxxxl/whisky-atlas/price-data/prices.json',9000);
 for(const [key,value] of Object.entries(data.markets||{})){
  const [region,id]=key.split('/');
  const p=releaseByKey(id);
  if(p?.market)remember('markets/'+region+'/'+p.id,value);
 }
 for(const [region,value] of Object.entries(data.promos||{}))remember('promos/'+region,value);
 applyPrices(data);
 updatePrices();
 return data;
}
function applyPrices(data,rows=P,checked=0){
 let updated=0;
 let changed=false;
 for(const p of rows){
  if(p.currency)continue;
  for(const o of offers(p)){
   const next=data?.[o.url];
   if(!next||next.ml!==p.ml||!Number.isFinite(next.price)||next.price<=0||
    !['InStock','InStoreOnly','BackOrder','OutOfStock'].includes(next.status)||
    !/^\d{4}-\d\d-\d\d$/.test(next.date)||next.date<(o.date||'2026-12-25'))continue;
   const timestamp=checked||(Number.isFinite(next.checked)?next.checked:0);
   if(next.date===o.date&&timestamp<(o.checked||0))continue;
   updated++;
   o.checked=timestamp;
   const was=Number.isFinite(next.was)&&next.was>next.price?next.was:null;
   if(o.price===next.price&&o.status===next.status&&o.date===next.date&&(o.was??null)===was)continue;
   changed=true;
   Object.assign(o,{price:next.price,status:next.status,date:next.date,was});
  }
 }
 if(changed&&checked&&city==='msk')updatePrices();
 return updated;
}

export function bindPanels(out){
 for(const panel of out.querySelectorAll('.prices')){
  bindCity(panel.querySelector('.cityPicker'));
  panel.ontoggle=()=>{if(panel.open)checkPanel(panel)};
  panel.onclick=e=>{if(e.target.closest('.refresh button'))checkPanel(panel,true)};
  const history=panel.querySelector('.history');
  history.ontoggle=()=>{if(history.open)showHistory(panel)};
 }
}
export function renderPrices(){
 for(const panel of document.querySelectorAll('.prices')){
  const {summary,rows}=priceContent(releases.get(panel.dataset.index));
  panel.querySelector('summary').innerHTML=summary;
  panel.querySelector('.stores').innerHTML=rows;
 }
}

let historyData;
async function showHistory(panel){
 const target=panel.querySelector('.history>div'),region=city;
 target.textContent='Загружаем историю…';
 historyData??=priceData('https://raw.githubusercontent.com/fruxxxl/whisky-atlas/price-data/history.json',6000)
  .catch(()=>priceData('./history.json',3000));
 try{
  const data=await historyData;
  if(region!==city)return;
  const entries=Object.entries(data[city+'/'+panel.dataset.index]||{})
   .filter(([date,price])=>/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(price)&&price>0)
   .sort(([a],[b])=>a.localeCompare(b)).slice(-30);
  if(!entries.length){target.textContent='Пока нет наблюдений в этом городе.';return}
  const max=Math.max(...entries.map(([,price])=>price));
  target.innerHTML='<small>Минимум за день · '+marketCities[city]+' · UTC</small>'+
   entries.reverse().map(([date,price])=>'<div><time>'+date.split('-').reverse().join('.')+'</time>'+
    '<span><i style="width:'+100*price/max+'%"></i></span><b>'+money(price)+'</b></div>').join('');
 }catch{
  historyData=null;
  if(region===city)target.textContent='Не удалось загрузить историю. Откройте ещё раз.';
 }
}
