import catalog from './catalog.json' with {type:'json'};

export const {D,P,R,colors,places,areaOf,areaSlug,english,tastes,marketCities,promoCities,chainNames}=catalog;
export const releases=new Map(P.map(p=>[p.id,p]));
export const locations=new Map(D.map(d=>[d.id,d]));
export const producer=new Map(D.flatMap(d=>d.items.map(id=>[id,d])));

// Первые сводки и опубликованный Worker используют числовые коды.
const legacy=new Map(P.filter(p=>p.legacy!=null).map(p=>[String(p.legacy),p]));
export const releaseByKey=key=>releases.get(key)||legacy.get(String(key));
export function workerPath(key){
 const parts=key.split('/');
 if(parts[0]!=='promos'){
  const p=releases.get(parts.at(-1));
  if(p?.legacy!=null)parts[parts.length-1]=p.legacy;
 }
 return parts.join('/');
}
export const marketItems=Object.fromEntries(P.filter(p=>p.market).map(p=>[p.id,p.market]));
export const nameOf=d=>places[areaOf[d.r]]+' · '+R[d.r];
