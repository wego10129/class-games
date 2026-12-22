/* 時鐘朋友（收集冊，撥時鐘、看鐘寫時刻、時鐘糾察隊共用，一般 <script src> 載入）
   每完成 8 題交到一位朋友（改對也算），鐘面 12 個數字各住一位。12 位到齊後，
   「隨機出題」每完成 8 題，一位朋友變成金色（看鐘寫時刻、時鐘糾察隊本來就是隨機出題）。
   紀錄只在這台平板：localStorage syups.cg.friends = {q: 第一輪完成題數, g: 金色輪完成題數}，只存數字。

   Friends.setup({T, tour})  T＝頁面的注音函式（{…} 裡是放大的數字）；tour()＝tour.js 的按鈕文字
   Friends.mark()            一輪開始時呼叫
   Friends.add(random)       每完成一題呼叫一次
   Friends.paint(el)         在 el 放「我的朋友 n/12」按鈕和還差幾題
   Friends.finish(el)        一輪結束：paint(el)，這一輪有新朋友就打開收集冊
   Friends.clear()           老師清除用
   這裡的中文字要加進每一頁的 ZY／WORDS，tests/friends.js 會檢查。 */
(function () {
  var KEY = 'syups.cg.friends', PER = 8, ALL = 12, mem = null, start = null, styled = false, T = null, tourOpts = null;
  var TEXT = {
    mine: '我的朋友', title: '我的時鐘朋友', unit: '位朋友',
    left: '再完成 {k} 題，就有新朋友', gleft: '隨機出題再完成 {k} 題，就有金色朋友',
    all: '金色朋友都到齊了！', got: '你有新朋友了！', ggot: '朋友變成金色了！', go: '繼續',
    helpT: '怎麼交到朋友', help: '每完成 {8} 題，就有一位新朋友，改對也算。{12} 位到齊以後，隨機出題可以讓朋友變成金色。'
  };
  function load() {
    var o = mem;
    if (!o) { try { o = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {} }
    var num = function (v) { return v > 0 ? Math.min(PER * ALL, Math.floor(v)) : 0; };
    return {q: num(o && o.q), g: num(o && o.g)};
  }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); mem = null; } catch (e) { mem = o; } }
  function clear() { mem = null; start = null; try { localStorage.removeItem(KEY); } catch (e) {} }
  function state() {
    var o = load(), n = Math.floor(o.q / PER), gold = Math.floor(o.g / PER);
    var left = n < ALL ? PER - o.q % PER : (gold < ALL ? PER - o.g % PER : 0);
    return {n: n, gold: gold, left: left, q: o.q, g: o.g};
  }
  function add(random) {
    var o = load();
    if (o.q < PER * ALL) o.q++;
    else if (random && o.g < PER * ALL) o.g++;
    else return;
    save(o);
  }
  function mark() { start = state(); }

  /* 12 位動物：兔 熊 貓 狗 豬 青蛙 熊貓 狐狸 企鵝 獅子 猴子 小雞（自繪） */
  var I = '#1B2836', st = 'stroke="' + I + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  function c(x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + st + '/>'; }
  function e(x, y, rx, ry, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + st + '/>'; }
  function p(d, f) { return '<path d="' + d + '" fill="' + f + '" ' + st + '/>'; }
  function dot(x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || I) + '"/>'; }
  function eyes() { return dot(38, 50, 4.5) + dot(62, 50, 4.5); }
  function mouth(y) { return p('M42 ' + (y || 68) + 'q8 7 16 0', 'none'); }
  function nose(y) { return '<ellipse cx="50" cy="' + (y || 62) + '" rx="5" ry="3.5" fill="' + I + '"/>'; }
  function face(f) { return c(50, 55, 34, f); }
  var ART = [
    e(36, 24, 9, 20, '#fff') + e(64, 24, 9, 20, '#fff') + face('#fff') + eyes() + nose() + mouth(),
    c(24, 28, 13, '#B9834F') + c(76, 28, 13, '#B9834F') + face('#B9834F') + e(50, 66, 16, 12, '#F3DDBE') + eyes() + nose() + mouth(),
    p('M18 45L20 12L44 27Z', '#F6B35B') + p('M82 45L80 12L56 27Z', '#F6B35B') + face('#F6B35B') + eyes() + nose() + mouth() + p('M12 60h16M12 70l16-4M88 60H72M88 70l-16-4', 'none'),
    face('#F3DDBE') + e(18, 44, 11, 24, '#9A6A40') + e(82, 44, 11, 24, '#9A6A40') + eyes() + nose() + mouth(),
    p('M20 40L20 14L42 26Z', '#F7B8C4') + p('M80 40L80 14L58 26Z', '#F7B8C4') + face('#F7B8C4') + eyes() + e(50, 66, 15, 11, '#F59AAC') + dot(45, 66, 3) + dot(55, 66, 3),
    c(30, 28, 15, '#8CD36B') + c(70, 28, 15, '#8CD36B') + e(50, 58, 38, 30, '#8CD36B') + dot(30, 26, 4.5) + dot(70, 26, 4.5) + p('M28 66q22 16 44 0', 'none'),
    c(24, 28, 13, I) + c(76, 28, 13, I) + face('#fff') + e(36, 50, 10, 12, I) + e(64, 50, 10, 12, I) + dot(38, 49, 4, '#fff') + dot(62, 49, 4, '#fff') + nose() + mouth(),
    p('M16 46L18 10L44 28Z', '#EE7B30') + p('M84 46L82 10L56 28Z', '#EE7B30') + p('M14 46Q50 10 86 46L50 90Z', '#EE7B30') + p('M24 58q14 0 26 14q12-14 26-14L50 90Z', '#fff') + eyes() + nose(84),
    e(50, 55, 34, 37, '#31465C') + e(50, 62, 24, 27, '#fff') + eyes() + p('M42 60h16l-8 11Z', '#F7A531'),
    c(50, 54, 44, '#D9822B') + c(50, 56, 29, '#FFD873') + eyes() + nose() + mouth(),
    c(17, 54, 13, '#E8B98A') + c(83, 54, 13, '#E8B98A') + face('#9A6A40') + p('M50 40c-10-14-30 0-20 14c-12 26 52 26 40 0c10-14-10-28-20-14Z', '#F3DDBE') + eyes() + mouth(),
    face('#FFE05A') + p('M42 22q2-14 8-6q6-10 10 4', 'none') + eyes() + p('M41 60h18l-9 12Z', '#F7A531')
  ];
  function animal(i, shadow) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"' + (shadow ? ' class="fr-shadow"' : '') + '>' + ART[i] + '</svg>';
  }
  function bar(s) {
    if (!s.left) return '';
    var h = ''; for (var i = 0; i < PER; i++) h += '<i' + (i < PER - s.left ? ' class="on"' : '') + '></i>';
    return '<span class="fr-bar">' + h + '</span>';
  }
  function leftText(s) {
    if (!s.left) return T(TEXT.all);
    return T((s.n < ALL ? TEXT.left : TEXT.gleft).replace('{k}', '{' + s.left + '}'));
  }

  function css() {
    if (styled) return; styled = true;
    var el = document.createElement('style');
    el.textContent =
      '.fr-line{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center;font-size:clamp(17px,2.8vmin,22px)}' +
      '.fr-b{font:inherit;font-weight:900;color:#1B2836;background:#FFE066;border:3px solid #1B2836;border-radius:16px;box-shadow:4px 4px 0 #1B2836;padding:2px 16px;min-height:52px;display:inline-flex;align-items:center;gap:8px;cursor:pointer;touch-action:manipulation;font-size:clamp(19px,3.2vmin,24px)}' +
      '.fr-b:active{transform:translate(3px,3px);box-shadow:1px 1px 0 #1B2836}' +
      '.fr-b svg{width:44px;height:44px}' +
      'svg.fr-shadow{filter:brightness(0);opacity:.28}' +
      '.fr-ov{position:fixed;inset:0;z-index:70;background:#E3EDF2;background-image:linear-gradient(#D0DEE6 1px,transparent 1px),linear-gradient(90deg,#D0DEE6 1px,transparent 1px);background-size:28px 28px;display:flex;align-items:center;justify-content:center;gap:4vmin;padding:14px;overflow:auto;color:#1B2836;font-weight:700}' +
      '.fr-ring{position:relative;flex:none;width:min(84vh,58vw);height:min(84vh,58vw);background:#fff;border:8px solid #E9A93B;border-radius:50%}' +
      '.fr-slot{position:absolute;width:17%;height:17%;margin:-8.5% 0 0 -8.5%;border-radius:50%;background:#EEF2F5;border:3px dashed #9AA8B5;display:flex;align-items:center;justify-content:center}' +
      '.fr-slot svg{width:84%;height:84%}' +
      '.fr-slot.got{background:#FFF6D6;border:3px solid #1B2836}' +
      '.fr-slot.gold{background:#FFD23F;border:5px solid #B07A00}' +
      '.fr-slot.new{box-shadow:0 0 0 7px #FFE066,0 0 26px 12px #FFB800}' +
      '.fr-slot b{position:absolute;right:-4px;bottom:-6px;font:900 clamp(12px,2.2vmin,17px) sans-serif;background:#fff;border:2px solid #1B2836;border-radius:999px;padding:0 6px}' +
      '.fr-mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:clamp(18px,3.4vmin,28px)}' +
      '.fr-card{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;background:#fff;border:3px solid #1B2836;border-radius:20px;box-shadow:5px 5px 0 #1B2836;padding:16px 20px;width:min(360px,34vw);font-size:clamp(20px,3.4vmin,28px);line-height:1.8}' +
      '.fr-card h2{margin:0;font-size:clamp(24px,4.2vmin,34px)}' +
      '.fr-big{width:min(200px,24vmin);height:min(200px,24vmin)}.fr-big svg{width:100%;height:100%}' +
      '.fr-bar{display:flex;gap:5px}.fr-bar i{width:clamp(16px,3vmin,28px);height:22px;border:3px solid #1B2836;border-radius:7px;background:#fff}.fr-bar i.on{background:#7ED957}' +
      '.fr-go{font:inherit;font-weight:900;color:#1B2836;background:#7ED957;border:3px solid #1B2836;border-radius:16px;box-shadow:4px 4px 0 #1B2836;padding:4px 34px;min-height:52px;cursor:pointer}' +
      '.fr-x,.fr-q{position:fixed;top:max(12px,env(safe-area-inset-top));font:900 26px sans-serif;width:52px;height:52px;border-radius:50%;background:#fff;color:#1B2836;border:3px solid #1B2836;box-shadow:3px 3px 0 #1B2836;cursor:pointer;padding:0}' +
      '.fr-x{right:14px}.fr-q{left:14px}' +
      '@media (orientation:portrait){.fr-ov{flex-direction:column;gap:14px}.fr-ring{width:min(92vw,55vh);height:min(92vw,55vh)}.fr-card{width:min(92vw,560px);gap:8px}.fr-big{width:14vh;height:14vh}}';
    document.head.appendChild(el);
  }

  /* 收集冊。got＝{n:這一輪新朋友的位置 0～11 或 -1, gold:是不是金色} */
  function open(got) {
    css();
    var s = state(), ov = document.createElement('div'), ring = '';
    for (var k = 0; k < ALL; k++) {
      var a = (k + 1) * Math.PI / 6, cls = 'fr-slot' + (k < s.n ? ' got' : '') + (k < s.gold ? ' gold' : '') + (got && got.i === k ? ' new' : '');
      ring += '<div class="' + cls + '" style="left:' + (50 + 39 * Math.sin(a)) + '%;top:' + (50 - 39 * Math.cos(a)) + '%">' + animal(k, k >= s.n) + '<b>' + (k + 1) + '</b></div>';
    }
    var head = got ? T(got.gold ? TEXT.ggot : TEXT.got) : T(TEXT.title);
    var pic = got ? got.i : (s.n < ALL ? s.n : (s.gold < ALL ? s.gold : -1));
    ov.className = 'fr-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<button class="fr-q" type="button" aria-label="說明">?</button><button class="fr-x" type="button" aria-label="關閉">×</button>' +
      '<div class="fr-ring">' + ring + '<div class="fr-mid"><span><span class="n">' + s.n + '</span> / <span class="n">12</span></span><span>' + T(TEXT.unit) + '</span></div></div>' +
      '<div class="fr-card"><h2>' + head + '</h2>' +
      (pic >= 0 ? '<div class="fr-big">' + animal(pic, !got && s.n < ALL) + '</div>' : '') +
      '<div>' + leftText(s) + '</div>' + bar(s) + '<button class="fr-go" type="button">' + T(TEXT.go) + '</button></div>';
    function close() { document.removeEventListener('keydown', onKey); ov.remove(); }
    function onKey(ev) { if (ev.key === 'Escape') close(); }
    ov.addEventListener('click', function (ev) {
      if (ev.target === ov || ev.target.closest('.fr-x') || ev.target.closest('.fr-go')) close();
      else if (ev.target.closest('.fr-q') && window.Tour) Tour.help({titleHTML: T(TEXT.helpT), text: T(TEXT.help)}, tourOpts && tourOpts());
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
    ov.querySelector('.fr-go').focus();
  }

  function paint(el) {
    css();
    var s = state();
    el.className = 'fr-line';
    el.innerHTML = '<button class="fr-b" type="button">' + animal(s.n ? s.n - 1 : 0, !s.n) + '<span>' + T(TEXT.mine) + '</span><span class="n">' + s.n + '/12</span></button><span>' + leftText(s) + '</span>';
    el.querySelector('button').addEventListener('click', function () { open(null); });
  }
  function finish(el) {
    paint(el);
    var s = state();
    if (!start) return;
    if (s.n > start.n) open({i: s.n - 1, gold: false});
    else if (s.gold > start.gold) open({i: s.gold - 1, gold: true});
    start = null;
  }
  window.Friends = {
    setup: function (o) { T = o.T; tourOpts = o.tour; },
    mark: mark, add: add, paint: paint, finish: finish, clear: clear, state: state, TEXT: TEXT
  };
})();
