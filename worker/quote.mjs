export const shops = ['decanter.ru', 'vinoteki.ru', 'www.vinowine.ru'];

export function quote(html, ml, url) {
  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*>/i)?.[0].match(/href="([^"]+)"/)?.[1];
  if (url !== canonical) return;
  const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]
    ?.replace(/&nbsp;|&#160;|&#8239;/gi, ' ').replace(/\s+/g, ' ');
  const size = title?.match(/(\d+(?:[.,]\d+)?)\s*л(?:\s|$)/i);
  if (!size || !/в Москве/i.test(title) || Math.round(Number(size[1].replace(',', '.')) * 1000) !== ml) return;
  const price = Number(html.match(/itemprop="price" content="([\d.]+)"/)?.[1]);
  const status = html.match(/itemprop="availability" href="https?:\/\/schema.org\/(InStock|InStoreOnly|OutOfStock|BackOrder)"/)?.[1];
  if (!status || !Number.isFinite(price) || price <= 0 || !html.includes('itemprop="priceCurrency" content="RUB"')) return;
  const amount = title.match(/(?:цена|по цене)\s+([0-9 ]+)\s*(?:руб|₽)/i)?.[1];
  if (amount && Number(amount.replaceAll(' ', '')) !== Math.round(price)) return;
  const was = Number(html.match(/class="text-old-price-20[^"]*">\s*([\d, ]+)\s*₽/)?.[1]?.replace(/[, ]/g, ''));
  return { price, status, ...(was > price && status !== 'OutOfStock' && { was }) };
}
