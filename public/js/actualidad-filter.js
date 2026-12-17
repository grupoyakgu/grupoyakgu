/* Actualidad: switch between categories (shareable via #hash) and "show more". */
(function () {
  var cfg = window.ACTUALIDAD_I18N || { shown: '{a} / {b}', pageSize: 10 };
  document.addEventListener('DOMContentLoaded', function () {
    var items = Array.prototype.slice.call(document.querySelectorAll('.actualidad-item[data-cat]'));
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
    var more = document.getElementById('actualidad-more');
    var info = document.querySelector('.pagination-info');
    var empty = document.querySelector('.actualidad-empty');
    if (!items.length || !buttons.length) return;

    var filter = 'all';
    var visible = cfg.pageSize;

    function render() {
      var matching = items.filter(function (i) { return filter === 'all' || i.dataset.cat === filter; });
      items.forEach(function (i) { i.hidden = true; });
      matching.slice(0, visible).forEach(function (i) { i.hidden = false; });
      var shown = Math.min(visible, matching.length);
      if (info) info.textContent = matching.length ? cfg.shown.replace('{a}', shown).replace('{b}', matching.length) : '';
      if (more) more.hidden = shown >= matching.length;
      if (empty) empty.hidden = matching.length > 0;
      buttons.forEach(function (b) {
        var on = b.dataset.filter === filter;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function setFilter(f, updateHash) {
      filter = buttons.some(function (b) { return b.dataset.filter === f; }) ? f : 'all';
      visible = cfg.pageSize;
      render();
      if (updateHash && history.replaceState) {
        history.replaceState(null, '', filter === 'all' ? location.pathname + location.search : '#' + filter);
      }
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () { setFilter(b.dataset.filter, true); });
    });
    if (more) more.addEventListener('click', function () { visible += cfg.pageSize; render(); });

    setFilter(location.hash.replace('#', ''), false);
  });
})();
