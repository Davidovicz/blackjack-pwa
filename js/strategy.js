/*
 * strategy.js — TYLKO DANE.
 * Standardowa strategia podstawowa dla wielu talii (4–8), osobno S17 i H17.
 *
 * Kolumny = odkryta karta krupiera: 2 3 4 5 6 7 8 9 10 A
 *
 * Kody:
 *   H  = dobierz              S  = stój
 *   D  = podwój, inaczej dobierz (= "Dh")
 *   Ds = podwój, inaczej stój
 *   P  = rozdziel
 *   Ph = rozdziel, jeśli wolno podwoić po splicie (DAS), inaczej dobierz
 *   Rh = poddaj, inaczej dobierz
 *   Rs = poddaj, inaczej stój
 *   Rp = poddaj, inaczej rozdziel
 *   -  = (tylko pary) nie rozdzielaj, graj jak sumę
 */
(function (root) {
  'use strict';

  var UPCARDS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // 11 = As

  function row(s) { return s.trim().split(/\s+/); }

  var S17 = {
    hard: {
      4:  row('H  H  H  H  H  H  H  H  H  H'),
      5:  row('H  H  H  H  H  H  H  H  H  H'),
      6:  row('H  H  H  H  H  H  H  H  H  H'),
      7:  row('H  H  H  H  H  H  H  H  H  H'),
      8:  row('H  H  H  H  H  H  H  H  H  H'),
      9:  row('H  D  D  D  D  H  H  H  H  H'),
      10: row('D  D  D  D  D  D  D  D  H  H'),
      11: row('D  D  D  D  D  D  D  D  D  H'),
      12: row('H  H  S  S  S  H  H  H  H  H'),
      13: row('S  S  S  S  S  H  H  H  H  H'),
      14: row('S  S  S  S  S  H  H  H  H  H'),
      15: row('S  S  S  S  S  H  H  H  Rh H'),
      16: row('S  S  S  S  S  H  H  Rh Rh Rh'),
      17: row('S  S  S  S  S  S  S  S  S  S'),
      18: row('S  S  S  S  S  S  S  S  S  S'),
      19: row('S  S  S  S  S  S  S  S  S  S'),
      20: row('S  S  S  S  S  S  S  S  S  S'),
      21: row('S  S  S  S  S  S  S  S  S  S')
    },
    soft: {
      12: row('H  H  H  H  H  H  H  H  H  H'),
      13: row('H  H  H  D  D  H  H  H  H  H'),
      14: row('H  H  H  D  D  H  H  H  H  H'),
      15: row('H  H  D  D  D  H  H  H  H  H'),
      16: row('H  H  D  D  D  H  H  H  H  H'),
      17: row('H  D  D  D  D  H  H  H  H  H'),
      18: row('S  Ds Ds Ds Ds S  S  H  H  H'),
      19: row('S  S  S  S  S  S  S  S  S  S'),
      20: row('S  S  S  S  S  S  S  S  S  S'),
      21: row('S  S  S  S  S  S  S  S  S  S')
    },
    pairs: {
      2:  row('Ph Ph P  P  P  P  H  H  H  H'),
      3:  row('Ph Ph P  P  P  P  H  H  H  H'),
      4:  row('H  H  H  Ph Ph H  H  H  H  H'),
      5:  row('-  -  -  -  -  -  -  -  -  -'),
      6:  row('Ph P  P  P  P  H  H  H  H  H'),
      7:  row('P  P  P  P  P  P  H  H  H  H'),
      8:  row('P  P  P  P  P  P  P  P  P  P'),
      9:  row('P  P  P  P  P  S  P  P  S  S'),
      10: row('S  S  S  S  S  S  S  S  S  S'),
      11: row('P  P  P  P  P  P  P  P  P  P')
    }
  };

  // H17: kopia S17 z różnicami
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var H17 = clone(S17);
  H17.hard[11] = row('D  D  D  D  D  D  D  D  D  D');
  H17.hard[15] = row('S  S  S  S  S  H  H  H  Rh Rh');
  H17.hard[17] = row('S  S  S  S  S  S  S  S  S  Rs');
  H17.soft[18] = row('Ds Ds Ds Ds Ds S  S  H  H  H');
  H17.soft[19] = row('S  S  S  S  Ds S  S  S  S  S');
  H17.pairs[8] = row('P  P  P  P  P  P  P  P  P  Rp');

  // Przybliżone prawdopodobieństwo fury krupiera wg odkrytej karty (wiele talii)
  var DEALER_BUST = {
    S17: { 2: 35, 3: 37, 4: 40, 5: 42, 6: 42, 7: 26, 8: 24, 9: 23, 10: 23, 11: 17 },
    H17: { 2: 35, 3: 38, 4: 40, 5: 43, 6: 44, 7: 26, 8: 24, 9: 23, 10: 23, 11: 19 }
  };

  var STRATEGY = { UPCARDS: UPCARDS, S17: S17, H17: H17, DEALER_BUST: DEALER_BUST };

  if (typeof module !== 'undefined' && module.exports) module.exports = STRATEGY;
  else root.STRATEGY = STRATEGY;
})(typeof self !== 'undefined' ? self : this);
