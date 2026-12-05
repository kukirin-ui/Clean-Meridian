(function () {   /* the start reveal (see #reveal) */
  var R = document.getElementById('reveal'); if (!R) return;
  var m = ''; try { m = (JSON.parse(localStorage.getItem('m-prefs') || '{}') || {}).motion || ''; } catch (e) { }
  var still = m === 'reduce' || m === 'off' || ((!m || m === 'system') && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (still) R.classList.add('still');
  var done = false, t = setTimeout(end, still ? 700 : 2300);
  function end(fast) {
    if (done) return; done = true; clearTimeout(t);
    R.style.transitionDuration = fast ? '.25s' : (still ? '.3s' : ''); R.classList.add('out');
    setTimeout(function () { if (R.parentNode) R.parentNode.removeChild(R); }, fast ? 300 : 950);
    document.removeEventListener('pointerdown', skip, true);
  }
  function skip() { end(true); }
  document.addEventListener('pointerdown', skip, true);   /* a tap skips it and still reaches the menu */
})();
