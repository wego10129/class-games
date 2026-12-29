// 同積煙火＋我來考呆呆熊 預覽圖（2026-12-29，給老師看版面用，不是正式程式）。直接在現有頁面上換內容，風格才會一致。
// 用法：node gen.js <Bpmf Zihi 字型.ttf> <輸出資料夾>
const path = require('path'), L = require('../../checks/lib'), PL = require('../../checks/play');
const [ttf, out] = process.argv.slice(2), K = '#1B2836';
/* 破音字：詞先比對，數字＝第幾個讀音（bpmfvs 讀音表，從 0 算） */
const W = {'數一數': [1, 2, 1], '一樣': [1, 0], '一起': [2, 0], '一朵': [2, 0], '一張': [2, 0], '撥一撥': [0, 2, 0], '下一題': [0, 2, 0], '個': [1]};
const z = s => { let r = ''; for (let i = 0; i < s.length;){ const w = Object.keys(W).find(k => s.startsWith(k, i)); if (w){ [...w].forEach((c, j) => r += c + (W[w][j] ? String.fromCodePoint(0xE01E0 + W[w][j]) : '')); i += w.length; } else r += s[i++]; } return r; };
const T = s => `<span class="tx"><span class="zyt">${z(s).replace(/\{([^}]+)\}/g, '</span><b class="n">$1</b><span class="zyt">')}</span></span>`;
const S = `stroke="${K}" stroke-width="4" stroke-linejoin="round"`;
const COL = ['#FFD54A', '#FF8A70', '#7FD6FF', '#A8E07A', '#FFB3D9', '#C9B0FF', '#FFC27A', '#8CE8D0'];
/* 一朵煙火：a×b＝b 堆、每堆 a 顆 */
function burst(a, b, x, y, R){
  let s = `<g transform="translate(${x} ${y})">`;
  for (let i = 0; i < b; i++){
    const t = (i / b) * 2 * Math.PI - Math.PI / 2 + (b === 2 ? Math.PI / 2 : 0), rc = b === 2 ? R * .52 : R * .7, cx = rc * Math.cos(t), cy = rc * Math.sin(t), c = COL[i % 8], rr = a <= 2 ? R * .2 : a <= 4 ? R * .25 : R * .4;
    s += `<path d="M0 0L${cx} ${cy}" stroke="${c}" stroke-width="3" opacity=".45"/><circle cx="${cx}" cy="${cy}" r="${rr}" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="2.5" stroke-dasharray="5 5"/>`;
    for (let j = 0; j < a; j++){ const u = (j / a) * 2 * Math.PI + t, q = rr * (a <= 2 ? .5 : .62); s += `<circle cx="${cx + q * Math.cos(u)}" cy="${cy + q * Math.sin(u)}" r="${R * .068}" fill="${c}" stroke="#fff" stroke-width="2"/>`; }
  }
  return s + '</g>';
}
const stars = '<g fill="#fff">' + [[40,60],[130,120],[230,40],[330,95],[470,38],[560,130],[640,60],[700,150],[90,230],[660,250],[20,170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" opacity=".7"/>`).join('') + '</g>';
const hill = '<path d="M0 500Q180 440 370 480T740 460V600H0Z" fill="#234A3C"/>';
const sky = '<defs><linearGradient id="nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D2454"/><stop offset="1" stop-color="#4B3F85"/></linearGradient></defs><rect width="740" height="600" fill="url(#nk)"/>' + stars + hill;
const tube = (x, t, on) => `<g transform="translate(${x} 430)">${on ? `<path d="M-20 0L0 -42L20 0Z" fill="#E5484D" ${S}/>` : ''}<rect x="-62" y="0" width="124" height="96" rx="12" fill="${on ? '#FFE066' : 'rgba(255,255,255,.14)'}" stroke="${on ? K : '#fff'}" stroke-width="4" ${on ? '' : 'stroke-dasharray="10 8"'}/><text y="62" text-anchor="middle" font-size="40" font-weight="900" fill="${on ? K : '#fff'}">${on ? t : '?'}</text></g>`;
const CSS = `.g .pic{height:206px}.games{grid-template-columns:repeat(5,1fr)!important;gap:13px!important}.g strong{font-size:27px!important}
.play.fx{grid-template-columns:minmax(0,1fr) 400px;grid-template-areas:'s q' 's k'}.fx .scene text{font-family:var(--num)}.cards{grid-area:k;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cd1{height:74px;border:4px solid ${K};border-radius:16px;background:#fff;box-shadow:4px 5px 0 ${K};font:900 36px var(--num);display:grid;place-items:center}.cd1.used{opacity:.28;box-shadow:none}.cd1.bad{background:#FFE3E3;border-color:#E5484D}
.goal{display:flex;align-items:center;justify-content:center;gap:12px;font-size:28px}.goal b.t{font:900 60px var(--num);background:#FFE066;border:4px solid ${K};border-radius:18px;padding:0 20px;line-height:1.3}
.tx{white-space:nowrap}.cards .b[disabled]{background:#EEC9C9;color:#8A5B5B}.cd1.used{background:#E9F2E4;opacity:.6!important}.same{font-size:29px;text-align:center;line-height:1.7}.say3{display:grid;gap:10px}.say3 div{background:#F3F6FF;border:3px solid ${K};border-radius:14px;padding:4px 12px;font-size:25px;display:flex;justify-content:space-between;align-items:center}.say3 b{font-family:var(--num);font-size:30px}`;
const pal = '<div class="me" style="width:112px;left:14px;bottom:8px" data-pal></div>';
const PARK = {
  '1-選單多一張同積煙火': pg => pg.evaluate(o => {
    document.querySelectorAll('.g').forEach(e => e.setAttribute('aria-pressed', 'false'));
    document.querySelector('#games').insertAdjacentHTML('beforeend', `<button class="g" aria-pressed="true"><svg class="pic" viewBox="0 0 220 240" preserveAspectRatio="xMidYMid slice">${o.pic}</svg><strong>${o.a}</strong><small>${o.b}</small></button>`);
    document.querySelector('.panel').innerHTML = `<div class="r"><span class="lb">${o.c}</span><button class="b" aria-pressed="true">${o.d}</button><button class="b">${o.e}</button></div><div class="r"><span class="lb"></span><span style="font-size:21px;color:#4C5D6E">${o.f}</span></div><button class="b go" style="grid-row:1/3">${o.g}</button>`;
  }, {pic: `<rect width="220" height="240" fill="#2A2C66"/>${burst(2, 4, 62, 72, 54)}${burst(4, 2, 156, 100, 58)}<path d="M0 214Q110 190 220 210V240H0Z" fill="#234A3C"/><g font-family="Arial" font-weight="900" font-size="25" text-anchor="middle"><rect x="18" y="172" width="80" height="40" rx="10" fill="#fff" ${S}/><text x="58" y="201">2×4</text><rect x="120" y="172" width="80" height="40" rx="10" fill="#FFE066" ${S}/><text x="160" y="201">4×2</text></g>`,
    a: T('同積煙火'), b: T('找答案一樣的'), c: T('用哪些乘法'), d: T('{2、4、5、8}'), e: T('加上 {3、6、9}'), f: T('{6} 題，不計時，慢慢玩'), g: T('開始')}),
  '2-找出答案一樣的卡片': pg => play(pg, {hud: '2 ／ 6', quit: true,
    scene: `<svg class="back" viewBox="0 0 740 600" preserveAspectRatio="xMidYMid slice">${sky}<circle cx="370" cy="190" r="104" fill="#FFF3C4" ${S}/><text x="370" y="232" text-anchor="middle" font-size="118" font-weight="900" fill="${K}">16</text>${tube(260, '2×8', 1)}${tube(420, '8×2', 1)}${tube(580, '', 0)}</svg>${pal}`,
    q: `<div class="goal">${T('哪些是')}<b class="t">16</b></div><div class="fb on">${T('{5} 有 {4} 個，再數一數')}</div>`,
    k: [['2×8', 'used'], ['4×4', ''], ['5×4', 'bad'], ['8×2', 'used'], ['4×5', ''], ['2×5', '']].map(([t, c]) => `<div class="cd1 ${c}">${t}</div>`).join('') + `<button class="b">${T('看提示')}</button><button class="b go" style="min-height:62px;font-size:28px;min-width:0" disabled>${T('放煙火')}</button>`}),
  '3-放煙火看見一樣多': pg => play(pg, {hud: '2 ／ 6', quit: true,
    scene: `<svg class="back" viewBox="0 0 740 600" preserveAspectRatio="xMidYMid slice">${sky}${burst(2, 8, 160, 165, 138)}${burst(8, 2, 548, 175, 156)}${burst(4, 4, 370, 372, 128)}<g font-size="34" font-weight="900" text-anchor="middle">${[[160, 335, '2×8'], [548, 292, '8×2'], [370, 545, '4×4']].map(([x, y, t]) => `<rect x="${x - 54}" y="${y - 33}" width="108" height="46" rx="12" fill="#FFE066" ${S}/><text x="${x}" y="${y + 2}">${t}</text>`).join('')}</g></svg>${pal}`,
    q: `<div class="same">${T('三朵煙火，都是')} <b class="n" style="font-size:52px">16</b> ${T('顆')}</div><div class="say3">${[['2×8', '{2} 有 {8} 個'], ['8×2', '{8} 有 {2} 個'], ['4×4', '{4} 有 {4} 個']].map(([a, b]) => `<div><b>${a}</b>${T(b)}</div>`).join('')}</div>`,
    k: `<button class="b go" style="grid-column:1/3">${T('下一題')} →</button>`})
};
async function play(pg, o){
  await pg.evaluate(o => { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === 'playScr'));
    document.querySelector('#tGame').innerHTML = o.t; document.querySelector('#dots').innerHTML = ''; document.querySelector('#hud').textContent = o.hud; document.querySelector('#pauseBtn').hidden = true; document.querySelector('#quitBtn').innerHTML = o.b;
    const p = document.querySelector('.play'); p.className = 'play fx'; p.innerHTML = `<div class="scene">${o.scene}</div><div class="q">${o.q}</div><div class="cards">${o.k}</div>`;
    document.querySelectorAll('[data-pal]').forEach(e => { e.innerHTML = '<svg class="pal" viewBox="0 0 120 124">' + window.Pals.inner('pop', 'happy') + '</svg>'; });
  }, Object.assign(o, {t: T('同積煙火'), b: '← ' + T('回到關卡選單')}));
}
const BCSS = `.bx{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 560px;gap:24px;align-items:center}.bx .face{width:560px;height:560px}.col{display:grid;gap:16px}.bigq{font-size:31px;line-height:1.6;text-align:center}.bear img{width:120px!important}.say{font-size:38px!important}.see1{font-size:44px;font-weight:900;text-align:center}
.jb{height:92px}.jb{font-size:33px!important}.jb .tx{white-space:nowrap}.st2{display:flex;gap:10px;justify-content:center}.foot{text-align:center}.foot .btn{min-width:300px}`;
const CHECK = {
  '4-我來撥鐘考呆呆熊': {tot: 210, st: 0, col: `<div class="card bigq">${T('撥一撥，考考呆呆熊')}</div><div class="card bear"><img src="assets/icons/bear.svg"><div class="say">${T('考我吧！')}</div></div><div class="foot"><span class="btn go">${T('考呆呆熊')}</span></div>`},
  '5-熊回答我來判斷': {tot: 210, st: 1, col: `<div class="card bear"><img src="assets/icons/bear.svg"><div class="say">{H} </div></div><div class="card bigq">${T('呆呆熊答對了嗎？')}</div><div class="jbtns"><span class="jb y">${T('對')}</span><span class="jb n">${T('錯，我來改')}</span></div>`.replace('{H} ', T('{4} 時 {30} 分'))}
};
(async () => { const sv = await PL.serve(), b = await L.launch(), font = `@font-face{font-family:'PV';src:url(/__f.ttf)}.zyt{font-family:'PV'!important}`;
  const open = async (u, css) => { const pg = await b.newPage({viewport: {width: 1180, height: 734}, deviceScaleFactor: 2}); await pg.route('**/__f.ttf', r => r.fulfill({path: ttf, contentType: 'font/ttf'})); await pg.addInitScript(() => localStorage.setItem('tour.seen', '{"mulpark":1,"timecheck":1}')); await pg.goto(sv.url + u); await pg.addStyleTag({content: font + css}); return pg; };
  const shot = async (pg, k) => { await pg.evaluate(() => document.fonts.load("20px 'PV'", '煙')); await pg.waitForTimeout(400); console.log(k, await pg.evaluate(() => { const s = document.querySelector('.screen.show'); return s.scrollHeight + '/' + innerHeight + ' ' + s.scrollWidth + '/' + innerWidth; })); await pg.screenshot({path: path.join(out, k + '.png')}); await pg.close(); };
  await Promise.all([...Object.keys(PARK).map(async k => { const pg = await open('mul-park.html', CSS); await PARK[k](pg); await shot(pg, k); }),
    ...Object.keys(CHECK).map(async k => { const c = CHECK[k], pg = await open('time-check.html', BCSS); await pg.addScriptTag({url: sv.url + 'clock-face.js'});
      await pg.evaluate(o => { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === 'playScr')); document.querySelectorAll('body > div').forEach(e => { if (getComputedStyle(e).position === 'fixed') e.remove(); });
        document.querySelector('#playScr').innerHTML = `<div class="top"><h1>${o.h}</h1><span class="pill">${o.l}</span><span class="pill" style="background:#fff">2 ／ 5</span><span class="small">← ${o.b}</span></div><div class="bx"><div class="col">${o.col}</div>${ClockFace.svg(o.tot)}</div>`; },
        {h: T('我來考呆呆熊'), l: T('新手'), b: T('回到關卡選單'), col: c.col, tot: c.tot}); await shot(pg, k); })]);
  await b.close(); sv.close(); })();
