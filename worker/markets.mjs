export function marketPrices(html, url, chains) {
  if (!html.includes('<link rel="canonical" href="' + url + '"')) return;
  const table = html.match(/<tbody id="productList">([\s\S]*?)<\/tbody>/)?.[1];
  if (!table) {
    if (html.includes('itemprop="offerCount" content="0"') || html.includes('Сейчас нет в продаже')) return {};
    return;
  }
  const prices = {};
  const age = url.match(/-(\d+)-let-/)?.[1];
  for (const [, row] of table.matchAll(/<tr class="instock is_purchasable">([\s\S]*?)<\/tr>/g)) {
    const store = row.match(/href="\/magazin\/([a-z]+)\/viski-i-burbony"/)?.[1];
    if (!Object.hasOwn(chains, store)) continue;
    const name = row.match(/class="vartable_item_link"[^>]*>([^<]+)/)?.[1] || '';
    if (!/(?:^|\s)(700\s*мл|0[.,]7\s*л)(?:\s|$)/i.test(name) ||
        /7[,.]5%|wild|стакан|gorillaz|напиток|black barrel|caskmates|honey|apple|fire/i.test(name)) continue;
    if (age && !new RegExp('(?:^|\\s)' + age + '(?:\\s|$|-)').test(name)) continue;
    const amount = row.match(/class="woocommerce-Price-amount amount">([\d ]+)&nbsp;<span class="woocommerce-Price-currencySymbol">₽/);
    const price = Number(amount?.[1].replaceAll(' ', ''));
    if (price > 0 && (!prices[store] || price < prices[store])) prices[store] = price;
  }
  return prices;
}
