/*
 * deviations.js — TYLKO DANE.
 * Odchylenia Hi-Lo dla wielu talii: Illustrious 18 + Fab 4.
 *
 * Pola:
 *   hand   — 'hard16', 'soft18', 'pair10' itd.
 *   up     — karta krupiera (11 = As)
 *   when   — '>=' : odchylenie gdy TC >= index
 *            '<'  : odchylenie gdy TC <  index (np. "12 vs 4: stój od 0" => dobierz przy TC < 0)
 *   index  — próg TC (liczba albo {S17: x, H17: y})
 *   action — akcja przy spełnionym warunku: H, S, D, P, R
 *            (gdy warunek niespełniony, obowiązuje strategia podstawowa)
 */
(function (root) {
  'use strict';

  var ILLUSTRIOUS_18 = [
    // 1. Ubezpieczenie: TC >= +3 (obsługiwane osobno, patrz INSURANCE_INDEX)
    { hand: 'hard16', up: 10, when: '>=', index: 0,  action: 'S', label: '16 vs 10' },
    { hand: 'hard15', up: 10, when: '>=', index: 4,  action: 'S', label: '15 vs 10' },
    { hand: 'pair10', up: 5,  when: '>=', index: 5,  action: 'P', label: '10,10 vs 5' },
    { hand: 'pair10', up: 6,  when: '>=', index: 4,  action: 'P', label: '10,10 vs 6' },
    { hand: 'hard10', up: 10, when: '>=', index: 4,  action: 'D', label: '10 vs 10' },
    { hand: 'hard12', up: 3,  when: '>=', index: 2,  action: 'S', label: '12 vs 3' },
    { hand: 'hard12', up: 2,  when: '>=', index: 3,  action: 'S', label: '12 vs 2' },
    { hand: 'hard11', up: 11, when: '>=', index: 1,  action: 'D', label: '11 vs A' },
    { hand: 'hard9',  up: 2,  when: '>=', index: 1,  action: 'D', label: '9 vs 2' },
    { hand: 'hard10', up: 11, when: '>=', index: 4,  action: 'D', label: '10 vs A' },
    { hand: 'hard9',  up: 7,  when: '>=', index: 3,  action: 'D', label: '9 vs 7' },
    { hand: 'hard16', up: 9,  when: '>=', index: 5,  action: 'S', label: '16 vs 9' },
    { hand: 'hard13', up: 2,  when: '<',  index: -1, action: 'H', label: '13 vs 2' },
    { hand: 'hard12', up: 4,  when: '<',  index: 0,  action: 'H', label: '12 vs 4' },
    { hand: 'hard12', up: 5,  when: '<',  index: -2, action: 'H', label: '12 vs 5' },
    { hand: 'hard12', up: 6,  when: '<',  index: -1, action: 'H', label: '12 vs 6' },
    { hand: 'hard13', up: 3,  when: '<',  index: -2, action: 'H', label: '13 vs 3' }
  ];

  // Fab 4 — odchylenia przy poddaniu (tylko gdy surrender dozwolony i 2 karty)
  var FAB_4 = [
    { hand: 'hard14', up: 10, when: '>=', index: 3, action: 'R', label: '14 vs 10' },
    { hand: 'hard15', up: 10, when: '>=', index: 0, action: 'R', label: '15 vs 10' },
    { hand: 'hard15', up: 9,  when: '>=', index: 2, action: 'R', label: '15 vs 9' },
    { hand: 'hard15', up: 11, when: '>=', index: { S17: 1, H17: -1 }, action: 'R', label: '15 vs A' }
  ];

  var DEVIATIONS = { ILLUSTRIOUS_18: ILLUSTRIOUS_18, FAB_4: FAB_4, INSURANCE_INDEX: 3 };

  if (typeof module !== 'undefined' && module.exports) module.exports = DEVIATIONS;
  else root.DEVIATIONS = DEVIATIONS;
})(typeof self !== 'undefined' ? self : this);
