'use strict';
var E = require('../js/engine.js');
var S = require('../js/strategy.js');

var A = 11;
var S17 = { decks: 6, h17: false, das: true, surrender: false };
var H17 = { decks: 6, h17: true, das: true, surrender: false };

function act(cards, dealer, rules, extra) {
  var o = { cards: cards, dealer: dealer, rules: rules || S17 };
  if (extra) for (var k in extra) o[k] = extra[k];
  return E.advise(o).action;
}

// --- Przypadki z zamówienia ---
test('16 vs 10 = DOBIERZ', function () { assertEqual(act([10, 6], 10), 'H'); });
test('12 vs 4 = STÓJ', function () { assertEqual(act([10, 2], 4), 'S'); });
test('11 vs 6 = PODWÓJ', function () { assertEqual(act([6, 5], 6), 'D'); });
test('A,7 vs 9 = DOBIERZ', function () { assertEqual(act([A, 7], 9), 'H'); });
test('A,A vs A = ROZDZIEL', function () { assertEqual(act([A, A], A), 'P'); });
test('10,10 vs 6 = STÓJ', function () { assertEqual(act([10, 10], 6), 'S'); });
test('9,9 vs 7 = STÓJ', function () { assertEqual(act([9, 9], 7), 'S'); });
test('8,8 vs 10 = ROZDZIEL', function () { assertEqual(act([8, 8], 10), 'P'); });

// --- Te same przypadki przy H17 ---
test('H17: wszystkie przypadki z zamówienia', function () {
  assertEqual(act([10, 6], 10, H17), 'H');
  assertEqual(act([10, 2], 4, H17), 'S');
  assertEqual(act([6, 5], 6, H17), 'D');
  assertEqual(act([A, 7], 9, H17), 'H');
  assertEqual(act([A, A], A, H17), 'P');
  assertEqual(act([10, 10], 6, H17), 'S');
  assertEqual(act([9, 9], 7, H17), 'S');
  assertEqual(act([8, 8], 10, H17), 'P');
});

// --- Różnice S17 / H17 ---
test('11 vs A: S17 dobierz, H17 podwój', function () {
  assertEqual(act([6, 5], A, S17), 'H');
  assertEqual(act([6, 5], A, H17), 'D');
});
test('A,7 vs 2: S17 stój, H17 podwój', function () {
  assertEqual(act([A, 7], 2, S17), 'S');
  assertEqual(act([A, 7], 2, H17), 'D');
});
test('A,8 vs 6: S17 stój, H17 podwój', function () {
  assertEqual(act([A, 8], 6, S17), 'S');
  assertEqual(act([A, 8], 6, H17), 'D');
});

// --- Fallbacki Dh / Ds ---
test('Dh: 11 vs 6 z 3 kartami = DOBIERZ', function () { assertEqual(act([3, 3, 5], 6), 'H'); });
test('Ds: A,7 vs 4 = PODWÓJ, a A,2,5 vs 4 = STÓJ', function () {
  assertEqual(act([A, 7], 4), 'D');
  assertEqual(act([A, 2, 5], 4), 'S');
});
test('A,2 vs 5 = PODWÓJ; A,A,A (miękkie 13) vs 5 = DOBIERZ', function () {
  assertEqual(act([A, 2], 5), 'D');
  assertEqual(act([A, A, A], 5), 'H'); // miękkie 13 z 3 kart
});
test('Po dobraniu nie można podwoić: 6,4 vs 5 = PODWÓJ, 2,4,4 vs 5 = DOBIERZ', function () {
  assertEqual(act([6, 4], 5), 'D');
  assertEqual(act([2, 4, 4], 5), 'H');
});

// --- Poddanie ---
test('Surrender wł.: 16 vs 10 = PODDAJ, z 3 kartami = DOBIERZ', function () {
  var R = { decks: 6, h17: false, das: true, surrender: true };
  assertEqual(act([10, 6], 10, R), 'R');
  assertEqual(act([5, 5, 6], 10, R), 'H');
});
test('Surrender wł.: 15 vs 10 = PODDAJ, 8,8 vs 10 = ROZDZIEL', function () {
  var R = { decks: 6, h17: false, das: true, surrender: true };
  assertEqual(act([10, 5], 10, R), 'R');
  assertEqual(act([8, 8], 10, R), 'P');
});
test('H17 + surrender: 8,8 vs A = PODDAJ, 17 vs A = PODDAJ', function () {
  var R = { decks: 6, h17: true, das: true, surrender: true };
  assertEqual(act([8, 8], A, R), 'R');
  assertEqual(act([10, 7], A, R), 'R');
  assertEqual(act([8, 8], A, H17), 'P');
  assertEqual(act([10, 7], A, H17), 'S');
});

// --- DAS ---
test('Bez DAS: 2,2 vs 2 = DOBIERZ, 4,4 vs 5 = DOBIERZ, 6,6 vs 2 = DOBIERZ', function () {
  var N = { decks: 6, h17: false, das: false, surrender: false };
  assertEqual(act([2, 2], 2, N), 'H');
  assertEqual(act([4, 4], 5, N), 'H');
  assertEqual(act([6, 6], 2, N), 'H');
  assertEqual(act([2, 2], 2), 'P');
  assertEqual(act([4, 4], 5), 'P');
});
test('Po splicie bez DAS nie podwajasz: 6,5 vs 6 = DOBIERZ', function () {
  var N = { decks: 6, h17: false, das: false, surrender: false };
  assertEqual(act([6, 5], 6, N, { fromSplit: true }), 'H');
  assertEqual(act([6, 5], 6, S17, { fromSplit: true }), 'D');
});

