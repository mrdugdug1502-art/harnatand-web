// Shop/hospital photo slider: up to 3 photos, auto-advance every 2 s.
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.x-slides').forEach(function (box) {
    var n = +box.getAttribute('data-slides') || 1;
    if (n < 2) return;
    var track = box.querySelector('.x-slides-track');
    var dots = box.querySelectorAll('.x-slides-dots i');
    var i = 0;
    function go(k) {
      i = (k + n) % n;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      dots.forEach(function (d, j) { d.className = j === i ? 'on' : ''; });
    }
    if (!reduce) setInterval(function () { if (!document.hidden) go(i + 1); }, 2000);
    // swipe on phones
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    });
  });
})();
