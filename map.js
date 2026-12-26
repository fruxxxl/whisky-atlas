import {D,R,places,areaOf,colors} from './catalog.js';
import {continents,boundaries} from './assets.js';
import {$,escapeText} from './ui.js';

export const peaks=[["Бен-Невис",56.79685,-5.003508,1345],["Бен-Макдуи",57.070651,-3.66685,1309],["Сгурр-Аласдайр",57.2070528,-6.2234861,992],["Бен-Ломонд",56.19063,-4.63317,974],["Бен-Уивис",57.67912,-4.57922,1046],["Лохнагар",56.9547321,-3.2402559,1155],["Бейн-Вегир",55.7325,-6.09694,491],["Бен-Мор",56.424732,-6.013333,966],["Готфелл",55.625972,-5.19056,875],["Меррик",55.1393,-4.4684,843]];
const terrainUrl='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
export const coords=d=>[d.a,d.b];

export function createMap(onPlace,writeHash){
 let active=null,view=[],base=null,peakLine=null,routeLine=null,route=null;
 const heightRequests=new WeakMap();
 const map=L.map('map',{
  minZoom:1,maxZoom:20,zoomControl:false,maxBounds:[[-85,-180],[85,180]],
  zoomAnimation:false,markerZoomAnimation:false,preferCanvas:true
 });
 map.setView([25,0],2);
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
  const number=route?route.stops.indexOf(d.id)+1:0;
  const size=number?26:d===active?22:16;
  return L.divIcon({className:'placeMarker',iconSize:[size,size],
   html:'<span class="pin '+(d===active?'current':'')+'" style="--color:'+colors[d.r]+'">'+(number||'')+'</span>'});
 }
 const markers=new Map(D.map(d=>{
  const m=L.marker(coords(d),{title:d.n,region:d.r,icon:icon(d),autoPanOnFocus:false});
  m.bindTooltip(d.n,{direction:'top',offset:[0,-10]});
  m.on('click',()=>onPlace(d,false));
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
    regions.size===1&&map.getZoom()>=6&&$('#zones').checked?R[r]:countries.size===1&&map.getZoom()<6?places[areaOf[r]]:
    map.getZoom()<6&&countries.has(0)&&countries.size>1?'Шотландия и соседи':'';
   if(!name)continue;
   const at=map.latLngToContainerPoint(m.getLatLng());
   for(const dy of [34,-34]){
    label(map.containerPointToLatLng(at.add([0,dy])),name,'place');
    if(names.has(name))break;
   }
  }
  if(map.getZoom()>=6)for(const [name,x,y] of towns)label([y,x],name,'town');
 }
 map.on('moveend',drawLabels);
 function showAll(){
  if(!view.length){map.setView([25,0],2,{animate:false});return}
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
 function showPeak(peak){
  if(peakLine){
   peakLine.remove();peakLine=null;
  }else{
   peakLine=L.polyline([coords(active),peak.slice(1,3)],{color:'#ffbe46',dashArray:'5 6'}).addTo(map);
   map.fitBounds(peakLine.getBounds(),{padding:[75,75],maxZoom:12,animate:false});
  }
  $('.peakLink').setAttribute('aria-pressed',!!peakLine);
 }

 function setPlaces(list,fit,trip){
  view=list;
  clusters.clearLayers();
  if(route!==trip){
   route=trip;
   for(const [d,m] of markers)m.setIcon(icon(d));
  }
  clusters.addLayers(view.map(d=>markers.get(d)));
  routeLine?.remove();
  routeLine=trip&&view.length>1?L.polyline(view.map(coords),{
   color:'#efa838',weight:4,dashArray:'7 7',interactive:false
  }).addTo(map):null;
  if(fit)showAll();
  drawLabels();
 }
 function setActive(d,focus){
  peakLine?.remove();peakLine=null;
  if(active)markers.get(active).closeTooltip();
  const last=active;
  active=d;
  if(last)markers.get(last).setIcon(icon(last));
  if(!d)return;
  markers.get(d).setIcon(icon(d));
  if(focus)focusPlace(d);
  else markers.get(d).openTooltip();
 }
 map.on('zoomend',updatePeaks);
 new ResizeObserver(()=>map.invalidateSize({pan:false})).observe($('#mapPane'));
 return {map,setPlaces,setActive,setBase,getBase:()=>base,drawLabels,showAll,focusPlace,showPeak,zoomInfo,heightAt};
}
