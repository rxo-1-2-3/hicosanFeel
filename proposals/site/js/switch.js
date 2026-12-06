/* 提案確認用：レイアウト(l=1〜3)とデザイン(d=1〜3)を切り替える。
   本番では選ばれた1案のCSSだけを<link>で読み込み、このファイルは不要になります。 */
(function () {
  var q = new URLSearchParams(location.search);
  function pick(key, store) {
    var v = q.get(key);
    if (!/^[123]$/.test(v || '')) { try { v = localStorage.getItem(store); } catch (e) {} }
    if (!/^[123]$/.test(v || '')) v = '1';
    try { localStorage.setItem(store, v); } catch (e) {}
    return v;
  }
  var L = pick('l', 'feel-layout'), D = pick('d', 'feel-design');
  var panel = q.get('panel') !== '0';
  var root = document.documentElement;
  root.setAttribute('data-layout', L);
  root.setAttribute('data-design', D);
  document.write('<link rel="stylesheet" href="css/layout-' + L + '.css"><link rel="stylesheet" href="css/design-' + D + '.css">');

  var LN = { 1: '名刺サイドバー', 2: '縦書き・余白', 3: 'エディトリアル' };
  var DN = { 1: 'クリーム×ブラウン', 2: 'フォレスト', 3: '白磁×ゴールド' };

  document.addEventListener('DOMContentLoaded', function () {
    var extra = 'l=' + L + '&d=' + D + (panel ? '' : '&panel=0');
    document.querySelectorAll('a[href$=".html"]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!/^https?:/.test(h)) a.setAttribute('href', h + '?' + extra);
    });

    var btn = document.querySelector('.nav-toggle');
    if (btn) btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    });

    // スクロールでふわっと出す
    var els = document.querySelectorAll('.sec-head, .sec-body > *');
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      els.forEach(function (el) { el.classList.add('fade'); io.observe(el); });
    }

    if (!panel) return;
    var file = location.pathname.split('/').pop() || 'index.html';
    function row(label, key, cur, names) {
      var s = '<div class="sw-row"><span class="sw-label">' + label + '</span>';
      for (var i = 1; i <= 3; i++) {
        var p = key === 'l' ? 'l=' + i + '&d=' + D : 'l=' + L + '&d=' + i;
        s += '<a href="' + file + '?' + p + '" title="' + names[i] + '"' + (String(i) === cur ? ' aria-current="true"' : '') + '>' + i + '</a>';
      }
      return s + '</div>';
    }
    var box = document.createElement('div');
    box.className = 'switcher';
    box.innerHTML = '<p class="sw-title">提案 ' + 'L' + L + '×D' + D + '<br><small>' + LN[L] + '／' + DN[D] + '</small></p>' +
      row('レイアウト', 'l', L, LN) + row('デザイン', 'd', D, DN) +
      '<a class="sw-back" href="../index.html">比較一覧へ</a><button class="sw-hide" type="button" aria-label="パネルを隠す">×</button>';
    document.body.appendChild(box);
    box.querySelector('.sw-hide').addEventListener('click', function () { box.remove(); });
  });
})();
