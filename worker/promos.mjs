// Сравниваем полное название после удаления общих слов. Неизвестные версии пропускаем.
function nameKey(text) {
  return text.toLowerCase().replace(/п\/у\/?/g,' ').replace(/&#039;|['’.]/g,'')
    .replace(/(?:^|\s)(?:виски|шотландский|ирландский|односолодовый|солодовый|купажированный|зерновой|лет|года|без|в подарочной упаковке|the|years? old|single malt|scotch|whisky|\d+(?:,\d+)?%)(?=[\s,]|$)/g,'')
    .replace(/[^a-zа-я0-9]/g,'');
}

export function promotions(html, city, rows, chains) {
  if (!html.includes('rel="canonical" href="https://alkogolikam.ru/'+city+'/viski/"')) return;
  const matches = new Map();
  for (const p of rows) {
    if (!p.ml || p.currency || p.n.includes('·')) continue;
    const key = p.ml + ':' + nameKey(p.n);
    matches.set(key, matches.has(key) ? null : p.legacy ?? p.id);
  }
  const offers = [];
  const scanned = new Set();
  for (const [,store,card] of html.matchAll(/<article class="card" data-key="([a-z0-9]+):\d+"[^>]*>([\s\S]*?)<\/article>/g)) {
    const chain = store === '5ka' ? 'pyaterochka' : store;
    if (!Object.hasOwn(chains,chain)) continue;
    scanned.add(chain);
    const product = card.match(/class="card__name" href="(\/[a-z-]+\/p\/[a-z0-9-]+\/)">([^<]+)/);
    const unit = card.match(/class="card__unit">\s*<span>(\d+)\s*мл<\/span>/);
    const amount = card.match(/class="card__price">\s*<b>([\d\s]+)(?:<sup>(\d\d)<\/sup>)?\s*₽<\/b>/);
    if (!unit || !amount || !product?.[1].startsWith('/'+city+'/p/'+store+'-')) continue;
    const volume = product[2].match(/\s(\d+(?:[.,]\d+)?)\s*(мл|л)?\s*$/i);
    if (!volume || Math.round(Number(volume[1].replace(',','.'))*(volume[2]?.toLowerCase()==='мл'?1:1000)) !== Number(unit[1])) continue;
    const id = matches.get(unit[1]+':'+nameKey(product[2].slice(0,volume.index)));
    const price = Number(amount[1].replace(/\s/g,'')+'.'+(amount[2]||'00'));
    if (id==null || !(price>0)) continue;
    const address = card.match(/class="card__shop" title="([^"]+)"/)?.[1] || '';
    offers.push({ id, chain, price, address, path:product[1] });
  }
  if (!scanned.size) return;
  return { prices: offers, scanned: [...scanned] };
}
