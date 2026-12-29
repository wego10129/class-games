// 時鐘操作板＋過了多久 預覽圖（2026-12-29，給老師看版面用，不是正式程式）。
// 用法：node gen.js <Bpmf Zihi 字型.ttf> <輸出資料夾>
const path = require('path'), L = require('../../checks/lib');
const K = '#1B2836', RED = '#E5484D', BLUE = '#1E7FD8';
// 破音字：這個字用第幾個讀音（bpmfvs 讀音表，從 0 算）
const V = JSON.parse(process.env.ZYV || '{"數":1,"一":2}');
const z = s => s.replace(/[㐀-鿿]/g, c => V[c] ? c + String.fromCodePoint(0xE01E0 + V[c]) : c);
const P = (r, d) => [r * Math.sin(d * Math.PI / 180), -r * Math.cos(d * Math.PI / 180)].map(x => +x.toFixed(2));
const wedge = (r0, r1, a, b, f, o) => { const [x1, y1] = P(r1, a), [x2, y2] = P(r1, b), [x3, y3] = P(r0, b), [x4, y4] = P(r0, a), g = b - a > 180 ? 1 : 0; return `<path d="M${x1} ${y1}A${r1} ${r1} 0 ${g} 1 ${x2} ${y2}L${x3} ${y3}A${r0} ${r0} 0 ${g} 0 ${x4} ${y4}Z" fill="${f}" opacity="${o || 1}" stroke="#fff" stroke-width="1"/>`; };
function clock(h, m, under, over){
  const ha = h % 12 * 30 + m / 2, ma = m * 6; let t = '';
  for (let i = 0; i < 60; i++){ const b = i % 5 === 0, [x, y] = P(94, i * 6), [u, v] = P(b ? 84 : 89, i * 6); t += `<path d="M${x} ${y}L${u} ${v}" stroke="${K}" stroke-width="${b ? 3 : 1.4}"/>`; }
  for (let i = 1; i <= 12; i++){ const [x, y] = P(71, i * 30); t += `<text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="18" font-weight="900" fill="${K}">${i}</text>`; }
  const hand = (a, l, w, c) => { const [x, y] = P(l, a), [u, v] = P(-12, a); return `<path d="M${u} ${v}L${x} ${y}" stroke="${K}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="M${u} ${v}L${x} ${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  return `<svg class="clk" viewBox="-118 -118 236 236"><circle r="98" fill="#fff" stroke="${K}" stroke-width="5"/>${under || ''}${t}${hand(ha, 46, 8, RED)}${hand(ma, 76, 6, BLUE)}<circle r="6" fill="${K}"/>${over || ''}</svg>`;
}
const badge = (r, a, n, c) => { const [x, y] = P(r, a); return `<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="${K}" stroke-width="2.5"/><text x="${x}" y="${y + 5.5}" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">${n}</text>`; };
const small = (n, f) => [...Array(n).keys()].map(i => wedge(79, 96, i * 6, i * 6 + 6, f(i))).join('');
const top = (t, extra) => `<div class="top"><h1>${t}</h1><i></i>${extra || ''}<span class="b">導覽</span><span class="b">← 回到上一頁</span></div>`;
const N = x => `<b class="n">${x}</b>`;
const S = {
  '1-時鐘操作板': `${top('時鐘操作板')}<div class="g2"><div class="card c">${clock(8, 13, wedge(0, 58, 240, 270, '#FFD9D9') + small(13, i => i < 10 ? (i < 5 ? '#8CC4F5' : '#BFE0FB') : '#FFC93C'), badge(108, 15, 5, BLUE) + badge(108, 45, 10, BLUE) + badge(108, 78, 13, '#D98200'))}</div>
   <div class="col"><div class="card big">${N(8)} 時 ${N(13)} 分<small>分針從 ${N(12)} 走了 ${N(13)} 小格</small></div>
   <div class="card pad"><p>分針往前走</p><div class="row"><span class="b y">${N(1)} 小格</span><span class="b y">${N(1)} 大格</span><span class="b y">${N(1)} 圈</span></div><div class="row"><span class="b">退回 ${N(1)} 小格</span><span class="b">回到整點</span></div></div>
   <div class="card pad"><p>打開看看</p><div class="row"><span class="b on">數小格</span><span class="b on">${N(8)} 點多在哪裡</span><span class="b">電子鐘</span></div></div></div></div>`,
  '2-過了幾小時': `${top('過了多久', `<span class="hud">${N(2)} ／ ${N(6)}</span>`)}<div class="card q">運動會上午 ${N(9)} 時開始，中午 ${N(12)} 時結束，過了幾小時？</div><div class="g3"><div class="card c"><em>開始</em>${clock(9, 0)}<span class="cap">上午 ${N(9)} 時</span></div>
   <div class="card c act"><em class="o">撥到 ${N(12)} 時</em>${clock(11, 0, wedge(0, 62, 270, 300, '#FFC9A3') + wedge(0, 62, 300, 330, '#FFE0A3') + wedge(0, 62, 330, 360, '#F1F4F7'))}<span class="cap">走過的大格會塗色</span></div>
   <div class="col"><div class="card pad"><p>時針往前走</p><div class="row"><span class="b y w">${N(1)} 大格</span></div><div class="row"><span class="b w">退回 ${N(1)} 大格</span></div></div><div class="card pad"><p>過了幾小時？</p><div class="row"><span class="box">?</span> 小時</div></div></div></div><div class="foot"><span class="b go">擺好了</span></div>`,
  '3-數錯時的提示': `${top('過了多久', `<span class="hud">${N(2)} ／ ${N(6)}</span>`)}<div class="card q">運動會上午 ${N(9)} 時開始，中午 ${N(12)} 時結束，過了幾小時？</div><div class="g3"><div class="card c"><em>開始</em>${clock(9, 0)}<span class="cap">上午 ${N(9)} 時</span></div>
   <div class="card c act"><em class="o">結束</em>${clock(12, 0, wedge(0, 62, 270, 300, '#FFC9A3') + wedge(0, 62, 300, 330, '#FFE0A3') + wedge(0, 62, 330, 360, '#FFC9A3'), badge(108, 285, 1, '#D9622B') + badge(108, 315, 2, '#D98200') + badge(108, 345, 3, '#D9622B') + `<circle cx="-71" cy="0" r="14" fill="none" stroke="${RED}" stroke-width="3.5" stroke-dasharray="6 4"/>`)}<span class="cap">跟著數：1、2、3</span></div>
   <div class="col"><div class="card pad"><p>過了幾小時？</p><div class="row"><span class="box bad">4</span> 小時</div></div><div class="card pad hint">${N(9)} 是起點，先不數。<br>數一數，走了幾大格？</div></div></div><div class="foot"><span class="b go">再答一次</span></div>`
};
const CSS = f => `@font-face{font-family:Z;src:url(data:font/ttf;base64,${f})}*{box-sizing:border-box;min-width:0}body{margin:0;width:1180px;height:734px;padding:14px 22px;background:#CFEBFA;color:${K};font:400 25px/1.45 Z;display:flex;flex-direction:column;gap:14px}
.top{display:flex;gap:12px;align-items:center}.top i{flex:1}h1{margin:0;font-size:34px;font-weight:400;background:#FFE066;border:4px solid;border-radius:16px;padding:2px 18px;box-shadow:4px 4px 0 ${K}}
.b{background:#fff;border:3px solid ${K};border-radius:14px;box-shadow:3px 4px 0 ${K};min-height:56px;padding:4px 14px;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-size:23px;white-space:nowrap}.y{background:#FFE066}.on{background:#D7F2C8}.w{width:100%}
.n{font:900 1.12em/1 "DejaVu Sans",sans-serif;margin:0 .1em}.hud{background:${K};color:#fff;border-radius:12px;padding:4px 16px}
.card{background:#fff;border:4px solid ${K};border-radius:20px;box-shadow:4px 5px 0 ${K}}.c{display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative}.pad{padding:12px 16px}.pad p{margin:0 0 8px}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.col{display:flex;flex-direction:column;gap:14px;justify-content:center}
.g2{flex:1;min-height:0;display:grid;grid-template-columns:1.35fr 1fr;gap:18px}.g3{flex:1;min-height:0;display:grid;grid-template-columns:.8fr 1.25fr .85fr;gap:16px}.g2 .clk{width:600px;height:600px}.g3 .clk{width:100%;height:auto;max-height:380px}
.big{text-align:center;font-size:46px;padding:12px}.big small{display:block;font-size:25px}.q{padding:10px 18px;font-size:27px;text-align:center}em{font-style:normal;background:#E3EDF2;border-radius:10px;padding:2px 14px;margin-top:6px}em.o{background:#FFE0A3}.act{outline:6px solid #FFB800}.cap{padding-bottom:6px}
.box{width:80px;height:72px;border:4px solid ${BLUE};border-radius:14px;background:#EAF4FF;display:grid;place-items:center;font:900 40px "DejaVu Sans"}.bad{border-color:${RED};background:#FFE3E3}.hint{background:#FFF1C7;border-color:#E9A93B}.foot{text-align:center}.go{background:${RED};color:#fff;font-size:30px;min-width:260px;min-height:64px}`;
(async () => { const [ttf, out] = process.argv.slice(2), f = require('fs').readFileSync(ttf).toString('base64'), b = await L.launch();
  await Promise.all(Object.keys(S).map(async k => { const p = await b.newPage({viewport: {width: 1180, height: 734}, deviceScaleFactor: 2}); await p.setContent(`<style>${CSS(f)}</style>${S[k].replace(/>[^<]+/g, z)}`); await p.evaluate(() => document.fonts.ready); const o = await p.evaluate(() => document.documentElement.scrollHeight + ',' + document.documentElement.scrollWidth); console.log(k, o); await p.screenshot({path: path.join(out, k + '.png')}); }));
  await b.close(); })();
