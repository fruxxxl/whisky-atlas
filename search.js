import {R,areaOf,places,areaSlug,english,releases,nameOf} from './catalog.js';
import {$,escapeText,norm} from './ui.js';

const en="`qwertyuiop[]asdfghjkl;'zxcvbnm,.";
const ru="ёйцукенгшщзхъфывапролджэячсмитьбю";
const layout=new Map([...(en+ru)].map((key,i)=>[key,(ru+en)[i]]));

function findMatches(options,input){
 const term=norm(input);
 const words=(input.match(/\d+|[^\s\d]+/g)||[]).map(norm).filter(Boolean);
 const scores=new Map();
 for(const choice of options){
  const keys=choice.keys;
  if(keys.includes(term))scores.set(choice,0);
  else if(keys.some(k=>k.startsWith(term)))scores.set(choice,1);
  else if(keys.some(k=>k.includes(term)))scores.set(choice,2);
  else if(words.length>1&&words.every(w=>keys.some(k=>k.includes(w))))scores.set(choice,3);
 }
 return scores;
}

export function combobox(query,results,options,choose,grouped=false,current=null){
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
  const input=all?'':query.value.toLowerCase();
  let scores=findMatches(options,input);
  if(!scores.size){
   const corrected=[...input].map(c=>layout.get(c)??c).join('');
   if(norm(corrected))scores=findMatches(options,corrected);
  }
  matches=[...scores.keys()];
  if(grouped){
   const groups=new Set(matches.map(c=>c.a));
   matches=options.filter(c=>scores.has(c)||(c.r==null&&groups.has(c.a)));
  }else matches.sort((a,b)=>scores.get(a)-scores.get(b));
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
  if(norm(input)&&matches.length)highlight(matches.findIndex(c=>scores.has(c)));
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

export function bindSearch(sorted,choose,chooseRegion,getRegion){
 // Поиск меняет только подсказки. Карта и фильтры меняются при подтверждении выбора.
 const choices=[];
 function addChoice(label,sub,keywords,data){
  choices.push({label,sub,keys:[label,...keywords].map(norm),...data});
 }
 sorted.forEach(d=>{
  const alias=d.alias;
  addChoice(d.n,nameOf(d),[d.pron,alias,...alias.split(' ')],{d});
 });
 sorted.forEach(d=>d.items.forEach(i=>{
  const p=releases.get(i);
  if(p.n===d.n)return;
  const keys=[p.pron,...(p.aliases||[])];
  const brand=d.n.replace(/^(The|Old) /,'');
  if(p.n.includes(brand))keys.push(...d.alias.split(' '));
  addChoice(p.n,d.n+' · '+R[d.r],keys,{d,p});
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
 combobox($('#region'),$('#regions'),geographyChoices,chooseRegion,true,getRegion);
 combobox($('#q'),$('#results'),choices,choose);
}
