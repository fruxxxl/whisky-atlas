// Проверка целостности данных: node validate.mjs. Запускается также в CI (.github/workflows/validate.yml)
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { buildKml } from './build-kml.mjs';

const read = file => readFile(new URL(file, import.meta.url), 'utf8');
const { R, colors, D, aliases, types, P } = new Function(await read('catalog.js') + ';return{R,colors,D,aliases,types,P}')();
const { photos } = new Function(await read('assets.js') + ';return{photos}')();
const html = await read('index.html');
const kml = await read('whisky-atlas.kml');

const checks = [
  ['индексы items ведут в P', () => D.forEach(d => d.items.forEach(i =>
    assert.ok(Number.isInteger(i) && i >= 0 && i < P.length, d.n + ': индекс ' + i)))],
  ['каждый релиз используется хотя бы раз', () =>
    assert.equal(new Set(D.flatMap(d => d.items)).size, P.length)],
  ['длины aliases и types совпадают с D', () => {
    assert.equal(aliases.length, D.length);
    assert.equal(types.length, D.length);
  }],
  ['длина colors совпадает с R', () => assert.equal(colors.length, R.length)],
  ['KML синхронен с каталогом', () => assert.equal(buildKml(), kml)],
  ['у каждой позиции есть карточка с ценой или обзор', () => P.forEach((p, i) => {
    if (p.price != null) assert.ok(photos[i] && p.src && p.url && p.ml, p.n);
    else assert.ok(p.videos?.length, p.n);
  })],
  ['ссылки на выпуски плейлиста', () => {
    const mapped = new Set(P.flatMap(p => p.videos || []));
    const other = [...html.matchAll(/youtube\.com\/watch\?v=([^"]+)/g)].map(m => m[1]);
    for (const id of mapped) assert.match(id, /^[\w-]{11}$/);
    assert.equal(new Set([...mapped, ...other]).size, 119);
    assert.equal(mapped.size + other.length, 119);
  }],
];

let failed = 0;
for (const [name, check] of checks) {
  try {
    check();
    console.log('✓', name);
  } catch (error) {
    failed++;
    console.error('✗', name, '—', error.message);
  }
}

const prices = spawnSync(process.execPath, ['check-prices.mjs', '--test'], { stdio: 'inherit' });
if (prices.status !== 0) failed++;
else console.log('✓', 'сверка цен: проверки разбора заголовков');

if (failed) {
  console.error('Проверки не пройдены: ' + failed);
  process.exitCode = 1;
} else console.log('Все проверки пройдены');
