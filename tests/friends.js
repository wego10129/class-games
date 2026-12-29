// 時鐘朋友：解鎖規則、三頁都有接上、收集冊的中文字都有注音。跑法：node tests/friends.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const store = {};
global.window = {};
global.localStorage = {getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; }};
eval(read('friends.js'));
const F = window.Friends, add = (n, r) => { for (let i = 0; i < n; i++) F.add(r); };
add(7, false); assert.strictEqual(F.state().n, 0);
add(1, false); assert.strictEqual(F.state().n, 1, '8 題要有第 1 位朋友');
add(88, false); assert.strictEqual(F.state().n, 12);
add(16, false); assert.strictEqual(F.state().gold, 0, '照順序撥不能算金色');
add(16, true); assert.strictEqual(F.state().gold, 2);
add(200, true); assert.strictEqual(F.state().gold, 12); assert.strictEqual(F.state().left, 0);
F.clear(); assert.strictEqual(F.state().n, 0);
store['syups.cg.friends'] = '壞掉的資料'; assert.strictEqual(F.state().n, 0);
const han = new Set(Object.values(F.TEXT).join('').match(/[㐀-鿿]/g));
for (const page of ['time-dial', 'time-read', 'time-check', 'time-match', 'time-pass']) {
  const html = read(page + '.html'), zy = html.match(/const ZY = \{([\s\S]*?)\};/)[1];
  assert(html.includes('src="friends.js"') && html.includes('Friends.add(') && html.includes('Friends.finish('), page + ' 沒接上收集冊');
  const miss = [...han].filter(c => !zy.includes("'" + c + "':"));
  assert.deepStrictEqual(miss, [], page + ' 缺注音');
}
console.log('OK：時鐘朋友');
