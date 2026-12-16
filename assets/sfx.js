/* Sound effects and theme songs for the arcade games, the daily puzzles, and the Adventure (Maurice, 2026-12-09: 'I just
   downloaded a bunch of sound effects that I want to use in the arcade, can you add those to all the applicable games and the
   build your own adventure?'; 2026-12-10: 'I want every game to have a theme song that fits the game and sound effects for
   enjoyment').
   His sounds, in assets/sfx: coin, explode, heal, jump, lose, dice, slash, click and funlose as he made them (2026-12-09), and
   the rest cut from the packs he downloaded 2026-12-10.
   Theme songs in assets/music, one per game, leveled to the same loudness.
   A page calls MASfx.play('coin'). Nothing plays until the player first taps, clicks, or presses a key (browsers hold sound until
   then). Sound on / off and Music on / off are each kept on the device for every game.
   MASfx.play(name, { vol: 0..1, rate: playback speed, gap: ms a sound waits before it can play again, soft: dB taken off the
   treble above about 2.5 kHz, for a gentler sound (Hold the Wall!, Maurice 2026-12-10: 'make the sound effects all a little softer
   and gentler on the ears'), wait: ms a sound still loading may come late (400 unless set; later than that it is left out) })
   Fourth round (2026-12-11): new songs from the packs he downloaded that day; Sort the Shelf's book sounds from his hardback
   book pack (bookpick, bookback, riffle); Airship Runner's thruster puff (airpuff); Hold the Wall!'s blade swish (bladeslash).
   Fifth round (Maurice 2026-12-13): Sort the Shelf's flying books (riffle, now a thick book's pages thumbed through); Airship
   Runner's lane change (slide: his cartoon fast swish at double speed); Hold the Wall!'s blade and axe strikes (bladeslash,
   bladeslash2, axeslash, axeslash2: arrow hits from his arrow pack); new songs for five games.
   Sixth round (Maurice 2026-12-14): Sort the Shelf's book pick-up (bookpick: his hardback book closing); Airship Runner's lane
   change (slide: the part of his dark magic spell he marked); Crest Quest's tap (glock: his muted glockenspiel note); Trench
   Run's shots (the Hold the Wall! shot, smaller and quieter); Hold the Wall!'s strikes (one soft sound for every fighter:
   bladeslash); Matching Auras' song (his Deep in Thought); Sky Mines' song without the silence it opened with; Blades & Brass's
   music 25% lower under the clicks.
   Seventh round (Maurice 2026-12-15): every sound starts the moment it is asked for (heardAt, below, skips whatever a file opens with
   before it can be heard; Sort the Shelf's two book sounds and Airship Runner's lane change are cut to their hits, tighter than
   before), and every game's song plays at one level (LEVEL, below): Trench Run's, 25% lower than it was, then 25% lower again the
   same day. Every explosion plays at half the volume it did (TRIM, below).
   MASfx.music(song) names the page's song; MASfx.musicStart() plays it (from a tap or a key), MASfx.musicStop() stops it. */
