// Dukaan page: click ginti + review (Harnatand.com)
(function () {
  var box = document.getElementById('x-reviews');
  var slug = box && box.dataset.slug;
  if (!slug) return;
  function hit(a) {
    try {
      var d = JSON.stringify({ s: slug, a: a });
      if (navigator.sendBeacon) navigator.sendBeacon('/api/hit', new Blob([d], { type: 'application/json' }));
      else fetch('/api/hit', { method: 'POST', body: d, headers: { 'content-type': 'application/json' }, keepalive: true });
    } catch (e) {}
  }
  if (!sessionStorage.getItem('v-' + slug)) { sessionStorage.setItem('v-' + slug, 1); hit('view'); }
  document.querySelectorAll('[data-hit]').forEach(function (el) { el.addEventListener('click', function () { hit(el.dataset.hit); }); });
  document.querySelectorAll('[data-status-share]').forEach(function (el) { el.addEventListener('click', function () { hit('share'); }); });

  var dev = localStorage.getItem('hn-dev');
  if (!dev) { dev = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); localStorage.setItem('hn-dev', dev); }

  var list = box.querySelector('.x-rv-list'), sum = box.querySelector('.x-rv-sum');
  function esc(s) { var d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }
  function stars(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
  fetch('/api/reviews?s=' + slug).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.count) { sum.textContent = 'अभी कोई रिव्यू नहीं — पहला रिव्यू आप दीजिए!'; return; }
    sum.innerHTML = '<b style="font-size:1.4em;color:#D9442A">★ ' + j.avg + '</b> / 5 · ' + j.count + ' रिव्यू';
    list.innerHTML = j.reviews.map(function (r) {
      return '<div style="padding:10px 0;border-top:1px solid #e6dcc6"><b>' + esc(r.name) + '</b> <span style="color:#F5B028">' + stars(r.stars) + '</span><br>' + esc(r.body) + '</div>';
    }).join('');
  }).catch(function () { sum.textContent = ''; });

  var form = box.querySelector('form'), pick = 0, msg = box.querySelector('.x-rv-msg');
  form.querySelectorAll('[data-star]').forEach(function (b) {
    b.addEventListener('click', function () {
      pick = +b.dataset.star;
      form.querySelectorAll('[data-star]').forEach(function (x) { x.style.color = +x.dataset.star <= pick ? '#F5B028' : '#ccc'; });
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!pick) { msg.textContent = 'कृपया 1 से 5 स्टार चुनें'; return; }
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ s: slug, name: form.name.value, body: form.body.value, stars: pick, device: dev }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { msg.textContent = j.msg || (j.ok ? 'धन्यवाद!' : 'कुछ गड़बड़ हुई'); if (j.ok) form.reset(); btn.disabled = false; })
      .catch(function () { msg.textContent = 'नेटवर्क की दिक्कत, फिर कोशिश करें'; btn.disabled = false; });
  });
})();
