import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { parseCsv, encodeCsv } from '../public/csv.js';

test('CSV reads BOM, escaped quotes, commas, CRLF and empty engine', () => {
  assert.deepEqual(parseCsv('\uFEFFdate,keyword,rank,engine\r\n2026-12-16,"词,""引号""",8,\r\n'),
    [['date','keyword','rank','engine'],['2026-12-16','词,"引号"', '8','']]);
});
test('quoted multiline fields survive export and import', () => {
  const rows = [['date','keyword','rank'],['2026-12-16','多行\n关键词,含"引号"',8]];
  assert.deepEqual(parseCsv(encodeCsv(rows)), rows.map(row => row.map(String)));
});
test('empty lines are ignored and quoted empty values are preserved', () => {
  assert.deepEqual(parseCsv('\n\r\n""\r\na,b,\n'), [[''],['a','b','']]);
});
test('malformed quotes are rejected', () => {
  for (const value of ['a,"broken','a,b"c','a,"b"x']) assert.throws(() => parseCsv(value));
});
test('export protects spreadsheet formulas', () => {
  assert.deepEqual(parseCsv(encodeCsv([['=1+1',' +SUM(A1)','@test','-1','普通词']])),
    [["'=1+1","' +SUM(A1)","'@test","'-1",'普通词']]);
});

async function importer() {
  const source = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  let callback;
  const context = { parseCsv, modal: (_title,_content,_submit,fn) => { callback = fn; }, field: () => '',
    engines:['百度 PC','Google'], engine:'百度 PC', localDay: () => '2026-12-16',
    project: () => ({id:'qa'}), state:{ranks:[]}, done: () => {} };
  vm.createContext(context);
  vm.runInContext(source.slice(source.indexOf('function rankRecord('), source.indexOf('function rankModal()')) +
    source.slice(source.indexOf('function importModal()'), source.indexOf('function ideasModal()')) + '\nimportModal();', context);
  return {context, run: text => callback(new Map([['csv',{size:Buffer.byteLength(text),text:async () => text}]]))};
}
test('real importer accepts quoted multiline records and updates duplicate rankings', async () => {
  const {context,run} = await importer();
  await run('date,keyword,rank,engine\r\n2026-12-16,"多行\n关键词",9,百度 PC\r\n');
  assert.equal(context.state.ranks[0].keyword, '多行\n关键词');
  await run('date,keyword,rank,engine\n2026-12-16,"多行\n关键词",6,百度 PC');
  assert.equal(context.state.ranks.length,1);
  assert.equal(context.state.ranks[0].rank,6);
});
test('invalid dates, rankings, engines and column counts cannot partially import', async () => {
  for (const bad of ['2026-02-30,bad,4,百度 PC','2026-12-17,bad,4,百度 PC',
    '2026-12-16,bad,0,百度 PC','2026-12-16,bad,1.5,百度 PC',
    '2026-12-16,bad,4,未知引擎','2026-12-16,bad,4']) {
    const {context,run} = await importer();
    await assert.rejects(run('date,keyword,rank,engine\n2026-12-16,valid,8,百度 PC\n'+bad));
    assert.equal(context.state.ranks.length,0);
  }
});
test('three-column CSV uses the selected engine and enforces size and row limits', async () => {
  const {context,run} = await importer();
  context.engine = 'Google';
  await run('date,keyword,rank\n2026-12-16,词,8');
  assert.equal(context.state.ranks[0].engine,'Google');
  await assert.rejects(run('date,keyword,rank\n'+'2026-12-16,词,8\n'.repeat(3001)));
  await assert.rejects(run('x'.repeat(500001)));
});
