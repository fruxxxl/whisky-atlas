import {P,releaseByKey,chainNames,promoCities} from './catalog.js';

// Только цены, фактически полученные в этот день. Каталожные заглушки не участвуют.
export function recordHistory(history,data){
 function record(city,p,o){
  if(!p||!Object.hasOwn(promoCities,city)||
     !Number.isFinite(o.price)||o.price<=0||o.status==='OutOfStock')return;
  const date=Number.isFinite(o.checked)?new Date(o.checked).toISOString().slice(0,10):o.date;
  if(!/^\d{4}-\d\d-\d\d$/.test(date))return;
  const days=history[city+'/'+p.id]??={};
  days[date]=Math.min(days[date]??Infinity,o.price);
 }
 for(const p of P){
  if(p.currency)continue;
  for(const {url} of [p,...p.offers||[]]){
   const quote=data[url];
   if(quote&&quote.ml===p.ml)record('msk',p,quote);
  }
 }
 for(const [key,market] of Object.entries(data.markets||{})){
  const [city,id]=key.split('/');
  const p=releaseByKey(id);
  if(!p?.market)continue;
  for(const [chain,price] of Object.entries(market.prices)){
   if(Object.hasOwn(chainNames,chain))record(city,p,{checked:market.checked,price});
  }
 }
 for(const [city,promo] of Object.entries(data.promos||{})){
  for(const o of promo.prices){
   if(Object.hasOwn(chainNames,o.chain))record(city,releaseByKey(o.id),{checked:promo.checked,price:o.price});
  }
 }
 return history;
}
