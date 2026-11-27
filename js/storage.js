/* storage.js — localStorage owinięty w try/catch (tryb prywatny, brak miejsca itp.) */
(function (root) {
  'use strict';
  var PREFIX = 'bjpwa.';
  var memory = {};

  var STORAGE = {
    load: function (key, fallback) {
      try {
        var raw = root.localStorage.getItem(PREFIX + key);
        if (raw === null) return memory[key] !== undefined ? memory[key] : fallback;
        var v = JSON.parse(raw);
        return v === null || v === undefined ? fallback : v;
      } catch (e) {
        return memory[key] !== undefined ? memory[key] : fallback;
      }
    },
    save: function (key, value) {
      memory[key] = value;
      try { root.localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    },
    remove: function (key) {
      delete memory[key];
      try { root.localStorage.removeItem(PREFIX + key); } catch (e) { /* ignoruj */ }
    }
  };

  root.STORAGE = STORAGE;
})(typeof self !== 'undefined' ? self : this);
