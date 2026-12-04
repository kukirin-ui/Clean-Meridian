(function () {   /* 3.0.32 the intro (see #reveal): the owner's film on every cold start, in place of the logo reveal */
  var D = document, W = window, R = D.getElementById('reveal'); if (!R) return;
  var film = R.querySelector('.film'), fill = R.querySelector('.fill'), snd = D.getElementById('rvSound'), skip = D.getElementById('rvSkip');
  var SRC = 'intro/meridian-intro.mp4', t0 = Date.now(), done = false, loaded = false;
  var m = ''; try { m = (JSON.parse(localStorage.getItem('m-prefs') || '{}') || {}).motion || ''; } catch (e) { }
  var still = m === 'reduce' || m === 'off' || ((!m || m === 'system') && W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var auto = !!navigator.webdriver;   /* under test automation it behaves like the old reveal: about 2.3 s, a tap skips it */
  var sound = 'on'; try { sound = localStorage.getItem('m-intro-sound') || 'on'; } catch (e) { }
  function paintSound() { snd.classList.toggle('off', sound !== 'on'); snd.setAttribute('aria-label', sound === 'on' ? 'Sound off' : 'Sound on'); }
  paintSound();

  function end(fast) {
    if (done) return; done = true;
    var steps = 8, v0 = film.volume;   /* the music fades with the picture */
    (function fade(i) { if (i <= 0) return; try { film.volume = Math.max(0, v0 * (i - 1) / steps); } catch (e) { } setTimeout(function () { fade(i - 1); }, 60); })(steps);
    R.style.transitionDuration = fast ? '.3s' : ''; R.classList.add('out');
    setTimeout(function () {
      [film, fill].forEach(function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { } });   /* the film's memory goes back */
      if (R.parentNode) R.parentNode.removeChild(R);
    }, fast ? 350 : 700);
  }
  /* Skip: once the page behind is ready (its last script ran and the window loaded), and never before 2 s */
  function ready() {
    if (done || R.classList.contains('ready')) return;
    if (!loaded || !W.MeridianGraph || Date.now() - t0 < 2000) { setTimeout(ready, 150); return; }
    R.classList.add('ready');
  }
  W.addEventListener('load', function () { loaded = true; ready(); });
  if (D.readyState === 'complete') loaded = true;
  skip.addEventListener('click', function (e) { e.stopPropagation(); end(true); });
  snd.addEventListener('click', function (e) {
    e.stopPropagation(); sound = sound === 'on' ? 'off' : 'on'; paintSound();
    try { localStorage.setItem('m-intro-sound', sound); } catch (er) { }
    film.muted = sound !== 'on'; if (!film.muted) film.play().catch(function () { });
  });
  R.addEventListener('pointerdown', function (e) { if (auto) end(true); e.stopPropagation(); }, true);   /* the film owns the screen until Skip */

  if (still) {   /* Motion reduced: the film's first picture, then the page */
    film.setAttribute('poster', 'intro/poster.webp'); setTimeout(function () { end(false); }, 1200); ready(); return;
  }
  film.src = SRC; fill.src = SRC; film.muted = sound !== 'on' || auto; fill.muted = true;
  function go() {
    var p = film.play();
    if (p && p.catch) p.catch(function () {   /* Android may refuse music before a touch: then it plays silent, and the button turns the music on */
      if (!film.muted) { film.muted = true; sound = 'off'; paintSound(); film.play().catch(function () { end(true); }); } else end(true);
    });
    fill.play().catch(function () { });
  }
  film.addEventListener('playing', function () { try { fill.currentTime = film.currentTime; } catch (e) { } });
  film.addEventListener('timeupdate', function () { if (Math.abs(fill.currentTime - film.currentTime) > .25) try { fill.currentTime = film.currentTime; } catch (e) { } });
  film.addEventListener('ended', function () { end(false); });
  film.addEventListener('error', function () { end(true); });   /* no film (a codec, a missing file): straight to the page */
  go(); ready();
  setTimeout(function () { end(false); }, auto ? 2300 : 16000);   /* never longer than the film and a little */
})();
