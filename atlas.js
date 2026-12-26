const peaks=[["Бен-Невис",56.79685,-5.003508,1345],["Бен-Макдуи",57.070651,-3.66685,1309],["Сгурр-Аласдайр",57.2070528,-6.2234861,992],["Бен-Ломонд",56.19063,-4.63317,974],["Бен-Уивис",57.67912,-4.57922,1046],["Лохнагар",56.9547321,-3.2402559,1155],["Бейн-Вегир",55.7325,-6.09694,491],["Бен-Мор",56.424732,-6.013333,966],["Готфелл",55.625972,-5.19056,875],["Меррик",55.1393,-4.4684,843]];
const $=s=>document.querySelector(s);
const norm=s=>s.toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/и\u0306/g,'й').replace(/[^a-zа-я0-9]/g,'');
const plural=(n,one,few,many)=>n%10===1&&n%100!==11?one:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?few:many;
const terrainUrl='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const region=$('#region'),budget=$('#budget'),query=$('#q');
let area=-1,regionId=-1;
const edges=[0,2000,4000,6000,8000,10000,15000,20000,30000,50000];
const ranges=edges.map((low,i)=>{
 const high=edges[i+1]||Infinity;
 const fmt=n=>n.toLocaleString('ru-RU');
 const text=!low?'До '+fmt(high):high===Infinity?'От '+fmt(low):fmt(low)+'–'+fmt(high);
 const label=document.createElement('label'),box=document.createElement('input');
 box.type='checkbox';
 box.value=String(low);
 label.append(box,text+' ₽');
 $('#ranges').append(label);
 return {low,high,box,label:text+' ₽'};
});
let bands=[];
function setBudget(keys){
 if(keys)for(const r of ranges)r.box.checked=keys.includes(r.box.value);
 bands=ranges.filter(r=>r.box.checked);
 $('#budget summary').textContent=bands.length?'Цена · '+bands.length:'Любая цена';
}
function inBudget(p){
 if(!bands.length)return true;
 const price=rubles(p);
 return price!=null&&bands.some(r=>price>=r.low&&price<r.high);
}
const coords=d=>[d.a,d.b];
const nameOf=d=>places[areaOf[d.r]]+' · '+R[d.r];
const offers=p=>p.price?[p,...p.offers||[]].filter(o=>!o.until||Date.now()<Date.parse(o.until)).sort((a,b)=>
 Number(a.status==='OutOfStock')-Number(b.status==='OutOfStock')||a.price-b.price):[];
function rubles(p){
 return cityOffers(p).find(o=>o.status!=='OutOfStock')?.price??null;
}
const taste=$('#taste');
const checks=Object.entries(tastes).map(([key,name])=>{
 const label=document.createElement('label'),box=document.createElement('input');
 box.type='checkbox';box.value=key;
 label.append(box,name);
 $('#notes').append(label);
 return box;
});
let notes=[];
function setNotes(keys){
 if(keys)for(const box of checks)box.checked=keys.includes(box.value);
 notes=checks.filter(box=>box.checked).map(box=>box.value);
 $('#taste summary').textContent='Вкус и аромат'+(notes.length?' · '+notes.length:'');
}
function items(d){
 return d.items.map(i=>P[i]).filter(p=>notes.every(key=>p.taste?.includes(key))&&inBudget(p));
}
const sorted=[...D].sort((a,b)=>a.n.localeCompare(b.n));
const smallScreen=matchMedia('(max-width:850px)');
let active=null,drink=null,view=[],base=null,peakLine=null;
const heightRequests=new WeakMap();
const map=L.map('map',{
 minZoom:1,maxZoom:20,zoomControl:false,maxBounds:[[-85,-180],[85,180]],
 zoomAnimation:false,markerZoomAnimation:false,preferCanvas:true
});
L.control.zoom({position:'bottomright',zoomInTitle:'Приблизить',zoomOutTitle:'Отдалить'}).addTo(map);
L.control.scale({imperial:false}).addTo(map);
map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
map.createPane('land').style.zIndex=150;
const polygon=(rings,style)=>L.polygon(rings.map(ring=>ring.map(([x,y])=>[y,x])),{interactive:false,...style});
polygon(continents,{pane:'land',stroke:false,fillColor:'#90a883',fillOpacity:1}).addTo(map);
const districts=boundaries.map((rings,i)=>polygon(rings,{color:colors[i],weight:2,fillOpacity:.17}));
const overlay=L.layerGroup(districts,{attribution:'© Highsoft AS и Natural Earth'}).addTo(map);
$('#zones').onchange=()=>{
 if($('#zones').checked)overlay.addTo(map);else overlay.remove();
 drawLabels();
 writeHash(false);
};
// Тонировка по высоте: жёлто-зелёные долины, зелёные и охристые склоны, светлые вершины; цвет для каждого метра — в таблице
const tint=(()=>{const stops=[[0,210,216,160],[120,203,208,156],[300,182,198,142],[600,186,199,142],[1000,208,205,168],[1400,234,231,202],[4000,246,244,238]],t=new Uint8Array(4001*3);
 for(let m=0;m<=4000;m++){let i=1;while(stops[i][0]<m)i++;const [a,...p]=stops[i-1],[b,...q]=stops[i],k=(m-a)/(b-a);for(let c=0;c<3;c++)t[m*3+c]=p[c]+(q[c]-p[c])*k}
 return t})();
