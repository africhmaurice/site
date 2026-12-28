// Cracked Imperia headings (Maurice, 2026-10-09): every heading drawn in Atomic Marker or Cinzel (the code blocks'
// 'Atomic Marker', Squarespace's 'atomic-marker-xxxx', and the theme's Cinzel) becomes Cracked Imperia Bold, all caps,
// in its own color, with the 3D from Cracked Imperia Extrude Flush right behind it. Light headings get a darker 3D
// (42% of the face color); dark headings get a light 3D (35% face color, 65% white). No texture, no outline.
// The fonts are SIL Open Font License (assets/fonts/OFL.txt). A watcher catches sections that load in later.
(function () {
  if (window.__maHeads) return; window.__maHeads = true;
  var me = document.currentScript;
  var BASE = me ? me.src.replace(/heads\.js.*$/, '') : 'https://africhmaurice.github.io/site/';
  var FONTS = BASE + 'assets/fonts/';
  var SIZE = '109.5%'; // Cracked Imperia is 9.5% narrower than Atomic Marker; this keeps every line the same width.
  var HEAD = /atomic.?marker|cracked.?imperia|cinzel/i;
  // Puzzle text: clue poems and titles, the clue flash, and game words. Capital letters and line breaks can be part of
  // a clue (tools/clues.mjs), so these keep their own case, spacing, and line height; only the font changes.
  var KEEP = '#loot-clue .lc-clue,#loot-clue .lc-poem,#loot-clue .lc-said,.lc-flash-ov,#ma-longword .lw-word,.cw-clues,[data-ci-keep]';
  function kept(el) { try { return !!el.closest(KEEP); } catch (e) { return false; } }

  var st = document.createElement('style'); st.id = 'ma-heads';
  st.textContent =
    "@font-face{font-family:'CI Face';src:url('" + FONTS + "CrackedImperia-Bold.woff2') format('woff2');font-weight:100 900;font-display:block;size-adjust:" + SIZE + "}" +
    "@font-face{font-family:'CI Extrude';src:url('" + FONTS + "CrackedImperia-ExtrudeFlush.woff2?v=2') format('woff2');font-weight:100 900;font-display:block;size-adjust:" + SIZE + "}" +
    "[data-ci-x]{isolation:isolate}" +
    // While the page is changing width, the 3D waits out of sight until it is lined up again (Maurice, 10/13).
    "html.ma-ci-rs [data-ci-x]::before{visibility:hidden}" +
    // The 3D: the heading's words again, in the Extrude font, behind the face, on the same lines.
    "[data-ci-x]::before{content:attr(data-ci-x);position:absolute;left:var(--ci-x,0);top:calc(var(--ci-y,0px) + .0318em);right:var(--ci-r,auto);width:var(--ci-w,auto);padding:0;border:0;box-sizing:content-box;font-family:'CI Extrude';font-size:inherit;line-height:var(--ci-lh,1.05);letter-spacing:inherit;word-spacing:inherit;text-align:inherit;text-transform:inherit;text-indent:inherit;white-space:pre;-webkit-text-stroke:0;color:var(--ci-depth);-webkit-text-fill-color:var(--ci-depth);background:none;filter:none;z-index:-1;pointer-events:none}" +
    // A copy that wraps by itself (see flowable): same wrapping as the heading, plus its <br> line breaks.
    "[data-ci-x][data-ci-flow]::before{white-space:pre-line;white-space-collapse:preserve-breaks;text-wrap-mode:inherit}";
  (document.head || document.documentElement).appendChild(st);
  var pre = document.createElement('link'); pre.rel = 'preload'; pre.as = 'font'; pre.type = 'font/woff2'; pre.crossOrigin = 'anonymous';
  pre.href = FONTS + 'CrackedImperia-Bold.woff2'; (document.head || document.documentElement).appendChild(pre);

  // Drawn graphics (the game share cards and anything else painted on a canvas): text drawn in Atomic Marker is drawn in
  // Cracked Imperia instead, with the Extrude Flush 3D painted underneath in the same color rule as the headings.
  (function () {
    var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if (!P) return;
    var d = Object.getOwnPropertyDescriptor(P, 'font'); if (!d || !d.set) return;
    try { document.fonts.load('40px "CI Face"'); document.fonts.load('40px "CI Extrude"'); } catch (e) {}
    // Pages wait for Atomic Marker before drawing; make that wait cover the new fonts too.
    try { var load = document.fonts.load.bind(document.fonts);
      document.fonts.load = function (f, t) { var p = load(f, t); if (!/atomic.?marker|cracked.?imperia/i.test(f)) return p;
        return Promise.all([p, load('40px "CI Face"'), load('40px "CI Extrude"')]).then(function (r) { return r[0]; }); }; } catch (e) {}
    Object.defineProperty(P, 'font', { configurable: true, get: d.get, set: function (v) {
      var s = String(v); this.__ci = /atomic.?marker|cracked.?imperia|CI Face/i.test(s);
      d.set.call(this, this.__ci ? s.replace(/(["']?)(?:atomic.?marker|cracked.?imperia)\1/i, '"CI Face"') : s); } });
    var fill = P.fillText;
    P.fillText = function (t, x, y, w) {
      if (this.__ci && typeof this.fillStyle === 'string') {
        var c = this.fillStyle, f = this.font;
        // Safari reads the font's name back without its quotes, so it is matched with or without them
        this.save(); d.set.call(this, f.replace(/["']?CI Face["']?/, '"CI Extrude"'));
        this.fillStyle = cdark(c) ? mix(c, 0.35, 255) : mix(c, 0.42, 0);
        if (w === undefined) fill.call(this, t, x, y); else fill.call(this, t, x, y, w);
        this.restore(); }
      return w === undefined ? fill.call(this, t, x, y) : fill.call(this, t, x, y, w); };
    // The cracks have sharp corners, and an outline with sharp joins turns those into spikes: outlines around these letters are rounded
    var stroke = P.strokeText;
    P.strokeText = function () { if (!this.__ci) return stroke.apply(this, arguments); var j = this.lineJoin; this.lineJoin = 'round'; stroke.apply(this, arguments); this.lineJoin = j; };
    function rgb(c) { var m; if ((m = /^#([0-9a-f]{6})$/i.exec(c))) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4), 16)];
      if ((m = c.match(/[\d.]+/g)) && m.length >= 3) return [+m[0], +m[1], +m[2]]; return [255, 255, 255]; }
    function cdark(c) { var v = rgb(c); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] <= 110; }
    function mix(c, k, to) { var v = rgb(c); return 'rgb(' + v.map(function (n) { return Math.round(n * k + to * (1 - k)); }).join(',') + ')'; }
  })();

  // A color counts as dark below this brightness; dark headings get the light 3D.
  function dark(c) { var m = c.match(/[\d.]+/g); if (!m) return false; return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2] <= 110; }
  // The heading's text with a line break wherever the heading itself breaks, so the 3D copy wraps identically.
  // A word split across tags (a search match marked inside a name) stays one word, so the copy has no extra spaces.
  function lines(el) { var out = [], top = null, w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, r = document.createRange(), glue = false;
    while ((n = w.nextNode())) { var re = /\S+/g, m; while ((m = re.exec(n.textContent))) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      var rc = r.getClientRects()[0]; if (!rc) continue;
      if (m.index === 0 && glue && out.length && top !== null && Math.abs(rc.top - top) <= 3) {   /* same line only: a <br> starts a new word */ var ln = out[out.length - 1]; ln[ln.length - 1] += m[0]; continue; }
      if (top === null || Math.abs(rc.top - top) > rc.height / 2) { out.push([]); top = rc.top; } out[out.length - 1].push(m[0]); }
      if (n.textContent.length) glue = !/\s$/.test(n.textContent); }
    return out.map(function (l) { return l.join(' '); }).join('\n'); }
  // Measured as the heading sits at rest: a panel that is mid-animation (motion.js pops panels in turned and scaled, and
  // a turned box makes every word sit a little lower than the one before) is set straight just for the measuring and
  // put back before anything is drawn (QA 2026-11-14: ghost 3D words below chapter cards). Transitions are held off
  // so straightening and putting back never start one.
  var MOVES = ['transform', 'rotate', 'scale', 'translate'];
  function atRest(el, fn) { var undo = [];
    for (var q = el; q && q.nodeType === 1; q = q.parentElement) { var c = getComputedStyle(q);
      if (c.transform === 'none' && (!c.rotate || c.rotate === 'none') && (!c.scale || c.scale === 'none') && (!c.translate || c.translate === 'none')) continue;
      var st = q.style, sv = {};
      MOVES.concat('transition').forEach(function (k) { sv[k] = [st.getPropertyValue(k), st.getPropertyPriority(k)]; st.setProperty(k, 'none', 'important'); });
      undo.push([q, sv]); }
    function put(q, sv, k) { if (sv[k][0]) q.style.setProperty(k, sv[k][0], sv[k][1]); else q.style.removeProperty(k); }
    try { return fn(); } finally {
      undo.forEach(function (u) { MOVES.forEach(function (k) { put(u[0], u[1], k); }); getComputedStyle(u[0]).transform; });
      undo.forEach(function (u) { put(u[0], u[1], 'transition'); }); } }
  // The 3D copy wraps by itself (QA 2026-11-14): a plain block heading's copy gets the heading's own content box, font,
  // spacing, and wrapping rules, so the browser breaks it on exactly the same words as the heading at every width, zoom,
  // and font load, with no line breaks worked out ahead of time. (The Extrude font's letters are exactly as wide as the
  // face's.) Only flex and grid headings, and text whose pieces are spaced differently, keep measured lines.
  var FLOW = !!(window.CSS && CSS.supports && CSS.supports('white-space-collapse', 'preserve-breaks') && CSS.supports('text-wrap-mode', 'wrap'));
  function flowable(el, s) {
    if (!FLOW || /flex|grid/.test(s.display) || s.whiteSpaceCollapse !== 'collapse') return false;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (!n.textContent.trim()) continue;
      for (var q = n.parentElement; q && q !== el; q = q.parentElement) { var c = getComputedStyle(q);
        if (c.letterSpacing !== s.letterSpacing || c.wordSpacing !== s.wordSpacing || c.textTransform !== s.textTransform || c.whiteSpaceCollapse !== 'collapse' ||
          parseFloat(c.paddingLeft) || parseFloat(c.paddingRight) || parseFloat(c.marginLeft) || parseFloat(c.marginRight) ||
          parseFloat(c.borderLeftWidth) || parseFloat(c.borderRightWidth)) return false; } }
    return true; }
  // The heading's words as it shows them: spaces run together, and a line break only where it has a <br>.
  function words(el) { var out = [''], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) out[out.length - 1] += n.textContent; else if (n.tagName === 'BR') out.push(''); }
    return out.map(function (l) { return l.replace(/[ \t\n\r\f]+/g, ' ').trim(); }).join('\n'); }
  // Build (or rebuild) one heading's 3D copy: its words, and where it sits.
  function build(el, first) { var s = getComputedStyle(el), f = flowable(el, s);
    if (f) el.setAttribute('data-ci-flow', ''); else el.removeAttribute('data-ci-flow');
    var t = f ? words(el) : atRest(el, function () { return lines(el); });
    if (first || (t && t !== el.getAttribute('data-ci-x'))) el.setAttribute('data-ci-x', t);
    place(el, f); }
  // Where the letters really are inside the heading: the 3D copy is placed on that box.
  function place(el, flow) { var s = getComputedStyle(el), lh = parseFloat(s.lineHeight);
    if (flow && lh) {
      el.style.setProperty('--ci-lh', lh + 'px');
      el.style.setProperty('--ci-x', parseFloat(s.paddingLeft) + 'px');
      el.style.setProperty('--ci-y', parseFloat(s.paddingTop) + 'px');
      el.style.setProperty('--ci-r', parseFloat(s.paddingRight) + 'px');
      el.style.setProperty('--ci-w', 'auto');
      return; }
    el.style.removeProperty('--ci-r');
    atRest(el, function () { measure(el, s); }); }
  function measure(el, s) { var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, r = document.createRange(), L = 1e9, T = 1e9, R = -1e9, h = 0;
    while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; r.selectNodeContents(n); var rs = r.getClientRects();
      for (var i = 0; i < rs.length; i++) { var q = rs[i]; if (!q.width) continue; if (q.left < L) L = q.left; if (q.right > R) R = q.right; if (q.top < T) { T = q.top; h = q.height; } } }
    var b = el.getBoundingClientRect(); if (R < L || !b.width || !el.offsetWidth) return;
    var block = !/flex|grid/.test(s.display);
    // a zoomed panel (the game pages zoom their panels to fit) measures in zoomed pixels; the 3D copy lives in the
    // heading's own pixels, so the measurements are scaled back
    var k = el.offsetWidth / b.width; if (Math.abs(k - 1) < 0.01) k = 1;
    var lh = parseFloat(s.lineHeight) || h * k;
    el.style.setProperty('--ci-lh', lh + 'px');
    if (block) {
      el.style.setProperty('--ci-x', parseFloat(s.paddingLeft) + 'px');
      el.style.setProperty('--ci-y', parseFloat(s.paddingTop) + 'px');
      el.style.setProperty('--ci-w', (el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)) + 'px');
      return; }
    el.style.setProperty('--ci-x', ((L - b.left) * k - el.clientLeft) + 'px');
    el.style.setProperty('--ci-y', ((T - b.top) * k - el.clientTop - (lh - h * k) / 2) + 'px');
    el.style.setProperty('--ci-w', ((R - L) * k + 0.5) + 'px'); }
  // a heading whose letters are mid-scramble (motion.js) is skipped; it asks to be measured again once it settles
  function relines() { document.querySelectorAll('[data-ci-x]').forEach(function (e) { if (e.classList.contains('ma-dec')) return; build(e); }); document.documentElement.classList.remove('ma-ci-rs'); }
  var rt; function later() { clearTimeout(rt); rt = setTimeout(relines, 200); }
  window.maCiRelines = later;
  // The 3D copy only lines up when all the text inside is heading text at one size, in one flow of lines.
  function uniform(el, size) { var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; var p = n.parentElement, s = getComputedStyle(p);
      if (!/atomic.?marker|cracked.?imperia|cinzel|CI Face/i.test(s.fontFamily) || s.fontSize !== size) return false;
      for (var q = p; q && q !== el; q = q.parentElement) if (getComputedStyle(q).display !== 'inline') return false; }
    return true; }
  // Turned or scaled text (the rotated "Reward Unlocked!" stamps) gets the new font without the 3D layer.
  function turned(el) { for (var q = el; q && q !== document.body; q = q.parentElement) { var tf = getComputedStyle(q).transform; if (tf && tf !== 'none' && !/^matrix\(1, 0, 0, 1,/.test(tf)) return true; } return false; }
  // The new logo (Maurice, 10/9): every copy of the old white wordmark, in the Squarespace header, the hunt menu, and the
  // game pages, becomes the new cracked logo.
  var LOGO = BASE + 'assets/img/logo-2026-white.webp?v=2';
  function logos() { var im = document.getElementsByTagName('img');
    for (var i = 0; i < im.length; i++) { var g = im[i], s = g.getAttribute('src') || g.getAttribute('data-src') || '';
      if (g.dataset.maLogo || !/Maurice\+Africh\+Logo\+-\+White|\/tm-wordmark\./i.test(s + (g.currentSrc || ''))) continue;
      g.dataset.maLogo = '1'; padSoon(); g.removeAttribute('srcset'); g.removeAttribute('data-srcset'); g.removeAttribute('sizes'); g.src = LOGO; } }
  // Browser-tab icon (Maurice, 10/9): the cracked Comet, Scarlet in light mode and white in dark mode. Squarespace's own
  // setting holds the same picture; this covers pages before that copy refreshes. (Skipped on the shop, which has its own.)
  if (!/shop\.mauriceafrich|myshopify/.test(location.hostname)) (function () { var head = document.head || document.documentElement;
    [].forEach.call(document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]'), function (l) { l.parentNode.removeChild(l); });
    [['light', 'favicon-2026-light.png'], ['dark', 'favicon-2026-dark.png']].forEach(function (m) { var l = document.createElement('link'); l.rel = 'icon'; l.type = 'image/png';
      l.media = '(prefers-color-scheme: ' + m[0] + ')'; l.href = BASE + 'assets/img/' + m[1]; head.appendChild(l); });
    var a = document.createElement('link'); a.rel = 'apple-touch-icon'; a.href = BASE + 'assets/img/favicon-2026-light.png'; head.appendChild(a); })();
  // Twice the room under the logo as above it (Maurice, 10/9), in every header at every width.
  function padLogo() { [].forEach.call(document.querySelectorAll('img[data-ma-logo]'), function (g) {
    var bar = g.closest('#header, #hunt-nav, header'), box = g.closest('.header-title-logo, .header-mobile-logo, .mn-logo') || g.parentElement;
    if (!bar || !box || !g.getBoundingClientRect().height) return;
    box.style.removeProperty('padding-bottom');
    var r = g.getBoundingClientRect(), b = bar.getBoundingClientRect(), above = r.top - b.top, below = b.bottom - r.bottom;
    var add = Math.round(2 * above - below); if (add > 0) box.style.setProperty('padding-bottom', add + 'px', 'important'); }); }
  var pt; function padSoon() { clearTimeout(pt); pt = setTimeout(padLogo, 150); }
  window.addEventListener('resize', padSoon); window.addEventListener('load', padSoon);
  document.addEventListener('load', function (e) { if (e.target && e.target.dataset && e.target.dataset.maLogo) padSoon(); }, true);
  function scan() { logos(); var all = document.body ? document.body.getElementsByTagName('*') : [];
    for (var i = 0; i < all.length; i++) { var el = all[i]; if (el.dataset && el.dataset.ci) continue;
      var cs = getComputedStyle(el), ff = cs.fontFamily; if (!HEAD.test(ff)) continue;
      el.dataset.ci = '1';
      el.style.setProperty('font-family', "'CI Face'," + ff, 'important'); el.style.setProperty('font-weight', '400', 'important');
      var keep = kept(el);
      if (!keep) el.style.setProperty('text-transform', 'uppercase', 'important');
      var c = cs.color;
      // The footer sign-off ("This website was designed by sky pirates", Maurice 10/9): lighter, with double the room.
      var foot = /designed by sky pirates/i.test(el.textContent || '') && el.closest('footer, .sqs-block');
      if (foot) { c = 'rgb(179, 194, 184)'; el.style.setProperty('color', c, 'important'); el.style.setProperty('-webkit-text-fill-color', c, 'important'); }
      el.style.setProperty('--ci-depth', dark(c) ? 'color-mix(in srgb, ' + c + ' 35%, #fff)' : 'color-mix(in srgb, ' + c + ' 42%, #000)');
      // Aura Spectrum cards (Maurice, 10/9): the 3D takes the card's own color instead of a gray: a darker shade of
      // it behind light lettering, a lighter shade behind dark lettering.
      var card = el.closest && el.closest('#ma-aura .au-card');
      if (card) { var cb = getComputedStyle(card), m = (cb.backgroundImage.match(/rgba?\([^)]*\)/) || [cb.backgroundColor])[0];
        if (m && !/rgba\(0, 0, 0, 0\)/.test(m)) el.style.setProperty('--ci-depth', dark(c) ? 'color-mix(in srgb, ' + m + ' 55%, #fff)' : 'color-mix(in srgb, ' + m + ' 50%, #000)'); }
      // One 3D layer per heading: on the outermost heading element, so pieces inside it aren't doubled.
      var p = el.parentElement, inner = false; while (p) { if (p.hasAttribute && p.hasAttribute('data-ci-d')) { inner = true; break; } p = p.parentElement; }
      if (inner) continue;
      el.setAttribute('data-ci-d', '');
      if (keep) el.style.setProperty('--ci-lh', cs.lineHeight === 'normal' ? '1.2' : cs.lineHeight);
      else { var h0 = el.offsetHeight;
        el.style.setProperty('line-height', '1.05', 'important'); el.style.setProperty('letter-spacing', '0.03em', 'important'); el.style.setProperty('text-wrap', 'balance');
        var lost = h0 - el.offsetHeight;
        // Only for headings in normal page flow; labels inside bars, badges, and positioned boxes keep their size.
        var pd = el.parentElement ? getComputedStyle(el.parentElement).display : '';
        if (lost > 1 && cs.display === 'block' && cs.position === 'static' && !/flex|grid/.test(pd)) { el.style.setProperty('padding-top', 'calc(' + cs.paddingTop + ' + ' + (lost / 2) + 'px)', 'important'); el.style.setProperty('padding-bottom', 'calc(' + cs.paddingBottom + ' + ' + (lost / 2) + 'px)', 'important'); } }
      if (foot) { var fb = el.closest('h1,h2,h3,h4,h5,h6,p') || el, fs2 = getComputedStyle(fb);
        el.style.removeProperty('padding-top'); el.style.removeProperty('padding-bottom');
        fb.style.setProperty('padding-top', (parseFloat(fs2.paddingTop) * 2 + 6) + 'px', 'important'); fb.style.setProperty('padding-bottom', (parseFloat(fs2.paddingBottom) * 2 + 6) + 'px', 'important');
        fb.style.setProperty('margin-top', (parseFloat(fs2.marginTop) * 2) + 'px', 'important'); fb.style.setProperty('margin-bottom', (parseFloat(fs2.marginBottom) * 2) + 'px', 'important'); }
      // Titles with a hand-placed line break ("Welcome to / the Hunt!", Maurice 10/9) stay on exactly those lines.
      if (el.querySelector('br') && /^H[1-3]$/.test(el.tagName)) { el.style.setProperty('white-space', 'nowrap', 'important'); el.dataset.ciFit = el.style.getPropertyValue('font-size') || ''; fit(el); }
      // One-word headings (the profile's point totals, 10/9) never break inside the word; they shrink to fit instead.
      else if (!keep && cs.display !== 'inline' && /^\S+$/.test((el.textContent || '').trim())) { el.style.setProperty('white-space', 'nowrap', 'important'); el.dataset.ciOne = ''; one(el); }
      // Longer headings wrap at spaces only; one too-long word ("A NEW TRANSMISSION" on a 360px phone) shrinks the
      // heading to fit instead of breaking inside the word (QA 2026-11-14).
      else if (!keep && cs.display === 'block' && /^H[1-3]$/.test(el.tagName)) { el.style.setProperty('overflow-wrap', 'normal', 'important'); el.style.setProperty('word-break', 'normal', 'important'); el.style.setProperty('hyphens', 'none', 'important'); el.dataset.ciOne = ''; one(el); }
      if (cs.display !== 'inline' && (el.innerText || '').trim() && uniform(el, cs.fontSize) && !turned(el)) {
        if (cs.position === 'static') el.style.setProperty('position', 'relative');
        build(el, true); if (ciRO) ciRO.observe(el); } } }
  // Shrink a no-wrap title just enough that its longest line fits its column (never bigger than the page set it).
  function fit(el) { var o = el.dataset.ciFit; if (o) el.style.setProperty('font-size', o); else el.style.removeProperty('font-size'); var pe = el.parentElement, ps = pe && getComputedStyle(pe), w = pe ? pe.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) : 0;
    if (w && el.scrollWidth > w) el.style.setProperty('font-size', (parseFloat(getComputedStyle(el).fontSize) * w / el.scrollWidth * 0.98) + 'px', 'important'); }
  // A one-word heading is only resized once it is too wide for its box; until then the page's own size stands.
  function one(el) { if (el.dataset.ciFit !== undefined) return fit(el); var pe = el.parentElement, ps = pe && getComputedStyle(pe), w = pe ? pe.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) : 0;
    if (w && el.scrollWidth > w) { el.dataset.ciFit = el.style.getPropertyValue('font-size') || ''; fit(el); } }
  function refit() { [].forEach.call(document.querySelectorAll('[data-ci-fit]:not([data-ci-one])'), fit); [].forEach.call(document.querySelectorAll('[data-ci-one]'), one); }
  // Only a change of width hides the 3D: phones resize the height whenever the address bar slides in or out.
  var lastW = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; document.documentElement.classList.add('ma-ci-rs'); } refit(); later(); });
  if (document.fonts) document.fonts.ready.then(function () { refit(); later(); });
  var t; function soon() { clearTimeout(t); t = setTimeout(function () { scan(); later(); }, 120); }
  // New sections get scanned; text that changes in place (counters) only refreshes the 3D lines.
  // Headings whose own text changes (counting-up numbers) refresh their 3D on the next frame, so it never trails.
  var live = [], raf = 0;
  // a heading whose box changes size (a home slider strip opening and closing, so its words wrap differently) rebuilds its
  // 3D copy (Maurice, 2026-11-13: 'font off on home', LIBRARY JOURNAL)
  var ciRO = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (en) { var h = en.target; if (h.classList.contains('ma-dec')) return; if (live.indexOf(h) < 0) live.push(h); }); if (live.length && !raf) raf = requestAnimationFrame(flush); }) : null;
  function flush() { raf = 0; live.forEach(function (e) { if (e.dataset.ciOne !== undefined) one(e); else if (e.dataset.ciFit !== undefined) fit(e); build(e); }); live = []; }
  function start() { scan(); later(); new MutationObserver(function (ms) {
    var added = false;
    for (var i = 0; i < ms.length; i++) { var m = ms[i], n = m.target.nodeType === 1 ? m.target : m.target.parentElement, h = n && n.closest && n.closest('[data-ci-x]');
      if (h) { if (live.indexOf(h) < 0) live.push(h); continue; }
      if (m.type === 'childList') for (var k = 0; k < m.addedNodes.length; k++) if (m.addedNodes[k].nodeType === 1) added = true; }
    if (live.length && !raf) raf = requestAnimationFrame(flush);
    if (added) soon(); else later(); }).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('load', soon); window.addEventListener('resize', later);
  if (document.fonts) { document.fonts.addEventListener('loadingdone', later); document.fonts.ready.then(later); }
})();
