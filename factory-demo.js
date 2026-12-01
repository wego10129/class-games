/* 工廠的動畫說明（湊十工廠、乘法工廠、除法工廠共用）
   網址加 ?demo=1：用遊戲本身的畫面，手指一步一步示範，左下字幕有注音，一直重播。
   畫面蓋一層透明的板子，看的人點了不會亂掉。各工廠的 QR 頁（*-qr.html）嵌進來播放。

   用法（在工廠頁的程式裡）：
   FactoryDemo({
     name: '除法工廠', LV, T,                         // T：把字變成有注音的 HTML
     draw: {cv, ctx, color: () => color, grow, stroke: () => { strokes++; ... }},
     stopDrawTimer, reset: () => { ... 回到開始畫面 ... },
     play: async h => { ... 這一級的玩法 ... },        // h.tap(el)、h.say(字, 毫秒)、h.wait(毫秒)
     finish: () => { ... 打開完成視窗 ... },
   });
   字幕用到的字，要先加進那一頁的 ZY／WORDS（注音字型只放用到的字）。 */
(function(){
  var CSS = '.demo-block{position:fixed;inset:0;z-index:9000;cursor:default}' +
    '.demo-cap{position:fixed;left:2vmin;bottom:7vmin;z-index:9002;max-width:min(38vw,460px);background:#fffbe6;border:4px solid #3b2f2a;border-radius:14px 18px 12px 16px;' +
    'box-shadow:0 6px 0 rgba(0,0,0,.25);padding:.25em .9em;font-size:clamp(20px,3.8vmin,34px);text-align:left;pointer-events:none;transition:opacity .25s}' +
    '.demo-cap.hide{opacity:0}.demo-cap.top{bottom:auto;top:12vmin}' +
    '.demo-tag{position:fixed;left:12px;bottom:12px;z-index:9002;background:#3b2f2a;color:#fff;border-radius:10px;padding:2px 10px;font:900 15px sans-serif;pointer-events:none}' +
    '.demo-finger{position:fixed;left:0;top:0;width:64px;height:76px;z-index:9003;pointer-events:none;transition:transform .7s cubic-bezier(.4,.1,.3,1);filter:drop-shadow(2px 4px 3px rgba(0,0,0,.35))}' +
    '.demo-finger.fast{transition-duration:.06s}.demo-finger svg{width:100%;height:100%}' +
    '.demo-finger .ring{position:absolute;left:-2px;top:-11px;width:28px;height:28px;border-radius:50%;border:4px solid #f08a3c;opacity:0}' +
    '.demo-finger.tap .ring{animation:dring .45s ease-out}.demo-finger.tap svg{animation:dpress .3s}' +
    '@keyframes dring{from{opacity:1;transform:scale(.4)}to{opacity:0;transform:scale(1.8)}}' +
    '@keyframes dpress{50%{transform:scale(.86) translate(-3px,-3px)}}' +
    '@media (prefers-reduced-motion:reduce){.demo-finger{transition-duration:.01s}.demo-finger.tap .ring,.demo-finger.tap svg{animation:none}}';
  var HAND = '<span class="ring"></span><svg viewBox="0 0 64 76" aria-hidden="true"><path d="M8 4 C8 0 16 0 16 4 L16 34 L18 22 C18 18 25 18 25 22 L26 34 L28 24 C28 20 35 20 35 24 L36 36 L38 28 C38 24 45 24 45 28 L46 50 C46 64 38 72 26 72 C14 72 8 64 6 54 L1 40 C-1 35 5 32 8 36 Z" fill="#fff" stroke="#3b2f2a" stroke-width="3.5" stroke-linejoin="round"/></svg>';

  window.FactoryDemo = function(o){
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var blk = document.createElement('div'); blk.className = 'demo-block';
    var cap = document.createElement('div'); cap.className = 'demo-cap hide';
    var tag = document.createElement('div'); tag.className = 'demo-tag'; tag.textContent = '動畫說明・第 ' + o.LV + ' 級';
    var fg = document.createElement('div'); fg.className = 'demo-finger'; fg.innerHTML = HAND;
    document.body.appendChild(blk); document.body.appendChild(cap); document.body.appendChild(tag); document.body.appendChild(fg);

    /* 字幕平常在左下角；數字鍵出現在下面、會被蓋住的時候，搬到左上角 */
    function place(){
      cap.classList.remove('top');
      var c = cap.getBoundingClientRect(), ks = document.querySelectorAll('.num');
      for (var i = 0; i < ks.length; i++){
        var k = ks[i].getBoundingClientRect();
        if (k.width && k.left < c.right && k.right > c.left && k.top < c.bottom && k.bottom > c.top){ cap.classList.add('top'); return; }
      }
    }
    setInterval(place, 150);
    var run = 0;
    function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
    function moveTo(x, y, fast){ fg.classList.toggle('fast', !!fast); fg.style.transform = 'translate(' + (x - 12) + 'px,' + (y - 3) + 'px)'; }
    function away(){ moveTo(innerWidth * .75, innerHeight + 40); }

    function helpers(id){
      function alive(){ if (id !== run) throw 'stop'; }
      var h = {
        wait: async function(ms){ await wait(ms); alive(); },
        say: async function(str, ms){ cap.innerHTML = o.T(str); cap.classList.remove('hide'); place(); await h.wait(ms || 2200); },
        tap: async function(el){
          if (!el) return;
          var r = el.getBoundingClientRect(); moveTo(r.left + r.width / 2, r.top + r.height / 2);
          await h.wait(800);
          fg.classList.remove('tap'); void fg.offsetWidth; fg.classList.add('tap'); el.click();
          await h.wait(450);
        },
        /* 畫一個圓臉角色：照真的畫法一筆一筆畫在畫布上 */
        drawChar: async function(){
          var d = o.draw, r = d.cv.getBoundingClientRect(), W = r.width, cx = W / 2, cy = W / 2, R = W * .3, i;
          var circle = [], smile = [];
          for (i = 0; i <= 40; i++) circle.push([cx + R * Math.cos(i / 40 * Math.PI * 2 - Math.PI / 2), cy + R * Math.sin(i / 40 * Math.PI * 2 - Math.PI / 2)]);
          for (i = 0; i <= 12; i++) smile.push([cx + R * .5 * Math.cos(Math.PI * (.15 + .7 * i / 12)), cy + R * .18 + R * .32 * Math.sin(Math.PI * (.15 + .7 * i / 12))]);
          var paths = [circle, [[cx - R * .38, cy - R * .2], [cx - R * .36, cy - R * .12]], [[cx + R * .36, cy - R * .2], [cx + R * .38, cy - R * .12]], smile];
          for (var k = 0; k < paths.length; k++){
            var P = paths[k];
            moveTo(r.left + P[0][0], r.top + P[0][1]); await h.wait(650);
            d.ctx.strokeStyle = d.color(); d.ctx.beginPath(); d.ctx.moveTo(P[0][0], P[0][1]); d.grow(P[0][0], P[0][1]);
            for (i = 0; i < P.length; i++){
              d.ctx.lineTo(P[i][0], P[i][1]); d.ctx.stroke(); d.grow(P[i][0], P[i][1]);
              moveTo(r.left + P[i][0], r.top + P[i][1], true); await h.wait(40);
            }
            d.stroke();
          }
        },
      };
      return h;
    }

    async function once(id){
      var h = helpers(id), $ = function(s){ return document.querySelector(s); };
      o.reset(); moveTo(innerWidth * .7, innerHeight + 40, true); await h.wait(400);
      await h.say('看看' + o.name + '怎麼玩', 2000);
      await h.tap($('#goStart')); o.stopDrawTimer();
      await h.say('先畫一個自己的角色', 600);
      await h.drawChar();
      await h.say('畫好了，點這裡', 900);
      await h.tap($('#doneDraw')); await h.wait(500);
      await h.say('選一張數字卡', 900);
      await o.play(h);
      await h.wait(300);
      await h.say('答對了，卡片翻面收好', 3000);
      await h.say(o.LV < 5 ? '全部收集好，就可以挑戰下一級' : '全部收集好，就完成了', 800);
      o.finish(); away();
      await h.wait(4200);
      cap.classList.add('hide');
    }
    async function loop(){
      var id = ++run;
      try{ for (;;){ await once(id); await wait(800); if (id !== run) return; } }
      catch(e){ if (e !== 'stop') throw e; }
    }
    window.addEventListener('resize', function(){ if (run) loop(); });
    if (document.readyState === 'complete') setTimeout(loop, 300);
    else window.addEventListener('load', function(){ setTimeout(loop, 300); });
  };
})();
