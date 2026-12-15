/* 我的角色（共用程式，一般 <script src> 載入，不用 ES modules）
   每個孩子固定用一台平板：第一次畫一個角色，存成小圖放在這台平板的 localStorage（鍵名 syups.cg.hero）。
   之後打開看到角色；拿錯平板，看到不是自己的角色就知道了。不上傳、不放姓名。

   Hero.get()               取得角色圖（沒有就是 null）；存不進 localStorage 時，這一次先放記憶體
   Hero.open(L, done)       打開「畫角色」畫面；畫好（或選預設角色）會呼叫 done(圖網址)
     L.title / L.done / L.erase / L.def / L.cancel   畫面上的字（HTML，頁面自己加好注音）；L.cancel 沒給就不能取消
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
      '.hero-b:active{transform:translate(3px,3px);box-shadow:1px 1px 0 #1B2836}' +
      '.hero-b.link{background:none;border:none;box-shadow:none;text-decoration:underline;font-size:clamp(17px,2.8vmin,22px);min-height:44px}';
    document.head.appendChild(s);
  }

  function open(L, done) {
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
    ov.querySelector('.hero-def').addEventListener('click', function () { finish(defaultChar(color)); });
    var c = ov.querySelector('.hero-cancel'); if (c) c.addEventListener('click', cancel);
    document.addEventListener('keydown', onKey);
    setup();
  }
  window.Hero = {get: get, open: open, clear: clear, defaultChar: defaultChar};
})();
