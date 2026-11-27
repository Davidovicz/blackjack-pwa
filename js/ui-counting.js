/* ui-counting.js — zakładka Liczenie (Hi-Lo) */
(function (root) {
  'use strict';
  var app, el = {};
  function $(id) { return document.getElementById(id); }
  function signed(n) { return (n > 0 ? '+' : '') + n; }
  function fmt(n) { return String(n).replace('.', ','); }

  function render() {
    var c = app.counter, s = app.settings;
    var tc = c.trueCount();
    el.rc.textContent = signed(c.state.rc);
    el.tc.textContent = signed(tc);
    el.tc.className = 'stat-value ' + (tc > 0 ? 'pos' : tc < 0 ? 'neg' : '');
    el.rc.className = 'stat-value ' + (c.state.rc > 0 ? 'pos' : c.state.rc < 0 ? 'neg' : '');
    el.dealt.textContent = c.state.dealt + ' / ' + (s.decks * 52);
    el.left.textContent = fmt(c.decksLeft());
    var units = root.COUNTING.betUnits(tc, s.spread);
    var euro = Math.round(units * s.unit * 100) / 100;
    el.bet.textContent = 'Stawka: ' + units + ' j. = ' + fmt(euro) + ' €';
    el.dev.textContent = s.deviations ? 'Odchylenia włączone — Doradca korzysta z tego TC.' : '';
  }

  function tap(group, btn) {
    app.counter.add(group);
    app.saveCounter();
    app.buzz();
    btn.classList.remove('flash'); void btn.offsetWidth; btn.classList.add('flash');
    render();
  }

  root.UI_COUNTING = {
    init: function (a) {
      app = a;
      el.rc = $('cnt-rc'); el.tc = $('cnt-tc'); el.dealt = $('cnt-dealt'); el.left = $('cnt-left');
      el.bet = $('cnt-bet'); el.dev = $('cnt-dev');
      Array.prototype.forEach.call(document.querySelectorAll('.count-btn'), function (b) {
        b.addEventListener('click', function () { tap(b.dataset.group, b); });
      });
      $('cnt-undo').addEventListener('click', function () {
        if (app.counter.undo()) { app.saveCounter(); render(); }
      });
      var shuffleArmed = 0;
      var shuffleBtn = $('cnt-shuffle');
      shuffleBtn.addEventListener('click', function () {
        // dwa stuknięcia w ciągu 2 s, żeby nie skasować liczenia przez przypadek
        var now = Date.now();
        if (app.counter.state.dealt === 0 || now - shuffleArmed < 2000) {
          app.counter.shuffle(); app.saveCounter(); render();
          shuffleArmed = 0; shuffleBtn.textContent = 'Tasowanie';
        } else {
          shuffleArmed = now; shuffleBtn.textContent = 'Stuknij ponownie';
          setTimeout(function () { if (shuffleArmed === now) { shuffleArmed = 0; shuffleBtn.textContent = 'Tasowanie'; } }, 2000);
        }
      });
      render();
    },
    refresh: function () { render(); }
  };
})(typeof self !== 'undefined' ? self : this);
