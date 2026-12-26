import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const dom=new JSDOM(read('index.html'),{
 url:'https://example.org/#talisker/satellite/12/drink-talisker-10/ranges-4000',
 runScripts:'outside-only',pretendToBeVisual:true
});
const {window:w}=dom;
const $=s=>w.document.querySelector(s);
w.localStorage.setItem('atlasCity','msk');
w.history.replaceState(null,'',w.location.hash+'/city-ekb');
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
w.HTMLDialogElement.prototype.close=function(){this.open=false};
w.matchMedia=()=>({matches:false});
w.ResizeObserver=class{observe(){}};
w.scrollTo=w.HTMLElement.prototype.scrollIntoView=()=>{};
Object.defineProperties($('#map'),{clientWidth:{value:984},clientHeight:{value:800}});
w.SVGSVGElement.prototype.createSVGRect=()=>({});
w.HTMLCanvasElement.prototype.getContext=function(){
 return new Proxy({canvas:this},{get:(t,k)=>t[k]||(()=>{})});
};
const prices={markets:{'ekb/4':{checked:Date.now(),prices:{metro:4999}}}};
w.fetch=async url=>{
 if(url==='./history.json')return Response.json({'ekb/talisker-10':{'2026-12-26':4999}});
 if(!url.endsWith('/prices.json'))throw Error('Нет сети');
 return Response.json(prices);
};
for(const file of ['vendor/leaflet.js','vendor/leaflet.markercluster.js'])w.eval(read(file));
for(const key of ['window','document','Image','L','location','history','matchMedia','ResizeObserver','fetch','localStorage']){
 Object.defineProperty(globalThis,key,{value:w[key],configurable:true});
}
await import('../atlas.js');
function go(hash){
 w.history.pushState(null,'',hash);
 w.dispatchEvent(new w.PopStateEvent('popstate'));
}
function search(value){
 const q=$('#q');
 q.focus();
 q.value=value;
 q.dispatchEvent(new w.Event('input'));
 q.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
}

test('ссылка восстанавливает место и напиток после получения городских цен',()=>{
 assert.equal($('#detail h2')?.textContent,'Talisker');
 assert.equal($('.highlight h4')?.textContent,'Talisker 10');
 assert.match($('.highlight .prices summary').textContent,/4\s999/);
 assert.ok($('.leaflet-marker-icon.current, .pin.current'));
});
test('обзор мира показывает подписи без движения карты',()=>{
 $('#home').click();
 assert.ok([...w.document.querySelectorAll('.caption.place')].some(e=>e.textContent==='Шотландия и соседи'));
});
test('минимальная цена подписана названием бутылки',()=>{
 go('#world/satellite/2/city-msk');
 const row=[...w.document.querySelectorAll('#list button')].find(b=>b.textContent.startsWith('Lagavulin'));
 assert.match(row.textContent,/White Horse/);
});

test('рядом с Lagavulin показаны ближайшие места и расстояние по прямой',()=>{
 go('#lagavulin/satellite/12/city-msk');
 const first=$('.nearby button');
 assert.equal(first.dataset.place,'ardbeg');
 assert.match(first.textContent,/1,3 км/);
 first.click();
 assert.equal($('#detail h2').textContent,'Ardbeg');
});

test('фокус остаётся на строке после возврата и фоновой сводки',async()=>{
 go('#talisker/satellite/12/city-msk');
 $('#backList').click();
 assert.equal(w.document.activeElement.id,'place-talisker');
 const {refreshPrices}=await import('../prices.js');
 await refreshPrices();
 assert.equal(w.document.activeElement.id,'place-talisker');
});

