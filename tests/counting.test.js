'use strict';
var C = require('../js/counting.js');

test('Wartości Hi-Lo kart', function () {
  [2, 3, 4, 5, 6].forEach(function (c) { assertEqual(C.hiloValue(c), 1, 'karta ' + c); });
  [7, 8, 9].forEach(function (c) { assertEqual(C.hiloValue(c), 0, 'karta ' + c); });
  [10, 11].forEach(function (c) { assertEqual(C.hiloValue(c), -1, 'karta ' + c); });
});
test('Pełna talia sumuje się do 0', function () {
  var sum = 0;
  [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 11].forEach(function (c) { sum += 4 * C.hiloValue(c); });
  assertEqual(sum, 0);
});
test('Talie do końca: 6 talii, 0 kart = 6; 78 kart = 4,5; 290 kart = 0,5 (minimum)', function () {
  assertEqual(C.decksRemaining(6, 0), 6);
  assertEqual(C.decksRemaining(6, 78), 4.5);
  assertEqual(C.decksRemaining(6, 300), 0.5);
  assertEqual(C.decksRemaining(1, 52), 0.5);
});
test('TC: RC +6 przy 3 taliach = +2', function () { assertEqual(C.trueCount(6, 3), 2); });
test('TC: RC +5 przy 2 taliach = +2 (w dół z 2,5)', function () { assertEqual(C.trueCount(5, 2), 2); });
test('TC: RC +7 przy 1,5 talii = +4 (w dół z 4,67)', function () { assertEqual(C.trueCount(7, 1.5), 4); });
test('TC: RC -3 przy 6 taliach = -1 (w dół z -0,5)', function () { assertEqual(C.trueCount(-3, 6), -1); });
test('TC: RC -6 przy 4 taliach = -2 (w dół z -1,5)', function () { assertEqual(C.trueCount(-6, 4), -2); });
test('TC: RC 0 = 0 (bez -0)', function () { assert(Object.is(C.trueCount(0, 4), 0)); });
test('TC: RC +3 przy 0,5 talii = +6', function () { assertEqual(C.trueCount(3, 0.5), 6); });

test('Licznik: dodawanie, cofanie, tasowanie', function () {
  var c = C.createCounter(6);
  c.add('low'); c.add('low'); c.add('high'); c.add('mid');
  assertEqual(c.state.rc, 1); assertEqual(c.state.dealt, 4);
  c.undo();
  assertEqual(c.state.rc, 1); assertEqual(c.state.dealt, 3);
  c.undo();
  assertEqual(c.state.rc, 2); assertEqual(c.state.dealt, 2);
  c.shuffle();
  assertEqual(c.state.rc, 0); assertEqual(c.state.dealt, 0);
  assertEqual(c.undo(), false);
});
test('Licznik: TC po 104 kartach w 6 taliach z RC +8 = +2', function () {
  var c = C.createCounter(6);
  for (var i = 0; i < 8; i++) c.add('low');
  for (var j = 0; j < 96; j++) c.add('mid');
  assertEqual(c.decksLeft(), 4);
  assertEqual(c.trueCount(), 2);
});

test('Stawka (spread 1–8): TC ≤1 → 1, 2 → 2, 3 → 4, 4 → 6, 5+ → 8', function () {
  assertEqual(C.betUnits(-3, 8), 1);
  assertEqual(C.betUnits(1, 8), 1);
  assertEqual(C.betUnits(2, 8), 2);
  assertEqual(C.betUnits(3, 8), 4);
  assertEqual(C.betUnits(4, 8), 6);
  assertEqual(C.betUnits(7, 8), 8);
});
test('Stawka: spread 1–4 i 1–12 skalują rampę', function () {
  assertEqual(C.betUnits(1, 4), 1);
  assertEqual(C.betUnits(5, 4), 4);
  assertEqual(C.betUnits(5, 12), 12);
  assert(C.betUnits(3, 4) <= 4);
});
