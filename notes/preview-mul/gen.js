const {chromium}=require('playwright');
const I={ // 自繪線條圖示
race:'<path d="M6 40h36"/><circle cx="29" cy="9" r="4"/><path d="M14 22l9-6 7 6 7 2M23 16l-3 12 9 5-2 9M20 28l-9 9"/>',
stack:'<rect x="6" y="31" width="17" height="11"/><rect x="25" y="31" width="17" height="11"/><rect x="15" y="19" width="17" height="11"/><rect x="21" y="7" width="17" height="11"/>',
meteor:'<circle cx="17" cy="31" r="11"/><path d="M24 22L42 6M28 28l13-10M19 17l12-11"/><circle cx="14" cy="29" r="2.5"/><circle cx="21" cy="35" r="2"/>',
mole:'<path d="M13 37V23a11 11 0 0122 0v14"/><ellipse cx="24" cy="39" rx="19" ry="5"/><circle cx="20" cy="22" r="1.8"/><circle cx="28" cy="22" r="1.8"/><ellipse cx="24" cy="28" rx="4" ry="3"/>'};
const svg=k=>`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
const G=[['race','賽跑','答對往前跑'],['stack','疊疊樂','答對疊一塊'],['meteor','流星雨','打碎流星'],['mole','打地鼠','敲對的地鼠']];
const medal=(c,t,on)=>`<span class="md ${on?'on':''}"><svg viewBox="0 0 40 40"><path d="M12 2l8 14 8-14" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="20" cy="25" r="12" fill="${c}" stroke="currentColor" stroke-width="3"/></svg>${t}</span>`;
const nums=sel=>[2,3,4,5,6,7,8,9].map(n=>`<b class="n ${sel.includes(n)?'on':''}">${n}</b>`).join('');
const games=extra=>G.map((g,i)=>`<div class="g g${i} ${i==0?'on':''}">${svg(g[0])}<div><strong>${g[1]}</strong><small>${g[2]}</small></div></div>`).join('')+(extra||'');
const sec=(n,t,body,right='')=>`<section class="s${n}"><h2><i>${n}</i>${t}${right}</h2>${body}</section>`;
const body=cls=>`<body class="${cls}"><header><a class="btn">← 回上一頁</a><h1>乘法遊樂場</h1><a class="btn">導覽</a></header><main>
${sec(1,'要練哪個乘法',`<div class="nums">${nums([3])}<span class="btn sm">全選</span></div>`)}
${sec(2,'玩哪一種',`<div class="games">${games()}</div>`)}
${sec(3,'怎麼玩',`<div class="seg"><b class="on">目標模式</b><b>限時模式</b><b>慢慢跑</b></div><div class="seg amt"><b class="on">10 題</b><b>15 題</b><b>20 題</b></div>`)}
<footer><div class="medals">${medal('#C98A4B','90 秒',true)}${medal('#C9D1DA','65 秒',false)}${medal('#F2C230','40 秒',false)}<small>3 的乘法・最快 78 秒<br>下一面：銀牌 <u>?</u></small></div><a class="go">開始</a></footer></main></body>`;
const base=`*{box-sizing:border-box;margin:0;padding:0}body{width:1180px;height:820px;overflow:hidden;font-family:'Noto Sans CJK TC','Noto Sans TC','WenQuanYi Zen Hei',sans-serif;padding:18px 28px;display:flex;flex-direction:column;gap:12px}
header{display:flex;align-items:center;gap:16px}h1{flex:1;font-size:36px;text-align:center}.btn{padding:8px 18px;font-size:20px;font-weight:700}
main{flex:1;display:flex;flex-direction:column;gap:14px}h2{font-size:21px;display:flex;align-items:center;gap:10px;margin-bottom:8px}h2 i{font-style:normal;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:19px}
.nums{display:flex;gap:12px;align-items:center}.n{width:104px;height:70px;display:grid;place-items:center;font-size:36px}.sm{margin-left:auto}
.games{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.g{height:196px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center}.g svg{width:84px;height:84px}.g strong{display:block;font-size:30px}.g small{font-size:18px}
.s3{display:flex;flex-wrap:wrap;gap:0 28px;align-items:center}.s3 h2{width:100%}.seg{display:flex;gap:8px}.seg b{min-width:150px;height:62px;display:grid;place-items:center;font-size:23px}.amt b{min-width:100px}
footer{margin-top:auto;display:flex;align-items:center;gap:24px}.medals{flex:1;display:flex;align-items:center;gap:18px}.md{display:flex;flex-direction:column;align-items:center;font-size:17px;font-weight:700;opacity:.4}.md.on{opacity:1}.md svg{width:52px;height:52px}.medals small{font-size:19px;line-height:1.5;margin-left:8px}u{display:inline-grid;place-items:center;width:28px;height:28px;border:2px solid currentColor;border-radius:50%;text-decoration:none;font-weight:700}
.go{width:320px;height:92px;display:grid;place-items:center;font-size:42px;font-weight:900}`;
const A=`body{background:#E3EDF2 linear-gradient(#D0DEE6 1px,transparent 1px) 0 0/28px 28px;color:#1B2836}
.btn,.n,.g,.seg b,.go{background:#fff;border:3px solid #1B2836;border-radius:16px;box-shadow:4px 4px 0 #1B2836}
h2 i{background:#FFE066;border:2px solid #1B2836}.n.on,.seg b.on,.g.on{background:#FFE066}.go{background:#1B2836;color:#FFE066}.g small,.medals small{color:#4C5D6E}`;
const B=`body{background:#1F4A3D;color:#F6F7EC;border:14px solid #7A5230;padding:8px 18px}
.btn,.n,.g,.seg b{border:3px dashed rgba(246,247,236,.6);border-radius:18px}h2 i{border:2px solid #F6E27A;color:#F6E27A}
.n.on,.seg b.on{background:#F6E27A;color:#20342B;border-style:solid;border-color:#F6E27A}.g.on{border:5px solid #F6E27A;background:rgba(246,226,122,.14);color:#F6E27A}
.go{background:#F6E27A;color:#20342B;border-radius:999px}h1{color:#F6E27A}.g small,.medals small{color:#CFE0D3}.g.on small{color:#F6F7EC}`;
const C=`body{background:linear-gradient(#BFE6FF 0 52%,#A9DB8B 52%);color:#24304A}
.btn{background:#fff;border-radius:999px;box-shadow:0 4px 0 #6B8FB0}section h2{background:#fff;border-radius:999px;display:inline-flex;padding:4px 18px 4px 6px}.s3{display:block}.s3 h2{display:flex;width:max-content}.s3 .seg{display:inline-flex}.s3 .amt{margin-left:28px}
h2 i{background:#FF7A59;color:#fff}.n{background:#fff;border-radius:50% 50% 46% 46%;box-shadow:0 6px 0 #6B8FB0;height:78px;width:96px}.n.on{background:#FF7A59;color:#fff;box-shadow:0 6px 0 #B7462D}
.games{align-items:end}.g{background:#fff;border-radius:110px 110px 24px 24px;box-shadow:0 10px 0 #5E9A48;height:204px}.g1,.g3{height:182px}.g0 svg{color:#E2572F}.g1 svg{color:#2F6FE2}.g2 svg{color:#7A4FD0}.g3 svg{color:#8A5A32}
.g.on{outline:7px solid #FF7A59;background:#FFF1C7}.seg b{background:#fff;border-radius:999px;box-shadow:0 5px 0 #5E9A48}.seg b.on{background:#24304A;color:#fff}
footer{background:#fff;border-radius:28px;padding:10px 16px}.go{background:#FF7A59;color:#fff;border-radius:999px;box-shadow:0 7px 0 #B7462D;height:84px}`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:2});
for(const [n,css,c] of [['A-穩的',A,'a'],['B-黑板',B,'b'],['C-遊樂園',C,'c']]){await p.setContent(`<!DOCTYPE html><meta charset=utf-8><style>${base}${css}</style>${body(c)}`);
console.log(n,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,Math.round(document.querySelector('footer').getBoundingClientRect().bottom)]));
await p.screenshot({path:n+'.png'})}await b.close()})();
