import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recordHistory} from '../history.js';
import {releases} from '../catalog.js';
import worker from '../worker/index.mjs';

test('история разделяет города и даты, объединяет коды и пропускает недоступные цены',()=>{
 const checked=Date.parse('2026-12-26T12:00:00Z');
 const {url,ml}=releases.get('talisker-10');
 const history=recordHistory({},{
  [url]:{date:'2026-12-25',ml,price:6100},
  markets:{'ekb/4':{checked,prices:{metro:5100,magnit:5000}}},
  promos:{ekb:{checked,prices:[{chain:'lenta',price:4900,id:4}]}}
 });
 recordHistory(history,{
  [url]:{checked,ml,price:3100,status:'OutOfStock'},
  markets:{'ekb/talisker-10':{checked,prices:{metro:4999}}}
 });
 assert.deepEqual(history,{
  'msk/talisker-10':{'2026-12-25':6100},
  'ekb/talisker-10':{'2026-12-26':4900}
 });
});

test('Worker принимает старый и постоянный ID одного релиза',async t=>{
 const market='https://ekb.shopoclick.ru/items/alkogol/viski-i-burbony/viski-talisker-10-let-0-7-l';
 const original=globalThis.caches;
 globalThis.caches={default:{match:async()=>undefined,put:async()=>{}}};
 t.after(()=>{globalThis.caches=original});
 const http=t.mock.method(globalThis,'fetch',async()=>new Response(
  '<link rel="canonical" href="'+market+'"><meta itemprop="offerCount" content="0"/>'
 ));
 for(const id of ['4','talisker-10','bad-id']){
  const res=await worker.fetch(new Request('https://example.org/markets/ekb/'+id),{},{waitUntil(){}});
  assert.equal(res.status,id==='bad-id'?404:200);
 }
 assert.deepEqual(http.mock.calls.map(c=>c.arguments[0]),[market,market]);
});
