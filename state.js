import {D,R,places,areaOf,areaSlug,locations,releases,tastes,marketCities} from './catalog.js';
import {$} from './ui.js';
import {rubles} from './prices.js';

const region=$('#region');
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
export function setBudget(keys){
 if(keys)for(const r of ranges)r.box.checked=keys.includes(r.box.value);
 bands=ranges.filter(r=>r.box.checked);
 $('#budget summary').textContent=bands.length?'Цена · '+bands.length:'Любая цена';
}
export function inBudget(p){
 if(!bands.length)return true;
 const price=rubles(p);
 return price!=null&&bands.some(r=>price>=r.low&&price<r.high);
}
const checks=Object.entries(tastes).map(([key,name])=>{
 const label=document.createElement('label'),box=document.createElement('input');
 box.type='checkbox';box.value=key;
 label.append(box,name);
 $('#notes').append(label);
 return box;
});
let notes=[];
export function setNotes(keys){
 if(keys)for(const box of checks)box.checked=keys.includes(box.value);
 notes=checks.filter(box=>box.checked).map(box=>box.value);
 $('#taste summary').textContent='Вкус и аромат'+(notes.length?' · '+notes.length:'');
}
export function items(d){
 return d.items.map(id=>releases.get(id)).filter(p=>notes.every(key=>p.taste?.includes(key))&&inBudget(p));
}
export const sorted=[...D].sort((a,b)=>a.n.localeCompare(b.n));
export function geography(a=-1,r=-1){
 area=a;regionId=r;
 region.value=R[r]||places[a]||'';
}

export {area,regionId,bands,notes};
export const trips=[
 {id:'islay',name:'Торфяная Айла',stops:['laphroaig','lagavulin','ardbeg','caol-ila','bunnahabhain']},
 {id:'speyside',name:'Сердце Спейсайда',stops:['the-macallan','aberlour','craigellachie','the-balvenie','glenfiddich','dufftown']}
];
export let trip=null;
export function setTrip(id){
 trip=trips.find(t=>t.id===id)||null;
}
export function results(){
 const list=trip?trip.stops.map(id=>locations.get(id)):sorted;
 return list.filter(d=>(area===-1||areaOf[d.r]===area)&&
  (regionId===-1||d.r===regionId)&&items(d).length);
}
export function makeHash(active,drink,city,base,zoom){
 const scope=regionId>=0?'region-'+regionId:areaSlug[area]||'world';
 const parts=[active?active.id:scope,base,zoom];
 if(active&&scope!=='world')parts.push('in-'+scope);
 if(drink)parts.push('drink-'+drink.id);
 if(bands.length)parts.push('ranges-'+bands.map(r=>r.low).join('-'));
 if(notes.length)parts.push('taste-'+notes.join('-'));
 if(!$('#zones').checked)parts.push('plain');
 parts.push('city-'+city);
 if(trip)parts.push('trip-'+trip.id);
 return '#'+parts.join('/');
}
export function readHash(hash){
 const [name,...parts]=hash.slice(1).split('/');
 const d=locations.get(name);
 const z=parts.map(Number).find(n=>n>=1&&n<=20);
 const param=prefix=>parts.find(v=>v.startsWith(prefix))?.slice(prefix.length);
 const oldPrice=Number(param('price-'));
 const oldBand=ranges.find(r=>oldPrice>=r.low&&oldPrice<r.high);
 setBudget(param('ranges-')?.split('-')||(oldBand?[oldBand.box.value]:[]));
 const scope=param('in-')||name;
 const selected=d?.items.includes(param('drink-'))?releases.get(param('drink-')):null;
 setNotes(param('taste-')?.split('-')||[]);
 const r=/^region-\d+$/.test(scope)?Number(scope.slice(7)):-1;
 if(R[r])geography(areaOf[r],r);else geography(areaSlug.indexOf(scope));
 setTrip(param('trip-'));
 const city=param('city-');
 return {d,selected,z,city:Object.hasOwn(marketCities,city)?city:null,
  base:parts.find(k=>['streets','terrain','satellite'].includes(k))||'satellite',
  zones:!parts.includes('plain')};
}
