const INK = '#1B2836';
/* 8 位選手：前 4 隻一開始就能選，後 4 隻是隱藏選手。viewBox 0 0 100 100，腳踩在 y=96 */
const MON = [
  {id:'goo', name:'咕嚕', c:'#22C3A6', d:'軟軟的果凍怪', svg:c => `
    <path d="M14 94 Q10 48 50 30 Q90 48 86 94 Q68 88 50 94 Q32 88 14 94 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M28 52 Q36 40 48 37" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M50 30 Q46 18 54 10 Q58 22 50 30 Z" fill="${c}" stroke="${INK}" stroke-width="3"/>
    ${eyes(38, 62, 62, 62, 9)}<path d="M42 78 Q50 85 58 78" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`},
  {id:'horn', name:'角角', c:'#9466EE', d:'大眼睛、閃電角', svg:c => `
    <ellipse cx="36" cy="90" rx="10" ry="6" fill="${c}" stroke="${INK}" stroke-width="3.5"/><ellipse cx="64" cy="90" rx="10" ry="6" fill="${c}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M44 30 L50 6 L56 30 Z" fill="#FFE066" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="58" r="30" fill="${c}" stroke="${INK}" stroke-width="4"/>
    <circle cx="50" cy="54" r="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="54" cy="55" r="6.5" fill="${INK}"/><circle cx="56" cy="52" r="2" fill="#fff"/>
    <path d="M38 76 Q50 72 62 76 L58 80 L54 76 L50 80 L46 76 L42 80 Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`},
  {id:'shadow', name:'影丸', c:'#2B3A55', d:'影子忍者怪', svg:c => `
    <path d="M30 40 L6 30 L12 44 L2 52 L30 50 Z" fill="#E5484D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M26 94 Q20 60 30 38 Q50 14 70 38 Q80 60 74 94 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="28" y="40" width="46" height="14" rx="7" fill="#E5484D" stroke="${INK}" stroke-width="3"/>
    <path d="M36 62 L48 66 L36 68 Z M66 62 L54 66 L66 68 Z" fill="#FFE066" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40 80 L46 77 L50 81 L54 77 L60 80" stroke="#8FA3BF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`},
  {id:'spike', name:'刺刺', c:'#F59E0B', d:'全身是刺的小火球', svg:c => `${spikes('#D97706', 12, 28, 42, 60)}
    <circle cx="50" cy="62" r="30" fill="${c}" stroke="${INK}" stroke-width="4"/>
    ${eyes(40, 58, 60, 58, 7)}<path d="M40 74 Q50 80 60 74" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M54 76 L56 82 L58 75 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`},
  /* 隱藏選手 */
  {id:'cloud', name:'棉棉', c:'#F8FAFC', d:'會飄的雲朵怪', hidden:1, svg:c => `
    <path d="M18 88 Q6 86 8 72 Q8 58 22 58 Q22 38 42 38 Q54 24 68 36 Q86 34 86 54 Q96 60 92 74 Q92 88 78 88 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 96 l4 -8 M50 96 l0 -8 M70 96 l-4 -8" stroke="#7DD3FC" stroke-width="4" stroke-linecap="round"/>
    ${eyes(40, 64, 62, 64, 7)}<ellipse cx="30" cy="74" rx="6" ry="3.5" fill="#FDA4AF"/><ellipse cx="72" cy="74" rx="6" ry="3.5" fill="#FDA4AF"/>
    <path d="M45 76 Q51 81 57 76" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  {id:'robot', name:'鐵罐', c:'#94A3B8', d:'會發光的機器怪', hidden:2, svg:c => `
    <path d="M50 22 L50 10" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="8" r="6" fill="#E5484D" stroke="${INK}" stroke-width="3"/>
    <rect x="34" y="84" width="10" height="12" fill="#64748B" stroke="${INK}" stroke-width="3"/><rect x="56" y="84" width="10" height="12" fill="#64748B" stroke="${INK}" stroke-width="3"/>
    <rect x="20" y="22" width="60" height="64" rx="12" fill="${c}" stroke="${INK}" stroke-width="4"/>
    <rect x="28" y="32" width="44" height="26" rx="8" fill="#1E293B" stroke="${INK}" stroke-width="3"/>
    <circle cx="41" cy="45" r="5" fill="#5EEAD4"/><circle cx="59" cy="45" r="5" fill="#5EEAD4"/>
    <rect x="34" y="66" width="32" height="10" rx="3" fill="#E2E8F0" stroke="${INK}" stroke-width="3"/><path d="M42 66 v10 M50 66 v10 M58 66 v10" stroke="${INK}" stroke-width="2"/>`},
  {id:'ice', name:'冰晶', c:'#7DD3FC', d:'冰做的鑽石怪', hidden:3, svg:c => `
    <path d="M50 8 L84 44 L50 94 L16 44 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M16 44 L84 44 M50 8 L36 44 L50 94 M50 8 L64 44 L50 94" stroke="#E0F2FE" stroke-width="2.5" fill="none" opacity=".9"/>
    <path d="M10 22 l6 6 M8 30 l7 0 M88 20 l-6 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    ${eyes(41, 54, 59, 54, 6.5)}<path d="M44 66 Q50 71 56 66" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  {id:'king', name:'金冠王', c:'#FACC15', d:'戴王冠的咕嚕國王', hidden:4, svg:c => `
    <path d="M14 94 Q10 52 50 36 Q90 52 86 94 Q68 88 50 94 Q32 88 14 94 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 58 Q38 46 50 43" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
    <path d="M30 38 L28 14 L40 26 L50 8 L60 26 L72 14 L70 38 Z" fill="#F59E0B" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="28" r="4" fill="#E5484D" stroke="${INK}" stroke-width="2"/>
    ${eyes(38, 66, 62, 66, 8.5)}<path d="M40 80 Q50 88 60 80" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`},
];
function eyes(x1, y1, x2, y2, r){ const e = (x, y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x + r * .35}" cy="${y + 1}" r="${(r * .45).toFixed(1)}" fill="${INK}"/>`; return e(x1, y1) + e(x2, y2); }
function spikes(fill, n, r1, r2, cy){
  let s = '';
  for (let i = 0; i < n; i++){ const a = Math.PI * (1.05 + i / (n - 1) * .9) - Math.PI / 2, w = .17;
    const p = (r, t) => `${(50 + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`;
    s += `<path d="M${p(r1, a - w)} L${p(r2, a)} L${p(r1, a + w)} Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; }
  return s;
}
/* ---------- 獎牌造型（老師 2026-12-08）：用哪隻選手跑出獎牌的秒數，就打開那隻選手那一級的造型
   lv 0＝原本、1＝銅（銅色＋運動頭帶＋腳邊煙塵）、2＝銀（銀色＋再加球鞋＋速度線）、3＝金（金色＋自己的球具＋星星尾巴）
   每一級都留著前一級的東西；造型只改樣子，跑步速度全部一樣 */
module.exports={MON,INK}
