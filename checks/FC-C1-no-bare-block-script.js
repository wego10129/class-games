// FC-C1 程式不能整段包在裸的 { … } 大括號裡（要用 (function(){ … })(); 包）
// 起因：舊版 iPad（Safari 16.6.2）處理「整段程式包在 { } 裡、裡面再寫 function」會出現
//       ReferenceError: Can't find variable: WORDS，整頁程式停住（PR #14，乘法工廠、湊十工廠）
const fs = require('fs'), path = require('path');
const L = require('./lib');

function firstCode(s) { // 去掉開頭的空白和註解，回傳第一個有意義的字元位置
  let i = 0;
  for (;;) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (s.startsWith('//', i)) { while (i < s.length && s[i] !== '\n') i++; }
    else if (s.startsWith('/*', i)) { const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 2; }
    else return i;
  }
}
function check(rel, code, where) {
  const i = firstCode(code);
  if (code[i] === '{') L.fail(rel + ' ' + where + ' 的程式以裸的 { 開頭（整段包在大括號裡），舊 iPad 會找不到變數；請改成 (function(){ … })();');
}

L.walk(['.html']).forEach(function (rel) {
  const src = fs.readFileSync(path.join(L.ROOT, rel), 'utf8');
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m, n = 0;
  while ((m = re.exec(src))) { n++; if (m[1].trim()) check(rel, m[1], '第 ' + n + ' 段 <script>'); }
});
L.walk(['.js']).forEach(function (rel) { check(rel, fs.readFileSync(path.join(L.ROOT, rel), 'utf8'), '整個檔案'); });
L.finish('FC-C1', '程式不整段包在裸的 { } 裡（舊 iPad 相容）');
