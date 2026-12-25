
const peaks=[["Бен-Невис",56.79685,-5.003508,1345],["Бен-Макдуи",57.070651,-3.66685,1309],["Сгурр-Аласдайр",57.2070528,-6.2234861,992],["Бен-Ломонд",56.19063,-4.63317,974],["Бен-Уивис",57.67912,-4.57922,1046],["Лохнагар",56.9547321,-3.2402559,1155],["Бейн-Вегир",55.7325,-6.09694,491],["Бен-Мор",56.424732,-6.013333,966],["Готфелл",55.625972,-5.19056,875],["Меррик",55.1393,-4.4684,843]];
// Индекс вискикурни — позиция в каталоге, в данных его нет
D.forEach((d,i)=>d.i=i);
const $=s=>document.querySelector(s), reg=$('#region'), budget=$('#budget'), query=$('#q');
const norm=s=>s.toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/и\u0306/g,'й').replace(/[^a-zа-я0-9]/g,'');
const rub=n=>n.toLocaleString('ru-RU')+' ₽';
const plural=(n,one,few,many)=>n%10===1&&n%100!==11?one:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?few:many;
const english=['islay айлей','highland хайленд','speyside спейсайд','lowland лоуленд','campbeltown кэмпбелтаун','antrim','cork','kentucky','osaka','yamanashi','louth','tennessee','offaly','sichuan','uttar-pradesh','dublin','yilan','miyagi','tel-aviv','new-york','mordovia','rhondda','hyogo','hokkaido','waterford','minsk','yerevan'];
const itemMatch=(d,i)=>[d.n,aliases[d.i],P[i].n].some(t=>norm(t).includes(norm(query.value)));
let byName=false;
const items=d=>d.items.filter(i=>(budget.value==='99999'||P[i].price<=+budget.value) && (itemMatch(d,i)||(!byName&&[R[d.r],english[d.r],d.loc].some(t=>norm(t).includes(norm(query.value))))));
let fitTimer,active=3, view=[], mode='both', map=null, ready=false, frame=0, heightRequest=0, link=null, restoring=false, still=false;
const terrainUrl='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const places=['Шотландия','Остров Ирландия','США','Япония','Уэльс','Тайвань','Китай','Израиль','Россия','Индия','Беларусь','Армения'];
const areaOf=[0,0,0,0,0,1,1,2,3,3,1,2,1,6,9,1,5,3,7,2,8,4,3,3,1,10,11];
const extents=[[[-7.75,54.7],[-1.65,59.54]],[[-10.6,51.3],[-5.3,55.55]],[[-87,34.9],[-73.6,42.1]],[[134.4,34.2],[141.5,43.7]],[[-4.52,51.11],[-2.52,52.41]],[[120.69,24.06],[122.69,25.36]],[[102.51,29.74],[104.51,31.04]],[[33.76,31.4],[35.76,32.7]],[[44.24,54.05],[46.24,55.35]],[[78.04,28.12],[80.04,29.42]],[[25.69,54.28],[27.69,55.58]],[[43.5,39.52],[45.5,40.82]]];
let areaIndex=0;
const area=$('#area');
function changeArea(k,reset=true,then){
 // Другая страна: карта коротко затухает и открывается на новом месте
 const fade=ready&&k!==areaIndex;stopFlight();
 areaIndex=k;area.value=String(k);reg.replaceChildren(new Option('Все регионы','-1'));reg.value='-1';$('#chips').replaceChildren();
 if(reset){query.value='';budget.value='99999'}
 $('#note').textContent='';
 active=k===0?3:D.find(d=>areaOf[d.r]===k).i;

R.forEach((n,i)=>{if(areaOf[i]!==areaIndex)return;
 reg.add(new Option(n,i));
 const b=document.createElement('button');b.innerHTML='<i style="background:'+colors[i]+'"></i>'+n;b.value=i;
 b.onclick=()=>{reg.value=+reg.value===i?-1:i;query.value='';filter()};$('#chips').append(b);
});
document.querySelectorAll('[data-mode]').forEach(b=>{b.hidden=areaIndex!==0&&b.dataset.mode==='zones'});
 if(areaIndex!==0&&mode==='zones')mode='both';
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)));
 $('#scotlandNote').hidden=k!==0;
 if(ready)reserve();
 if(!fade||reducedMotion.matches||still){then?.();return}
 const pane=$('#mapPane');pane.style.opacity=0;
 setTimeout(()=>{homeMap(0);then?.();pane.style.opacity=1},170)
}
area.onchange=()=>{changeArea(+area.value,true,filter);writeHash(true)};
function closestPeak(d){
 return [...peaks].sort((a,b)=>distance(a,d)-distance(b,d))[0];
}
function distance(p,d){return Math.hypot((p[1]-d.a)*111.2,(p[2]-d.b)*111.2*Math.cos(d.a*Math.PI/180))}
// Положение цены среди всех релизов атласа: доля более дорогих или более дешёвых и точка на шкале
const priced=P.filter(p=>p.price!=null);
function priceLabel(list){
 const prices=list.map(i=>P[i].price).filter(n=>n!=null);
 return prices.length?'от '+rub(Math.min(...prices)):'';
}
function priceRank(price){
 const below=priced.filter(p=>p.price<price).length,above=priced.filter(p=>p.price>price).length,share=Math.round(Math.max(below,above)/priced.length*100);
 return {at:Math.round(100*below/(priced.length-1)),text:!below?'самая низкая цена в атласе':!above?'самая высокая цена в атласе':(below>above?'дороже ':'дешевле ')+share+'% релизов атласа'}
}
function detail(){
 const d=D[active], out=$('#detail');
 if(!d){out.innerHTML='<p>Ничего не найдено. Измените фильтры или нажмите «Сбросить фильтры».</p>';$('#cardSummary').textContent='Ничего не найдено';return}
 const p=areaIndex===0?closestPeak(d):null,list=items(d),label=priceLabel(list);
 $('#cardSummary').innerHTML='<b>'+d.n+'</b> · '+R[d.r]+(label?' · '+label:'');
 out.innerHTML='<small>'+R[d.r]+' · '+places[areaIndex]+'</small><h2>'+d.n+'</h2><p class="place">'+d.loc+'</p>'+
 '<p class="facts">'+types[d.i]+' · <span id="height">Определяю высоту…</span>'+(p?'<br><button class="peakLink" aria-pressed="'+!!link+'">Ближайшая из отмеченных вершин: <span>▲ '+p[0]+' · '+p[3]+' м · около '+Math.round(distance(p,d))+' км</span></button>':'')+'</p>'+
 googleLinks(d)+'<div class="actions"><button id="building">Приблизить на карте</button><button id="share">Поделиться</button></div>'+
 (list.length?'<h3 class="releases">Релизы'+(label?'<span> · цены в Москве на 25.12.2026</span>':'')+'</h3>':'')+
 list.map(j=>{
 const p=P[j];
 const videos=(p.videos||[]).map((id,i)=>'<a class="review" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+id+'">▶ Обзор на YouTube'+(p.videos.length>1?' '+(i+1):'')+'</a>').join('');
 if(p.price==null)return '<article><div><b>'+p.n+'</b>'+videos+'</div></article>';
 const rank=priceRank(p.price);
 return '<article><a target="_blank" rel="noopener" href="'+p.src+'"><img alt="'+p.n+'" src="' +photos[j]+'"></a><div><b>'+p.n+'</b><span class="muted">'+(p.ml/1000).toLocaleString('ru-RU')+' л</span><div class="price"><strong>'+rub(p.price)+'</strong><span class="rank">'+rank.text+'</span></div><i class="scale" style="--at:'+rank.at+'%"></i><a target="_blank" rel="noopener" class="shop" href="'+p.url+'">'+(j===16?'Vinotheque':'Декантер')+'</a>'+
 videos+'</div></article>';
 }).join('');
 $('#building').onclick=()=>{if(ready){clearTimeout(fitTimer);map.flyTo({center:[d.b,d.a],zoom:12,duration:600});if(innerWidth<=850)$('#mapPane').scrollIntoView({block:'center'})}};
 const peakButton=$('.peakLink');if(peakButton)peakButton.onclick=showPeak;
 $('#share').onclick=share;
 const target=$('#height');if(d.h!=null)target.innerHTML='<a target="_blank" rel="noopener" href="'+d.hsrc+'">≈ '+d.h+' м над морем</a>';else heightAt(d.a,d.b,target);
}
// Линия от вискикурни к ближайшей вершине: показывает обе точки, повторное нажатие убирает линию
function showPeak(){
 const d=D[active],p=areaIndex===0?closestPeak(d):null;if(!p)return;
 $('.peakLink').setAttribute('aria-pressed',String(!link));
 if(link){link=null;repaint();return}
 link={from:[d.b,d.a],to:[p[2],p[1]],km:Math.round(distance(p,d))};
 clearTimeout(fitTimer);
 map.fitBounds([[Math.min(d.b,p[2]),Math.min(d.a,p[1])],[Math.max(d.b,p[2]),Math.max(d.a,p[1])]],{padding:W<480?70:110,duration:600,maxZoom:11.5});
 if(innerWidth<=850)$('#mapPane').scrollIntoView({block:'center'});
}
async function heightAt(lat,lon,target){
 const req=target.id==='height'?++heightRequest:0;
 const z=12,n=2**z,xx=(lon+180)/360*n,yy=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n;
 try{
 const r=await fetch(terrainUrl.replace('{z}',z).replace('{x}',Math.floor(xx)).replace('{y}',Math.floor(yy)),{signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error('tile');
 const bmp=await createImageBitmap(await r.blob());
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bmp,0,0,256,256);bmp.close();
 const [r1,g,b]=ctx.getImageData(Math.floor(xx%1*256),Math.floor(yy%1*256),1,1).data;
 const h=Math.round(r1*256+g+b/256-32768);if(h < -5000 || h > 9000)throw Error('height');
 if(target.isConnected&&(!req||req===heightRequest))target.textContent='≈ '+h+' м над морем';
 }catch{if(target.isConnected&&(!req||req===heightRequest))target.textContent='Высота точки не загрузилась';}
}
function select(i,focus=false){
 clearTimeout(fitTimer);selectedSpot=null;link=null;active=i;detail();renderList();schedule();$('aside').scrollTop=0;$('#note').textContent='';
 const d=D[i];
 if(focus&&ready&&d)map.flyTo({center:[d.b,d.a],zoom:Math.max(map.getZoom(),10),duration:480});
 writeHash(true);
}
function renderList(){
 $('#list').replaceChildren();
 for(const d of view){
 const b=document.createElement('button');b.setAttribute('aria-current',String(d.i===active));
 b.innerHTML='<span>'+d.n+'</span><span>'+(priceLabel(items(d))||'Обзоры')+'</span>';
 b.onclick=()=>{select(d.i,true);if(narrow.matches)setCard(true)};$('#list').append(b);
 }
 // Счётчик вверху и заголовок списка показывают текущий отбор
 const n=view.length,r=view.reduce((n,d)=>n+items(d).length,0);
 $('.scope').textContent=$('#count').textContent=n+' '+plural(n,'вискикурня','вискикурни','вискикурен')+' · '+r+' '+plural(r,'релиз','релиза','релизов');
}
function frameView(){
 
 if(!ready||!view.length)return;
 if(view.length===D.filter(d=>areaOf[d.r]===areaIndex).length){homeMap();return}
 if(view.length===1){const d=view[0];map.easeTo({center:[d.b,d.a],zoom:12,duration:500});return}
 const xs=view.map(d=>d.b),ys=view.map(d=>d.a);
 map.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],{maxZoom:13,duration:700,padding:{top:72,bottom:62,left:55,right:55}});
}
function filter(){
 clearTimeout(fitTimer);$('#note').textContent='';selectedSpot=null;$('aside').scrollTop=0;
 byName=D.some(d=>d.items.some(i=>itemMatch(d,i)))&&!R.some((r,i)=>norm(r)===norm(query.value)||english[i].split(" ").includes(norm(query.value)));
 view=D.filter(d=>areaOf[d.r]===areaIndex&&(+reg.value<0||d.r===+reg.value)&&items(d).length).sort((a,b)=>a.n.localeCompare(b.n));
 document.querySelectorAll('#chips button').forEach(b=>b.setAttribute('aria-pressed',String(+b.value===+reg.value)));
 // На телефоне кнопка «Фильтры» показывает число активных фильтров
 const set=$('#filterCount'),used=(+reg.value>=0)+(budget.value!=='99999')+(query.value!=='');set.textContent=used||'';$('#filterToggle').setAttribute('aria-label','Фильтры'+(used?', активных: '+used:''));
 if(!view.some(d=>d.i===active))active=view[0]?.i??-1;
 detail();renderList();schedule();if(ready)fitTimer=setTimeout(frameView,180);
 writeHash(false);
}
query.oninput=()=>{
 const txt=norm(query.value);
 if(txt.length>=3){
  const choices=D.filter(d=>d.items.some(j=>itemMatch(d,j)));
  // Совпадения только в другой стране: карта коротко затухает и открывается там
  if(choices.length&&!choices.some(d=>areaOf[d.r]===areaIndex))return changeArea(areaOf[choices[0].r],false,filter);
 }
 filter()
};
query.onkeydown=e=>{if(e.key==='Enter'&&active>=0)select(active,true)};
// Клавиатура: стрелки листают вискикурни текущего списка, / ведёт в поиск, Esc очищает поиск
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const t=e.target,field=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable);
 if(e.key==='Escape'){if(query.value){query.value='';filter()}return}
 if(field)return;
 if(e.key==='/'){e.preventDefault();query.focus();query.select();return}
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'||t&&t.tagName==='SELECT'||!view.length)return;
 e.preventDefault();
 const k=view.findIndex(d=>d.i===active),d=view[(k<0?0:k+(e.key==='ArrowRight'?1:-1)+view.length)%view.length];
 const fromList=t&&t.closest&&t.closest('#list'),fromMarker=t&&t.closest&&t.closest('#markers');
 select(d.i,true);
 // фокус остаётся на том же виде управления: на кнопке списка или на маркере
 if(fromList)[...document.querySelectorAll('#list button')].find(b=>b.getAttribute('aria-current')==='true')?.focus();
 else if(fromMarker)focusMarker(d.n);
});
document.addEventListener('pointerdown',()=>{pendingFocus=null},true);
reg.onchange=budget.onchange=filter;
$('#filterToggle').onclick=()=>{const open=$('#filters').classList.toggle('open');$('#filterToggle').setAttribute('aria-expanded',String(open))};
// Карточка на телефоне: свёрнутая строка под картой раскрывается и занимает экран, повторное нажатие возвращает к карте
function setCard(open){
 document.body.classList.toggle('cardOpen',open);$('#cardBar').setAttribute('aria-expanded',String(open));
 const scroll={behavior:reducedMotion.matches?'auto':'smooth'};open?$('#cardBar').scrollIntoView({...scroll,block:'start'}):scrollTo({...scroll,top:0})
}
$('#cardBar').onclick=()=>setCard(!document.body.classList.contains('cardOpen'));
$('#home').onclick=()=>{query.value='';reg.value=-1;budget.value='99999';active=areaIndex===0?3:D.find(d=>areaOf[d.r]===areaIndex).i;filter();clearTimeout(fitTimer);homeMap();writeHash(true)};
function homeMap(duration=600){if(ready)map.fitBounds(extents[areaIndex],{padding:32,duration,maxZoom:10})}
// Масштаб, в который страна помещается целиком
function homeLevel(){
 const [[w,s],[e,n]]=extents[areaIndex],a=world([w,n]),b=world([e,s]);
 return clamp(Math.min(10,Math.log2(Math.min(Math.max(90,W-64)/Math.max(1e-9,b[0]-a[0]),Math.max(90,H-64)/Math.max(1e-9,b[1]-a[1]))/256)),4,14)
}
function setMode(m){
 mode=m;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===m)));
 $('#note').textContent=m==='terrain'?'Нажмите на карту, чтобы узнать высоту.':'';
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{setMode(b.dataset.mode);layers();schedule();writeHash(true)});

