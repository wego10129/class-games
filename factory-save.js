/* 三個工廠（湊十、乘法、除法）共用：選角色、離開後接著玩（一般 <script src> 載入，要先載入 hero.js）
   紀錄只在這台平板：localStorage syups.factory.v1 = {"mul|1|2,5|2-5": {c:["2x3"…已收集的卡片], m:答錯次數}}，只存題目和次數。
   角色和其他頁共用（hero.js 的 syups.cg.hero）。動畫說明（?demo=1）不讀也不存。

   const kit = FactoryKit({id, DEMO, T, use: url => {換上角色}, start: saved => {開始；saved＝上次的紀錄或 null}, draw: () => {打開畫板}})
   kit.go()    按「開始／接著玩」        kit.pick()  換角色（選好就重新開始一輪）
   kit.keep(卡片陣列, 答錯次數)  每收集一張就存；全部收集完傳 null 清掉
   kit.home()  回到開始畫面時呼叫，更新角色和按鈕
   開始畫面要有 <div id="me0">；用到的字要加進頁面的 ZY／WORDS。 */
(function () {
  var KEY = 'syups.factory.v1', mem = null;
  function all() { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; } if (typeof mem !== 'object' || Array.isArray(mem)) mem = {}; return mem; }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  window.FactoryKit = function (o) {
    var T = o.T, box = document.getElementById('me0');
    var L = function () { return {pick: T('選一隻你的角色'), own: T('我要自己畫'), cancel: T('← 回去')}; };
    function saved() { var r = !o.DEMO && all()[o.id]; return r && Array.isArray(r.c) && r.c.length ? r : null; }
    function home() {
      if (o.DEMO) return;
      var me = Hero.get(), r = saved();
      box.hidden = !me;
      document.getElementById('startTx').innerHTML = T(r ? '接著玩' : '開始');
      if (!me) return;
      box.innerHTML = '<img src="' + me + '" alt="">' + (r ? '<span>' + T('已經收集{' + r.c.length + '}張') + '</span><button class="lnk" id="fresh" type="button">' + T('重新開始') + '</button>' : '') +
        '<button class="lnk" id="chg" type="button">' + T('換角色') + '</button>';
      document.getElementById('chg').onclick = function () { choose(home, function () { o.draw(); }); };
      if (r) document.getElementById('fresh').onclick = function () { keep(null); home(); };
    }
    function choose(done, draw) { Hero.choose(L(), function (u) { o.use(u); done(); }, draw); }
    function keep(c, m) { if (o.DEMO) return; if (c) all()[o.id] = {c: c, m: m}; else delete all()[o.id]; write(); }
    function go() {
      if (o.DEMO) return o.draw();
      var me = Hero.get();
      if (!me) return choose(function () { o.start(saved()); }, o.draw);
      o.use(me); o.start(saved());
    }
    home();
    return {go: go, home: home, keep: keep, saved: saved, pick: function () { if (o.DEMO) return o.draw(); choose(function () { o.start(null); }, o.draw); }};
  };
})();
