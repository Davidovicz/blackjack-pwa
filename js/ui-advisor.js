/* ui-advisor.js — zakładka Doradca (z obsługą wielu rąk po splicie) */
(function (root) {
  'use strict';
  var CARDS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  var MAX_HANDS = 4;
  var app, el = {};
  // hands: [{cards: [], fromSplit: bool}], active: indeks aktywnej ręki
  var st = { hands: [{ cards: [], fromSplit: false }], active: 0, dealer: null, history: [] };

  function $(id) { return document.getElementById(id); }
  function label(c) { return c === 11 ? 'A' : String(c); }
  function signed(n) { return (n > 0 ? '+' : '') + n; }
  function hand() { return st.hands[st.active]; }
  function snapshot() {
    return { hands: JSON.parse(JSON.stringify(st.hands)), active: st.active, dealer: st.dealer };
  }
  function pushHistory() { st.history.push(snapshot()); if (st.history.length > 60) st.history.shift(); }

  function buildGrid(container, kind) {
    CARDS.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'card-btn';
      b.dataset.card = c;
      b.innerHTML = label(c) + (kind === 'player' ? '<span class="cnt"></span>' : '');
      b.setAttribute('aria-label', (kind === 'player' ? 'Moja karta ' : 'Krupier ') + label(c));
      b.addEventListener('click', function () { kind === 'player' ? addCard(c) : setDealer(c); });
      container.appendChild(b);
    });
  }

  function adviseFor(h) {
    if (h.cards.length < 2 || !st.dealer) return null;
    return root.ENGINE.advise({
      cards: h.cards, dealer: st.dealer, rules: app.settings, fromSplit: h.fromSplit,
      allowSplit: st.hands.length < MAX_HANDS,
      tc: app.settings.deviations ? app.counter.trueCount() : null
    });
  }

  function addCard(c) {
    var h = hand();
    if (h.cards.length >= 2 && root.ENGINE.evaluateHand(h.cards).bust) return;
    pushHistory();
    h.cards.push(c);
    app.buzz();
    render();
  }

  function setDealer(c) {
    pushHistory();
    st.dealer = c;
    app.buzz();
    render();
  }

  function undo() {
    var last = st.history.pop();
    if (!last) return;
    st.hands = last.hands; st.active = last.active; st.dealer = last.dealer;
    render();
  }

  function reset() {
    st.hands = [{ cards: [], fromSplit: false }]; st.active = 0; st.dealer = null; st.history = [];
    render();
  }

  // Rozdziel aktywną rękę na dwie: każda dostaje jedną kartę z pary
  function split() {
    var h = hand();
    if (h.cards.length !== 2 || h.cards[0] !== h.cards[1] || st.hands.length >= MAX_HANDS) return;
    pushHistory();
    var c = h.cards[0];
    st.hands.splice(st.active, 1, { cards: [c], fromSplit: true }, { cards: [c], fromSplit: true });
    app.buzz();
    render();
  }

  function selectHand(i) {
    if (i < 0 || i >= st.hands.length) return;
    st.active = i;
    render();
  }

  function renderRules() {
    var s = app.settings;
    var chips = [
      s.decks + (s.decks === 1 ? ' talia' : (s.decks < 5 ? ' talie' : ' talii')),
      s.h17 ? 'H17' : 'S17',
      s.das ? 'DAS' : 'bez DAS',
      s.surrender ? 'poddanie' : 'bez podd.'
    ].map(function (t) { return '<span class="chip">' + t + '</span>'; });
    chips.push('<span class="chip' + (s.bj === '6:5' ? ' bad' : '') + '">BJ ' + s.bj + '</span>');
    if (s.deviations) chips.push('<span class="chip tc">TC ' + signed(app.counter.trueCount()) + '</span>');
    el.rules.innerHTML = chips.join('');
  }

  function shortStatus(h) {
    if (!h.cards.length) return 'brak kart';
    var e = root.ENGINE.evaluateHand(h.cards);
    var r = adviseFor(h);
    var t = h.cards.map(label).join(',');
    if (e.bust) return t + ' · fura';
    return t + (r ? ' · ' + root.ENGINE.ACTION_NAMES[r.action] : '');
  }

  function renderHands() {
    if (st.hands.length < 2) { el.hands.classList.add('hidden'); el.hands.innerHTML = ''; return; }
    el.hands.classList.remove('hidden');
    el.hands.innerHTML = st.hands.map(function (h, i) {
      return '<button class="hand-tab' + (i === st.active ? ' active' : '') + '" data-i="' + i + '">' +
        '<span class="ht-name">Ręka ' + (i + 1) + '</span><span class="ht-cards">' + shortStatus(h) + '</span></button>';
    }).join('');
  }

  function render() {
    renderRules();
    renderHands();
    var h = hand();
    var multi = st.hands.length > 1;

    Array.prototype.forEach.call(el.dealer.children, function (b) {
      b.classList.toggle('selected', Number(b.dataset.card) === st.dealer);
    });
    Array.prototype.forEach.call(el.player.children, function (b) {
      var n = h.cards.filter(function (c) { return c === Number(b.dataset.card); }).length;
      b.querySelector('.cnt').textContent = n ? '×' + n : '';
    });
    el.dealerTxt.textContent = st.dealer ? label(st.dealer) : '';
    el.playerTxt.textContent = h.cards.map(label).join(', ');
    el.playerLabel.textContent = multi ? 'Karty ręki ' + (st.active + 1) : 'Moje karty';

    el.action.className = 'result-action';
    el.badges.innerHTML = '';
    el.split.classList.add('hidden');
    el.next.classList.add('hidden');

    var prefix = multi ? 'Ręka ' + (st.active + 1) + ' z ' + st.hands.length + ' · ' : '';
    var need = 2 - h.cards.length;
    if (need > 0 || !st.dealer) {
      el.action.textContent = '—';
      var msg = [];
      if (need > 0) msg.push(h.cards.length === 0 ? 'Wybierz swoje karty' : 'Dobierz drugą kartę');
      if (!st.dealer) msg.push('kartę krupiera');
      el.hand.textContent = prefix + msg.join(' i ');
      el.why.textContent = h.fromSplit && h.cards.length === 1
        ? 'Po splicie: wybierz kartę, którą krupier dołożył do tej ręki.' : '';
      return;
    }

    var r = adviseFor(h);
    el.hand.textContent = prefix + r.handText + '  vs  ' + label(st.dealer);
    el.action.textContent = root.ENGINE.ACTION_NAMES[r.action];
    el.action.classList.add('act-' + r.action);
    el.why.textContent = r.explanation;
    var badges = '';
    if (r.deviation) badges += '<span class="badge dev">odchylenie (' + r.deviation.badge + ')</span>';
    if (r.insurance) badges += '<span class="badge ins">Ubezpieczenie: TAK (TC ≥ +3)</span>';
    el.badges.innerHTML = badges;

    if (r.action === 'P') el.split.classList.remove('hidden');
    // Ręka skończona (stój / podwój / poddaj / fura) i jest kolejna → „Następna ręka”
    if (multi && st.active < st.hands.length - 1 && r.action !== 'H' && r.action !== 'P') el.next.classList.remove('hidden');
  }

  root.UI_ADVISOR = {
    init: function (a) {
      app = a;
      el.rules = $('adv-rules'); el.hand = $('adv-hand'); el.action = $('adv-action');
      el.badges = $('adv-badges'); el.why = $('adv-why');
      el.dealer = $('adv-dealer'); el.player = $('adv-player');
      el.dealerTxt = $('adv-dealer-txt'); el.playerTxt = $('adv-player-txt'); el.playerLabel = $('adv-player-label');
      el.split = $('adv-split'); el.next = $('adv-next'); el.hands = $('adv-hands');
      buildGrid(el.dealer, 'dealer');
      buildGrid(el.player, 'player');
      $('adv-undo').addEventListener('click', undo);
      $('adv-new').addEventListener('click', reset);
      el.split.addEventListener('click', split);
      el.next.addEventListener('click', function () { selectHand(st.active + 1); });
      el.hands.addEventListener('click', function (e) {
        var b = e.target.closest('.hand-tab'); if (b) selectHand(Number(b.dataset.i));
      });
      render();
    },
    refresh: function () { render(); }
  };
})(typeof self !== 'undefined' ? self : this);
