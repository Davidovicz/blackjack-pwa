/*
 * counting.js — liczenie Hi-Lo.
 */
(function (root) {
  'use strict';

  var GROUP_VALUE = { low: 1, mid: 0, high: -1 };

  // Wartość Hi-Lo pojedynczej karty (2..10, 11 = As)
  function hiloValue(card) {
    if (card >= 2 && card <= 6) return 1;
    if (card >= 7 && card <= 9) return 0;
    return -1;
  }

  // Szacowane talie do końca: zaokrąglone do pół talii, minimum 0,5
  function decksRemaining(decks, dealt) {
    var left = (decks * 52 - dealt) / 52;
    var r = Math.round(left * 2) / 2;
    return Math.max(0.5, r);
  }

  // True count = RC / talie do końca, zaokrąglone w dół
  function trueCount(rc, decksLeft) {
    var tc = Math.floor(rc / decksLeft);
    return tc === 0 ? 0 : tc; // bez -0
  }

  // Sugestia stawki w jednostkach. Rampa dla spreadu 1–8: TC≤1→1, 2→2, 3→4, 4→6, 5+→8
  function betUnits(tc, maxSpread) {
    var s = Math.max(1, maxSpread || 8);
    var base;
    if (tc <= 1) base = 1;
    else if (tc === 2) base = 2;
    else if (tc === 3) base = 4;
    else if (tc === 4) base = 6;
    else base = 8;
    var units = 1 + Math.round((base - 1) * (s - 1) / 7);
    return Math.min(s, Math.max(1, units));
  }

  function createCounter(decks) {
    var state = { decks: decks || 6, rc: 0, dealt: 0, history: [] };
    return {
      state: state,
      add: function (group) {
        var v = GROUP_VALUE[group];
        if (v === undefined) throw new Error('Zła grupa: ' + group);
        state.rc += v; state.dealt++; state.history.push(v);
      },
      undo: function () {
        if (!state.history.length) return false;
        state.rc -= state.history.pop(); state.dealt--;
        return true;
      },
      shuffle: function () { state.rc = 0; state.dealt = 0; state.history = []; },
      setDecks: function (d) { state.decks = d; },
      decksLeft: function () { return decksRemaining(state.decks, state.dealt); },
      trueCount: function () { return trueCount(state.rc, decksRemaining(state.decks, state.dealt)); }
    };
  }

  var COUNTING = {
    GROUP_VALUE: GROUP_VALUE,
    hiloValue: hiloValue,
    decksRemaining: decksRemaining,
    trueCount: trueCount,
    betUnits: betUnits,
    createCounter: createCounter
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = COUNTING;
  else root.COUNTING = COUNTING;
})(typeof self !== 'undefined' ? self : this);
