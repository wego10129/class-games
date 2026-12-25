/* 我的角色（共用程式，一般 <script src> 載入，不用 ES modules）
   每個孩子固定用一台平板：第一次選一隻角色（8 隻，自繪）或自己畫，存成小圖放在這台平板的 localStorage（鍵名 syups.cg.hero）。
   之後打開看到角色；拿錯平板，看到不是自己的角色就知道了。不上傳、不放姓名。

   Hero.get()               取得角色圖（沒有就是 null）；存不進 localStorage 時，這一次先放記憶體
   Hero.choose(L, done, draw)  打開「選角色」畫面；選好會存起來並呼叫 done(圖網址)。按「自己畫」會呼叫 draw()
     L.pick / L.own / L.cancel   畫面上的字（HTML，頁面自己加好注音）；L.cancel 沒給就不能取消
     老師在 device.html 關掉「自己畫」（鍵名 syups.cg.nodraw）時，不會出現「自己畫」
   Hero.open(L, done)       先選角色，按「自己畫」才打開畫板
     L 再加 L.title / L.done / L.erase / L.def（回去選角色）
   Hero.set(圖網址)          工廠自己的畫板畫好後存起來
   Hero.clear()             清掉角色（老師用的清除會一起清各頁的進步紀錄）
   會用到的 class 名稱都加 hero- 前綴，避免和頁面撞名。 */
