/* ui-settings.js — zakładka Ustawienia */
(function (root) {
  'use strict';
  var app;
  function $(id) { return document.getElementById(id); }

  function parse(v) {
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (/^\d+$/.test(v)) return Number(v);
    return v;
  }

  function render() {
    var s = app.settings;
    Array.prototype.forEach.call(document.querySelectorAll('[data-setting]'), function (group) {
      var key = group.dataset.setting;
      Array.prototype.forEach.call(group.querySelectorAll('.seg'), function (b) {
        b.classList.toggle('active', parse(b.dataset.v) === s[key]);
      });
    });
    $('set-65').classList.toggle('hidden', s.bj !== '6:5');
    var unit = $('set-unit');
    if (document.activeElement !== unit) unit.value = s.unit;
  }

  root.UI_SETTINGS = {
    init: function (a) {
      app = a;
      Array.prototype.forEach.call(document.querySelectorAll('[data-setting]'), function (group) {
        var key = group.dataset.setting;
        group.addEventListener('click', function (e) {
          var b = e.target.closest('.seg');
          if (!b) return;
          app.update(key, parse(b.dataset.v));
        });
      });
      $('set-unit').addEventListener('change', function (e) {
        var v = parseFloat(String(e.target.value).replace(',', '.'));
        if (!(v > 0)) v = 10;
        app.update('unit', v);
      });
      render();
    },
    refresh: function () { render(); }
  };
})(typeof self !== 'undefined' ? self : this);
