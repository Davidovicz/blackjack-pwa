/* app.js — wspólny stan, zakładki, service worker */
(function (root) {
  'use strict';
  var VERSION = '1.1.0';
  var S = root.STORAGE;

  var DEFAULTS = {
    decks: 6, h17: false, das: true, surrender: false, bj: '3:2',
    unit: 10, spread: 8, deviations: false
  };

  var saved = S.load('settings', {}) || {};
  var settings = {};
  Object.keys(DEFAULTS).forEach(function (k) {
    settings[k] = saved[k] !== undefined ? saved[k] : DEFAULTS[k];
  });

  var counter = root.COUNTING.createCounter(settings.decks);
  var cs = S.load('counter', null);
  if (cs && typeof cs.rc === 'number' && Array.isArray(cs.history)) {
    counter.state.rc = cs.rc; counter.state.dealt = cs.dealt; counter.state.history = cs.history;
  }

  var uis = [root.UI_ADVISOR, root.UI_COUNTING, root.UI_TRAINER, root.UI_SETTINGS];

  var APP = {
    settings: settings,
    counter: counter,
    store: S,
    update: function (key, value) {
      settings[key] = value;
      if (key === 'decks') counter.setDecks(value);
      S.save('settings', settings);
      uis.forEach(function (u) { u.refresh(); });
    },
    saveCounter: function () {
      S.save('counter', { rc: counter.state.rc, dealt: counter.state.dealt, history: counter.state.history });
    },
    buzz: function () {
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* brak wibracji */ }
    }
  };

  uis.forEach(function (u) { u.init(APP); });

  // Zakładki
  var tabs = document.querySelectorAll('.tab');
  function showView(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.view'), function (v) { v.classList.toggle('active', v.id === id); });
    Array.prototype.forEach.call(tabs, function (t) { t.classList.toggle('active', t.dataset.view === id); });
    if (id === 'view-advisor') root.UI_ADVISOR.refresh();
    if (id === 'view-count') root.UI_COUNTING.refresh();
    try { sessionStorage.setItem('bjpwa.tab', id); } catch (e) { /* ignoruj */ }
  }
  Array.prototype.forEach.call(tabs, function (t) {
    t.addEventListener('click', function () { showView(t.dataset.view); });
  });
  try { var last = sessionStorage.getItem('bjpwa.tab'); if (last && document.getElementById(last)) showView(last); } catch (e) { /* ignoruj */ }

  document.getElementById('set-version').textContent = 'Wersja ' + VERSION;

  // Service worker (offline)
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* np. tryb prywatny */ });
    });
  }

  root.APP = APP;
})(typeof self !== 'undefined' ? self : this);