// Ссылки вида #talisker, #talisker/terrain/11 или #scotland/6.2: вискикурня или страна, затем слой и масштаб
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),areaSlug=['scotland','ireland','usa','japan','wales','taiwan','china','israel','russia','india','belarus','armenia'];
// Выбор и смена слоя добавляют запись в историю, зум и фильтры обновляют текущую
function writeHash(push){
 if(restoring)return;
 const parts=[active>=0?slug(D[active].n):areaSlug[areaIndex]];if(mode!=='both')parts.push(mode);parts.push(Math.round(z*10)/10);
 const hash='#'+parts.join('/');
 if(location.hash!==hash)history[push?'pushState':'replaceState'](null,'',hash)
}
function applyHash(instant){
 const [name,...rest]=location.hash.replace(/^#/,'').split('/'),layer=['both','zones','terrain'].find(m=>rest.includes(m)),zoom=rest.map(Number).find(Number.isFinite);
 const i=D.findIndex(d=>slug(d.n)===name),k=i>=0?areaOf[D[i].r]:areaSlug.indexOf(name);
 restoring=true;still=instant;
 if(k<0){if(instant){changeArea(0);filter();clearTimeout(fitTimer);homeMap(0)}restoring=still=false;return}
 changeArea(k,true,()=>{
  if(layer&&(k===0||layer!=='zones'))setMode(layer);
  query.value='';reg.value=-1;budget.value='99999';filter();clearTimeout(fitTimer);
  const d=D[i],[[west,south],[east,north]]=extents[k],mid=world([(west+east)/2,(south+north)/2]),level=clamp(zoom||(d?Math.max(z,10):homeLevel()),4,14);
  if(d)select(i);
  if(instant)applyView(d?world([d.b,d.a]):mid,level);
  else if(d)map.flyTo({center:[d.b,d.a],zoom:level,duration:480});
  else if(zoom){clearTimeout(fitTimer);applyView(mid,level)}
  else homeMap();
  restoring=false;still=false;
 })
}
window.addEventListener('popstate',()=>applyHash(false));
// «Поделиться» копирует ссылку на текущее состояние; если буфер недоступен — выделяет текст
async function share(){
 writeHash(false);const url=location.href;let ok=false;
 try{await navigator.clipboard.writeText(url);ok=true}
 catch{const t=document.createElement('textarea');t.value=url;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}
 $('#share').textContent=ok?'Ссылка скопирована':'Не удалось скопировать';
 setTimeout(()=>{const b=$('#share');if(b)b.textContent='Поделиться'},2000)
}
const border=[[-5.48,55.02],[-5.08,55.32],[-4.87,55.55],[-4.9,55.77],[-4.76,55.95],[-4.65,55.96],[-4.36,56.043],[-3.92,56.139],[-3.8,56.15],[-3.42,56.226],[-3.4,56.35],[-3.31,56.34],[-3.05,56.4],[-2.8,56.44],[-2.4,56.44],[-1.5,56.44]];

const zones=[
 [[-6.61,55.96],[-6.11,55.955],[-6.098,55.86],[-6.075,55.81],[-5.94,55.74],[-5.98,55.51],[-6.61,55.51]],
 [[-8.9,61.2],[-0.4,61.2],[-0.4,56.44],...border.slice().reverse(),[-5.76,55.21],[-6.35,55.43],[-7.45,55.54],[-8.9,55.55]],
 [[-3.83, 57.82], [-2.8, 57.81], [-2.8236, 57.6333], [-2.7808, 57.5851], [-2.7052, 57.5294], [-2.732, 57.5053], [-2.8096, 57.5206], [-2.8912, 57.5206], [-2.9917, 57.4769], [-3.0115, 57.4484], [-3.0056, 57.4003], [-2.9688, 57.3632], [-2.9668, 57.3271], [-3.0304, 57.2669], [-3.1229, 57.2779], [-3.1896, 57.2571], [-3.2811, 57.1893], [-3.3328, 57.1762], [-3.3448, 57.1488], [-3.3229, 57.1127], [-3.3458, 57.0898], [-3.4283, 57.0821], [-3.6203, 57.0821], [-3.66, 56.96], [-4.12, 56.91], [-4.62, 56.97], [-4.37, 57.1], [-4.1, 57.19], [-3.96, 57.34], [-3.4989, 57.4572], [-3.667, 57.4309], [-3.7018, 57.408], [-3.6859, 57.4463], [-3.6879, 57.5228], [-3.7118, 57.5326], [-3.7088, 57.5775], [-3.7546, 57.6256]],
 [...border,[-1.5, 55.88], [-2.0805, 55.8694], [-2.0219, 55.8049], [-2.0219, 55.8049], [-2.0786, 55.7906], [-2.0925, 55.7567], [-2.1631, 55.7229], [-2.2417, 55.6507], [-2.3063, 55.6452], [-2.3272, 55.6255], [-2.2785, 55.5894], [-2.2566, 55.549], [-2.183, 55.4626], [-2.2118, 55.4342], [-2.3252, 55.3981], [-2.36, 55.362], [-2.4635, 55.3609], [-2.552, 55.3139], [-2.6256, 55.2625], [-2.6306, 55.2231], [-2.6843, 55.1914], [-2.6843, 55.1914], [-2.7191, 55.1673], [-2.8226, 55.1345], [-2.8504, 55.1116], [-2.8504, 55.1116], [-2.8504, 55.1116], [-2.922, 55.0722], [-2.9539, 55.0416], [-3.0295, 55.046], [-3.0503, 54.9814], [-3.0503, 54.9814], [-3.23, 54.9], [-3.55, 54.83], [-4.1, 54.6], [-5.25, 54.54], [-5.4, 54.8]],
 [[-5.92,55.58],[-5.68,55.56],[-5.4,55.55],[-5.4,55.23],[-5.86,55.23]]
];
// Вне перерисовки холста подписи маркеров обходят города и регионы, которые остались на холсте
function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;layout=ui.concat(captions);drawMarkers()})}
const markers=new Map(); // ключ маркера → {point,label,w,h,side}
let pendingFocus=null; // маркер, на который вернуть фокус, когда он появится в кадре после перелёта
function focusMarker(key){const m=markers.get(key);if(m&&m.point.isConnected)m.point.focus();else pendingFocus=key}
// Единое правило для всех подписей: прямоугольник целиком на карте и не пересекает уже занятые
// Кроме собственного маркера: его точка уже занята этой же подписью
const free=(x,y,w,h,own=null)=>x>=2&&y>=2&&x+w<=W-2&&y+h<=H-2&&!layout.some(([l,t,r,b,key])=>key!==own&&x<r+3&&x+w>l-3&&y<b+3&&y+h>t-3);
function drawMarkers(host=$('#markers'),mapView=map){
 if(!ready||!map){host.replaceChildren();markers.clear();return}
 const candidates=[];
 for(const d of view){
 const p=mapView.project([d.b,d.a]);if(p.x<0||p.y<0||p.x>W||p.y>H)continue;
 candidates.push({key:d.n,x:p.x,y:p.y,n:d.n,c:colors[d.r],selected:d.i===active,click:()=>select(d.i,true)});
 }
 const zoom=mapView.getZoom();
 if(areaIndex===0&&(mode==='terrain'||(mode==='both'&&zoom>6.6))&&zoom<12)for(const p of peaks){
 const xy=mapView.project([p[2],p[1]]);if(xy.x<0||xy.y<0||xy.x>W||xy.y>H)continue;
 // Высота вершины видна в режиме «Рельеф» и при приближении
 candidates.push({key:'▲ '+p[0],x:xy.x,y:xy.y,n:p[0]+(mode==='terrain'||zoom>=10?' · '+p[3]+' м':''),c:'#7a5a3a',peak:true,click:()=>{$('#note').textContent=p[0]+' · '+p[3]+' м'}});
 }
 candidates.sort((a,b)=>Number(!!b.selected)-Number(!!a.selected)||Number(!!a.peak)-Number(!!b.peak));
 // Узлы переиспользуются по ключу маркера: создаются только новые, удаляются исчезнувшие, порядок — перемещением тех же узлов, фокус сохраняется
 const seen=new Set(candidates.map(a=>a.key));
 for(const [key,m] of markers)if(!seen.has(key)){m.point.remove();m.label.remove();markers.delete(key)}
 // Узлы не переставляются: insertBefore уже существующего узла сбрасывает с него фокус, а выбранный маркер и так выше по z-index
 // Сначала все точки занимают место: ни одна подпись не закроет чужой маркер
 for(const a of candidates){
 let m=markers.get(a.key);
 if(!m){
 // подпись — не кнопка: не в порядке табуляции и не дублирует имя для скринридера
 const label=document.createElement('span');label.setAttribute('aria-hidden','true');
 m={point:document.createElement('button'),label};
 markers.set(a.key,m);host.append(m.point,m.label)
 }
 const pt=m.point;
 pt.className='point'+(a.peak?' peak':'')+(a.selected?' selected':'');pt.style.setProperty('--c',a.c);pt.style.setProperty('--x',a.x+'px');pt.style.setProperty('--y',a.y+'px');if(pt.title!==a.n)pt.title=a.n;pt.setAttribute('aria-label',a.n);pt.onclick=a.click;
 layout.push([a.x-9,a.y-9,a.x+9,a.y+9,a.key]);
 }
 for(const a of candidates){
 const m=markers.get(a.key),label=m.label;
 label.className='label'+(a.peak?' peak':'')+(a.selected?' selected':'');label.style.setProperty('--c',a.c);label.onclick=a.click;
 // Размер подписи измеряется только при смене текста: во время анимации камеры макет не пересчитывается
 if(label.textContent!==a.n){label.textContent=a.n;m.w=0}
 const ww=m.w||(m.w=label.offsetWidth),hh=m.h||(m.h=label.offsetHeight),gap=a.selected?13:8;
 const sides=[[a.x+gap,a.y-hh/2],[a.x-ww-gap,a.y-hh/2],[a.x-ww/2,a.y-hh-gap],[a.x-ww/2,a.y+gap]];
 // Прежняя сторона подписи сохраняется, пока свободна: при движении камеры подписи не прыгают между сторонами точки
 let spot=sides[m.side];
 if(spot&&!free(spot[0],spot[1],ww,hh,a.key))spot=null;
 if(!spot){const i=sides.findIndex(([x,y])=>free(x,y,ww,hh,a.key));spot=sides[i]||null;m.side=i<0?null:i}
 if(!spot&&a.selected){
 for(let dy=25;dy<H&&!spot;dy+=24)for(const y of [a.y-dy,a.y+dy]){
 const x=Math.max(2,Math.min(W-ww-2,a.x-ww/2));if(free(x,y,ww,hh,a.key)){spot=[x,y];break}
 }
 }
 if(spot){label.style.setProperty('--x',spot[0]+'px');label.style.setProperty('--y',spot[1]+'px');label.style.visibility='visible';layout.push([spot[0],spot[1],spot[0]+ww,spot[1]+hh])}
 else label.style.visibility='hidden';
 }
 if(pendingFocus){const key=pendingFocus;pendingFocus=null;focusMarker(key)}
}