// --- Różne ---
test('5,5 vs 9 = PODWÓJ (gra jak twarde 10)', function () { assertEqual(act([5, 5], 9), 'D'); });
test('Blackjack i fura', function () {
  var r = E.advise({ cards: [A, 10], dealer: 6, rules: S17 });
  assertEqual(r.action, 'S');
  assert(/Blackjack/.test(r.explanation));
  assertEqual(act([10, 6, 9], 6), 'BUST');
});
test('Ocena ręki: A,A,9 = miękkie 21; A,6,10 = twarde 17', function () {
  var h = E.evaluateHand([A, A, 9]);
  assertEqual(h.total, 21); assertEqual(h.soft, true);
  h = E.evaluateHand([A, 6, 10]);
  assertEqual(h.total, 17); assertEqual(h.soft, false);
});
test('Wyjaśnienie: 12 vs 6 wspomina furę ~42%', function () {
  var r = E.advise({ cards: [10, 2], dealer: 6, rules: S17 });
  assert(/42%/.test(r.explanation), r.explanation);
});
test('Tabele mają po 10 kolumn i tylko znane kody', function () {
  var ok = { H: 1, S: 1, D: 1, Ds: 1, P: 1, Ph: 1, Rh: 1, Rs: 1, Rp: 1, '-': 1 };
  ['S17', 'H17'].forEach(function (set) {
    ['hard', 'soft', 'pairs'].forEach(function (part) {
      Object.keys(S[set][part]).forEach(function (k) {
        var row = S[set][part][k];
        assertEqual(row.length, 10, set + ' ' + part + ' ' + k);
        row.forEach(function (c) { assert(ok[c], 'kod ' + c); });
      });
    });
  });
});

// --- Odchylenia ---
test('Odchylenie 16 vs 10: TC 0 = STÓJ, TC -1 = DOBIERZ', function () {
  var r = E.advise({ cards: [10, 6], dealer: 10, rules: S17, tc: 0 });
  assertEqual(r.action, 'S'); assert(r.deviation, 'brak znaczka');
  assertEqual(act([10, 6], 10, S17, { tc: -1 }), 'H');
});
test('Odchylenie 12 vs 4: TC -1 = DOBIERZ', function () { assertEqual(act([10, 2], 4, S17, { tc: -1 }), 'H'); });
test('Odchylenie 10,10 vs 6: TC +4 = ROZDZIEL, TC +3 = STÓJ', function () {
  assertEqual(act([10, 10], 6, S17, { tc: 4 }), 'P');
  assertEqual(act([10, 10], 6, S17, { tc: 3 }), 'S');
});
test('Odchylenie 10 vs 10 przy TC +4 = PODWÓJ, ale z 3 kartami DOBIERZ', function () {
  assertEqual(act([6, 4], 10, S17, { tc: 4 }), 'D');
  assertEqual(act([2, 4, 4], 10, S17, { tc: 4 }), 'H');
});
test('Fab 4: 14 vs 10 przy TC +3 = PODDAJ; 15 vs 10 przy TC -1 = DOBIERZ', function () {
  var R = { decks: 6, h17: false, das: true, surrender: true };
  assertEqual(act([10, 4], 10, R, { tc: 3 }), 'R');
  assertEqual(act([10, 5], 10, R, { tc: -1 }), 'H');
  assertEqual(act([10, 5], 10, R, { tc: 0 }), 'R');
});
test('Ubezpieczenie przy asie i TC +3', function () {
  assertEqual(E.advise({ cards: [10, 7], dealer: A, rules: S17, tc: 3 }).insurance, true);
  assertEqual(E.advise({ cards: [10, 7], dealer: A, rules: S17, tc: 2 }).insurance, false);
});

test('Split: 8 + 3 po splicie vs 6 = PODWÓJ (DAS), A + 9 po splicie asów = STÓJ', function () {
  assertEqual(act([8, 3], 6, S17, { fromSplit: true }), 'D');
  assertEqual(act([A, 9], 6, S17, { fromSplit: true }), 'S');
  assertEqual(act([A, 5], 6, S17, { fromSplit: true }), 'S');
});
test('Split: ponowny split 8,8 dozwolony, a przy limicie rąk gra jak 16', function () {
  assertEqual(act([8, 8], 6, S17, { fromSplit: true }), 'P');
  assertEqual(act([8, 8], 10, S17, { fromSplit: true, allowSplit: false }), 'H');
  assertEqual(act([A, A], 6, S17, { fromSplit: true, allowSplit: false }), 'S');
});
test('Split: po splicie nie można się poddać', function () {
  var R = { decks: 6, h17: false, das: true, surrender: true };
  assertEqual(act([10, 6], 10, R, { fromSplit: true }), 'H');
});
