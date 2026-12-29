/* 鐘面（時鐘操作板、過了多久共用，一般 <script src> 載入）
   tot＝從 12:00 起的分鐘數（可以有小數，動畫用）；分針走 1 圈，時針剛好走 1 大格。
   ClockFace.svg(tot, {under, over, ghost})  整個鐘；under 畫在刻度下面（塗色）、over 畫在最上面（數字標記）、ghost 是虛線的針
   ClockFace.wedge / cells / badge / ring    塗大格、塗小格、圓圈數字、起點的紅圈
   ClockFace.digi(時, 分)                    電子鐘
   ClockFace.at(事件, svg 元素)              手指在鐘面上的角度和離中心多遠 */
(function () {
  var MH = 132, HH = 84, INK = '#1B2836';
  function polar(r, deg) { var a = deg * Math.PI / 180; return [+(200 + r * Math.sin(a)).toFixed(2), +(200 - r * Math.cos(a)).toFixed(2)]; }
  function wedge(r0, r1, a, b, fill) {
    var g = b - a > 180 ? 1 : 0;
    return '<path d="M' + polar(r1, a) + 'A' + r1 + ' ' + r1 + ' 0 ' + g + ' 1 ' + polar(r1, b) + 'L' + polar(r0, b) + (r0 ? 'A' + r0 + ' ' + r0 + ' 0 ' + g + ' 0 ' + polar(r0, a) : '') + 'Z" fill="' + fill + '" stroke="#fff" stroke-width="1.5"/>';
  }
  /* 從第 from 小格開始塗 n 小格，每 5 小格換一個顏色 */
  function cells(from, n) {
    var s = '';
    for (var i = 0; i < n; i++) s += wedge(139, 167, (from + i) * 6, (from + i + 1) * 6, Math.floor(i / 5) % 2 ? '#FFD27A' : '#8CC4F5');
    return s;
  }
  function badge(deg, n, fill) {
    var p = polar(213, deg);
    return '<g class="bdg"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" fill="' + (fill || '#C2410C') + '" stroke="' + INK + '" stroke-width="3"/><text x="' + p[0] + '" y="' + (p[1] + 8) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">' + n + '</text></g>';
  }
  function ring(r, deg, size) { var p = polar(r, deg); return '<circle class="from" cx="' + p[0] + '" cy="' + p[1] + '" r="' + size + '" fill="none" stroke="#D63A3A" stroke-width="6" stroke-dasharray="10 6"/>'; }
  function hands(tot, x) {
    var h = polar(HH, tot / 2), m = polar(MH, tot % 60 * 6);
    return '<line class="hh" x1="200" y1="200" x2="' + h[0] + '" y2="' + h[1] + '" stroke="#D63A3A" stroke-width="15" stroke-linecap="round" ' + x + '/><line class="mh" x1="200" y1="200" x2="' + m[0] + '" y2="' + m[1] + '" stroke="#1E7FD8" stroke-width="9" stroke-linecap="round" ' + x + '/>';
  }
  function svg(tot, o) {
    o = o || {};
    var s = '<circle cx="200" cy="200" r="190" fill="#FFE29A" stroke="#E9A93B" stroke-width="7"/><circle cx="200" cy="200" r="168" fill="#fff" stroke="#E9A93B" stroke-width="3"/>' + (o.under || ''), i, a, b, big;
    for (i = 0; i < 60; i++) { big = i % 5 === 0; a = polar(big ? 146 : 154, i * 6); b = polar(164, i * 6); s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + INK + '" stroke-width="' + (big ? 5 : 2.4) + '"/>'; }
    for (i = 1; i <= 12; i++) { a = polar(119, i * 30); s += '<text x="' + a[0] + '" y="' + (a[1] + 14) + '" text-anchor="middle" font-size="39" font-weight="900" fill="' + INK + '">' + i + '</text>'; }
    if (o.ghost != null) s += hands(o.ghost, 'stroke-dasharray="4 16" opacity=".6"');
    return '<svg class="face" viewBox="-36 -36 472 472" aria-hidden="true">' + s + hands(tot, '') + '<circle cx="200" cy="200" r="12" fill="' + INK + '"/>' + (o.over || '') + '</svg>';
  }
  /* 電子鐘：七段數字 */
  var SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  var BAR = {a: [8, 0, 34, 9], b: [41, 8, 9, 38], c: [41, 54, 9, 38], d: [8, 91, 34, 9], e: [0, 54, 9, 38], f: [0, 8, 9, 38], g: [8, 45.5, 34, 9]};
  function digi(h, m) {
    var one = function (d, x) { return SEG[d].split('').map(function (s) { var b = BAR[s]; return '<rect x="' + (x + b[0]) + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="3"/>'; }).join(''); };
    return '<svg class="dg" viewBox="' + (h > 9 ? '36 0 232' : '58 0 210') + ' 100" aria-hidden="true">' + (h > 9 ? one(1, 0) : '') + one(h % 10, 62) +
      '<rect x="126" y="26" width="11" height="12" rx="3"/><rect x="126" y="62" width="11" height="12" rx="3"/>' + one(Math.floor(m / 10), 152) + one(m % 10, 214) + '</svg>';
  }
  function at(e, el) {
    var r = el.getBoundingClientRect(), k = Math.min(r.width, r.height) / 472, x = (e.clientX - r.left - r.width / 2) / k, y = (e.clientY - r.top - r.height / 2) / k;
    return {a: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, r: Math.sqrt(x * x + y * y)};
  }
  window.ClockFace = {svg: svg, wedge: wedge, cells: cells, badge: badge, ring: ring, digi: digi, at: at, HH: HH, MH: MH};
})();