const canvas=$('#map'),g=canvas.getContext('2d'),pi=Math.PI;
const clamp=(n,a,b)=>Math.min(b,Math.max(n,a));
const world=([lng,lat])=>[(lng+180)/360,(1-Math.asinh(Math.tan(lat*pi/180))/pi)/2];
const geo=([x,y])=>[x*360-180,Math.atan(Math.sinh(pi*(1-2*y)))*180/pi];
const otherOutlines=extraLand.map(ps=>ps.map(p=>p.map(world)));
const outlines=land.map(p=>p.map(world)),country=scotland.map(p=>p.map(world)),districts=zones.map(p=>p.map(world));
const names=[[-6.42,55.92],[-4.67,57.99],[-3.35,57.6],[-3.58,55.4],[-5.5,55.27]];
const towns=[
 ['Кардифф',-3.18,51.48],['Суонси',-3.94,51.62],['Тайбэй',121.56,25.04],['Илань',121.75,24.76],
 ['Чэнду',104.07,30.57],['Яань',103,29.98],['Иерусалим',35.22,31.77],['Хайфа',34.99,32.79],
 ['Саранск',45.18,54.18],['Лукоянов',44.49,55.03],['Морадабад',78.77,28.84],['Барели',79.43,28.37],
 ['Поставы',26.84,55.12],['Молодечно',26.86,54.31],['Гюмри',43.85,40.79],['Севан',44.95,40.55],
 ['Нашвилл',-86.78,36.16],['Нью-Йорк',-74,40.71],['Саппоро',141.35,43.06],['Сендай',140.87,38.27],
 ['Дублин',-6.26,53.35],['Белфаст',-5.93,54.6],['Корк',-8.47,51.9],['Голуэй',-9.05,53.27],['Луисвилл',-85.76,38.25],['Лексингтон',-84.5,38.04],['Франкфорт',-84.87,38.2],['Осака',135.5,34.69],['Нагоя',136.91,35.18],['Киото',135.77,35.01],['Токио',139.69,35.68],['Эдинбург',-3.19,55.953],['Глазго',-4.25,55.864],['Инвернесс',-4.224,57.478],['Абердин',-2.1,57.15],['Данди',-2.97,56.46],['Перт',-3.43,56.4],['Стерлинг',-3.94,56.116],['Форт-Уильям',-5.11,56.82],['Портри',-6.195,57.414],['Сторновей',-6.39,58.21],['Керкуолл',-2.96,58.98],['Даффтаун',-3.127,57.445],['Порт-Эллен',-6.19,55.63],['Кэмпбелтаун',-5.605,55.425],['Алнесс',-4.258,57.696],['Тейн',-4.05,57.812],['Уик',-3.093,58.44],['Обан',-5.47,56.415],['Ротс',-3.206,57.527],['Элгин',-3.316,57.65],['Боумор',-6.285,55.757],['Данун',-4.928,55.95]];
