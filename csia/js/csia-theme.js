/* CSIA shared theme state. Load synchronously in <head> before page scripts.
   All CSIA pages share one light/dark choice; legacy per-page keys are kept in sync. */
(function () {
  var KEYS = ['cbt_theme', 'theme', 'csia_theme'];
  var root = document.documentElement;

  function read() {
    try {
      for (var i = 0; i < KEYS.length; i++) {
        var v = localStorage.getItem(KEYS[i]);
        if (v === 'light' || v === 'dark') return v;
      }
    } catch (e) {}
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function save(theme) {
    try { KEYS.forEach(function (k) { localStorage.setItem(k, theme); }); } catch (e) {}
  }

  var theme = read();
  save(theme);
  root.setAttribute('data-theme', theme);

  // Persist toggles made by page-specific scripts.
  new MutationObserver(function () {
    var t = root.getAttribute('data-theme');
    if (t === 'light' || t === 'dark') save(t);
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  document.addEventListener('DOMContentLoaded', function () {
    if (document.querySelector('#themeToggleBtn, .themeToggleLandingBtn, #themeToggle, #theme, [data-theme-toggle]')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'csia-theme-fab';
    var sync = function () {
      var dark = root.getAttribute('data-theme') === 'dark';
      btn.textContent = dark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', dark ? '밝은 테마로 전환' : '어두운 테마로 전환');
      btn.title = btn.getAttribute('aria-label');
    };
    btn.addEventListener('click', function () {
      root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      sync();
    });
    sync();
    document.body.appendChild(btn);
  });
})();
