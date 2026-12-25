/* 從遊戲頁按「回到上一頁」回來時，網址後面會帶 #卡片名稱：
   把那一張卡片捲到畫面中間，閃一下，讓人知道剛剛是從哪裡進去的 */
(function () {
  var id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  var el = document.getElementById(id);
  if (!el) return;
  el.classList.add('here');
  setTimeout(function () {
    try { el.scrollIntoView({block: 'center'}); } catch (e) { el.scrollIntoView(); }
  }, 30);
})();

/* 首頁角落的「ⓘ 更新紀錄」：資料在 changelog.js（沒有載入這個檔的頁面不會出現） */
(function () {
  var log = window.CHANGELOG;
  if (!log || !log.length) return;
  var css = document.createElement('style');
  css.textContent = '.devlink{position:fixed;left:14px;bottom:12px;z-index:5;font:900 15px/1 inherit;color:#4C5D6E;background:#fff;border:2px solid #4C5D6E;border-radius:999px;padding:0 14px;min-height:44px;display:flex;align-items:center;text-decoration:none}' +
    '.logbtn{position:fixed;right:14px;bottom:12px;z-index:5;font:900 15px/1 inherit;color:#4C5D6E;background:#fff;border:2px solid #4C5D6E;border-radius:999px;padding:8px 14px;min-height:44px;cursor:pointer}' +
    '.logov{position:fixed;inset:0;z-index:50;background:rgba(27,40,54,.55);display:none;align-items:center;justify-content:center;padding:16px}.logov.show{display:flex}' +
    '.logbox{position:relative;background:#fff;border:3px solid #1B2836;border-radius:20px;box-shadow:5px 5px 0 #1B2836;padding:18px 20px;width:min(560px,100%);max-height:80vh;overflow:auto}' +
    '.logbox h2{margin:0 40px 10px 0;font-size:22px}.logbox ul{margin:0;padding:0;list-style:none;display:grid;gap:10px}.logbox li{font-size:17px;font-weight:700;line-height:1.6}.logbox li b{color:#4C5D6E;margin-right:8px}' +
    '.logx{position:absolute;right:10px;top:8px;width:44px;height:44px;border:0;border-radius:50%;background:#E3EDF2;font:900 24px/1 sans-serif;color:#1B2836;cursor:pointer}';
  document.head.appendChild(css);
  var btn = document.createElement('button'); btn.className = 'logbtn'; btn.type = 'button'; btn.textContent = 'ⓘ 更新紀錄';
  var ov = document.createElement('div'); ov.className = 'logov';
  ov.innerHTML = '<div class="logbox" role="dialog" aria-modal="true"><button class="logx" type="button" aria-label="關閉">×</button><h2>更新紀錄</h2><ul>' +
    log.map(function (x) { return '<li><b>' + x.d.slice(5).replace('-', '/') + '</b>' + x.t.replace(/[<>&]/g, '') + '</li>'; }).join('') + '</ul></div>';
  function open(v) { ov.classList.toggle('show', v); }
  btn.onclick = function () { open(true); };
  ov.onclick = function (e) { if (e.target === ov || e.target.className === 'logx') open(false); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  var dev = document.createElement('a'); dev.className = 'devlink'; dev.href = 'device.html'; dev.textContent = '老師用：換學生、清除紀錄';
  document.body.appendChild(dev); document.body.appendChild(btn); document.body.appendChild(ov);
})();