// Классический hillshade: свет с северо-запада (азимут 315°, высота 45°). Нормали из центральных разностей; на краях тайла — односторонние по трём точкам, они считают наклон в центре пикселя, поэтому соседние тайлы не расходятся
function shadeTile(d,h,metres,contrast){
 for(let j=0;j<h.length;j++){
  const i=4*j,x=j%256,y=j>>8;
  if(h[j]<=0){d[i]=186;d[i+1]=220;d[i+2]=240;continue}
  // Соседняя вода не превращает берег в обрыв: для производной её высота равна высоте самого пикселя
  const at=k=>h[k]>0?h[k]:h[j];
  const gx=(x?x<255?at(j+1)-at(j-1):3*h[j]-4*at(j-1)+at(j-2):-3*h[j]+4*at(j+1)-at(j+2))/(2*metres),gy=(y?y<255?at(j+256)-at(j-256):3*h[j]-4*at(j-256)+at(j-512):-3*h[j]+4*at(j+256)-at(j+512))/(2*metres);
  // Освещённость склона — скалярное произведение нормали с направлением на свет; ровная поверхность даёт 0.707
  const light=(.5*(gx+gy)+.7071)/Math.sqrt(1+gx*gx+gy*gy),c=3*Math.min(4000,h[j]|0),b=Math.max(.55,Math.min(1.22,1+contrast*(light-.7071)));
  d[i]=tint[c]*b;d[i+1]=tint[c+1]*b;d[i+2]=tint[c+2]*b;d[i+3]=255
 }
}
const Relief=L.GridLayer.extend({
 createTile({x,y,z},done){
  const tile=document.createElement('canvas'),img=new Image();
  tile.width=tile.height=256;
  img.crossOrigin='anonymous';
  img.onload=()=>{
   try{
    const ctx=tile.getContext('2d');
    ctx.drawImage(img,0,0);
    const pixels=ctx.getImageData(0,0,256,256),d=pixels.data,h=new Float32Array(65536);
    for(let j=0;j<h.length;j++)h[j]=d[j*4]*256+d[j*4+1]+d[j*4+2]/256-32768;
    const metres=40075017/(256*2**z*Math.cosh(Math.PI*(1-2*(y+.5)/2**z)));
    shadeTile(d,h,metres,1.25*2**Math.max(0,9-z));
    ctx.putImageData(pixels,0,0);
    done(null,tile);
   }catch(error){done(error,tile)}
  };
  img.onerror=e=>done(e,tile);
  img.src=L.Util.template(terrainUrl,{x,y,z});
  return tile;
 }
});
// Границы исключают запросы за 180-м меридианом на широких экранах.
const tileOptions={noWrap:true,bounds:[[-85,-180],[85,180]],maxZoom:20};
const layers={
 satellite:L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg',{
  ...tileOptions,maxNativeZoom:14,
  attribution:'<a href="https://cloudless.eox.at/">EOxCloudless</a> by <a href="https://eox.at/">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2025) · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA</a>'
 }),
 streets:L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
  ...tileOptions,maxNativeZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
 }),
 terrain:new Relief({...tileOptions,maxNativeZoom:14,attribution:'<a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>'})
};
const mountains=L.layerGroup(peaks.map(([name,lat,lon,h])=>
 L.marker([lat,lon],{title:name,icon:L.divIcon({className:'peak',html:'▲',iconSize:[18,18]})}).bindTooltip(name+' · '+h+' м')
));
function zoomInfo(){
 const button=$('#building');
 if(!button)return;
 button.disabled=map.getZoom()===map.getMaxZoom();
 $('#zoomInfo').textContent=base!=='streets'&&map.getZoom()>14?'Для деталей переключитесь на слой «Карта».':'';
}
function updatePeaks(){
 zoomInfo();
 if(base==='terrain'&&map.getZoom()>=7)mountains.addTo(map);else mountains.remove();
}
function setBase(mode){
 if(base===mode)return;
 if(base)layers[base].remove();
 base=mode;
 heightRequests.delete($('#note'));
 $('#note').textContent='';
 layers[mode].addTo(map);
 drawLabels();
 updatePeaks();
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===base));
}
for(const layer of Object.values(layers)){
 layer.on('loading',()=>{$('#note').textContent=''});
 layer.on('tileerror',()=>{
  if(map.hasLayer(layer))$('#note').textContent='Часть карты не загрузилась. Выберите другой слой.';
 });
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{setBase(b.dataset.mode);writeHash(true)});
map.on('click',e=>{if(base==='terrain')heightAt(e.latlng.lat,e.latlng.lng,$('#note'))});
const clusters=L.markerClusterGroup({
 animate:false,maxClusterRadius:38,showCoverageOnHover:false,disableClusteringAtZoom:12,
 iconCreateFunction:group=>L.divIcon({className:'group',html:String(group.getChildCount()),iconSize:[34,34]})
}).addTo(map);
function icon(d){
 const size=d===active?22:16;
 return L.divIcon({className:'placeMarker',iconSize:[size,size],
  html:'<span class="pin '+(d===active?'current':'')+'" style="--color:'+colors[d.r]+'"></span>'});
}
const markers=new Map(D.map(d=>{
 const m=L.marker(coords(d),{title:d.n,region:d.r,icon:icon(d),autoPanOnFocus:false});
 m.bindTooltip(d.n,{direction:'top',offset:[0,-10]});
 m.on('click',()=>select(d,false));
 return [d,m];
}));
const towns=[
 ['Кардифф',-3.18,51.48],['Суонси',-3.94,51.62],['Тайбэй',121.56,25.04],['Илань',121.75,24.76],
 ['Чэнду',104.07,30.57],['Яань',103,29.98],['Иерусалим',35.22,31.77],['Хайфа',34.99,32.79],
 ['Саранск',45.18,54.18],['Лукоянов',44.49,55.03],['Морадабад',78.77,28.84],['Барели',79.43,28.37],
 ['Поставы',26.84,55.12],['Молодечно',26.86,54.31],['Гюмри',43.85,40.79],['Севан',44.95,40.55],
 ['Нашвилл',-86.78,36.16],['Нью-Йорк',-74,40.71],['Саппоро',141.35,43.06],['Сендай',140.87,38.27],
 ['Дублин',-6.26,53.35],['Белфаст',-5.93,54.6],['Корк',-8.47,51.9],['Голуэй',-9.05,53.27],['Луисвилл',-85.76,38.25],['Лексингтон',-84.5,38.04],['Франкфорт',-84.87,38.2],['Осака',135.5,34.69],['Нагоя',136.91,35.18],['Киото',135.77,35.01],['Токио',139.69,35.68],['Эдинбург',-3.19,55.953],['Глазго',-4.25,55.864],['Инвернесс',-4.224,57.478],['Абердин',-2.1,57.15],['Данди',-2.97,56.46],['Перт',-3.43,56.4],['Стерлинг',-3.94,56.116],['Форт-Уильям',-5.11,56.82],['Портри',-6.195,57.414],['Сторновей',-6.39,58.21],['Керкуолл',-2.96,58.98],['Даффтаун',-3.127,57.445],['Порт-Эллен',-6.19,55.63],['Кэмпбелтаун',-5.605,55.425],['Алнесс',-4.258,57.696],['Тейн',-4.05,57.812],['Уик',-3.093,58.44],['Обан',-5.47,56.415],['Ротс',-3.206,57.527],['Элгин',-3.316,57.65],['Боумор',-6.285,55.757],['Данун',-4.928,55.95]];
