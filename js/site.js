/* 株式会社Feel サイト共通の動き */
(function () {
  var doc = document.documentElement;
  // <html data-static> の静止版、または「動きを減らす」設定のときは動きを出さない
  var reduce = document.documentElement.hasAttribute('data-static') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  doc.classList.add('js');

  /* 見出しを1字ずつに分ける（読み上げ用に元の文字は aria-label に残す） */
  document.querySelectorAll('.split').forEach(function (el) {
    var text = el.textContent;
    el.setAttribute('aria-label', text);
    var i = 0, html = '';
    text.split('').forEach(function (c) {
      if (c === ' ' || c === '\n') { html += c; return; }
      html += '<span class="ln" aria-hidden="true"><span class="ch" style="transition-delay:' + (i++ * 0.04).toFixed(2) + 's">' + c.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span></span>';
    });
    el.innerHTML = html;
  });
  document.querySelectorAll('.split-lines > span').forEach(function (s) {
    s.innerHTML = '<span class="in">' + s.innerHTML + '</span>';
  });

  /* 画面に入ったら表示 */
  var targets = document.querySelectorAll('.reveal, .split');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-shown'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-shown'); });
  }

  /* ローディングが終わったらメインビジュアルの文字を出す */
  var loaded = function () { doc.classList.add('is-loaded'); };
  window.addEventListener('feel:loaded', loaded);
  setTimeout(function () { if (!document.querySelector('.loader')) loaded(); }, 120);
  setTimeout(loaded, 6000); // 念のため

  /* ヘッダーと「先頭へ」 */
  var header = document.querySelector('.site-header');
  var toTop = document.querySelector('.to-top');
  var onScroll = function () {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 40);
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 全画面メニュー */
  var btn = document.querySelector('.menu-btn');
  var map = document.getElementById('sitemap');
  var setMenu = function (open) {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.querySelector('.menu-txt').textContent = open ? 'Close' : 'Menu';
    if (open) map.removeAttribute('hidden'); else setTimeout(function () { if (!document.body.classList.contains('menu-open')) map.setAttribute('hidden', ''); }, 500);
  };
  if (btn && map) {
    btn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    map.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
  }

  /* すべて読む */
  var acc = document.querySelector('.acc-btn');
  if (acc) {
    var body = document.getElementById(acc.getAttribute('aria-controls'));
    acc.addEventListener('click', function () {
      var open = acc.getAttribute('aria-expanded') !== 'true';
      acc.setAttribute('aria-expanded', open ? 'true' : 'false');
      acc.querySelector('.acc-txt').textContent = open ? '閉じる' : 'すべて読む';
      body.classList.toggle('is-open', open);
      if (open) body.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-shown'); });
    });
  }

  /* 事業リスト: 指した項目の絵に切り替え */
  var bgs = document.querySelectorAll('.jobs-bg-item');
  document.querySelectorAll('.job').forEach(function (li) {
    var show = function () { bgs.forEach(function (b) { b.classList.toggle('is-active', b.dataset.bg === li.dataset.bg); }); };
    li.addEventListener('mouseenter', show);
    li.addEventListener('focusin', show);
  });

  /* マウスに付いてくる円（マウス操作の端末だけ） */
  var st = document.querySelector('.stalker');
  if (st && fine && !reduce) {
    var mx = -100, my = -100, x = -100, y = -100;
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; st.classList.add('is-on'); }, { passive: true });
    document.addEventListener('mouseleave', function () { st.classList.remove('is-on'); });
    document.addEventListener('mouseover', function (e) { st.classList.toggle('is-link', !!e.target.closest('a, button')); });
    (function loop() {
      x += (mx - x) * 0.2; y += (my - y) * 0.2;
      st.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      requestAnimationFrame(loop);
    })();
  } else if (st) { st.remove(); }
})();
