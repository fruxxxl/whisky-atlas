import {P,producer,releases,tastes,marketCities,nameOf} from './catalog.js';
import {city,rubles} from './prices.js';
import {$,escapeText,external,money} from './ui.js';

const lists={tried:'Пробовал',wish:'Хочу попробовать',compare:'Сравнить'};
const saved={};
for(const key of Object.keys(lists)){
 let ids=[];
 try{
  const stored=JSON.parse(localStorage.getItem('atlas.'+key));
  if(Array.isArray(stored))ids=stored.filter(id=>releases.has(id));
 }catch{}
 saved[key]=new Set(key==='compare'?ids.slice(0,3):ids);
}

export function profile(p){
 return (p.taste||[]).map(key=>'<span class="taste '+key+'">'+tastes[key]+'</span>').join('');
}

export function similar(p){
 if(!p.taste)return '';
 const others=P.filter(o=>o!==p&&o.taste).map(o=>{
  const common=o.taste.filter(key=>p.taste.includes(key));
  return {o,common,score:common.length/(o.taste.length+p.taste.length-common.length)};
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.o.n.localeCompare(b.o.n)).slice(0,3);
 return '<details class="similar"><summary>Похожие по тегам</summary>'+
  '<p class="muted">Сравнили только теги. Алгоритму пока не наливают.</p>'+
  others.map(({o,common})=>'<button data-drink="'+o.id+'">'+escapeText(o.n)+
   '<small>Общие теги · '+common.map(key=>tastes[key].toLowerCase()).join(', ')+'</small></button>').join('')+'</details>';
}

export function controls(p){
 return '<div class="save">'+Object.entries(lists).map(([key,label])=>
  '<button data-save="'+key+'" data-id="'+p.id+'" aria-pressed="'+saved[key].has(p.id)+'">'+label+'</button>').join('')+'</div>';
}
const dialog=$('#library'),body=$('#collection');
let mode;
function sync(){
 const n=saved.compare.size;
 $('#compare').textContent='Сравнить'+(n?' · '+n:'');
 for(const button of document.querySelectorAll('[data-save]')){
  const {save,id}=button.dataset;
  const selected=saved[save].has(id);
  button.setAttribute('aria-pressed',selected);
  button.disabled=save==='compare'&&!selected&&n>=3;
  button.title=button.disabled?'Уберите одну из трёх бутылок в сравнении':'';
 }
}
export function refreshLibrary(){
 sync();
 if(dialog.open)render();
}
function toggle(key,id){
 const list=saved[key];
 if(list.has(id))list.delete(id);
 else if(key!=='compare'||list.size<3)list.add(id);
 try{localStorage.setItem('atlas.'+key,JSON.stringify([...list]))}
 catch{
  $('#notice').hidden=false;
  $('#notice').textContent='Хранилище недоступно. Списки сохранятся до закрытия страницы.';
 }
 refreshLibrary();
}
function row(p,key){
 return '<div class="savedRow"><button data-drink="'+p.id+'">'+escapeText(p.n)+'<small>'+
  nameOf(producer.get(p.id))+'</small></button>'+removeButton(p,key)+'</div>';
}
function removeButton(p,key){
 return '<button data-remove="'+key+'" data-id="'+p.id+'" aria-label="Убрать '+escapeText(p.n)+'">Убрать</button>';
}
function comparison(){
 const products=[...saved.compare].map(id=>releases.get(id));
 const options=P.filter(p=>!saved.compare.has(p.id)).sort((a,b)=>a.n.localeCompare(b.n));
 const select=products.length<3?'<select id="addComparison" aria-label="Добавить в сравнение"><option value="">Добавить напиток…</option>'+
  options.map(p=>'<option value="'+p.id+'">'+escapeText(p.n)+'</option>').join('')+'</select>':'';
 const reviews=p=>[
  ...(p.videos||[]).map(id=>({id,author:'alcorithm'})),p.review,...p.moreReviews||[]
 ].filter(Boolean).map(r=>external('https://www.youtube.com/watch?v='+r.id,r.author+' ↗')).join(' ');
 const fields=[
  ['Напиток',p=>'<button data-drink="'+p.id+'">'+escapeText(p.n)+'</button>'],
  ['Регион',p=>nameOf(producer.get(p.id))],
  ['Вкус',p=>profile(p)||'Нет описания'],
  ['Цена · '+marketCities[city],p=>(rubles(p)?money(rubles(p)):'Нет цены')+
   '<small>'+[p.variant,p.ml&&p.ml+' мл'].filter(Boolean).join(' · ')+'</small>'],
  ['Обзоры',reviews],
  ['',p=>removeButton(p,'compare')]
 ];
 return select+(products.length<2?'<p>Выберите две или три бутылки для сравнения.</p>':'')+
  (products.length?'<table><tbody>'+fields.map(([name,format])=>
   '<tr><th colspan="'+products.length+'">'+name+'</th></tr><tr>'+products.map(p=>'<td>'+format(p)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'');
}
function render(){
 $('#libraryTitle').textContent=mode==='compare'?'Сравнение':'Мои списки';
 body.innerHTML=mode==='compare'?comparison():['wish','tried'].map(key=>
  '<h3>'+lists[key]+' · '+saved[key].size+'</h3>'+
  ([...saved[key]].map(id=>row(releases.get(id),key)).join('')||'<p class="muted">Отметьте напиток в его карточке.</p>')).join('');
}
export function initLibrary(openDrink){
 function show(key){
  mode=key;
  render();
  dialog.showModal();
 }
 $('#shelf').onclick=()=>show('shelf');
 $('#compare').onclick=()=>show('compare');
 $('#closeLibrary').onclick=()=>dialog.close();
 body.onchange=e=>{if(e.target.id==='addComparison'&&e.target.value)toggle('compare',e.target.value)};
 document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const {save,id,drink,remove}=button.dataset;
  if(save||remove)toggle(save||remove,id);
  if(drink){
   if(dialog.open)dialog.close();
   const p=releases.get(drink);
   openDrink({d:producer.get(drink),p,label:p.n});
  }
 });
 sync();
}