let W,H,z=6,center=world([-4.7,57.18]),scale=256*2**z,animation=0,selectedSpot=null,layout=[],captions=[],ui=[];
const tiles=new Map(),relief=new Image();let pinned=new Set(),feathered=null;
let retryTimer=0;
// Один отложенный repaint на конец кулдауна неудачных тайлов, только в онлайне
function scheduleRetry(delay){
 if(!retryTimer&&delay>0&&navigator.onLine)retryTimer=setTimeout(()=>{retryTimer=0;repaint()},delay)
}
function project(ll){const p=world(ll);return {x:W/2+(p[0]-center[0])*scale,y:H/2+(p[1]-center[1])*scale}}
function screenWorld(x,y){return [center[0]+(x-W/2)/scale,center[1]+(y-H/2)/scale]}
function size(){
 W=canvas.clientWidth||1;H=canvas.clientHeight||1;
 const dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);
 for(const m of markers.values())m.w=0;reserve()
}
// Кнопки над картой и строка статуса — не место для подписей
function reserve(){
 const pane=canvas.getBoundingClientRect(),tools=$('.tools').getBoundingClientRect();
 ui=[[0,0,tools.right-pane.left,tools.bottom-pane.top],[0,H-58,W,H]];
 if(narrow.matches){const r=$('#layers').getBoundingClientRect();ui.push([r.left-pane.left-4,r.top-pane.top-4,r.right-pane.left+4,r.bottom-pane.top+4])}
}
// На телефоне слои лежат на карте, а регионы, бюджет и сброс — в панели «Фильтры»
const narrow=matchMedia('(max-width:850px)');
function flowBar(){
 const mobile=narrow.matches,bar=$('#bar');
 (mobile?$('#mapPane'):bar).append($('#layers'));
 (mobile?$('#panel'):bar).append($('#chips'));
 (mobile?$('#panel'):$('.tools')).append($('#home'));
 if(!mobile)bar.append($('.scope'));
 reserve()
}
narrow.addEventListener('change',()=>{flowBar();size();paint()});
function shape(paths){
 g.beginPath();
 for(const ring of paths){
  let first=true;
  for(const [x,y] of ring){const u=W/2+(x-center[0])*scale,v=H/2+(y-center[1])*scale;
   if(first)g.moveTo(u,v);else g.lineTo(u,v);first=false}
  g.closePath()
 }
}
function tile(level,x,y){
 const k=[level,x,y].join('/');
 let t=tiles.get(k);
 if(t&&(t.status!==-1||Date.now()-t.failed<5000)){tiles.delete(k);tiles.set(k,t);return t}
 if(t)tiles.delete(k);
 const img=new Image();img.crossOrigin='anonymous';
 t={img,status:0};tiles.set(k,t);
 let timer=0;
 // Неудачный тайл (ошибка или таймаут 20 с) помечается и повторяется не раньше чем через 5 с
 const fail=()=>{if(!t.status){t.status=-1;t.failed=Date.now();clearTimeout(timer);repaint()}};
 img.onload=()=>{clearTimeout(timer);if(!t.status){t.status=1;shade(t,k,level,y);repaint()}};
 img.onerror=fail;
 img.src=terrainUrl.replace('{z}',level).replace('{x}',x).replace('{y}',y);
 timer=setTimeout(fail,20000);
 while(tiles.size>100){
  let old;
  for(const key of tiles.keys())if(key!==k&&!pinned.has(key)){old=key;break}
  if(!old)break;
  tiles.delete(old)
 }
 return t
}
// Готовый тайл более мелкого масштаба, накрывающий ещё не загрузившийся
function ancestor(el,u,v){
 for(let a=el-1;a>=(areaIndex?5:7);a--){
  const b=el-a,k=2**b,t=tiles.get([a,u>>b,v>>b].join('/'));
  if(t&&t.shade)return {t,x:u%k*256/k,y:v%k*256/k,s:256/k}
 }
}
function shade(t,k,level,row){
 if(t.shading)return;
 t.shading=true;
 try{
  // Затенение считается один раз при загрузке тайла: суша и вода в двух холстах, исходный рисунок больше не нужен
  const cv=document.createElement('canvas'),wv=document.createElement('canvas');cv.width=cv.height=wv.width=wv.height=256;
  const ct=cv.getContext('2d',{willReadFrequently:true});
  ct.drawImage(t.img,0,0);const pixels=ct.getImageData(0,0,256,256),d=pixels.data,h=new Float32Array(65536),water=new ImageData(256,256);
  for(let j=0;j<h.length;j++)h[j]=d[j*4]*256+d[j*4+1]+d[j*4+2]/256-32768;
  // На мелком масштабе пиксель крупнее и склоны положе: контраст растёт вдвое за уровень, чтобы рельеф читался так же
  shadeTile(d,water.data,h,40075017/(256*2**level*Math.cosh(pi*(1-2*(row+.5)/2**level))),1.25*2**Math.max(0,9-level));
  ct.putImageData(pixels,0,0);wv.getContext('2d').putImageData(water,0,0);t.shade=cv;t.water=wv;t.img=null;repaint()
 }catch{}
}
// Тонировка по высоте: жёлто-зелёные долины, зелёные и охристые склоны, светлые вершины; цвет для каждого метра — в таблице
const tint=(()=>{const stops=[[0,210,216,160],[120,203,208,156],[300,182,198,142],[600,186,199,142],[1000,208,205,168],[1400,234,231,202],[4000,246,244,238]],t=new Uint8Array(4001*3);
 for(let m=0;m<=4000;m++){let i=1;while(stops[i][0]<m)i++;const [a,...p]=stops[i-1],[b,...q]=stops[i],k=(m-a)/(b-a);for(let c=0;c<3;c++)t[m*3+c]=p[c]+(q[c]-p[c])*k}
 return t})();