// На спутнике и рельефе нет встроенных названий. Места и группы важнее подписей.
const labels=L.layerGroup().addTo(map);
function drawLabels(){
 labels.clearLayers();
 if(base==='streets'||map.getZoom()==null)return;
 const boxes=[],names=new Set();
 function reserve(location,width,height){
  const {x,y}=map.latLngToContainerPoint(location);
  const free=boxes.every(b=>Math.abs(x-b.x)>width+b.width||Math.abs(y-b.y)>height+b.height);
  if(free)boxes.push({x,y,width,height});
  return free;
 }
 const visible=new Set(view.map(d=>clusters.getVisibleParent(markers.get(d))).filter(Boolean));
 for(const m of visible)reserve(m.getLatLng(),20,20);
 function label(location,name,kind){
  const width=name.length*4+6;
  if(names.has(name)||!map.getBounds().contains(location)||!reserve(location,width,11))return;
  names.add(name);
  L.marker(location,{interactive:false,keyboard:false,icon:L.divIcon({
   className:'caption '+kind,html:escapeText(name),iconSize:[2*width,22]
  })}).addTo(labels);
 }
 for(const m of visible){
  const group=m.getAllChildMarkers?.()||[m];
  const regions=new Set(group.map(marker=>marker.options.region));
  const countries=new Set([...regions].map(r=>areaOf[r]));
  const r=group[0].options.region;
  const name=group.length===1&&map.getZoom()>8?m.options.title:
   regions.size===1&&map.getZoom()>=6&&$('#zones').checked?R[r]:countries.size===1&&map.getZoom()<6?places[areaOf[r]]:'';
  if(!name)continue;
  const at=map.latLngToContainerPoint(m.getLatLng()).add([0,34]);
  label(map.containerPointToLatLng(at),name,'place');
 }
 if(map.getZoom()>=6)for(const [name,x,y] of towns)label([y,x],name,'town');
}
map.on('moveend',drawLabels);
function showAll(){
 if(!view.length)return;
 const pad=map.getSize().x<400?14:30;
 map.fitBounds(view.map(coords),{paddingTopLeft:[pad,76],paddingBottomRight:[pad,48],maxZoom:10,animate:false});
}
function focusPlace(d,zoom=Math.max(12,map.getZoom())){
 map.setView(coords(d),zoom,{animate:false});
 markers.get(d).openTooltip();
}
async function heightAt(lat,lon,target){
 const req=Symbol();heightRequests.set(target,req);
 const z=12,n=2**z,xx=(lon+180)/360*n,yy=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n;
 try{
 const r=await fetch(terrainUrl.replace('{z}',z).replace('{x}',Math.floor(xx)).replace('{y}',Math.floor(yy)),{signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error('tile');
 const bmp=await createImageBitmap(await r.blob());
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bmp,0,0,256,256);bmp.close();
 const [r1,g,b]=ctx.getImageData(Math.floor(xx%1*256),Math.floor(yy%1*256),1,1).data;
 const h=Math.round(r1*256+g+b/256-32768);if(h < -5000 || h > 9000)throw Error('height');
 if(target.isConnected&&req===heightRequests.get(target))target.textContent='≈ '+h+' м над морем';
 }catch{if(target.isConnected&&req===heightRequests.get(target))target.textContent='Высота точки не загрузилась';}
}
async function share(){
 writeHash(false);const url=location.href;let ok=false;
 try{await navigator.clipboard.writeText(url);ok=true}
 catch{const t=document.createElement('textarea');t.value=url;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}
 $('#share').textContent=ok?'Ссылка скопирована':'Не удалось скопировать';
 setTimeout(()=>{const b=$('#share');if(b)b.textContent='Поделиться'},2000)
}
function streetView(d){
 return external('https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+encodeURIComponent(d.a+','+d.b),'Street View');
}
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const external=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+escapeText(url)+'">'+escapeText(text)+'</a>';
const money=(price,currency='RUB')=>price.toLocaleString('ru-RU',{style:'currency',currency,minimumFractionDigits:0});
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
const domain=url=>new URL(url).hostname.replace(/^www\./,'');
const availability={OutOfStock:'нет в наличии',BackOrder:'под заказ',InStoreOnly:'только в магазине'};
function placeExtras(d){
 const i=D.indexOf(d),fact=stories[i],view=panoramas[i];
 return (fact?'<details class="fact"><summary>Из истории '+escapeText(d.n)+'</summary><p>'+escapeText(fact[0])+' '+external(fact[1],'Источник')+'</p></details>':'')+
  (view?'<details class="pano"><summary>Панорама Street View</summary><iframe title="Панорама '+escapeText(d.n)+'" loading="lazy" data-src="'+escapeText(view)+'" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></details>':'');
}
let city='msk';
try{
 const saved=localStorage.getItem('atlasCity');
 if(Object.hasOwn(marketCities,saved))city=saved;
}catch{}
const sources=new Map(),pending=new Map();
const cityOptions=Object.entries(marketCities).map(([key,label])=>({key,label,keys:[norm(label)]}));
const worker='https://whisky-atlas-prices.whisky-atlas.workers.dev/';
function cityPicker(id){
 return '<div class="cityPicker"><label for="city-'+id+'">Город</label><input id="city-'+id+'" role="combobox" autocomplete="off" aria-expanded="false" aria-autocomplete="list" aria-controls="cities-'+id+'" value="'+marketCities[city]+'">'+
  '<div id="cities-'+id+'" role="listbox" aria-label="Города" hidden></div></div>';
}
function bindCity(picker){
 const input=picker.querySelector('input');
 combobox(input,picker.querySelector('[role=listbox]'),cityOptions,choice=>{
  if(city===choice.key)return;
  city=choice.key;
  try{localStorage.setItem('atlasCity',city)}catch{}
  for(const field of document.querySelectorAll('.cityPicker input'))field.value=marketCities[city];
  for(const panel of document.querySelectorAll('.prices')){
   panel.querySelector('.storeSearch').outerHTML=storeSearch(P[panel.dataset.index]);
   panel.querySelector('[role=status]').textContent='';
  }
  updatePrices();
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
 const i=P.indexOf(p),byStore=new Map();
 function add(name,o){
  if(!Number.isFinite(o.price)||o.price<=0)return;
  const prior=byStore.get(name);
  if(!prior||prior.price>o.price)byStore.set(name,{...o,name});
 }
 const local=freshSource('promos/'+city);
 for(const item of local?.prices||[]){
  if(item.id!==i||!Object.hasOwn(chainNames,item.chain)||typeof item.path!=='string'||!item.path.startsWith('/'+promoCities[city]+'/p/'))continue;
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
 const index=P.indexOf(p),name=p.n.split(' · ')[0],term=encodeURIComponent(name);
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
function offer(p){
 const {summary,rows}=priceContent(p);
 return '<summary>'+summary+'</summary>'+cityPicker(P.indexOf(p))+
  '<div class="refresh"><button type="button">Обновить цены</button><span role="status"></span></div>'+
  '<div class="checks"></div>'+
  '<div class="stores">'+rows+'</div>'+
  '<details class="manual"><summary>Искать на сайтах магазинов</summary>'+storeSearch(p)+'</details>';
}
function product(p,selected){
 const index=P.indexOf(p);
 const image=photos[index]?'<a href="'+p.src+'" target="_blank" rel="noopener"><img alt="'+escapeText(p.n)+'" src="'+photos[index]+'"></a>':'';
 const note=p.note?'<p>'+p.note+(p.noteUrl?' '+external(p.noteUrl,new URL(p.noteUrl).hostname.replace(/^www\./,'')):'')+'</p>':'';
 const profile=p.taste?'<div class="profile">'+external(p.tasteUrl||p.url,'Вкус и аромат')+' — '+p.taste.map(key=>tastes[key].toLowerCase()).join(', ')+'</div>':'';
 const video=(id,label)=>'<div class="review"><a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener" aria-label="YouTube · '+escapeText(label)+'">'+escapeText(label)+'</a></div>';
 const original=(p.videos||[]).map((v,i)=>video(v,'alcorithm'+(p.videos.length>1?' · '+(i+1):''))).join('');
 const reviews=[p.review,...p.moreReviews||[]].filter(Boolean);
 const other=reviews.map(r=>video(r.id,r.author+' — '+r.title)).join('');
 const guide=p.guide?external(p.guide,domain(p.guide)==='distiller.com'?'Distiller':'Whiskybase'):
  external('https://yandex.ru/search/?text=site%3Adistiller.com%2Fspirits%20'+encodeURIComponent(p.n.split(' · ')[0]),'Поиск по Distiller');
 const count=(p.videos?.length||0)+reviews.length;
 return '<article'+(p===selected?' class="highlight"':'')+'><div class="bottle">'+image+
  '<div><h4>'+escapeText(p.n)+'</h4><span class="meta">('+p.pron+')</span>'+profile+'<div class="guide">'+guide+' ↗</div></div></div>'+
  '<details class="prices" data-index="'+index+'">'+offer(p)+'</details>'+
  '<details><summary>Обзоры · '+count+'</summary>'+original+other+note+'</details></article>';
}
function showPeak(peak){
 if(peakLine){
  peakLine.remove();peakLine=null;
 }else{
  peakLine=L.polyline([coords(active),peak.slice(1,3)],{color:'#ffbe46',dashArray:'5 6'}).addTo(map);
  map.fitBounds(peakLine.getBounds(),{padding:[75,75],maxZoom:12,animate:false});
 }
 $('.peakLink').setAttribute('aria-pressed',!!peakLine);
}
function detail(selected){
 peakLine?.remove();peakLine=null;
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
  '<div class="muted">'+types[D.indexOf(d)]+' · <span id="height">Определяю высоту…</span></div>'+
  '<div class="actions"><button id="building">Приблизить</button><button id="share">Поделиться</button>'+streetView(d)+'</div>'+
  (peak?'<button class="peakLink" aria-pressed="false">▲ '+peak[0]+' · '+peak[3]+' м · в '+Math.round(dist(peak)/1000)+' км</button>':'')+
  '<div class="muted" id="zoomInfo"></div></section>'+
  '<section class="story"><h3>О производителе</h3><p>'+d.about+' '+external(d.source,'Источник')+'</p>'+placeExtras(d)+'</section>'+
  '<h3 id="drinks" tabindex="-1">Напитки · '+list.length+'</h3>'+
  list.map(p=>product(p,selected)).join('');
 $('#building').onclick=()=>{focusPlace(d,Math.min(map.getMaxZoom(),Math.max(17,map.getZoom()+2)));$('#mapPane').scrollIntoView({block:'nearest'})};
 zoomInfo();
 $('#share').onclick=share;
 const pano=out.querySelector('.pano');
 if(pano)pano.ontoggle=()=>{
  const frame=pano.querySelector('iframe');
  if(pano.open&&!frame.hasAttribute('src'))frame.src=frame.dataset.src;
 };
 for(const panel of out.querySelectorAll('.prices')){
  bindCity(panel.querySelector('.cityPicker'));
  panel.ontoggle=()=>{if(panel.open)checkPanel(panel)};
  panel.onclick=e=>{if(e.target.closest('.refresh button'))checkPanel(panel,true)};
 }
 if(peak)$('.peakLink').onclick=()=>showPeak(peak);
 if(d.h!=null)$('#height').innerHTML=external(d.hsrc,'≈ '+d.h+' м над морем');
 else heightAt(d.a,d.b,$('#height'));
}
function backToList(){
 const id='#place-'+D.indexOf(active);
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
 const last=active;
 active=d;
 drink=d&&items(d).includes(selected)?selected:null;
 if(last){
  markers.get(last).closeTooltip();
  markers.get(last).setIcon(icon(last));
 }
 renderList();
 if(d){
  markers.get(d).setIcon(icon(d));
  if(focus)focusPlace(d);
  else markers.get(d).openTooltip();
 }
 detail(drink);
 if(d&&smallScreen.matches&&!restoring&&(focus||!$('#filters').contains(document.activeElement))){
  if(drink)jumpToDrinks();
  else $('#cardNav').scrollIntoView({block:'start'});
 }
 writeHash(true);
}
function geography(a=-1,r=-1){
 area=a;regionId=r;
 region.value=R[r]||places[a]||'';
}
function filter(fit){
 view=sorted.filter(d=>(area===-1||areaOf[d.r]===area)&&
  (regionId===-1||d.r===regionId)&&items(d).length);
 clusters.clearLayers().addLayers(view.map(d=>markers.get(d)));
 renderFilters();
 if(fit)showAll();
 if(map.getZoom()!=null)drawLabels();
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
 if(area>=0)add(R[regionId]||places[area],()=>{geography();changeFilters(false)});
 for(const r of bands)add(r.label,()=>{r.box.checked=false;changeBudget()});
 for(const key of notes)add(tastes[key],()=>changeTaste(notes.filter(k=>k!==key)));
 $('#filterToggle').textContent='Фильтры'+(panel.childElementCount?' · '+panel.childElementCount:'');
 $('#empty').hidden=!!view.length;
}
function listed(){
 return active?view.filter(d=>d.r===active.r):view;
}
function renderList(){
 const list=listed();
 const n=list.length,total=list.reduce((sum,d)=>sum+items(d).length,0);
 $('#count').textContent=(active?R[active.r]+' · ':'')+(n?n+' '+plural(n,'место','места','мест')+' · '+total+' '+plural(total,'напиток','напитка','напитков'):'Нет совпадений');
 $('#list').replaceChildren(...list.map(d=>{
  const b=document.createElement('button'),matches=items(d),prices=matches.map(rubles).filter(Boolean);
  const cheapest=matches.find(p=>rubles(p)===Math.min(...prices))||matches[0];
  const preview=notes.length||bands.length?'<small class="matching">'+escapeText(cheapest.n)+(matches.length>1?' + ещё '+(matches.length-1):'')+'</small>':'';
  b.id='place-'+D.indexOf(d);
  if(d===active)b.setAttribute('aria-current',true);
  b.innerHTML='<span><i style="background:'+colors[d.r]+'"></i>'+d.n+'<small>'+nameOf(d)+'</small>'+preview+'</span>'+
   (prices.length?'<small>≈ '+money(Math.min(...prices))+'</small>':'');
  b.onclick=()=>select(d);
  return b;
 }));
}
function changeFilters(fit){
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
 geography();setBudget([]);setNotes([]);changeFilters(true);
 window.scrollTo(0,0);
}
$('#reset').onclick=$('#home').onclick=reset;

// Поиск меняет только подсказки. Карта и фильтры меняются при подтверждении выбора.
const choices=[];
function addChoice(label,sub,keywords,data){
 choices.push({label,sub,keys:[label,...keywords].map(norm),...data});
}
sorted.forEach(d=>{
 const alias=aliases[D.indexOf(d)];
 addChoice(d.n,nameOf(d),[d.pron,alias,...alias.split(' ')],{d});
});
sorted.forEach(d=>d.items.forEach(i=>{
 const p=P[i];
 if(p.n===d.n)return;
 const age=p.n.match(/\b[0-9]{1,2}\b/);
 const keys=age?aliases[D.indexOf(d)].split(' ').map(a=>a+age[0]):[];
 addChoice(p.n,d.n+' · '+R[d.r],[p.pron,...keys],{d,p});
}));
R.forEach((r,i)=>addChoice(r,places[areaOf[i]],english[i].split(' '),{r:i}));
places.forEach((a,i)=>addChoice(a,'Все регионы',[areaSlug[i]],{a:i}));
const geographyChoices=[{label:'Весь мир',keys:['весьмир']}];
places.forEach((place,a)=>{
 const keys=[norm(place),areaSlug[a]];
 geographyChoices.push({label:place,a,keys});
 R.forEach((label,r)=>{
  if(areaOf[r]===a)geographyChoices.push({label,r,a,keys:[norm(label),...english[r].split(' ').map(norm),...keys]});
 });
});
function combobox(query,results,options,choose,grouped=false,current=null){
 let matches=[],cursor=-1,rows=[];

 function closeSearch(){
  results.hidden=true;
  query.setAttribute('aria-expanded',false);
  query.removeAttribute('aria-activedescendant');
  cursor=-1;
 }
 function highlight(i){
  rows[cursor]?.setAttribute('aria-selected',false);
  cursor=i;
  const row=rows[i];
  if(!row)return;
  query.setAttribute('aria-activedescendant',row.id);
  row.setAttribute('aria-selected',true);
  row.scrollIntoView({block:'nearest'});
 }
 function suggest(all=false){
  const term=all?'':norm(query.value);
  const score=c=>Math.min(...c.keys.map(key=>key===term?0:key.startsWith(term)?1:key.includes(term)?2:3));
  matches=options.filter(c=>score(c)<3);
  if(grouped){
   const groups=new Set(matches.map(c=>c.a));
   matches=options.filter(c=>matches.includes(c)||(c.r==null&&groups.has(c.a)));
  }else matches.sort((a,b)=>score(a)-score(b));
  cursor=-1;
  query.removeAttribute('aria-activedescendant');
  results.replaceChildren();
  let group=results;
  rows=matches.map((c,i)=>{
   if(grouped&&c.a!=null&&c.r==null){
    group=document.createElement('div');
    group.setAttribute('role','group');
    group.setAttribute('aria-label',c.label);
    results.append(group);
   }
   const row=document.createElement('div');
   row.id=results.id+'-'+i;
   row.setAttribute('role','option');
   row.setAttribute('aria-selected',false);
   if(grouped||current)row.textContent=c.label;
   else row.innerHTML='<b>'+escapeText(c.label)+'</b><small>'+escapeText(c.sub)+'</small>';
   row.onclick=()=>commit(c);
   group.append(row);
   return row;
  });
  if(!matches.length)results.innerHTML='<div role="status">Ничего не найдено</div>';
  results.scrollTop=0;
  results.hidden=false;
  query.setAttribute('aria-expanded',true);
  if(term&&matches.length)highlight(matches.findIndex(c=>score(c)<3));
 }
 function commit(c){
  closeSearch();
  query.blur();
  choose(c);
 }
 query.onfocus=()=>{query.select();suggest(grouped||!!current)};
 query.onclick=()=>{if(results.hidden)suggest(grouped||!!current)};
 query.oninput=()=>suggest();
 results.onmousedown=e=>e.preventDefault();
 query.onblur=()=>{
  closeSearch();
  if(current)query.value=current();
  if(grouped)query.value=R[regionId]||places[area]||'';
 };
 query.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){
   e.preventDefault();query.value='';closeSearch();if(grouped||current)query.blur();
  }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   if(results.hidden)suggest(grouped||!!current);
   const n=matches.length;
   if(n)highlight(e.key==='ArrowDown'?(cursor+1)%n:cursor<=0?n-1:cursor-1);
  }else if(e.key==='Enter'&&!results.hidden&&matches.length){
   e.preventDefault();commit(matches[Math.max(0,cursor)]);
  }
 };
}
$('#priceCity').innerHTML=cityPicker('filter');
bindCity($('#priceCity'));
combobox(region,$('#regions'),geographyChoices,c=>{
 geography(c.a,c.r);
 changeFilters(true);
},true);
combobox(query,$('#results'),choices,c=>{
 if(c.d){
  if(!view.includes(c.d)||(c.p&&!items(c.d).includes(c.p))){
   if((area>=0&&area!==areaOf[c.d.r])||(regionId>=0&&regionId!==c.d.r))geography();
   const candidates=c.p?[c.p]:c.d.items.map(i=>P[i]);
   if(!candidates.some(p=>notes.every(key=>p.taste?.includes(key))))setNotes([]);
   if(!items(c.d).length||(c.p&&!items(c.d).includes(c.p)))setBudget([]);
   filter(false);
  }
  select(c.d,true,c.p);
 }else{
  geography(c.a??areaOf[c.r],c.r);
  changeFilters(true);
 }
 query.value=c.label;
});
document.addEventListener('keydown',e=>{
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
let restoring=false;
function writeHash(push){
 if(restoring)return;
 const scope=regionId>=0?'region-'+regionId:areaSlug[area]||'world';
 const parts=[active?slug(active.n):scope,base,map.getZoom()];
 if(active&&scope!=='world')parts.push('in-'+scope);
 if(drink)parts.push('drink-'+slug(drink.n));
 if(bands.length)parts.push('ranges-'+bands.map(r=>r.low).join('-'));
 if(notes.length)parts.push('taste-'+notes.join('-'));
 if(!$('#zones').checked)parts.push('plain');
 const hash='#'+parts.join('/');
 if(location.hash!==hash)history[push?'pushState':'replaceState'](null,'',hash);
}
function restore(){
 restoring=true;
 const [name,...parts]=location.hash.slice(1).split('/');
 const d=D.find(x=>slug(x.n)===name);
 const z=parts.map(Number).find(n=>n>=1&&n<=map.getMaxZoom());
 const param=prefix=>parts.find(v=>v.startsWith(prefix))?.slice(prefix.length);
 const oldPrice=Number(param('price-'));
 const oldBand=ranges.find(r=>oldPrice>=r.low&&oldPrice<r.high);
 setBudget(param('ranges-')?.split('-')||(oldBand?[oldBand.box.value]:[]));
 const scope=param('in-')||name;
 const selected=d?.items.map(i=>P[i]).find(p=>slug(p.n)===param('drink-'));
 setNotes(param('taste-')?.split('-')||[]);
 const r=/^region-\d+$/.test(scope)?Number(scope.slice(7)):-1;
 if(R[r])geography(areaOf[r],r);else geography(areaSlug.indexOf(scope));
 filter(false);
 setBase(parts.find(k=>Object.hasOwn(layers,k))||'satellite');
 $('#zones').checked=!parts.includes('plain');
 $('#zones').onchange();
 if(d&&view.includes(d))focusPlace(d,z||12);
 else{
  showAll();
  if(z)map.setZoom(z);
 }
 select(view.includes(d)?d:null,false,selected);
 restoring=false;
}
map.on('zoomend',()=>{
 updatePeaks();
 // Leaflet меняет масштаб синхронно, пока обработчик выбора ещё обновляет карточку.
 if(!restoring)queueMicrotask(()=>writeHash(false));
});
window.addEventListener('popstate',restore);
new ResizeObserver(()=>map.invalidateSize({pan:false})).observe($('#mapPane'));
restore();

// Обновляем только суммы и наличие для уже проверенных ссылок и объёмов.
let pendingPrices;
function refreshPrices(){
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
  const url=worker+key+(force?'?refresh=1':'');
  const promise=priceData(url,9500).then(data=>{
   if(key.startsWith('prices/')){
    const p=P[key.split('/')[1]];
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
 const id=Number(panel.dataset.index);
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
   const n=promo?data.prices.filter(o=>o.id===id).length:Object.keys(data.prices).length;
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
 const id=panel.dataset.index,p=P[id],region=city;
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
 for(const [key,value] of Object.entries(data.markets||{}))remember('markets/'+key,value);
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
function updatePrices(){
 if(bands.length){
  if(active){
   const shown=[...document.querySelectorAll('.prices')].map(el=>P[el.dataset.index]);
   if(shown.some(p=>!inBudget(p)))setBudget([]);
  }
  filter(false);
  if(active&&items(active).length!==document.querySelectorAll('.prices').length){
   const opened=[...document.querySelectorAll('.prices[open]')].map(panel=>panel.dataset.index);
   select(active,false,drink);
   for(const id of opened)document.querySelector('.prices[data-index="'+id+'"]').open=true;
   return;
  }
  writeHash(false);
 }
 renderList();
 for(const panel of document.querySelectorAll('.prices')){
  const {summary,rows}=priceContent(P[panel.dataset.index]);
  panel.querySelector('summary').innerHTML=summary;
  panel.querySelector('.stores').innerHTML=rows;
 }
}
refreshPrices().catch(()=>{});
