/*
 * engine.js — logika Doradcy.
 * Karty: liczby 2..10 oraz 11 = As.
 * Akcje wynikowe: 'H' dobierz, 'S' stój, 'D' podwój, 'P' rozdziel, 'R' poddaj, 'BUST' fura.
 */
(function (root) {
  'use strict';

  var STRATEGY = (typeof module !== 'undefined' && module.exports) ? require('./strategy.js') : root.STRATEGY;
  var DEVIATIONS = (typeof module !== 'undefined' && module.exports) ? require('./deviations.js') : root.DEVIATIONS;

  var ACTION_NAMES = { H: 'DOBIERZ', S: 'STÓJ', D: 'PODWÓJ', P: 'ROZDZIEL', R: 'PODDAJ', BUST: 'FURA' };

  function cardLabel(c) { return c === 11 ? 'A' : String(c); }
  function dealerName(d) { return d === 11 ? 'asa' : String(d); }

  function evaluateHand(cards) {
    var total = 0, aces = 0;
    for (var i = 0; i < cards.length; i++) {
      total += cards[i];
      if (cards[i] === 11) aces++;
    }
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    var soft = aces > 0;
    var isPair = cards.length === 2 && cards[0] === cards[1];
    return {
      total: total,
      soft: soft,
      isPair: isPair,
      pairRank: isPair ? cards[0] : null,
      isBlackjack: cards.length === 2 && total === 21,
      bust: total > 21,
      cards: cards.length
    };
  }

  function describeHand(h, cards) {
    if (h.bust) return 'Fura: ' + h.total;
    if (h.isPair) return 'Para ' + cardLabel(h.pairRank) + ',' + cardLabel(h.pairRank);
    return (h.soft ? 'Miękkie ' : 'Twarde ') + h.total;
  }

  function normRules(r) {
    r = r || {};
    return {
      decks: r.decks || 6,
      h17: !!r.h17,
      das: r.das !== false,
      surrender: !!r.surrender
    };
  }

  function lookupCode(h, dealer, rules, ctx) {
    var table = rules.h17 ? STRATEGY.H17 : STRATEGY.S17;
    var col = STRATEGY.UPCARDS.indexOf(dealer);
    if (col < 0) throw new Error('Zła karta krupiera: ' + dealer);
    if (ctx.canSplit) {
      var pc = table.pairs[h.pairRank][col];
      if (pc !== '-') return pc;
    }
    if (h.soft) {
      var st = Math.max(12, Math.min(21, h.total));
      return table.soft[st][col];
    }
    var ht = Math.max(4, Math.min(21, h.total));
    return table.hard[ht][col];
  }

  function resolveCode(code, rules, ctx) {
    switch (code) {
      case 'H': return 'H';
      case 'S': return 'S';
      case 'D': case 'Dh': return ctx.canDouble ? 'D' : 'H';
      case 'Ds': return ctx.canDouble ? 'D' : 'S';
      case 'P': return ctx.canSplit ? 'P' : 'H';
      case 'Ph': return ctx.canSplit && rules.das ? 'P' : 'H';
      case 'Rh': return ctx.canSurrender ? 'R' : 'H';
      case 'Rs': return ctx.canSurrender ? 'R' : 'S';
      case 'Rp': return ctx.canSurrender ? 'R' : 'P';
      default: throw new Error('Nieznany kod: ' + code);
    }
  }

  function handKey(h, asPair) {
    if (asPair) return 'pair' + h.pairRank;
    return (h.soft ? 'soft' : 'hard') + h.total;
  }

  function indexFor(dev, rules) {
    if (typeof dev.index === 'number') return dev.index;
    return rules.h17 ? dev.index.H17 : dev.index.S17;
  }

  function devMet(dev, tc, rules) {
    var idx = indexFor(dev, rules);
    return dev.when === '>=' ? tc >= idx : tc < idx;
  }

  function findDev(list, key, dealer) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].hand === key && list[i].up === dealer) return list[i];
    }
    return null;
  }

  function devBadge(dev, rules) {
    var idx = indexFor(dev, rules);
    var s = (idx > 0 ? '+' : '') + idx;
    return dev.when === '>=' ? 'TC ' + s : 'TC < ' + s;
  }

  /*
   * advise(opts)
   *   cards     — karty gracza (min. 2)
   *   dealer    — karta krupiera
   *   rules     — {decks, h17, das, surrender}
   *   fromSplit — ręka powstała z rozdzielenia
   *   tc        — true count (liczba) albo null => bez odchyleń
   */
  function advise(opts) {
    var cards = opts.cards || [];
    var dealer = opts.dealer;
    if (cards.length < 2 || !dealer) return null;
    var rules = normRules(opts.rules);
    var fromSplit = !!opts.fromSplit;
    var h = evaluateHand(cards);
    var bust = STRATEGY.DEALER_BUST[rules.h17 ? 'H17' : 'S17'][dealer];
    var res = {
      hand: h,
      handText: describeHand(h, cards),
      dealer: dealer,
      dealerBust: bust,
      code: null,
      basic: null,
      action: null,
      deviation: null,
      insurance: false,
      explanation: ''
    };

    if (dealer === 11 && typeof opts.tc === 'number' && opts.tc >= DEVIATIONS.INSURANCE_INDEX && cards.length === 2 && !fromSplit) {
      res.insurance = true;
    }

    if (h.bust) {
      res.action = 'BUST';
      res.explanation = 'Masz ' + h.total + ' — przegrałeś tę rękę.';
      return res;
    }
    if (h.isBlackjack && !fromSplit) {
      res.action = res.basic = 'S';
      res.code = 'S';
      res.explanation = 'Blackjack! Nic nie rób, czekaj na wypłatę.';
      return res;
    }
    var allowSplit = opts.allowSplit !== false;
    if (fromSplit && cards[0] === 11 && opts.splitAcesOneCard !== false && cards.length >= 2 && !(h.isPair && allowSplit)) {
      res.action = res.basic = res.code = 'S';
      res.explanation = 'Po rozdzieleniu asów zwykle dostajesz tylko jedną kartę.';
      return res;
    }
    if (h.total === 21) {
      res.action = res.basic = res.code = 'S';
      res.explanation = 'Masz 21!';
      return res;
    }

    var ctx = {
      canDouble: cards.length === 2 && (!fromSplit || rules.das),
      canSplit: h.isPair && allowSplit,
      canSurrender: rules.surrender && cards.length === 2 && !fromSplit
    };

    var code = lookupCode(h, dealer, rules, ctx);
    var basic = resolveCode(code, rules, ctx);
    res.code = code;
    res.basic = basic;
    res.action = basic;

    if (typeof opts.tc === 'number') {
      var tc = opts.tc;
      var hk = handKey(h, false);
      // Fab 4 — poddanie
      if (ctx.canSurrender) {
        var f = findDev(DEVIATIONS.FAB_4, hk, dealer);
        if (f) {
          if (devMet(f, tc, rules)) {
            if (basic !== 'R') res.deviation = { label: f.label, badge: devBadge(f, rules), type: 'Fab 4' };
            res.action = 'R';
          } else if (basic === 'R') {
            res.action = resolveCode(code, rules, { canDouble: ctx.canDouble, canSplit: ctx.canSplit, canSurrender: false });
            res.deviation = { label: f.label, badge: 'TC < ' + indexFor(f, rules), type: 'Fab 4' };
          }
        }
      }
      // Illustrious 18
      if (res.action !== 'R') {
        var dev = null;
        if (ctx.canSplit) dev = findDev(DEVIATIONS.ILLUSTRIOUS_18, handKey(h, true), dealer);
        if (!dev && res.action !== 'P') dev = findDev(DEVIATIONS.ILLUSTRIOUS_18, hk, dealer);
        if (dev && devMet(dev, tc, rules)) {
          var ok = (dev.action !== 'D' || ctx.canDouble) && (dev.action !== 'P' || ctx.canSplit);
          if (ok && dev.action !== res.action) {
            res.action = dev.action;
            res.deviation = { label: dev.label, badge: devBadge(dev, rules), type: 'Illustrious 18' };
          }
        }
      }
    }

    res.explanation = explain(h, dealer, res, rules, ctx, opts.tc);
    return res;
  }

  function explain(h, dealer, res, rules, ctx, tc) {
    var d = dealerName(dealer);
    var b = res.dealerBust;
    var t = h.total;
    var a = res.action;

    if (res.deviation) {
      if (a === 'H') return 'Dużo małych kart w talii (TC ' + tc + ') — dobieranie jest bezpieczniejsze niż zwykle.';
      if (res.deviation.type === 'Fab 4' && a !== 'R') return 'Przy niskim TC ta ręka nie jest aż tak zła — nie poddawaj.';
      return 'Dużo dziesiątek w talii (TC ' + (tc > 0 ? '+' : '') + tc + ') — ' +
        (a === 'S' ? 'krupier częściej furuje, stój.' :
         a === 'D' ? 'większa szansa na mocną kartę, podwój.' :
         a === 'P' ? 'każda dziesiątka ma dobre szanse, rozdziel.' :
         a === 'R' ? 'Twoja ręka ma słabe szanse, poddaj.' : '');
    }

    var suffix = '';
    if ((res.code === 'D' || res.code === 'Ds') && !ctx.canDouble) suffix = ' (podwoić już nie można)';
    if (res.code && res.code.charAt(0) === 'R' && rules.surrender && !ctx.canSurrender) suffix = ' (poddanie niedostępne)';
    if (res.code === 'Ph' && ctx.canSplit && !rules.das) suffix = ' (bez podwojenia po splicie nie opłaca się dzielić)';

    if (a === 'R') return 'Z ' + t + ' na ' + d + ' wygrywasz rzadko — oddanie połowy stawki kosztuje mniej.';
    if (a === 'P') {
      if (h.pairRank === 8) return '16 to najgorsza ręka — dwie ósemki to dwa lepsze starty.';
      if (h.pairRank === 11) return 'Dwa asy to dwa starty od 11 — zawsze rozdzielaj.';
      if (dealer <= 6) return 'Krupier z ' + d + ' furuje ~' + b + '% — więcej pieniędzy na stole przeciw słabej karcie.';
      return 'Pojedyncze ' + cardLabel(h.pairRank) + ' to lepszy start niż ' + t + ' przeciw ' + d + '.';
    }
    if (a === 'D') {
      if (h.soft) return 'Miękka ręka nie zafuruje po 1 karcie, a krupier z ' + d + ' furuje ~' + b + '% — podwój.';
      return 'Z ' + t + ' masz dużą szansę na mocną rękę, a krupier z ' + d + ' furuje ~' + b + '% — podwój.';
    }
    if (a === 'S') {
      if (h.isPair && h.pairRank === 10) return '20 to świetna ręka — nie psuj jej rozdzielaniem.';
      if (h.isPair && h.pairRank === 9) return 'Masz 18, a krupier z ' + d + ' często kończy na 17 lub furuje — stój.';
      if (h.soft && t >= 19) return 'Miękkie ' + t + ' to bardzo mocna ręka — stój.' + suffix;
      if (h.soft) return 'Miękkie ' + t + ' wystarczy przeciw ' + d + ' — stój.' + suffix;
      if (t >= 17) return t + ' to mocna ręka — dobieranie częściej szkodzi niż pomaga.' + suffix;
      return 'Krupier z ' + d + ' furuje ~' + b + '% — nie ryzykuj własnej fury.' + suffix;
    }
    if (a === 'H') {
      if (!h.soft && t <= 11) return 'Przy ' + t + ' nie możesz zafurować — dobieraj.' + suffix;
      if (h.soft) return 'Miękka ręka — nie zafurujesz jedną kartą, a ' + t + ' to za mało.' + suffix;
      if (t === 12 && dealer <= 3) return 'Z 12 furujesz tylko na dziesiątkach, a krupier z ' + d + ' furuje rzadziej (~' + b + '%) — dobierz.' + suffix;
      if (dealer >= 7) return 'Krupier z ' + d + ' furuje tylko ~' + b + '% — ' + t + ' i tak zwykle przegrywa, dobieraj.' + suffix;
      return 'Dobierz.' + suffix;
    }
    return '';
  }

  var ENGINE = {
    ACTION_NAMES: ACTION_NAMES,
    evaluateHand: evaluateHand,
    describeHand: describeHand,
    advise: advise,
    cardLabel: cardLabel
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
  else root.ENGINE = ENGINE;
})(typeof self !== 'undefined' ? self : this);
