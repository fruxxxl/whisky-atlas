export const $=s=>document.querySelector(s);
export const norm=s=>s.toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/и\u0306/g,'й').replace(/[^a-zа-я0-9]/g,'');
export const plural=(n,one,few,many)=>n%10===1&&n%100!==11?one:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?few:many;
export const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const external=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+escapeText(url)+'">'+escapeText(text)+'</a>';
export const money=(price,currency='RUB')=>price.toLocaleString('ru-RU',{style:'currency',currency,minimumFractionDigits:0});