// Классический hillshade: свет с северо-запада (азимут 315°, высота 45°). Нормали из центральных разностей; на краях тайла — односторонние по трём точкам, они считают наклон в центре пикселя, поэтому соседние тайлы не расходятся
function shadeTile(d,w,h,metres,contrast){
 for(let j=0;j<h.length;j++){
  const i=4*j,x=j%256,y=j>>8;
  if(h[j]<=0){d[i+3]=0;w[i]=186;w[i+1]=220;w[i+2]=240;w[i+3]=255;continue}
  // Соседняя вода не превращает берег в обрыв: для производной её высота равна высоте самого пикселя
  const at=k=>h[k]>0?h[k]:h[j];
  const gx=(x?x<255?at(j+1)-at(j-1):3*h[j]-4*at(j-1)+at(j-2):-3*h[j]+4*at(j+1)-at(j+2))/(2*metres),gy=(y?y<255?at(j+256)-at(j-256):3*h[j]-4*at(j-256)+at(j-512):-3*h[j]+4*at(j+256)-at(j+512))/(2*metres);
  // Освещённость склона — скалярное произведение нормали с направлением на свет; ровная поверхность даёт 0.707
  const light=(.5*(gx+gy)+.7071)/Math.sqrt(1+gx*gx+gy*gy),c=3*Math.min(4000,h[j]|0),b=Math.max(.55,Math.min(1.22,1+contrast*(light-.7071)));
  d[i]=tint[c]*b;d[i+1]=tint[c+1]*b;d[i+2]=tint[c+2]*b;d[i+3]=255
 }
}
function repaint(){
 if(animation)return;animation=requestAnimationFrame(()=>{animation=0;paint()})
}
function base(){
 g.fillStyle='#c8e1ea';g.fillRect(0,0,W,H);
 // Контур суши не дублирует берег, который уже нарисован: растром рельефа на мелком масштабе, тайлами высот — при сильном приближении
 g.lineWidth=1.05;g.strokeStyle='rgba(130,170,164,'+(feathered&&mode!=='zones'&&z<8?0:1-.7*clamp((z-10)/3,0,1))+')';
 shape(areaIndex<=1?outlines:otherOutlines[areaIndex-1]);g.fillStyle='#f2f1dc';g.fill();g.stroke();
 if(areaIndex===1){shape(otherOutlines[0]);g.fill();g.stroke()}
 if(areaIndex===0&&mode!=='zones'&&feathered&&z<8)reliefLayer()
}
// Встроенная подложка рельефа Шотландии; по строкам, чтобы приблизить проекцию Меркатора
function reliefLayer(){
 if(areaIndex!==0||!feathered)return;
 const left=project([-8.8,61]).x,right=project([-.4,61]).x;
 const rows=100;g.save();g.globalAlpha=mode==='terrain'?1:.87;
 for(let i=0;i<rows;i++){
  const top=project([0,61-i*6.5/rows]).y,bottom=project([0,61-(i+1)*6.5/rows]).y;
  if(bottom>=0&&top<H)g.drawImage(feathered,0,i*feathered.height/rows,feathered.width,feathered.height/rows,left,top,right-left,bottom-top+.4)
 }g.restore()
}
function paint(){
 if(!ready)return;
 base();
 const level=Math.floor(z);
 let drawn=0,total=0,failed=0,loading=0,cooldown=0;
 // Идёт полёт камеры или щипок: новые тайлы не запрашиваются, чтобы не грузить промежуточные масштабы
 const moving=!!glide||points.size>1;
 if(mode!=='zones'&&level>=(areaIndex?6:8)){
  // Высоты берём на один зум ниже: один тайл высот покрывает 4 экранных тайла, запросов вдвое меньше
  const el=level-1,n=2**el,step=scale/n,layers=[];
  const u0=Math.floor((center[0]-W/2/scale)*n),u1=Math.floor((center[0]+W/2/scale)*n),v0=Math.floor((center[1]-H/2/scale)*n),v1=Math.floor((center[1]+H/2/scale)*n);
  pinned=new Set();
  for(let u=u0;u<=u1;u++)for(let v=v0;v<=v1;v++){
   const k=[el,u,v].join('/');pinned.add(k);
   const x=W/2+(u/n-center[0])*scale,y=H/2+(v/n-center[1])*scale,t=moving?tiles.get(k):tile(el,u,v);total++;
   if(t&&t.shade){drawn++;layers.push([t.shade,t.water,0,0,256,x,y]);continue}
   if(t&&(t.status===-1||t.shading)){
    failed++;
    if(t.failed){const rest=5000-(Date.now()-t.failed);if(rest>0)cooldown=cooldown?Math.min(cooldown,rest):rest}
   }else loading++;
   // На месте неготового тайла — тот же участок из готового тайла более мелкого масштаба
   const coarse=ancestor(el,u,v);if(coarse)layers.push([coarse.t.shade,coarse.t.water,coarse.x,coarse.y,coarse.s,x,y])
  }
  if(failed)scheduleRetry(cooldown);
  // Подложка рельефа остаётся, пока не готовы все тайлы вида
  if(drawn<total)reliefLayer();
  // При приближении рельеф становится плотнее; вода из тайлов проявляется позже суши: на мелком масштабе берег рисует контур
  const alpha=mode==='terrain'?1:.48+.47*clamp((z-8.5)/1.5,0,1);
  g.globalAlpha=alpha;
  for(const [img,,sx,sy,s,x,y] of layers)g.drawImage(img,sx,sy,s,s,x,y,step+.4,step+.4);
  g.globalAlpha=alpha*(.6+.4*clamp((z-8)/3,0,1));
  for(const [,sea,sx,sy,s,x,y] of layers)g.drawImage(sea,sx,sy,s,s,x,y,step+.4,step+.4);g.globalAlpha=1
 }
 if(areaIndex===0&&mode!=='terrain'&&z<11){
  g.save();shape(country);g.clip();
  for(const i of [1,3,2,4,0]){
   // Заливка региона — для обзора: при приближении берег рисует рельеф, и остаётся только контур
   shape([districts[i]]);g.fillStyle=colors[i];g.globalAlpha=(mode==='zones'?.48:.2*clamp(10-z,0,1))*clamp(11-z,0,1);g.fill();
   g.globalAlpha=.88;g.lineWidth=1.6;g.strokeStyle=colors[i];g.stroke()
  }g.restore()
 }
 // Приоритет подписей: расстояние на линии, выбранная вискикурня, остальные вискикурни и вершины, затем города и названия регионов
 layout=ui.slice();if(link)drawLink();drawMarkers();
 const own=layout.length;
 for(const [name,b,a] of towns){const {x,y}=project([b,a]);caption(name,x,y,'#374e52',false)}
 // Название региона ищет свободное место рядом с исходной точкой
 if(areaIndex===0&&mode!=='terrain'&&z<10)names.forEach((pt,i)=>{const {x,y}=project(pt);for(const [dx,dy] of [[0,0],[0,-26],[0,26],[-70,0],[70,0],[-70,-26],[70,-26],[-70,26],[70,26]])if(caption(R[i].toUpperCase(),x+dx,y+dy,colors[i],true))break});
 captions=layout.slice(own);
 if(selectedSpot&&mode==='terrain'){let {x,y}=project(selectedSpot);g.beginPath();g.arc(x,y,6,0,2*pi);g.fillStyle='#a33215';g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}
 let mpp=40075017/scale*Math.cos(geo(center)[1]*pi/180),dist=[5,10,20,50,100,200,500,1000,2000,5000,10000,20000,50000,100000,200000,500000].filter(k=>k/mpp<=82).pop()||5;
 $('#scale').style.width=dist/mpp+'px';$('#scale').textContent=dist>=1000?dist/1000+' км':dist+' м';
 $('#status').textContent=drawn===total&&total?'Terrain Tiles':loading?'Загружается рельеф…':failed?'Рельеф недоступен':'Встроенная карта'
}
// Пунктир от вискикурни к вершине и расстояние по прямой в плашке посередине
function drawLink(){
 const a=project(link.from),b=project(link.to),x=(a.x+b.x)/2,y=(a.y+b.y)/2,text=link.km+' км по прямой';
 g.save();g.setLineDash([5,4]);g.lineWidth=1.4;g.strokeStyle='#5c4426';g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.restore();
 g.font='600 12px system-ui';const w=g.measureText(text).width,l=x-w/2-8,t=y-10;
 g.fillStyle='#fffdf5';g.strokeStyle='#bd7624';g.lineWidth=1;g.beginPath();
 if(g.roundRect)g.roundRect(l,t,w+16,20,10);else g.rect(l,t,w+16,20);
 g.fill();g.stroke();g.textAlign='center';g.fillStyle='#173d37';g.fillText(text,x,y+4);
 layout.push([l,t,l+w+16,t+20]);
}
// Подпись на холсте: точка города с именем справа или центрированное название региона. Не рисуется при пересечении
function caption(name,x,y,color,region){
 g.font=(region?'bold ':'600 ')+(W<480?11:12)+'px system-ui';const w=g.measureText(name).width,l=region?x-w/2-3:x+3;
 if(!free(l,y-14,w+6,18))return false;
 g.textAlign=region?'center':'left';g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#fffdf5';g.strokeText(name,region?x:x+6,y);g.fillStyle=color;g.fillText(name,region?x:x+6,y);
 if(!region){g.beginPath();g.arc(x,y-4,2.2,0,2*pi);g.fill();g.lineWidth=1;g.stroke()}
 layout.push([l,y-14,l+w+6,y+4]);return true
}
function applyView(p,level){
 const [[left,bottom],[right,top]]=extents[areaIndex];
 center=[clamp(p[0],world([left-1,0])[0],world([right+1,0])[0]),clamp(p[1],world([0,top+1])[1],world([0,bottom-1])[1])];
 z=level;scale=256*2**z;paint()
}
function move(p,level,duration){
 if(!duration){stopFlight();applyView(p,clamp(level,4,14));return}
 fly(p,level,duration)
}
function fitBounds([[west,south],[east,north]],opt){
 const a=world([west,north]),b=world([east,south]),pad=typeof opt.padding==='number'?opt.padding:58;
 const factor=Math.min(Math.max(90,W-2*pad)/Math.max(1e-9,b[0]-a[0]),Math.max(90,H-2*pad)/Math.max(1e-9,b[1]-a[1]));
 move([(a[0]+b[0])/2,(a[1]+b[1])/2],Math.min(opt.maxZoom,Math.log2(factor/256)),opt.duration)
}
// Камера: полёты с easing и плавный зум вокруг точки. При prefers-reduced-motion вид применяется сразу
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let flight=0,glide=null,zooming=false,aim=0,aimAt=0;
function cancelFlight(){if(flight){cancelAnimationFrame(flight);flight=0}glide=null}
function stopFlight(){cancelFlight();zooming=false}
function tick(){
 flight=0;if(animation){cancelAnimationFrame(animation);animation=0}
 if(!glide)return;glide(performance.now());
 if(glide)flight=requestAnimationFrame(tick);else writeHash(false)
}
// Тайлы конечного вида запрашиваются в начале полёта
function prefetch(p,level){
 level=Math.floor(level);const el=level-1,n=2**el,s=256*2**level;
 if(mode==='zones'||el<(areaIndex?5:7))return;
 const u0=Math.floor((p[0]-W/2/s)*n),u1=Math.floor((p[0]+W/2/s)*n),v0=Math.floor((p[1]-H/2/s)*n),v1=Math.floor((p[1]+H/2/s)*n);
 for(let u=u0;u<=u1;u++)for(let v=v0;v<=v1;v++)tile(el,u,v)
}
// Длительность растёт с изменением масштаба, но не больше limit
function fly(p,level,limit=600){
 stopFlight();level=clamp(level,4,14);
 if(reducedMotion.matches||still){applyView(p,level);return}
 const start=performance.now(),from=center,z0=z,s0=scale,s1=256*2**level,up=level>=z0,dur=Math.min(limit,340+130*Math.abs(level-z0));
 prefetch(p,level);
 glide=now=>{
  const k=Math.min(1,(now-start)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,zt=z0+(level-z0)*e;
  // При приближении цель равномерно едет к центру экрана, при отдалении — исходная точка уезжает из центра: смена масштаба на много уровней идёт без рывка
  const m=up?(1-e)*s0/(256*2**zt):1-e*s1/(256*2**zt);
  applyView([p[0]+(from[0]-p[0])*m,p[1]+(from[1]-p[1])*m],zt);
  if(k===1)glide=null
 };
 flight=requestAnimationFrame(tick)
}
// Зум вокруг точки экрана: точка под курсором остаётся на месте
function zoomTo(level,x=W/2,y=H/2,dur=260){
 clearTimeout(fitTimer);cancelFlight();level=clamp(level,4,14);
 const q=screenWorld(x,y),from=z,start=performance.now(),s=256*2**level;
 if(reducedMotion.matches){applyView([q[0]-(x-W/2)/s,q[1]-(y-H/2)/s],level);return}
 glide=now=>{
  const k=Math.min(1,(now-start)/dur),zt=from+(level-from)*(1-Math.pow(1-k,3)),st=256*2**zt;
  applyView([q[0]-(x-W/2)/st,q[1]-(y-H/2)/st],zt);
  if(k===1)glide=null
 };
 flight=requestAnimationFrame(tick)
}
// Колесо: шаги серии накапливаются к её цели, а не к промежуточному масштабу. Мышь даёт крупные шаги, трекпад — мелкие
function zoomBy(delta,x,y){
 if(performance.now()-aimAt>350||!zooming)aim=z;
 aimAt=performance.now();zooming=true;aim=clamp(aim+delta,4,14);zoomTo(aim,x,y)
}
function layers(){selectedSpot=null;paint()}
const points=new Map();let motion=null;
function anchor(){
 const [a,b]=[...points.values()];if(!a){motion=null;return}
 const x=b?(a[0]+b[0])/2:a[0],y=b?(a[1]+b[1])/2:a[1];
 motion={p:screenWorld(x,y),x,y,z,dist:b?Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])):0,moved:!!b}
}
canvas.onpointerdown=e=>{clearTimeout(fitTimer);stopFlight();canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.offsetX,e.offsetY]);anchor()};
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId)||!motion)return;
 points.set(e.pointerId,[e.offsetX,e.offsetY]);const [a,b]=[...points.values()],x=b?(a[0]+b[0])/2:a[0],y=b?(a[1]+b[1])/2:a[1];
 if(!motion.moved){
 const dx=x-motion.x,dy=y-motion.y,touch=e.pointerType==='touch'&&!b;
 // координата относительно окна: холст уезжает вместе со страницей, и offsetY её не почувствует
 if(touch&&motion.scroll){scrollPage(e.clientY,e.timeStamp);return}
 if(Math.hypot(dx,dy)<(touch?12:4))return;
 // Палец: вертикальный свайп листает страницу, иначе большой холст с touch-action:none не дал бы прокрутить её
 if(touch&&Math.abs(dy)>Math.abs(dx)){motion.scroll=true;motion.y=e.clientY;motion.t=e.timeStamp;motion.v=0;return}
 motion.moved=true;
 }
 const level=b?clamp(motion.z+Math.log2(Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))/motion.dist),4,Math.max(9,Math.min(14,motion.z+1))):motion.z;
 const s=256*2**level;center=[motion.p[0]-(x-W/2)/s,motion.p[1]-(y-H/2)/s];z=level;scale=s;repaint()
};
// Страница идёт за пальцем и по инерции после отпускания
function scrollPage(y,t){
 const dy=motion.y-y;scrollBy(0,dy);motion.v=.8*motion.v+.2*dy/Math.max(1,t-motion.t);motion.y=y;motion.t=t
}
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(!motion)return;const moved=motion.moved,scroll=motion.scroll,v=motion.v;points.delete(e.pointerId);anchor();
 if(motion){motion.moved=true;return}
 if(scroll){if(Math.abs(v)>.25&&!reducedMotion.matches)scrollBy({top:clamp(v*260,-900,900),behavior:'smooth'});return}
 if(moved){move(center,z);writeHash(false)}
 else if(mode==='terrain'&&e.type==='pointerup'){
  selectedSpot=geo(screenWorld(e.offsetX,e.offsetY));const [lng,lat]=selectedSpot,el=document.createElement('span');
  $('#note').replaceChildren(lat.toFixed(4)+'°, '+lng.toFixed(4)+'° · ',el);el.textContent='Определяю высоту…';heightAt(lat,lng,el);repaint()
 }
};
canvas.onwheel=e=>{e.preventDefault();zoomBy(clamp(-e.deltaY*(e.deltaMode?.35:.005),-.6,.6),e.offsetX,e.offsetY)};
canvas.ondblclick=e=>zoomTo(Math.round(z)+1,e.offsetX,e.offsetY);
$('#plus').onclick=()=>zoomTo(Math.round(z)+1);$('#minus').onclick=()=>zoomTo(Math.round(z)-1);
window.addEventListener('resize',()=>{size();paint()});
window.addEventListener('online',repaint);
map={project,getZoom:()=>z,fitBounds,flyTo:({center,zoom,duration})=>fly(world(center),zoom,duration),easeTo:({center,zoom,duration})=>fly(world(center),zoom,duration)};

