export const shops = ['decanter.ru', 'vinoteki.ru', 'www.vinowine.ru',
  'www.cru.ru', 'winecantina.ru', 'alkowine.ru', 'www.alcoplaza.ru'];

export function quote(html, ml, url) {
  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*>/i)?.[0].match(/href="([^"]+)"/)?.[1];
  const shop = url && new URL(url).hostname;
  if (shop === 'alkowine.ru') {
    if (html.match(/itemprop="url" content="([^"]+)"/)?.[1] !== new URL(url).pathname) return;
  } else if (url !== canonical) return;
  const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]
    ?.replace(/&nbsp;|&#160;|&#8239;/gi, ' ').replace(/\s+/g, ' ');
  const size = title?.match(/(\d+(?:[.,]\d+)?)\s*л(?:\s|$)/i);
  if (!size || Math.round(Number(size[1].replace(',', '.')) * 1000) !== ml) return;
  if (shop === 'www.cru.ru' || shop === 'winecantina.ru') {
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      let product;
      try { product = JSON.parse(json); } catch { continue; }
      const offer = product.offers;
      if (product['@type'] !== 'Product' || offer?.url !== url || offer.priceCurrency !== 'RUB') continue;
      const price = Number(offer.price);
      const status = offer.availability?.match(/^https?:\/\/schema\.org\/(InStock|InStoreOnly|OutOfStock|BackOrder)$/)?.[1];
      if (status && Number.isFinite(price) && price > 0) return { price, status };
    }
    return;
  }
  if (!['alkowine.ru', 'www.alcoplaza.ru'].includes(shop) && !/в Москве/i.test(title)) return;
  const price = Number(html.match(/itemprop="price" content="([\d.]+)"/)?.[1]);
  const status = html.match(/itemprop="availability" href="https?:\/\/schema.org\/(InStock|InStoreOnly|OutOfStock|BackOrder)"/)?.[1];
  if (!status || !Number.isFinite(price) || price <= 0 || !html.includes('itemprop="priceCurrency" content="RUB"')) return;
  const amount = title.match(/(?:цена|по цене)\s+([0-9 ]+)\s*(?:руб|₽)/i)?.[1];
  if (amount && Number(amount.replaceAll(' ', '')) !== Math.round(price)) return;
  const was = Number(html.match(/class="text-old-price-20[^"]*">\s*([\d, ]+)\s*₽/)?.[1]?.replace(/[, ]/g, ''));
  return { price, status, ...(was > price && status !== 'OutOfStock' && { was }) };
}
