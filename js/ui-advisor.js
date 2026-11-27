/* ui-advisor.js — zakładka Doradca */
(function (root) {
  'use strict';
  var CARDS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  var app, el = {};
  var st = { cards: [], dealer: null, fromSplit: false, history: [] };

  function $(id) { return document.getElementById(id); }
  function label(c) { return c === 11 ? 'A' : String(c); }
  function signed(n) { return (n > 0 ? '+' : '') + n; }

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

  function addCard(c) {
    var h = root.ENGINE.evaluateHand(st.cards);
    if (st.cards.length >= 2 && h.bust) return;
    st.cards.push(c);
    st.history.push({ t: 'p' });
    app.buzz();
    render();
  }

  function setDealer(c) {
    st.history.push({ t: 'd', prev: st.dealer });
    st.dealer = c;
    app.buzz();
    render();
  }

  function undo() {
    var last = st.history.pop();
    if (!last) return;
    if (last.t === 'p') st.cards.pop();
    else if (last.t === 'd') st.dealer = last.prev;
    else if (last.t === 'split') { st.cards = last.prevCards; st.fromSplit = last.prevSplit; }
    render();
  }

  function reset() {
    st.cards = []; st.dealer = null; st.fromSplit = false; st.history = [];
    render();
  }

  function playSplit() {
    st.history.push({ t: 'split', prevCards: st.cards.slice(), prevSplit: st.fromSplit });
    st.cards = [st.cards[0]];
    st.fromSplit = true;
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

  function render() {
    renderRules();
    // zaznaczenia
    Array.prototype.forEach.call(el.dealer.children, function (b) {
      b.classList.toggle('selected', Number(b.dataset.card) === st.dealer);
    });
    Array.prototype.forEach.call(el.player.children, function (b) {
      var n = st.cards.filter(function (c) { return c === Number(b.dataset.card); }).length;
      b.querySelector('.cnt').textContent = n ? '×' + n : '';
    });
    el.dealerTxt.textContent = st.dealer ? label(st.dealer) : '';
    el.playerTxt.textContent = st.cards.map(label).join(', ');
    el.playerLabel.textContent = st.fromSplit ? 'Ręka po splicie' : 'Moje karty';

    el.action.className = 'result-action';
    el.badges.innerHTML = '';
    el.split.classList.add('hidden');

    var need = 2 - st.cards.length;
    if (need > 0 || !st.dealer) {
      el.action.textContent = '—';
      var msg = [];
      if (need > 0) msg.push(st.cards.length === 0 ? 'Wybierz swoje karty' : 'Wybierz jeszcze ' + need + ' kartę');
      if (!st.dealer) msg.push('kartę krupiera');
      el.hand.textContent = msg.join(' i ');
      el.why.textContent = st.fromSplit ? 'Grasz ręką po splicie — dobierz jej drugą kartę.' : '';
      return;
    }

    var tc = app.settings.deviations ? app.counter.trueCount() : null;
    var r = root.ENGINE.advise({
      cards: st.cards, dealer: st.dealer, rules: app.settings, fromSplit: st.fromSplit, tc: tc
    });
    el.hand.textContent = (st.fromSplit ? 'Po splicie · ' : '') + r.handText + '  vs  ' + label(st.dealer);
    el.action.textContent = root.ENGINE.ACTION_NAMES[r.action];
    el.action.classList.add('act-' + r.action);
    el.why.textContent = r.explanation;
    var badges = '';
    if (r.deviation) badges += '<span class="badge dev">odchylenie (' + r.deviation.badge + ')</span>';
    if (r.insurance) badges += '<span class="badge ins">Ubezpieczenie: TAK (TC ≥ +3)</span>';
    el.badges.innerHTML = badges;
    if (r.action === 'P') el.split.classList.remove('hidden');
  }

  root.UI_ADVISOR = {
    init: function (a) {
      app = a;
      el.rules = $('adv-rules'); el.hand = $('adv-hand'); el.action = $('adv-action');
      el.badges = $('adv-badges'); el.why = $('adv-why');
      el.dealer = $('adv-dealer'); el.player = $('adv-player');
      el.dealerTxt = $('adv-dealer-txt'); el.playerTxt = $('adv-player-txt'); el.playerLabel = $('adv-player-label');
      el.split = $('adv-split');
      buildGrid(el.dealer, 'dealer');
      buildGrid(el.player, 'player');
      $('adv-undo').addEventListener('click', undo);
      $('adv-new').addEventListener('click', reset);
      el.split.addEventListener('click', playSplit);
      render();
    },
    refresh: function () { render(); }
  };
})(typeof self !== 'undefined' ? self : this);