function googleLinks(d){
 const coords=encodeURIComponent(d.a+','+d.b),prefix='https://www.google.com/maps/';
 const locations=[['Google Карты',prefix+'search/?api=1&query='+coords],['Спутник',prefix+'@?api=1&map_action=map&center='+coords+'&zoom=18&basemap=satellite'],['Street View',prefix+'@?api=1&map_action=pano&viewpoint='+coords]];
 return '<nav class="googleLinks" aria-label="Место в Google Картах">'+locations.map(([n,href])=>'<a target="_blank" rel="noopener noreferrer" href="'+href.replace(/&/g,'&amp;')+'">'+n+'</a>').join('')+'</nav>'
}
size();flowBar();ready=true;applyHash(true);
// Края встроенного растра растворяются: на карте нет прямоугольной границы
relief.onload=()=>{
 const c=document.createElement('canvas'),soft=64,bottom=56;c.width=relief.naturalWidth;c.height=relief.naturalHeight;
 const x=c.getContext('2d');x.drawImage(relief,0,0);x.globalCompositeOperation='destination-in';
 // Градиент накрывает весь холст: за пределами градиента продолжается непрозрачный край, а destination-in вне заливки всё стирает
 for(const [x0,y0,x1,y1] of [[0,0,soft,0],[c.width,0,c.width-soft,0],[0,0,0,soft],[0,c.height,0,c.height-bottom]]){
  const t=x.createLinearGradient(x0,y0,x1,y1);t.addColorStop(0,'rgba(0,0,0,0)');t.addColorStop(1,'#000');x.fillStyle=t;x.fillRect(0,0,c.width,c.height)
 }
 feathered=c;repaint()
};
relief.src=RELIEF_IMAGE;
