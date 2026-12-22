(function () {
  // プレビュー用の切り替えパネルは <html data-demo> のときだけ出す
  var DEMO = document.documentElement.hasAttribute('data-demo');
  var q = new URLSearchParams(location.search);
  var store = {};
  try { store = JSON.parse(sessionStorage.getItem('feel-demo') || '{}'); } catch (e) {}
  if (DEMO) ['loader', 'hero', 'cursor', 'replay'].forEach(function (k) { if (!q.has(k) && store[k]) q.set(k, store[k]); });
  var go = function () {
    var o = {}; q.forEach(function (v, k) { o[k] = v; });
    try { sessionStorage.setItem('feel-demo', JSON.stringify(o)); } catch (e) {}
    location.reload();
  };
  var cfg = {
    loader: q.get('loader') || 'bird',   // bird | logo | none
    hero:   q.get('hero')   || '1',      // 1 | 2 | 0（止まった絵）
    cursor: q.get('cursor') || 'foot'    // foot | spark | none
  };
  // <html data-static> の静止版、または「動きを減らす」設定のときは動きを出さない
  var reduce = document.documentElement.hasAttribute('data-static') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 背景の動き */
  var hero = document.querySelector('.mv-frame, .hero');
  if (hero && cfg.hero !== '0' && !reduce) hero.classList.add('motion-' + cfg.hero);

  /* ローディング（同じタブでは最初の1回だけ。動きを減らす設定なら出さない） */
  /* 鳥の種類（どれも右向き。足先は y=45 で地面に着く） */
  var N = '#1f2a44', G = '#b08d57', GL = '#d8bd8a', I = '#f7f5f0', R = '#b8473a';
  var leg = function (cls, x, y0, y1, color, w) {
    return '<g class="' + cls + '" style="transform-origin:' + x + 'px ' + y0 + 'px"><path d="M' + x + ' ' + y0 + ' L' + x + ' ' + y1 + ' M' + x + ' ' + y1 + ' l-3 0.6 M' + x + ' ' + y1 + ' l3 0.6" stroke="' + (color || G) + '" stroke-width="' + (w || 1.6) + '" fill="none" stroke-linecap="round"/></g>';
  };
  var body = function (ox, oy, inner) { return '<g class="body" style="transform-origin:' + ox + 'px ' + oy + 'px">' + inner + '</g>'; };
  var BIRDS = {
    sparrow: { label: '小鳥', svg:
      leg('leg-a', 22, 36, 44.5) + leg('leg-b', 26, 36, 44.5) +
      body(23, 40, '<path d="M8 22 Q4 16 2 18 Q5 23 9 25Z" fill="' + N + '"/>' +
      '<ellipse cx="23" cy="25" rx="15" ry="12.5" fill="' + N + '"/>' +
      '<ellipse cx="27" cy="29" rx="9" ry="7.5" fill="' + I + '"/>' +
      '<path d="M14 22 Q22 18 27 25 Q20 28 14 22Z" fill="#2c3a5c"/>' +
      '<circle cx="33" cy="19" r="1.8" fill="#fff"/><circle cx="33.4" cy="19" r="1.1" fill="#111"/>' +
      '<path d="M37.5 20 L42 21.5 L37.5 23Z" fill="#c9a96e"/>') },
    owl: { label: 'フクロウ', svg:
      leg('leg-a', 20, 39, 44.5) + leg('leg-b', 27, 39, 44.5) +
      body(23, 42, '<path d="M12 12 L15 4 L19 11Z M34 12 L31 4 L27 11Z" fill="' + N + '"/>' +
      '<ellipse cx="23" cy="25" rx="14" ry="16" fill="' + N + '"/>' +
      '<path d="M10 24 Q6 32 12 38 Q14 30 13 24Z" fill="#2c3a5c"/><path d="M36 24 Q40 32 34 38 Q32 30 33 24Z" fill="#2c3a5c"/>' +
      '<ellipse cx="23" cy="31" rx="8.5" ry="9" fill="' + I + '"/>' +
      '<path d="M19 28 l2 1.6 2-1.6 2 1.6 2-1.6 M18.5 32 l2 1.6 2-1.6 2 1.6 2-1.6 2 1.6 M20 36 l1.6 1.4 1.6-1.4 1.6 1.4 1.6-1.4" stroke="' + G + '" stroke-width=".9" fill="none" stroke-linecap="round"/>' +
      '<circle cx="18" cy="18" r="5.6" fill="' + I + '" stroke="' + G + '" stroke-width="1.2"/><circle cx="28" cy="18" r="5.6" fill="' + I + '" stroke="' + G + '" stroke-width="1.2"/>' +
      '<circle cx="18.8" cy="18" r="2.4" fill="#111"/><circle cx="28.8" cy="18" r="2.4" fill="#111"/><circle cx="19.5" cy="17.2" r=".7" fill="#fff"/><circle cx="29.5" cy="17.2" r=".7" fill="#fff"/>' +
      '<path d="M22 22 L24 22 L23 25.5Z" fill="' + GL + '"/>') },
    eagle: { label: 'ワシ・タカ', svg:
      leg('leg-a', 21, 33, 44.5, GL, 2) + leg('leg-b', 25, 33, 44.5, GL, 2) +
      body(22, 38, '<path d="M2 30 L10 24 L12 33Z" fill="#2c3a5c"/>' +
      '<path d="M7 27 Q12 15 26 15 Q34 16 34 24 Q32 34 20 35 Q11 35 7 27Z" fill="' + N + '"/>' +
      '<path d="M11 24 Q18 18 28 20 M12 28 Q19 23 28 25 M14 31 Q20 28 26 29" stroke="' + G + '" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M26 17 Q28 8 35 8 Q40 8 40 13 Q39 18 33 20 Q29 21 26 17Z" fill="' + I + '"/>' +
      '<path d="M39 10.5 Q44.5 10.5 44.5 15 Q44.5 17.5 42 18 Q42.5 15.5 40 15Z" fill="' + G + '"/>' +
      '<path d="M33 11.6 L38 11" stroke="#111" stroke-width=".8"/><circle cx="35.5" cy="12.6" r="1.4" fill="#111"/><circle cx="35.9" cy="12.2" r=".45" fill="#fff"/>') },
    crane: { label: 'ツル', svg:
      leg('leg-a', 20, 25, 44.5, N, 1.3) + leg('leg-b', 24, 25, 44.5, N, 1.3) +
      body(22, 30, '<path d="M4 22 Q5 14 12 16 Q8 20 10 26Z" fill="' + N + '"/>' +
      '<ellipse cx="21" cy="20" rx="12" ry="7" fill="' + I + '" stroke="#d9d3c6" stroke-width=".6"/>' +
      '<path d="M9 18 Q14 14 22 16" stroke="' + G + '" stroke-width=".8" fill="none"/>' +
      '<path d="M30 17 Q33 12 34 6" stroke="' + I + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M32.6 14 Q34.8 10 35.2 6.5" stroke="' + N + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="35" cy="5" r="2.8" fill="' + I + '"/><circle cx="35" cy="3.2" r="1.3" fill="' + R + '"/>' +
      '<path d="M37 4.6 L45 6.2 L37 6.2Z" fill="' + G + '"/><circle cx="35.6" cy="5" r=".7" fill="#111"/>') },
    swallow: { label: 'ツバメ', svg:
      leg('leg-a', 23, 35, 44.5, N, 1.4) + leg('leg-b', 26, 35, 44.5, N, 1.4) +
      body(24, 38, '<path d="M16 27 L1 20 L9 28.5 L1 37 L16 31Z" fill="' + N + '"/>' +
      '<ellipse cx="25" cy="28" rx="11" ry="7" fill="' + N + '"/>' +
      '<ellipse cx="27" cy="31" rx="7" ry="3.8" fill="' + I + '"/>' +
      '<path d="M15 25 Q24 20 33 26 Q24 27 15 30Z" fill="#2c3a5c" stroke="' + G + '" stroke-width=".6"/>' +
      '<circle cx="34" cy="23" r="5.4" fill="' + N + '"/><path d="M33.5 26 Q36.5 29.5 39 26.2 Q38 24 36 24Z" fill="' + R + '"/>' +
      '<path d="M39 21.6 L43.5 22.8 L39 24Z" fill="#111"/><circle cx="35.6" cy="21.6" r="1.1" fill="#fff"/><circle cx="35.9" cy="21.6" r=".6" fill="#111"/>') }
  };
  var birdSvg = function (type) { return '<svg class="bird bird-' + type + '" viewBox="0 0 46 46" aria-hidden="true">' + (BIRDS[type] || BIRDS.sparrow).svg + '</svg>'; };
  var PRINT = '<svg viewBox="0 0 8 8"><path d="M4 7 L4 3 M4 3 L1.5 0.5 M4 3 L4 0 M4 3 L6.5 0.5" stroke="#b08d57" stroke-width="1" fill="none" stroke-linecap="round"/></svg>';
  var LOGO = '<svg class="logo-draw" viewBox="0 0 260 110" aria-hidden="true">' +
    '<text class="sub" x="130" y="22" text-anchor="middle">株式会社</text>' +
    '<text x="130" y="86" text-anchor="middle">Feel</text>' +
    '<line x1="20" y1="102" x2="240" y2="102"/></svg>';

  /* 小鳥の設定（パネルで変えられる） */
  var bird = { type: 'sparrow', size: 56, dur: 2.2, name: 32, pattern: 'pause' };
  if (DEMO) try { var bs = JSON.parse(sessionStorage.getItem('feel-bird') || '{}'); for (var k0 in bs) bird[k0] = bs[k0]; } catch (e) {}
  var saveBird = function () { try { sessionStorage.setItem('feel-bird', JSON.stringify(bird)); } catch (e) {} };
  var keep = false, loaderEl = null, timers = [];

  // 動きのパターン: 時間(0〜1)に対する進み具合(0〜1)の折れ線
  var PATTERNS = {
    walk:  { label: 'てくてく歩く', path: [[0, 0], [1, 1]], step: 0.28, prints: 8 },
    choko: { label: 'ちょこちょこ', path: [[0, 0], [1, 1]], step: 0.13, prints: 14 },
    pause: { label: '立ち止まる', path: [[0, 0], [0.3, 0.4], [0.48, 0.4], [0.75, 0.78], [0.9, 0.78], [1, 1]], step: 0.28, prints: 8, stops: [[0.3, 0.48], [0.75, 0.9]] },
    hop:   { label: 'ぴょんぴょん', path: [[0, 0], [1, 1]], hops: 6 }
  };
  var timeAt = function (path, x) { // 進み具合 x に着く時間
    for (var i = 1; i < path.length; i++) {
      if (x <= path[i][1] + 1e-9 && path[i][1] > path[i - 1][1]) {
        var p0 = path[i - 1], p1 = path[i];
        return p0[0] + (p1[0] - p0[0]) * (x - p0[1]) / (p1[1] - p0[1]);
      }
    }
    return 1;
  };

  var buildBird = function (stage) {
    var pat = PATTERNS[bird.pattern] || PATTERNS.walk;
    var size = +bird.size, dur = +bird.dur * 1000;
    var stageW = Math.max(260, size * 4.6);
    var travel = stageW - size;
    stage.className = 'loader-stage is-bird';
    stage.style.setProperty('--bird-size', size + 'px');
    stage.style.setProperty('--stage-w', stageW + 'px');
    stage.style.setProperty('--name-size', bird.name + 'px');
    stage.style.setProperty('--print-size', Math.round(size / 7) + 'px');
    var stepSec = pat.step ? pat.step * (+bird.dur / 2.2) * Math.max(0.6, size / 56) : 0.28;
    stage.style.setProperty('--step', Math.max(0.08, stepSec).toFixed(2) + 's');
    var html = '<div class="loader-ground"></div>' + birdSvg(bird.type);
    var ps = size / 7, footX = size * 0.5; // 足の位置（小鳥の左端からの距離）
    var addPrint = function (x, t, dy) {
      html += '<span class="print" style="left:' + (x + footX - ps / 2).toFixed(1) + 'px;bottom:' + (19 + dy) + 'px;animation-delay:' + (t / 1000).toFixed(2) + 's">' + PRINT + '</span>';
    };
    if (pat.hops) {
      for (var h = 1; h <= pat.hops; h++) {
        var x = travel * h / pat.hops, t = dur * h / pat.hops;
        addPrint(x - ps * 0.6, t, 2); addPrint(x + ps * 0.6, t, 2);
      }
    } else {
      for (var i = 0; i < pat.prints; i++) {
        var f = (i + 0.5) / pat.prints;
        addPrint(travel * f, dur * timeAt(pat.path, f), i % 2 ? 0 : 3);
      }
    }
    stage.innerHTML = '<p class="ld-logo"><span>株式会社</span>Feel</p>' + html +
      '<div class="ld-fill"></div><p class="ld-meta"><span>Loading<i>.</i><i>.</i><i>.</i></span><span class="ld-pct">0%</span></p>';
    var el = stage.querySelector('.bird');
    var frames = [];
    if (pat.hops) {
      el.classList.add('is-hop');
      var n = pat.hops, hopH = size * 0.45;
      for (var j = 0; j <= n * 4; j++) {
        var o = j / (n * 4), phase = (j % 4) / 4;
        var y = phase === 0 ? 0 : -hopH * Math.sin(Math.PI * phase);
        frames.push({ offset: o, transform: 'translate(' + (travel * o).toFixed(1) + 'px,' + y.toFixed(1) + 'px)' });
      }
    } else {
      pat.path.forEach(function (p) { frames.push({ offset: p[0], transform: 'translate(' + (travel * p[1]).toFixed(1) + 'px,0)' }); });
    }
    if (el.animate) el.animate(frames, { duration: dur, fill: 'forwards', easing: 'linear' });
    // 進み具合バーと％（小鳥の位置に合わせる）
    var fill = stage.querySelector('.ld-fill'), pct = stage.querySelector('.ld-pct'), t0 = performance.now();
    var progAt = function (t) {
      var p = pat.path;
      for (var i = 1; i < p.length; i++) if (t <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
      return 1;
    };
    (function tick() {
      if (!stage.isConnected) return;
      var t = Math.min(1, (performance.now() - t0) / dur), x = progAt(t);
      fill.style.width = (x * travel + size * 0.5) + 'px';
      pct.textContent = Math.round(x * 100) + '%';
      if (t < 1) requestAnimationFrame(tick);
    })();
    // 立ち止まる案: 止まっている間は足を止め、ついばむ
    (pat.stops || []).forEach(function (s) {
      timers.push(setTimeout(function () {
        el.classList.add('is-still');
        var body = el.querySelector('.body');
        if (body.animate) body.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(18deg)' }, { transform: 'rotate(0)' }, { transform: 'rotate(18deg)' }, { transform: 'rotate(0)' }],
          { duration: (s[1] - s[0]) * dur, easing: 'ease-in-out' });
      }, s[0] * dur));
      timers.push(setTimeout(function () { el.classList.remove('is-still'); }, s[1] * dur));
    });
    return dur;
  };

  var showLoader = function () {
    timers.forEach(clearTimeout); timers = [];
    if (loaderEl) loaderEl.remove();
    var el = document.createElement('div');
    el.className = 'loader'; el.setAttribute('aria-hidden', 'true');
    var stage = document.createElement('div'); stage.className = 'loader-stage';
    el.appendChild(stage); document.body.appendChild(el); loaderEl = el;
    var minTime;
    if (cfg.loader === 'bird') minTime = buildBird(stage) + 150;
    else { stage.innerHTML = LOGO; minTime = 2000; }
    loaderEl.classList.toggle('is-bird-loader', cfg.loader === 'bird');
    var start = Date.now();
    var finish = function () {
      timers.push(setTimeout(function () {
        if (keep) { showLoader(); return; } // 「表示したまま」のときは繰り返す
        el.classList.add('is-done'); window.dispatchEvent(new Event('feel:loaded')); setTimeout(function () { el.remove(); }, 700);
      }, Math.max(0, minTime - (Date.now() - start)) + (keep ? 600 : 0)));
      try { sessionStorage.setItem('feel-loaded', '1'); } catch (e) {}
    };
    if (document.readyState === 'complete') finish(); else window.addEventListener('load', finish, { once: true });
  };

  var force = q.get('replay') === '1';
  if (force) { q.set('replay', '0'); try { var o2 = JSON.parse(sessionStorage.getItem('feel-demo') || '{}'); o2.replay = '0'; sessionStorage.setItem('feel-demo', JSON.stringify(o2)); } catch (e) {} }
  if (cfg.loader !== 'none' && !reduce && (force || !(function(){ try { return sessionStorage.getItem('feel-loaded'); } catch (e) { return null; } })())) {
    showLoader();
  }

  /* カーソルの足跡（マウス操作の端末だけ。スマホと動きを減らす設定では出さない） */
  if (cfg.cursor !== 'none' && finePointer && !reduce) {
    var last = null, side = 1, dist = { foot: 34, spark: 14, feather: 70, ripple: 46, star: 26 }[cfg.cursor] || 20;
    var FEATHER = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 20 Q6 9 18 3 Q19 12 8 17Z" fill="#d8bd8a" opacity=".85"/><path d="M5 20 L15 7" stroke="#b08d57" stroke-width="1" stroke-linecap="round"/></svg>';
    var STAR = '<svg viewBox="0 0 24 24" width="12" height="12"><path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5Z" fill="#c9a96e"/></svg>';
    // 金の線: 最近の位置をつないで描き、少しずつ消す
    if (cfg.cursor === 'line') {
      var cv = document.createElement('canvas'); cv.className = 'trail-canvas'; cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
      var ctx = cv.getContext('2d'), pts = [], dpr = Math.min(2, window.devicePixelRatio || 1);
      var fit = function () { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      fit(); window.addEventListener('resize', fit);
      window.addEventListener('mousemove', function (e) { pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }); }, { passive: true });
      (function draw() {
        var now = performance.now();
        pts = pts.filter(function (p) { return now - p.t < 600; });
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (var i = 1; i < pts.length; i++) {
          var a = 1 - (now - pts[i].t) / 600;
          ctx.strokeStyle = 'rgba(176,141,87,' + (a * 0.9).toFixed(3) + ')';
          ctx.lineWidth = 0.5 + a * 2.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
        }
        requestAnimationFrame(draw);
      })();
    }
    window.addEventListener('mousemove', function (e) {
      if (last) {
        var dx = e.clientX - last.x, dy = e.clientY - last.y;
        if (dx * dx + dy * dy < dist * dist) return;
      }
      var t = document.createElement('span');
      if (cfg.cursor === 'foot') {
        var ang = last ? Math.atan2(e.clientY - last.y, e.clientX - last.x) * 180 / Math.PI + 90 : 0;
        var nx = last ? -(e.clientY - last.y) : 0, ny = last ? (e.clientX - last.x) : 0, len = Math.hypot(nx, ny) || 1;
        side = -side;
        t.className = 'trail';
        t.style.left = (e.clientX + side * 6 * nx / len) + 'px';
        t.style.top = (e.clientY + side * 6 * ny / len) + 'px';
        t.style.transform = 'rotate(' + ang + 'deg)';
        t.innerHTML = PRINT.replace('<svg', '<svg width="14" height="14"');
      } else if (cfg.cursor === 'line') {
        return;
      } else if (cfg.cursor === 'feather') {
        t.className = 'trail feather';
        t.style.left = e.clientX + 'px'; t.style.top = e.clientY + 'px';
        t.style.setProperty('--r0', Math.round(Math.random() * 360) + 'deg');
        t.style.setProperty('--dx', Math.round(Math.random() * 40 - 20) + 'px');
        t.innerHTML = FEATHER;
      } else if (cfg.cursor === 'ripple') {
        t.className = 'trail ripple';
        t.style.left = e.clientX + 'px'; t.style.top = e.clientY + 'px';
      } else if (cfg.cursor === 'star') {
        t.className = 'trail star';
        t.style.left = (e.clientX + (Math.random() * 16 - 8)) + 'px';
        t.style.top = (e.clientY + (Math.random() * 16 - 8)) + 'px';
        t.innerHTML = STAR;
      } else {
        t.className = 'trail spark';
        t.style.left = (e.clientX + (Math.random() * 8 - 4)) + 'px';
        t.style.top = (e.clientY + (Math.random() * 8 - 4)) + 'px';
      }
      document.body.appendChild(t);
      setTimeout(function () { t.remove(); }, 2000);
      last = { x: e.clientX, y: e.clientY };
    }, { passive: true });
  }

  /* プレビュー用パネル（本番では消す） */
  if (DEMO && q.get('panel') !== '0') {
    var opts = { loader: [['bird', 'A 小鳥'], ['logo', 'B ロゴ'], ['none', 'なし']],
                 hero: [['1', '1 光のゆらぎ'], ['2', '2 光の粒'], ['3', '3 光の帯'], ['4', '4 波紋'], ['5', '5 星空と流れ星'], ['6', '6 夜明け'], ['0', '止める']],
                 cursor: [['foot', 'A 足跡'], ['spark', 'B 金の粒'], ['feather', 'C 羽根'], ['ripple', 'D 波紋'], ['line', 'E 金の線'], ['star', 'F 星'], ['none', 'なし']] };
    var labels = { loader: 'ローディング', hero: '背景の動き', cursor: 'カーソル' };
    var wrapP = document.createElement('div'); wrapP.className = 'demo-panel';
    var openP = false; try { openP = sessionStorage.getItem('feel-panel-open') === '1'; } catch (e) {}
    var tg = document.createElement('button'); tg.type = 'button'; tg.className = 'demo-toggle';
    var p = document.createElement('div'); p.className = 'demo-body';
    var setP = function (o) { openP = o; p.hidden = !o; tg.textContent = o ? '演出の調整を閉じる' : '演出の調整'; wrapP.classList.toggle('is-open', o); try { sessionStorage.setItem('feel-panel-open', o ? '1' : '0'); } catch (e) {} };
    tg.onclick = function () { setP(!openP); };
    wrapP.appendChild(tg); wrapP.appendChild(p); setP(openP);
    Object.keys(opts).forEach(function (k) {
      p.insertAdjacentHTML('beforeend', '<p>' + labels[k] + '</p>');
      var row = document.createElement('div'); row.className = 'row';
      opts[k].forEach(function (o) {
        var b = document.createElement('button'); b.textContent = o[1];
        if (cfg[k] === o[0]) b.className = 'on';
        b.onclick = function () { q.set(k, o[0]); q.set('replay', k === 'loader' ? '1' : '0'); go(); };
        row.appendChild(b);
      });
      p.appendChild(row);
    });
    var r = document.createElement('button'); r.textContent = 'ローディングをもう一度';
    r.onclick = function () { if (cfg.loader === 'none') return; showLoader(); };
    p.appendChild(r);
    if (cfg.loader === 'bird') {
      var t = document.createElement('div'); t.className = 'tune';
      t.innerHTML = '<p>鳥の調整</p><p>鳥の種類</p><div class="row kind"></div>' +
        '<label>鳥のサイズ<input type="range" data-k="size" min="28" max="120" step="2"><span class="val"></span></label>' +
        '<label>歩く時間<input type="range" data-k="dur" min="1" max="5" step="0.1"><span class="val"></span></label>' +
        '<label>文字のサイズ<input type="range" data-k="name" min="10" max="80" step="1"><span class="val"></span></label>' +
        '<p>動きのパターン</p><div class="row pat"></div>' +
        '<label class="keep"><input type="checkbox"> 表示したまま繰り返す</label>' +
        '<p class="code"></p>';
      var units = { size: 'px', dur: '秒', name: 'px' };
      var code = t.querySelector('.code');
      var showCode = function () { code.textContent = '今の設定: ' + (BIRDS[bird.type] || BIRDS.sparrow).label + '／サイズ ' + bird.size + 'px／' + bird.dur + '秒／文字 ' + bird.name + 'px／' + PATTERNS[bird.pattern].label; };
      var replayTimer;
      t.querySelectorAll('input[type=range]').forEach(function (inp) {
        var k = inp.dataset.k, v = inp.nextElementSibling;
        inp.value = bird[k]; v.textContent = bird[k] + units[k];
        inp.oninput = function () {
          bird[k] = +inp.value; v.textContent = inp.value + units[k]; saveBird(); showCode();
          clearTimeout(replayTimer); replayTimer = setTimeout(showLoader, 250);
        };
      });
      var kr = t.querySelector('.kind');
      Object.keys(BIRDS).forEach(function (k) {
        var b = document.createElement('button'); b.textContent = BIRDS[k].label;
        if ((bird.type || 'sparrow') === k) b.className = 'on';
        b.onclick = function () {
          bird.type = k; saveBird(); showCode();
          kr.querySelectorAll('button').forEach(function (x) { x.className = x === b ? 'on' : ''; });
          showLoader();
        };
        kr.appendChild(b);
      });
      var pr = t.querySelector('.pat');
      Object.keys(PATTERNS).forEach(function (k) {
        var b = document.createElement('button'); b.textContent = PATTERNS[k].label;
        if (bird.pattern === k) b.className = 'on';
        b.onclick = function () {
          bird.pattern = k; saveBird(); showCode();
          pr.querySelectorAll('button').forEach(function (x) { x.className = x === b ? 'on' : ''; });
          showLoader();
        };
        pr.appendChild(b);
      });
      var kc = t.querySelector('.keep input');
      kc.onchange = function () { keep = kc.checked; if (keep) showLoader(); };
      var rs = document.createElement('button'); rs.textContent = '最初の設定に戻す';
      rs.onclick = function () { bird = { type: 'sparrow', size: 56, dur: 2.2, name: 32, pattern: 'pause' }; saveBird(); q.set('replay', '1'); go(); };
      t.appendChild(rs);
      showCode();
      p.appendChild(t);
    }
    document.body.appendChild(wrapP);
  }
})();
