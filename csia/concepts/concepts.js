// Shared behaviour for csia/concepts/*: per-area "done" progress (localStorage) and TOC sync.
(() => {
  const KEY = 'csia-concepts-done-v1';
  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  };
  const save = (state) => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  };

  function init() {
    const state = load();
    const areas = [...document.querySelectorAll('section.area[id]')];
    const bar = document.querySelector('.c-progress .bar > i');
    const label = document.querySelector('.c-progress [data-count]');

    const render = () => {
      const done = areas.filter((a) => state[a.id]).length;
      if (bar) bar.style.width = areas.length ? `${(done / areas.length) * 100}%` : '0';
      if (label) label.textContent = `${done} / ${areas.length} 영역 완료`;
      areas.forEach((a) => {
        const link = document.querySelector(`.c-toc a[href="#${a.id}"]`);
        if (link) link.classList.toggle('done', !!state[a.id]);
      });
    };

    areas.forEach((area) => {
      const box = area.querySelector('.done-toggle input');
      if (!box) return;
      box.checked = !!state[area.id];
      box.addEventListener('change', () => {
        if (box.checked) state[area.id] = true; else delete state[area.id];
        save(state);
        render();
      });
    });
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