(function () {
  var KEY = 'syups.cg.hero', mem = null, styled = false;
  var COLORS = ['#2b2b2b', '#D63A3A', '#F28A2E', '#F2C230', '#4CAF50', '#1E7FD8', '#8E5BD6', '#E86FA8'];
  function get() { if (mem) return mem; try { return localStorage.getItem(KEY) || null; } catch (e) { return null; } }
  function save(u) { mem = u; try { localStorage.setItem(KEY, u); } catch (e) {} }
  function clear() { mem = null; try { localStorage.removeItem(KEY); } catch (e) {} }

  function defaultChar(color) {
    var S = 256, out = document.createElement('canvas'); out.width = out.height = S;
    var g = out.getContext('2d'), dot = function (x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    dot(128, 128, 100, color || COLORS[5]);
    dot(94, 112, 22, '#fff'); dot(162, 112, 22, '#fff'); dot(98, 116, 11, '#2b2b2b'); dot(158, 116, 11, '#2b2b2b');
    g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); g.arc(128, 150, 34, .2 * Math.PI, .8 * Math.PI); g.stroke();
    return out.toDataURL('image/png');
  }

  /* 8 隻現成的角色（自繪，每一隻輪廓和顏色都不同，縮小也認得出來） */
  var I = '#1B2836', st = ' stroke="' + I + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  function P(d, f) { return '<path d="' + d + '" fill="' + f + '"' + st + '/>'; }
  function O(x, y, a, b, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + st + '/>'; }
  function eyes(x1, x2, y) { return [x1, x2].map(function (x) { return '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + I + '"/><circle cx="' + (x + 1.6) + '" cy="' + (y - 1.8) + '" r="1.7" fill="#fff"/>'; }).join(''); }
  function smile(x, y) { return P('M' + (x - 7) + ' ' + y + 'q7 8 14 0', 'none'); }
  var CAST = [
    /* 恐龍 */ P('M36 24L26 12L24 30L10 28L18 44L6 52L20 60Z', '#F28A2E') + P('M22 84V50C22 26 38 14 58 14C80 14 92 26 92 42C92 54 82 60 66 60V84C66 94 52 94 52 84H40C40 94 22 94 22 84Z', '#6CC24A') + eyes(54, 76, 34) + P('M62 48q12 6 22-2', 'none'),
    /* 機器人 */ P('M50 20V8', 'none') + O(50, 8, 5, 5, '#D63A3A') + P('M8 42v18M92 42v18', 'none') + P('M24 20h52q10 0 10 10v34q0 10-10 10H24q-10 0-10-10V30q0-10 10-10Z', '#9CC7E8') + P('M24 32h52v24H24Z', '#fff') + eyes(38, 62, 43) + P('M38 65h24', 'none') + P('M32 74v16M68 74v16M24 91h16M60 91h16', 'none'),
    /* 章魚 */ P('M50 8C24 8 14 28 16 50C16 62 6 66 6 78C12 86 22 82 24 76C24 90 38 92 40 78C42 94 58 94 60 78C62 92 76 90 76 76C78 82 88 86 94 78C94 66 84 62 84 50C86 28 76 8 50 8Z', '#E86FA8') + eyes(38, 62, 42) + O(50, 57, 5, 5, '#fff'),
    /* 星星 */ P('M50 6L63 34L94 38L71 59L77 90L50 75L23 90L29 59L6 38L37 34Z', '#FFD23F') + eyes(41, 59, 48) + smile(50, 58),
    /* 飯糰 */ P('M50 10C62 10 92 66 90 78C88 90 12 90 10 78C8 66 38 10 50 10Z', '#fff') + P('M34 62h32v26H34Z', '#31465C') + eyes(39, 61, 46) + smile(50, 52),
    /* 火箭 */ P('M38 78L50 97L62 78Z', '#F28A2E') + P('M30 50L12 72V84L32 76Z', '#D63A3A') + P('M70 50L88 72V84L68 76Z', '#D63A3A') + P('M50 4C70 20 76 44 70 80H30C24 44 30 20 50 4Z', '#fff') + P('M50 4C59 11 65 20 68 30H32C35 20 41 11 50 4Z', '#D63A3A') + eyes(41, 59, 48) + smile(50, 59),
    /* 雲朵 */ P('M26 82C4 82 2 54 22 50C20 26 50 16 60 34C78 26 90 42 82 54C100 60 96 82 76 82Z', '#A9DDF7') + eyes(40, 62, 58) + smile(51, 66),
    /* 仙人掌 */ P('M30 52H20C8 52 8 30 14 30C22 30 18 40 24 40H30M70 60H80C92 60 92 36 86 36C78 36 82 48 76 48H70', '#3FA66B') + P('M28 74V30C28 0 72 0 72 30V74Z', '#4FBF7F') + P('M22 72h56l-7 22H29Z', '#C9743F') + eyes(41, 59, 36) + smile(50, 47) + O(66, 10, 7, 7, '#E86FA8')
  ].map(function (a) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100">' + a + '</svg>'); });
  function canDraw() { try { return localStorage.getItem('syups.cg.nodraw') !== '1'; } catch (e) { return true; } }

  function css() {
    if (styled) return; styled = true;
    var s = document.createElement('style');
    s.textContent =
      '.hero-ov{position:fixed;inset:0;z-index:60;background:#E3EDF2;background-image:linear-gradient(#D0DEE6 1px,transparent 1px),linear-gradient(90deg,#D0DEE6 1px,transparent 1px);background-size:28px 28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:14px;overflow:auto;color:#1B2836;font-weight:700}' +
      '.hero-t{font-size:clamp(26px,4.6vmin,38px);font-weight:900;text-align:center}' +
      '.hero-pad{width:min(52vmin,400px);height:min(52vmin,400px);background:#fff;border:4px solid #1B2836;border-radius:18px;box-shadow:5px 5px 0 #1B2836;touch-action:none;flex:none}' +
      '.hero-row{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;align-items:center}' +
      '.hero-sw{width:48px;height:48px;border-radius:50%;border:3px solid #1B2836;padding:0}' +
      '.hero-sw.on{outline:5px solid #1B2836;outline-offset:3px}' +
      '.hero-b{font:inherit;font-weight:900;font-size:clamp(20px,3.4vmin,26px);background:#fff;color:#1B2836;border:3px solid #1B2836;border-radius:16px;box-shadow:4px 4px 0 #1B2836;padding:6px 22px;min-height:50px;cursor:pointer;touch-action:manipulation}' +
      '.hero-b.go{background:#7ED957}.hero-b:disabled{opacity:.4;box-shadow:none}' +
      '.hero-cast{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(10px,2.2vmin,20px)}' +
      '.hero-pk{width:min(20vmin,170px);height:min(20vmin,170px);background:#fff;border:4px solid #1B2836;border-radius:18px;box-shadow:5px 5px 0 #1B2836;padding:8%;cursor:pointer;touch-action:manipulation}' +
      '.hero-pk img{width:100%;height:100%;display:block}.hero-pk:active{transform:translate(3px,3px);box-shadow:2px 2px 0 #1B2836}.hero-pk.on{background:#FFE066}' +
      '.hero-b:active{transform:translate(3px,3px);box-shadow:1px 1px 0 #1B2836}' +
      '.hero-b.link{background:none;border:none;box-shadow:none;text-decoration:underline;font-size:clamp(17px,2.8vmin,22px);min-height:44px}';
    document.head.appendChild(s);
  }

  function choose(L, done, draw) {
    css();
    var ov = document.createElement('div'), now = get(); ov.className = 'hero-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="hero-t">' + L.pick + '</div><div class="hero-cast">' +
      CAST.map(function (u, i) { return '<button type="button" class="hero-pk' + (u === now ? ' on' : '') + '" data-i="' + i + '" aria-label="角色 ' + (i + 1) + '"><img src="' + u + '" alt=""></button>'; }).join('') + '</div>' +
      '<div class="hero-row">' + (draw && canDraw() ? '<button type="button" class="hero-b link hero-own">' + L.own + '</button>' : '') +
      (L.cancel ? '<button type="button" class="hero-b link hero-cancel">' + L.cancel + '</button>' : '') + '</div>';
    function close() { document.removeEventListener('keydown', onKey); ov.remove(); }
    function onKey(e) { if (e.key === 'Escape' && L.cancel) close(); }
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      close();
      if (b.dataset.i) { save(CAST[b.dataset.i]); if (done) done(CAST[b.dataset.i]); }
      else if (b.classList.contains('hero-own')) draw();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
  }
  function open(L, done) { choose(L, done, function () { drawPad(L, done); }); }

  function drawPad(L, done) {
    css();
    var ov = document.createElement('div'); ov.className = 'hero-ov'; ov.setAttribute('role', 'dialog');
    ov.innerHTML =
      '<div class="hero-t">' + L.title + '</div>' +
      '<canvas class="hero-pad"></canvas>' +
      '<div class="hero-row hero-tools"></div>' +
      '<div class="hero-row"><button type="button" class="hero-b hero-erase">' + L.erase + '</button>' +
      '<button type="button" class="hero-b go hero-ok" disabled>' + L.done + '</button></div>' +
      '<div class="hero-row"><button type="button" class="hero-b link hero-def">' + L.def + '</button>' +
      (L.cancel ? '<button type="button" class="hero-b link hero-cancel">' + L.cancel + '</button>' : '') + '</div>';
    document.body.appendChild(ov);
    var cv = ov.querySelector('.hero-pad'), ctx = cv.getContext('2d'), tools = ov.querySelector('.hero-tools');
    var LW = 14, dpr = 1, cssW = 0, color = COLORS[5], drawing = false, strokes = 0, bb = null;
    tools.innerHTML = COLORS.map(function (c) { return '<button type="button" class="hero-sw' + (c === color ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '" aria-label="color"></button>'; }).join('');
    tools.addEventListener('click', function (e) {
      var b = e.target.closest('.hero-sw'); if (!b) return; color = b.dataset.c;
      [].forEach.call(tools.children, function (s) { s.classList.toggle('on', s === b); });
    });
    function setup() {
      var r = cv.getBoundingClientRect(); dpr = window.devicePixelRatio || 1; cssW = r.width;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = LW; clearPad();
    }
    function clearPad() { ctx.clearRect(0, 0, cv.width, cv.height); strokes = 0; bb = null; ok.disabled = true; }
    function grow(x, y) {
      if (!bb) bb = {x0: x, y0: y, x1: x, y1: y};
      bb.x0 = Math.min(bb.x0, x); bb.y0 = Math.min(bb.y0, y); bb.x1 = Math.max(bb.x1, x); bb.y1 = Math.max(bb.y1, y);
    }
    function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    var ok = ov.querySelector('.hero-ok');
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} drawing = true;
      var p = pt(e); ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + .1, p[1] + .1); ctx.stroke(); grow(p[0], p[1]);
    });
    cv.addEventListener('pointermove', function (e) { if (!drawing) return; e.preventDefault(); var p = pt(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); grow(p[0], p[1]); });
    function end() { if (!drawing) return; drawing = false; strokes++; ok.disabled = false; }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    function exportChar() {
      var p = LW, x0 = Math.max(0, bb.x0 - p), y0 = Math.max(0, bb.y0 - p), x1 = Math.min(cssW, bb.x1 + p), y1 = Math.min(cssW, bb.y1 + p);
      var w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), S = 256, out = document.createElement('canvas'); out.width = out.height = S;
      var sc = Math.min(224 / w, 224 / h, 2.5), dw = w * sc, dh = h * sc;
      out.getContext('2d').drawImage(cv, x0 * dpr, y0 * dpr, w * dpr, h * dpr, (S - dw) / 2, (S - dh) / 2, dw, dh);
      return out.toDataURL('image/png');
    }
    function finish(url) { document.removeEventListener('keydown', onKey); ov.remove(); save(url); if (done) done(url); }
    function onKey(e) { if (e.key === 'Escape' && L.cancel) cancel(); }
    function cancel() { document.removeEventListener('keydown', onKey); ov.remove(); }
    ov.querySelector('.hero-erase').addEventListener('click', clearPad);
    ok.addEventListener('click', function () { if (strokes) finish(exportChar()); });
    ov.querySelector('.hero-def').addEventListener('click', function () { cancel(); open(L, done); });
    var c = ov.querySelector('.hero-cancel'); if (c) c.addEventListener('click', cancel);
    document.addEventListener('keydown', onKey);
    setup();
  }
  window.Hero = {get: get, set: save, open: open, choose: choose, cast: CAST, canDraw: canDraw, clear: clear, defaultChar: defaultChar};
})();
