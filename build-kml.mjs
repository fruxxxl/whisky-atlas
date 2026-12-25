// Сборка whisky-atlas.kml из catalog.js. После изменения каталога: node build-kml.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const source = await readFile(new URL('catalog.js', import.meta.url), 'utf8');
const { R, colors, D, P, places, areaOf } = new Function(source + ';return{R,colors,D,P,places,areaOf}')();

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// kmlColor('#c44320') → 'ff2043c4': KML хранит цвет как aabbggrr
const kmlColor = hex => 'ff' + hex[5] + hex[6] + hex[3] + hex[4] + hex[1] + hex[2];
const plural = (n, one, few, many) => n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many;

export function buildKml() {
  const scope = D.length + ' ' + plural(D.length, 'место', 'места', 'мест') + ' · ' + P.length + ' ' + plural(P.length, 'напиток', 'напитка', 'напитков');
  const styles = R.map((n, r) => '    <Style id="r' + r + '">\n      <IconStyle>\n        <color>' + kmlColor(colors[r]) + '</color>\n        <scale>1.1</scale>\n        <Icon>\n          <href>https://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href>\n        </Icon>\n      </IconStyle>\n    </Style>').join('\n');
  const marks = D.map(d => {
    const items = d.items.map(i => {
      const p = P[i];
      const status = p.status === 'OutOfStock' ? ' · нет в наличии' : p.status === 'BackOrder' ? ' · под заказ' : '';
      const price = p.price == null ? 'Цена не найдена' : [
        p.variant, String(p.ml / 1000).replace('.', ',') + ' л',
        p.price + ' ' + (p.currency || 'RUB') + status
      ].filter(Boolean).join(' · ');
      return [
        p.n + ' (' + p.pron + ')', price, p.url,
        ...(p.offers || []).map(o => o.price + ' RUB' + (o.status === 'OutOfStock' ? ' · нет в наличии' : o.status === 'InStoreOnly' ? ' · только в магазине' : '') + ' · ' + o.url),
        p.note, p.noteUrl,
        ...(p.videos || []).map(id => 'alcorithm · https://www.youtube.com/watch?v=' + id),
        ...[p.review, ...(p.moreReviews || [])].filter(Boolean).map(r => r.author + ' · https://www.youtube.com/watch?v=' + r.id)
      ].filter(Boolean).join('\n');
    }).join('\n\n');
    const pano = 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' + encodeURIComponent(d.a + ',' + d.b);
    const description = esc([places[areaOf[d.r]], R[d.r], d.loc, d.about, d.source, '', items, '', 'Ближайшая панорама Street View', pano].join('\n'));
    return '    <Placemark>\n      <name>' + esc(d.n + ' (' + d.pron + ')') + '</name>\n      <description>' + description + '</description>\n      <styleUrl>#r' + d.r + '</styleUrl>\n      <ExtendedData>\n        <Data name="Регион">\n          <value>' + esc(R[d.r]) + '</value>\n        </Data>\n      </ExtendedData>\n      <Point>\n        <coordinates>' + d.b + ',' + d.a + ',0</coordinates>\n      </Point>\n    </Placemark>';
  }).join('\n');
  return '<?xml version=\'1.0\' encoding=\'utf-8\'?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n  <Document>\n    <name>Атлас виски</name>\n    <description>' + scope + '. Цены из подборки 25–26.12.2026. Наличие уточняйте у продавца.</description>\n' + styles + '\n' + marks + '\n  </Document>\n</kml>';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await writeFile(new URL('whisky-atlas.kml', import.meta.url), buildKml());
  console.log('whisky-atlas.kml собран из catalog.js');
}
