/* 乘法遊樂場的夥伴（2026-12-29，自己設計的 6 隻，主題是遊樂場裡看得到的東西；一般 <script src> 載入）
   Pals.list            [{id, name}]
   Pals.svg(id, mood)   角色圖；mood：'n' 平常、'happy' 開心、'oops' 答錯
   Pals.inner(id, mood) 只有裡面的圖形，放進別的 SVG 用。畫布 120×120，腳踩在 y=114，臉朝右 */
(function () {
  var K = '#1B2836', S = 'stroke="' + K + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  function p(d, f, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + K + '" stroke-width="' + (w || 4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function c(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + K + '" stroke-width="' + (w || 4) + '"/>'; }
  function shine(d, w) { return '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="' + (w || 5) + '" stroke-linecap="round" opacity=".75"/>'; }
  function foot(x, y, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="10" ry="6" fill="' + f + '" ' + S + '/>'; }
  /* 一隻眼睛：平常看右邊；開心瞇成彎彎的；答錯睜大、眼珠變小 */
  function eye(x, y, r, m) {
    if (m === 'happy') return p('M' + (x - r) + ' ' + (y + 2) + ' Q' + x + ' ' + (y - r * 1.3) + ' ' + (x + r) + ' ' + (y + 2), 'none', 4);
    var q = m === 'oops' ? r * .32 : r * .55, dx = m === 'oops' ? 0 : r * .3;
    return c(x, y, r, '#fff', 3) + '<circle cx="' + (x + dx) + '" cy="' + (y + 1) + '" r="' + q + '" fill="' + K + '"/>' +
      (m === 'oops' ? '' : '<circle cx="' + (x + dx + r * .18) + '" cy="' + (y - r * .2) + '" r="' + r * .18 + '" fill="#fff"/>');
  }
  function mouth(x, y, w, m) {
    if (m === 'happy') return '<path d="M' + (x - w) + ' ' + y + ' Q' + x + ' ' + (y + w * 2) + ' ' + (x + w) + ' ' + y + ' Z" fill="#B3263A" ' + S.replace('"4"', '"3"') + '/>';
    if (m === 'oops') return '<ellipse cx="' + x + '" cy="' + (y + 3) + '" rx="' + w * .45 + '" ry="' + w * .55 + '" fill="#7A1F33" ' + S.replace('"4"', '"3"') + '/>';
    return p('M' + (x - w) + ' ' + y + ' Q' + x + ' ' + (y + w) + ' ' + (x + w) + ' ' + y, 'none', 3.5);
  }
  function cheeks(x1, x2, y) { return '<g fill="#FF8FA8" opacity=".85"><ellipse cx="' + x1 + '" cy="' + y + '" rx="5" ry="3.2"/><ellipse cx="' + x2 + '" cy="' + y + '" rx="5" ry="3.2"/></g>'; }
  function face(x, y, gap, r, m) { return eye(x - gap, y, r, m) + eye(x + gap, y, r, m) + cheeks(x - gap - r * .9, x + gap + r * .9, y + r + 4) + mouth(x, y + r + 3, r * .9, m); }

  function corn(x, y, r, a) {   /* 一顆爆開的爆米花 */
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (a || 0) + ') scale(' + r / 12 + ')">' +
      p('M-10 6 Q-17 -1 -9 -6 Q-8 -14 0 -11 Q9 -15 11 -6 Q17 1 9 7 Q4 13 -2 9 Q-8 12 -10 6 Z', '#FFF6D6', 3.4) +
      '<path d="M-4 1 Q0 -4 5 0" stroke="#F2B84B" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>';
  }
  function ball(x, y, a, b) { return c(x, y, 8, a, 3) + '<path d="M' + (x - 7) + ' ' + y + ' Q' + x + ' ' + (y - 5) + ' ' + (x + 7) + ' ' + y + '" stroke="' + b + '" stroke-width="3.5" fill="none"/>'; }

  var L = [
    {id: 'pop', name: '爆爆', d: function (m) {   /* 爆米花桶 */
      return foot(46, 109, '#C7313F') + foot(76, 109, '#C7313F') +
        corn(22, 18, 8, -20) + corn(100, 24, 7, 30) +
        corn(38, 42, 13, 10) + corn(84, 42, 13, -14) + corn(50, 29, 13, -8) + corn(72, 28, 14, 20) + corn(61, 42, 15, 0) +
        p('M26 50 L96 50 L87 106 L35 106 Z', '#fff') +
        '<path d="M37 50 L49 50 L52 106 L44 106 Z M61 50 L73 50 L70 106 L59 106 Z M85 50 L95 50 L87 106 L78 106 Z" fill="#E5484D"/>' +
        '<ellipse cx="61" cy="78" rx="27" ry="19" fill="#FFF6D6" ' + S.replace('"4"', '"3"') + '/>' +
        p('M26 50 L96 50 L87 106 L35 106 Z') + p('M22 50 Q28 58 35 50 Q43 58 50 50 Q57 58 64 50 Q72 58 79 50 Q86 58 100 50', '#FFC93C', 3.5) +
        face(62, 74, 10, 7, m);
    }},
    {id: 'snail', name: '捲捲', d: function (m) {   /* 棒棒糖蝸牛 */
      return p('M8 110 Q18 96 34 98 L72 98 Q80 92 82 74 Q84 58 98 58 Q114 60 112 80 Q110 104 92 110 Q50 116 8 110 Z', '#FFD25E') +
        p('M92 60 L88 38') + p('M106 61 L110 40') + c(88, 34, 5, '#FF7AA8', 3) + c(110, 36, 5, '#FF7AA8', 3) +
        c(44, 66, 36, '#FF7AA8') +
        '<path d="M44 66 m0 0 a7 7 0 0 1 14 0 a14 14 0 0 1 -28 0 a21 21 0 0 1 42 0 a28 28 0 0 1 -53 13" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' +
        shine('M20 50 Q26 39 37 36', 4) + c(44, 66, 36, 'none') +
        eye(92, 76, 6, m) + eye(105, 76, 6, m) + cheeks(87, 109, 87) + mouth(99, 87, 6, m);
    }},
    {id: 'dino', name: '旗旗', d: function (m) {   /* 背上長彩旗的小恐龍 */
      var f = [[48, 26, '#E5484D', -28], [37, 44, '#FFC93C', -46], [28, 63, '#3B8BEA', -58], [16, 80, '#A56BEA', -50]].map(function (a) {
        return '<g transform="translate(' + a[0] + ' ' + a[1] + ') rotate(' + a[3] + ')">' + p('M-9 3 L0 -17 L9 3 Z', a[2], 3.5) + '</g>'; }).join('');
      return f + p('M4 92 Q22 96 30 76 Q32 52 46 44 Q38 16 66 12 Q104 10 110 34 Q112 54 84 58 Q88 78 84 98 L84 110 L68 110 L66 102 L50 102 L48 110 L32 110 L32 104 Q12 106 4 92 Z', '#4CC38A') +
        '<path d="M62 60 Q76 64 78 78 Q78 94 66 98 Q52 92 54 76 Q56 64 62 60 Z" fill="#D9F7C9"/>' + p('M56 77 L77 77 M56 87 L75 87', 'none', 2.5) +
        p('M82 68 Q94 66 96 74', 'none', 5) + shine('M52 30 Q55 21 64 19', 4) +
        eye(74, 28, 8, m) + eye(94, 28, 7, m) + cheeks(66, 101, 41) + mouth(86, 40, 8, m) + (m === 'oops' ? '' : p('M88 46 L91 52 L95 45', '#fff', 2.5));
    }},
    {id: 'jelly', name: '飄飄', d: function (m) {   /* 熱氣球水母 */
      return '<g fill="none" stroke-linecap="round">' + [['M36 70 Q28 84 37 94 Q44 104 34 113', '#FF7AA8'], ['M52 74 Q46 88 54 98 Q59 106 52 114', '#FFC93C'], ['M68 74 Q74 88 66 98 Q61 106 68 114', '#5EC8F2'], ['M84 70 Q92 84 83 94 Q76 104 86 113', '#7ED957']].map(function (a) {
        return '<path d="' + a[0] + '" stroke="' + K + '" stroke-width="11"/><path d="' + a[0] + '" stroke="' + a[1] + '" stroke-width="5"/>'; }).join('') + '</g>' +
        p('M12 58 Q8 8 60 6 Q112 8 108 58 Q100 78 84 68 Q72 82 60 70 Q48 82 36 68 Q20 78 12 58 Z', '#5EC8F2') +
        '<path d="M60 8 Q30 24 36 66 Q26 74 14 62 Q8 12 60 8 Z" fill="#FF7AA8"/><path d="M60 8 Q90 24 84 66 Q94 74 106 62 Q112 12 60 8 Z" fill="#FFC93C"/>' +
        p('M60 7 Q30 24 36 67 M60 7 Q90 24 84 67', 'none', 3) + p('M12 58 Q8 8 60 6 Q112 8 108 58 Q100 78 84 68 Q72 82 60 70 Q48 82 36 68 Q20 78 12 58 Z') +
        shine('M20 42 Q24 26 36 18') + c(60, 6, 4, '#FFE066', 3) + face(61, 42, 12, 8.5, m);
    }},
    {id: 'octo', name: '丟丟', d: function (m) {   /* 會丟球的章魚 */
      return ball(16, 40, '#FFC93C', '#fff') + ball(60, 8, '#4CC38A', '#fff') + ball(105, 38, '#3B8BEA', '#fff') +
        p('M34 84 Q10 86 13 62 Q18 56 22 62 Q22 74 40 72 Z', '#FF8A3D') + p('M86 84 Q110 86 108 60 Q103 54 99 60 Q98 74 80 72 Z', '#FF8A3D') +
        p('M26 62 Q24 24 60 22 Q96 24 94 62 Q94 80 102 96 Q110 112 96 112 Q86 112 84 100 Q82 114 72 114 Q62 114 60 102 Q58 114 48 114 Q38 114 36 100 Q34 112 24 112 Q10 112 18 96 Q26 80 26 62 Z', '#FF8A3D') +
        '<g fill="#FFD9BD"><circle cx="26" cy="104" r="3"/><circle cx="48" cy="106" r="3"/><circle cx="72" cy="106" r="3"/><circle cx="94" cy="104" r="3"/></g>' +
        '<g fill="#E8641B"><circle cx="42" cy="36" r="4"/><circle cx="54" cy="30" r="3"/><circle cx="80" cy="38" r="4"/></g>' + shine('M34 56 Q35 46 40 42', 4) +
        face(61, 60, 12, 9, m);
    }},
    {id: 'drum', name: '咚咚', d: function (m) {   /* 自己打自己的小鼓 */
      var up = m === 'happy';
      return foot(44, 109, '#2A6BC4') + foot(76, 109, '#2A6BC4') +
        p(up ? 'M20 62 L10 26' : 'M20 66 L34 24', 'none', 5) + c(up ? 10 : 35, up ? 22 : 20, 7, '#FF7AA8', 3.5) +
        p(up ? 'M100 62 L110 26' : 'M100 66 L88 20', 'none', 5) + c(up ? 110 : 87, up ? 22 : 15, 7, '#FFC93C', 3.5) +
        p('M22 44 L22 92 Q22 108 60 108 Q98 108 98 92 L98 44 Z', '#3B8BEA') +
        '<path d="M24 90 L36 104 L48 92 L60 106 L72 92 L84 104 L96 90" fill="none" stroke="#FFE066" stroke-width="4" stroke-linejoin="round"/>' +
        p('M22 86 Q22 100 60 100 Q98 100 98 86', 'none', 0.01) +
        '<ellipse cx="60" cy="44" rx="38" ry="13" fill="#FFF6D6" ' + S + '/><ellipse cx="60" cy="44" rx="27" ry="7.5" fill="none" stroke="#E7C98A" stroke-width="3"/>' +
        c(17, 68, 7, '#3B8BEA', 3.5) + c(103, 68, 7, '#3B8BEA', 3.5) + shine('M31 64 L31 80', 4) + face(61, 70, 12, 8, m);
    }}
  ];
  function get(id) { return L.filter(function (x) { return x.id === id; })[0] || L[0]; }
  function inner(id, m) { return get(id).d(m || 'n'); }
  window.Pals = {list: L.map(function (x) { return {id: x.id, name: x.name}; }), inner: inner,
    svg: function (id, m) { return '<svg class="pal" viewBox="0 -4 120 124" aria-hidden="true">' + inner(id, m) + '</svg>'; }};
})();