(function () {
  if (window.MASfx) return;
  var MP3 = ['explode', 'heal', 'jump', 'lose', 'dice', 'slash', 'click', 'funlose'];
  // (only sounds a game plays: the first tap loads every one of these, so one that nothing plays any more comes off the list)
  var M4A = ['coin', 'flip', 'shipzip', 'softclick', 'thunder', 'smallboom', 'laser', 'poof', 'cannon', 'flywoosh', 'thud', 'key', 'metal',
             'crunch', 'tick', 'land', 'tap', 'bookpick', 'bookback', 'riffle', 'bladeslash', 'slide',
             'ko', 'gunshot', 'hurl', 'tkwave', 'shieldup', 'shieldhit', 'chime2', 'chime3', 'rare', 'zap', 'pierce', 'swish',
             'glock'];
  var NAMES = MP3.concat(M4A);
  var KEY = 'ma-sfx-off', MKEY = 'ma-music-off';
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/[^/]*$/, '') : 'https://africhmaurice.github.io/site/assets/';
  var BASE = ROOT + 'sfx/';
  var V = '?v=8';
  function url(n) { return BASE + n + (M4A.indexOf(n) >= 0 ? '.m4a' : '.mp3') + V; }
  var off = false, mOff = false;
  try { off = localStorage.getItem(KEY) === '1'; mOff = localStorage.getItem(MKEY) === '1'; } catch (e) {}
  var A = window.AudioContext || window.webkitAudioContext, ctx = null, master = null;
  var bufs = {}, heard = {}, files = {}, loading = {}, last = {}, tags = {};

  // a sound's file is fetched once, then decoded once the sound is open
  function file(n) {
    return files[n] || (files[n] = fetch(url(n)).then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(function () { files[n] = null; return null; }));
  }
  function load(n) {
    if (bufs[n] || loading[n] || !ctx) return loading[n];
    return loading[n] = file(n).then(function (ab) { if (!ab) throw 0; return new Promise(function (ok, no) { var p = ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); }); })
      .then(function (b) { heard[n] = heardAt(b); bufs[n] = b; files[n] = null; }).catch(function () { loading[n] = files[n] = null; });
  }
  // where a sound is first heard: within 20 dB of its loudest moment, less 3 ms. What a file opens with before that (silence, a faint
  // lead-in, the blank some browsers add as they decode) is skipped, so the sound lands with the move that made it (Maurice
  // 2026-12-15: 'there's too much of a delay in the book sound', 'a slight delay in the movement sound')
  function heardAt(b) {
    var x = b.getChannelData(0), y = b.numberOfChannels > 1 ? b.getChannelData(1) : x, top = 0, i;
    for (i = 0; i < x.length; i++) top = Math.max(top, Math.abs(x[i]), Math.abs(y[i]));
    for (i = 0; i < x.length; i++) if (Math.abs(x[i]) >= top / 10 || Math.abs(y[i]) >= top / 10) break;
    return i < x.length ? Math.max(0, i / b.sampleRate - 0.003) : 0;
  }
  // the sounds this page plays, read from its own scripts. Their files are fetched once the page has settled, so the first one asked
  // for is ready too (a daily game picked up again after a reload has no START press to load them behind)
  var own = [];
  function mine() {
    if (own.length) return own;
    var s = Array.prototype.map.call(document.scripts, function (x) { return x.src ? '' : x.textContent; }).join(' ');
    return own = NAMES.filter(function (n) { return s.indexOf("'" + n + "'") >= 0; });
  }
  function ready() { setTimeout(function () { if (A && !off) mine().forEach(file); }, 800); }
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready);
  // a sound the phone has put to sleep (a call, a locked screen) is woken by the next tap
  function wake() { var p = ctx.state !== 'running' && ctx.state !== 'closed' && ctx.resume(); if (p && p.catch) p.catch(function () {}); return p; }
  // the first tap, click, or key opens the sound (and loads the rest of them: all together, about 370 KB)
  function unlock() {
    if (!A) return;
    try {
      // (the lowest delay the device offers, so a sound lands with the move that made it; Maurice, 2026-12-10: 'the woosh is
      // coming a little late')
      if (!ctx) { try { ctx = new A({ latencyHint: 'interactive' }); } catch (e) { ctx = new A(); } master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination); mine().forEach(load); }
      wake();
      NAMES.forEach(load);
    } catch (e) {}
  }
  ['pointerdown', 'touchstart', 'touchend', 'keydown', 'click'].forEach(function (ev) { addEventListener(ev, unlock, { capture: true, passive: true }); });

  // a sound turned down everywhere it plays (Maurice 2026-12-15: 'bring the explosions about 50% down')
  var TRIM = { explode: 0.5, smallboom: 0.5 };
  function play(n, o) {
    o = o || {};
    if (off || NAMES.indexOf(n) < 0) return;
    var now = Date.now(), gap = o.gap == null ? 50 : o.gap;
    if (last[n] && now - last[n] < gap) return;   // (the same sound many times in one moment is played once)
    last[n] = now;
    var vol = (o.vol == null ? 1 : Math.max(0, Math.min(1, o.vol))) * (TRIM[n] || 1), rate = o.rate || 1;
    var soon = function () { return Date.now() - now < (o.wait || 400); };   // (later than this, a sound no longer belongs to the move that asked for it)
    function go() {
      var s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime, from = heard[n] || 0, out = s;
      s.buffer = bufs[n]; s.playbackRate.value = rate; g.gain.value = vol;
      if (from) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); }   // (cut into: a 4 ms rise, so the cut never ticks)
      if (o.soft > 0) { var f = ctx.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = 2500; f.gain.value = -o.soft; s.connect(f); out = f; }
      out.connect(g); g.connect(master); s.start(t, from);
    }
    // a plain audio tag: no Web Audio, or the sound's file could not be loaded into it
    function tag() {
      try {
        var t = tags[n] || (tags[n] = new Audio(url(n)));
        var a = t.paused ? t : t.cloneNode();
        a.volume = vol * 0.8; a.playbackRate = rate; a.currentTime = 0;
        var p = a.play(); if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
    if (!ctx) return tag();
    try {
      // (still opening, or still loading: it plays the moment both are done)
      var opening = wake(), coming = bufs[n] ? null : load(n);
      if (bufs[n] && !(opening && opening.then)) return go();
      Promise.all([opening, coming]).then(function () { if (!soon()) return; if (bufs[n]) go(); else tag(); }).catch(function () {});
    } catch (e) { tag(); }
  }

  // ---- theme songs: one per game, looping quietly under it once the player starts --------------------------------------
  var song = null, el = null, want = false, fadeT = 0, level = 0, ending = false;
  // every song plays at one level (Maurice 2026-12-15, on Trench Run: 'can you bring the theme song down by like 25%? And whatever
  // level you have it after the change, make it that for all games', then 'let's take the theme music down like 25% more across the
  // board'). LEVEL is where Trench Run's sits with its volume cut by a quarter twice (0.38 to 0.285 to 0.214); LOUD is how loud each
  // song's own file is, so a louder file is played lower. Both are LUFS, the measure of how loud a song sounds. A new song: measure
  // its file (ffmpeg loudnorm, input_i) and add it here. The songs moved alone the second time: 'leave every other sound volume
  // where it is'.
  var LEVEL = -33.97, LOUD = { 'airship-runner': -21, 'blades-brass': -20.2, 'book-icons': -20.33, 'crest-quest': -20.59, 'goma-goons': -20.83,
    'hold-the-wall': -21.09, 'master-stacker': -20.03, 'matching-auras': -21.06, 'sky-gauntlet': -20.93, 'sky-gauntlet-boss': -21.05,
    'sky-mines': -19.37, 'skyword': -18.77, 'sort-the-shelf': -20.21, 'the-levian': -21.02, 'thread-the-needle': -21.12, 'trench-run': -20.57 };
  function svol() { return Math.min(1, Math.pow(10, (LEVEL - (LOUD[song] || -21)) / 20)); }
  function music(name) { song = name || null; }
  // an iPhone or iPad plays a page's song at full volume whatever the page sets (there the volume belongs to the side buttons), so on
  // those the song goes through the same mixer as the sound effects, which can turn it down, fade it, and silence it
  var fixed = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), gain = null;
  try { var probe = new Audio(); probe.volume = 0.5; setTimeout(function () { if (Math.abs(probe.volume - 0.5) > 0.01) fixed = true; }, 250); } catch (e) {}
  function route() {
    if (!fixed || gain || !ctx || !el || !el.crossOrigin) return;
    try { var s = ctx.createMediaElementSource(el); gain = ctx.createGain(); gain.gain.value = level; s.connect(gain); gain.connect(ctx.destination); } catch (e) {}
  }
  function setLevel(v) { level = Math.max(0, Math.min(1, v)); if (gain) gain.gain.value = level; else if (el) el.volume = level; }
  function fade(to, done) {
    clearInterval(fadeT); if (!el) return;
    fadeT = setInterval(function () {
      var up = to > level, v = level + (up ? 0.03 : -0.05);
      if ((up && v >= to) || (!up && v <= to)) { setLevel(to); clearInterval(fadeT); if (done) done(); return; }
      setLevel(v);
    }, 50);
  }
  function musicStart() {
    want = true;
    if (mOff || !song || document.hidden) return;
    try {
      if (!el) { el = new Audio(); if (fixed) el.crossOrigin = 'anonymous'; el.loop = true; el.preload = 'auto'; el.src = ROOT + 'music/' + song + '.m4a' + V; setLevel(0); }
      route();
      if (!el.paused) { if (ending) { ending = false; fade(svol()); } return; }   // (Music off, then straight back on: it comes back up)
      var p = el.play(); if (p && p.catch) p.catch(function () {});
      fade(svol());
    } catch (e) {}
  }
  // a game changes its song mid-play (Sky Gauntlet's boss music, Maurice 2026-12-10): the old one fades out, the new one in
  function musicSwap(name) {
    if (!name || name === song) return; song = name; ending = false;
    if (!el) { if (want) musicStart(); return; }
    var go = function () { try { el.src = ROOT + 'music/' + song + '.m4a' + V; setLevel(0); if (want && !mOff && !document.hidden) { var p = el.play(); if (p && p.catch) p.catch(function () {}); fade(svol()); } } catch (e) {} };
    if (!el.paused) fade(0, function () { try { el.pause(); } catch (e) {} go(); }); else go();
  }
  function musicStop(keepWant) { if (!keepWant) want = false; if (el && !el.paused) { ending = true; fade(0, function () { ending = false; try { el.pause(); } catch (e) {} }); } }
  function musicOn() { return !!(el && !el.paused); }
  // (phones suspend sound in the background: the song pauses there and picks up where it was when the page comes back)
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && ctx) { try { wake(); } catch (e) {} }
    if (document.hidden) { if (el && !el.paused) { try { el.pause(); } catch (e) {} } }
    else if (want && !mOff && el && el.paused) { try { var p = el.play(); if (p && p.catch) p.catch(function () {}); setLevel(svol()); } catch (e) {} }
  });

  function setOff(v) {
    off = !!v;
    try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (e) {}
    btns.forEach(paint);
    if (!off) { unlock(); play('coin', { vol: 0.6, gap: 0, wait: 3000 }); }
  }
  function setMusicOff(v) {
    mOff = !!v;
    try { localStorage.setItem(MKEY, mOff ? '1' : '0'); } catch (e) {}
    mbtns.forEach(mpaint);
    if (mOff) musicStop(true); else musicStart();
  }
  // the Sound on / Sound off and Music on / Music off buttons: a page puts them where it wants and styles them with its own look
  var btns = [], mbtns = [];
  var SV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ON_SVG = SV + '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var OFF_SVG = SV + '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  var M_ON = SV + '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
  var M_OFF = SV + '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/></svg>';
  function paint(b) {
    if (b.__words) b.textContent = off ? 'Sound off' : 'Sound on';
    else b.innerHTML = off ? OFF_SVG : ON_SVG;
    b.setAttribute('aria-pressed', off ? 'false' : 'true');
    b.setAttribute('aria-label', off ? 'Sound is off. Turn sound on' : 'Sound is on. Turn sound off');
    b.title = off ? 'Sound off' : 'Sound on';
  }
  function mpaint(b) {
    if (b.__words) b.textContent = mOff ? 'Music off' : 'Music on';
    else b.innerHTML = mOff ? M_OFF : M_ON;
    b.setAttribute('aria-pressed', mOff ? 'false' : 'true');
    b.setAttribute('aria-label', mOff ? 'Music is off. Turn music on' : 'Music is on. Turn music off');
    b.title = mOff ? 'Music off' : 'Music on';
  }
  function button(opts) {
    opts = opts || {};
    var b = document.createElement('button'); b.type = 'button'; b.className = opts.className || 'ma-sfx-btn'; b.__words = opts.words !== false;
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); setOff(!off); });
    btns.push(b); paint(b);
    return b;
  }
  function musicButton(opts) {
    opts = opts || {};
    var b = document.createElement('button'); b.type = 'button'; b.className = opts.className || 'ma-music-btn'; b.__words = opts.words !== false;
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); setMusicOff(!mOff); });
    mbtns.push(b); mpaint(b);
    return b;
  }
  window.MASfx = { play: play, button: button, isOff: function () { return off; }, setOff: setOff, names: NAMES.slice(),
    music: music, musicSwap: musicSwap, musicStart: musicStart, musicStop: musicStop, musicButton: musicButton, isMusicOff: function () { return mOff; },
    setMusicOff: setMusicOff, musicPlaying: musicOn, musicLevel: function () { return level; }, song: function () { return song; } };
})();
