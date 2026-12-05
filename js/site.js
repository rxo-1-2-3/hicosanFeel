/* 株式会社Feel サイト共通の小さな動き */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  root.classList.add('js');

  // スクロールで要素をふわっと表示（動きを減らす設定ではすぐ表示）
  var items = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-shown'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-shown'); });
  }

  // ヘッダーの影と「先頭へ」ボタン
  var header = document.querySelector('.site-header');
  var toTop = document.querySelector('.to-top');
  var onScroll = function () {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // スマホのメニュー: リンクを押したら閉じる、Escで閉じる
  var toggle = document.getElementById('nav-toggle');
  if (toggle) {
    document.querySelectorAll('.global-nav a').forEach(function (a) {
      a.addEventListener('click', function () { toggle.checked = false; });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle.checked = false; });
  }
})();
