// FC-C9 多音字的注音要照課本讀音：角色 ㄐㄩㄝˊ、隊長 ㄓㄤˇ、題數和數字 ㄕㄨˋ；
//       列式練習的「和」ㄏㄢˋ、「媽媽」輕聲、「一」要變調。
const L = require('./lib'), fs = require('fs'), path = require('path');
const MUST = { '角色': 'ㄐㄩㄝˊ ㄙㄜˋ' };
const NEED = [['time-read.html', '題數', 'ㄊㄧˊ ㄕㄨˋ'], ['time-check.html', '隊長', 'ㄉㄨㄟˋ ㄓㄤˇ'], ['mul-race.html', '數字', 'ㄕㄨˋ ㄗˋ'], ['time-pass.html', '第一次', 'ㄉㄧˋ ㄧ ㄘˋ'], ['time-pass.html', '先不數', 'ㄒㄧㄢ ㄅㄨˋ ㄕㄨˇ'], ['time-pass.html', '格子', 'ㄍㄜˊ ˙ㄗ']];
L.walk(['.html']).forEach(function (f) {
  const s = fs.readFileSync(path.join(L.ROOT, f), 'utf8');
  Object.keys(MUST).forEach(function (w) { const m = s.match(new RegExp("'" + w + "':'([^']+)'")); if (m && m[1] !== MUST[w]) L.fail(f + '：' + w + ' 標成 ' + m[1]); });
  const one = s.match(/'角':'([^']+)'/); if (one && one[1] !== 'ㄐㄩㄝˊ') L.fail(f + '：角（角色）標成 ' + one[1]);
  if (s.indexOf("'著數':'˙ㄓㄜ ㄕㄨˇ'") >= 0) L.fail(f + '：WORDS 不可有「著數」，會搶先比對把「跟著數字」標成 ㄕㄨˇ ㄗˋ');
});
NEED.forEach(function (n) { if (fs.readFileSync(path.join(L.ROOT, n[0]), 'utf8').indexOf("'" + n[1] + "':'" + n[2] + "'") < 0) L.fail(n[0] + '：' + n[1] + ' 要標 ' + n[2]); });
(async function () {
  const b = await L.launch(), p = await b.newPage();
  try {
    await p.goto('file://' + path.join(L.ROOT, 'plusnminus.html'));
    const bad = await p.evaluate(function () {
      const t = zyp('花和草，媽媽給她一些糖，一共幾顆鴨子'), want = '花和\u{E01E1}草，媽媽\u{E01E1}給她一\u{E01E2}些糖，一\u{E01E1}共幾顆鴨子\u{E01E1}';
      return t === want && H('和') === '和\u{E01E1}' ? '' : t;
    });
    if (bad) L.fail('列式練習破音字沒標對：' + bad);
  } catch (e) { L.fail(e.message.split('\n')[0]); }
  await b.close();
  L.finish('FC-C9', '多音字注音');
})();