test('выбор города и фильтра отражается в ссылке, старые ссылки продолжают работать',()=>{
 go('#world/streets/2/city-msk');
 const field=$('#city-filter');
 field.focus();
 field.value='Екатеринбург';
 field.dispatchEvent(new w.Event('input'));
 field.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
 assert.equal(w.localStorage.getItem('atlasCity'),'ekb');
 assert.match(w.location.hash,/city-ekb/);
 $('#ranges [value="4000"]').click();
 assert.match(w.location.hash,/ranges-4000/);
 search('Talisker 10');
 assert.match(w.location.hash,/#talisker\/streets\/12\/drink-talisker-10\/ranges-4000\/city-ekb/);
 go('#talisker/terrain/11/price-4999');
 assert.equal($('.highlight'),null);
 assert.equal($('#detail h2').textContent,'Talisker');
 assert.equal($('#ranges [value="4000"]').checked,true);
 assert.equal($('[data-mode="terrain"]').getAttribute('aria-pressed'),'true');
});

test('при недоступной цене карточка остаётся открытой с пояснением',()=>{
 go('#talisker/satellite/12/drink-talisker-10/ranges-50000/city-ekb');
 assert.equal($('.highlight h4').textContent,'Talisker 10');
 assert.equal($('#ranges :checked'),null);
 assert.match($('#notice').textContent,/без ограничения цены/);
 go('#world/satellite/12/ranges-50000/city-ekb');
 assert.equal($('#empty').hidden,false);
 $('#reset').click();
 assert.equal(w.document.querySelectorAll('#list button').length,74);
});

test('списки сохраняют ID, открывают релиз и позволяют снять отметку',()=>{
 go('#lagavulin/satellite/12/city-msk');
 for(const key of ['wish','tried']){
  const toggle=$('[data-save="'+key+'"][data-id="lagavulin-16"]');
  toggle.click();
  assert.equal(toggle.getAttribute('aria-pressed'),'true');
  assert.deepEqual(JSON.parse(w.localStorage.getItem('atlas.'+key)),['lagavulin-16']);
 }
 $('#home').click();
 $('#shelf').click();
 assert.equal(w.document.querySelectorAll('.savedRow').length,2);
 $('[data-remove="wish"]').click();
 assert.equal(w.document.querySelectorAll('.savedRow').length,1);
 $('.savedRow [data-drink]').click();
 assert.equal($('#library').open,false);
 assert.equal($('.highlight h4').textContent,'Lagavulin 16');
});

test('сравнение ограничено тремя напитками, выводит регион, вкус, цену и обзоры',()=>{
 go('#talisker/satellite/12/city-msk');
 $('[data-save="compare"][data-id="talisker-10"]').click();
 $('#compare').click();
 for(const id of ['ardbeg-10','lagavulin-16']){
  const select=$('#addComparison');
  select.value=id;
  select.dispatchEvent(new w.Event('change',{bubbles:true}));
 }
 assert.equal($('#addComparison'),null);
 assert.equal(w.document.querySelectorAll('#collection [data-drink]').length,3);
 assert.ok($('#collection a[href*="youtube.com"]'));
 assert.ok($('#collection .taste'));
 assert.match($('#collection').textContent,/Айла/);
 assert.match($('#collection').textContent,/₽/);
 assert.ok($('[data-save="compare"][data-id="talisker-skye"]').disabled);
 $('#collection [data-remove]').click();
 assert.ok($('#addComparison'));
 $('#closeLibrary').click();
});

test('подборка объясняет совпадение по тегам и открывает выбранный релиз',()=>{
 go('#lagavulin');
 const section=$('article .similar');
 const summary=section.querySelector('summary');
 assert.equal(summary.textContent,'Похожие по тегам');
 summary.click();
 assert.match(summary.nextElementSibling.textContent,/только теги/);
 const button=section.querySelector('button');
 assert.ok(button);
 const name=button.firstChild.textContent;
 assert.match(button.textContent,/Общие теги/);
 button.click();
 assert.equal($('.highlight h4').textContent,name);
});

test('маршрут сохраняет порядок остановок и восстанавливается из URL',()=>{
 for(const [index,first,size] of [[0,'laphroaig',5],[1,'the-macallan',6]]){
  $('#routes').click();
  w.document.querySelectorAll('#trips button')[index].click();
  assert.equal($('#list button').id,'place-'+first);
  assert.equal($('#list').childElementCount,size);
  $('#list button').click();
  const hash=w.location.hash;
  assert.match(hash,/trip-/);
  $('#home').click();
  go(hash);
  assert.equal($('#list [aria-current]').id,'place-'+first);
  assert.equal($('#list').childElementCount,size);
  $('#applied button').click();
  assert.equal($('#list').childElementCount,74);
 }
});

test('история цен показывает данные выбранного города и пустое состояние',async()=>{
 go('#talisker/satellite/12/city-ekb');
 async function expand(){
  const details=$('.history');
  const toggled=new Promise(resolve=>details.addEventListener('toggle',resolve,{once:true}));
  details.open=true;
  await toggled;
  await new Promise(setImmediate);
  return details;
 }
 const history=await expand();
 assert.match(history.textContent,/Екатеринбург/);
 assert.match(history.textContent,/4\s999/);
 go('#talisker/satellite/12/city-ufa');
 await expand();
 assert.match($('.history').textContent,/Пока нет/);
});

test('поиск открывает Chivas Regal 12 по названию, русскому варианту и обеим раскладкам',()=>{
 for(const text of ['chivas','чивас','сршмфы','Шивас','xbdfc','ЧИВАС РИГАЛ 12','12 chivas','сршмфы 12','чивас12']){
  go('#world/satellite/2/city-msk');
  search(text);
  assert.equal($('.highlight h4')?.textContent,'Chivas Regal 12',text);
  assert.equal($('#detail h2').textContent,'Strathisla',text);
 }
});

test('поиск учитывает раскладку и возраст у других релизов без подмены марки',()=>{
 const examples=[
  ['ефдшылук 10','Talisker 10'],['15 гленфиддик','Glenfiddich 15'],
  ['джемесон','Jameson'],['black johnnie','Johnnie Walker Black Label'],
  ['бушмилс 10','Bushmills 10'],['глен деверон 16','Glen Deveron 16'],
  ['джонни уокер блэк лейбл','Johnnie Walker Black Label']
 ];
 for(const [text,name] of examples){
  search(text);
  assert.equal($('.highlight h4')?.textContent,name,text);
 }
 for(const text of ['чивас 18','джемесон 12','уайт хорс 16']){
  const hash=w.location.hash;
  search(text);
  assert.equal($('#results [role=option]'),null,text);
  assert.equal(w.location.hash,hash);
 }
});

test('поиск с неверной раскладкой работает в фильтрах города и региона',()=>{
 go('#world/satellite/2/city-msk');
 for(const [id,text,label] of [['city-filter','trfnthby,ehu','Екатеринбург'],['region','ызунышву','Спейсайд']]){
  const field=$('#'+id);
  field.focus();
  field.value=text;
  field.dispatchEvent(new w.Event('input'));
  field.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  assert.equal(field.value,label);
 }
});
