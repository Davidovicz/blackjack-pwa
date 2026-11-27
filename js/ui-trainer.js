/* ui-trainer.js — zakładka Trening: quiz strategii + trening liczenia */
(function (root) {
  'use strict';
  var app, el = {};
  var SUITS = ['♠', '♥', '♦', '♣'];
  var UP = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  function $(id) { return document.getElementById(id); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(arr) { return arr[rnd(arr.length)]; }
  function label(c) { return c === 11 ? 'A' : String(c); }

  function cardHtml(rankLabel, suit) {
    var red = suit === '♥' || suit === '♦';
    return '<div class="playing-card' + (red ? ' red' : '') + '"><span>' + rankLabel + '</span><span class="suit">' + suit + '</span></div>';
  }
  // Dla "10" losujemy obrazek, żeby wyglądało jak prawdziwe karty
  function faceLabel(c) { return c === 10 ? pick(['10', 'J', 'Q', 'K']) : label(c); }

  /* ================= QUIZ ================= */
  var quiz = { cards: null, dealer: null, answered: false, correct: null, result: null };
  var stats;

  function newHand() {
    var r = Math.random(), cards;
    if (r < 0.45) { // twarda
      do {
        var a = 2 + rnd(9), b = 2 + rnd(9);
        cards = [a, b];
      } while (a === b || a + b < 5 || a + b > 19);
    } else if (r < 0.72) { // miękka
      cards = [11, 2 + rnd(8)];
      if (Math.random() < 0.5) cards.reverse();
    } else { // para
      var p = pick(UP);
      cards = [p, p];
    }
    quiz.cards = cards;
    quiz.dealer = pick(UP);
    quiz.answered = false;
    quiz.result = root.ENGINE.advise({ cards: cards, dealer: quiz.dealer, rules: app.settings, tc: null });
    quiz.correct = quiz.result.action;
    renderQuiz();
  }

  function renderQuiz() {
    el.qDealer.innerHTML = cardHtml(faceLabel(quiz.dealer), pick(SUITS)) +
      '<div class="playing-card" style="background:#1e3a8a;color:#1e3a8a">?</div>';
    el.qPlayer.innerHTML = quiz.cards.map(function (c) { return cardHtml(faceLabel(c), pick(SUITS)); }).join('');
    el.qHandTxt.textContent = 'Ty · ' + quiz.result.handText;
    el.qFeedback.className = 'quiz-feedback';
    el.qFeedback.textContent = 'Jaka jest poprawna akcja?';
    $('quiz-r').classList.toggle('hidden', !app.settings.surrender);
    Array.prototype.forEach.call(el.qAnswers.children, function (b) {
      b.disabled = false; b.classList.remove('correct');
    });
    el.qNext.classList.add('hidden');
    renderStats();
  }

  function answer(a) {
    if (quiz.answered) return;
    quiz.answered = true;
    var ok = a === quiz.correct;
    var name = root.ENGINE.ACTION_NAMES;
    var key = quiz.result.handText + ' vs ' + label(quiz.dealer);
    stats.total++;
    if (ok) {
      stats.correct++;
      el.qFeedback.className = 'quiz-feedback ok';
      el.qFeedback.textContent = 'Dobrze! ' + name[quiz.correct] + '. ' + quiz.result.explanation;
    } else {
      var m = stats.mistakes[key] || { count: 0, correct: quiz.correct };
      m.count++; m.correct = quiz.correct;
      stats.mistakes[key] = m;
      el.qFeedback.className = 'quiz-feedback bad';
      el.qFeedback.textContent = 'Źle. Poprawnie: ' + name[quiz.correct] + '. ' + quiz.result.explanation;
    }
    app.store.save('quiz', stats);
    Array.prototype.forEach.call(el.qAnswers.children, function (b) {
      b.disabled = true;
      if (b.dataset.a === quiz.correct) b.classList.add('correct');
    });
    el.qNext.classList.remove('hidden');
    if (ok) setTimeout(function () { if (quiz.answered) newHand(); }, 1400);
    renderStats();
  }

  function renderStats() {
    if (!stats.total) { el.qPct.textContent = 'brak odpowiedzi'; el.qMistakes.innerHTML = ''; return; }
    el.qPct.textContent = Math.round(100 * stats.correct / stats.total) + '% poprawnych (' + stats.correct + '/' + stats.total + ')';
    var list = Object.keys(stats.mistakes).map(function (k) { return { k: k, m: stats.mistakes[k] }; })
      .sort(function (a, b) { return b.m.count - a.m.count; }).slice(0, 8);
    el.qMistakes.innerHTML = list.length
      ? '<div class="muted small" style="margin:8px 0 4px">Najczęstsze błędy</div>' + list.map(function (x) {
          return '<div class="mistake"><span>' + x.k + ' → <b>' + root.ENGINE.ACTION_NAMES[x.m.correct] + '</b></span><span class="muted">×' + x.m.count + '</span></div>';
        }).join('')
      : '<div class="muted small" style="margin-top:8px">Bez błędów. Tak trzymaj!</div>';
  }

  /* ================= TRENING LICZENIA ================= */
  var drill = { n: 20, speed: 1, seq: [], i: 0, timer: null, rc: 0, guess: 0 };
  var drillBest;

  function showDrill(part) {
    ['drill-setup', 'drill-run', 'drill-answer'].forEach(function (id) { $(id).classList.toggle('hidden', id !== part); });
  }

  function buildShoe() {
    var deck = [];
    for (var s = 0; s < 4; s++) {
      for (var r = 2; r <= 11; r++) deck.push(r);
      deck.push(10, 10, 10);
    }
    var shoe = deck.concat(deck); // 2 talie, żeby przy 52 kartach nie wyszło zawsze 0
    for (var i = shoe.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = shoe[i]; shoe[i] = shoe[j]; shoe[j] = t; }
    return shoe.slice(0, drill.n);
  }

  function startDrill() {
    drill.seq = buildShoe();
    drill.rc = drill.seq.reduce(function (s, c) { return s + root.COUNTING.hiloValue(c); }, 0);
    drill.i = 0;
    showDrill('drill-run');
    nextCard();
  }

  function nextCard() {
    if (drill.i >= drill.seq.length) return finishDrill();
    var c = drill.seq[drill.i];
    var suit = pick(SUITS);
    var red = suit === '♥' || suit === '♦';
    el.dCard.className = 'playing-card huge' + (red ? ' red' : '');
    el.dCard.innerHTML = '<span>' + faceLabel(c) + '</span><span class="suit">' + suit + '</span>';
    el.dCard.style.visibility = 'visible';
    el.dProgress.textContent = (drill.i + 1) + ' / ' + drill.seq.length;
    drill.i++;
    var ms = drill.speed * 1000;
    // krótka przerwa między kartami, żeby dwie takie same karty były rozróżnialne
    drill.timer = setTimeout(function () {
      el.dCard.style.visibility = 'hidden';
      drill.timer = setTimeout(nextCard, Math.min(120, ms * 0.15));
    }, ms);
  }

  function stopDrill() { clearTimeout(drill.timer); showDrill('drill-setup'); }

  function finishDrill() {
    drill.guess = 0;
    el.dValue.textContent = '0';
    el.dFeedback.className = 'quiz-feedback';
    el.dFeedback.textContent = '';
    $('drill-check').classList.remove('hidden');
    $('drill-again').classList.add('hidden');
    showDrill('drill-answer');
  }

  function setGuess(v) {
    drill.guess = v;
    el.dValue.textContent = (v > 0 ? '+' : '') + v;
  }

  function checkDrill() {
    var ok = drill.guess === drill.rc;
    var rcTxt = (drill.rc > 0 ? '+' : '') + drill.rc;
    drillBest.total++;
    if (ok) drillBest.correct++;
    if (ok && (!drillBest.fastest || drill.speed < drillBest.fastest) && drill.n >= 20) drillBest.fastest = drill.speed;
    app.store.save('drill', drillBest);
    el.dFeedback.className = 'quiz-feedback ' + (ok ? 'ok' : 'bad');
    el.dFeedback.textContent = ok ? 'Dokładnie! Running count = ' + rcTxt + '.' : 'Nie. Poprawny running count to ' + rcTxt + '.';
    $('drill-check').classList.add('hidden');
    $('drill-again').classList.remove('hidden');
    renderDrillBest();
  }

  function renderDrillBest() {
    if (!drillBest.total) { el.dBest.textContent = ''; return; }
    el.dBest.textContent = 'Wynik: ' + drillBest.correct + '/' + drillBest.total + ' poprawnych' +
      (drillBest.fastest ? ' · najszybciej (≥20 kart): ' + String(drillBest.fastest).replace('.', ',') + ' s/kartę' : '');
  }

  root.UI_TRAINER = {
    init: function (a) {
      app = a;
      stats = app.store.load('quiz', null) || { total: 0, correct: 0, mistakes: {} };
      drillBest = app.store.load('drill', null) || { total: 0, correct: 0, fastest: null };
      el.qDealer = $('quiz-dealer'); el.qPlayer = $('quiz-player'); el.qHandTxt = $('quiz-hand-txt');
      el.qFeedback = $('quiz-feedback'); el.qAnswers = $('quiz-answers'); el.qNext = $('quiz-next');
      el.qPct = $('quiz-pct'); el.qMistakes = $('quiz-mistakes');
      el.dCard = $('drill-card'); el.dProgress = $('drill-progress'); el.dValue = $('drill-value');
      el.dFeedback = $('drill-feedback'); el.dBest = $('drill-best');

      $('train-tabs').addEventListener('click', function (e) {
        var b = e.target.closest('.seg'); if (!b) return;
        Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle('active', x === b); });
        $('sub-quiz').classList.toggle('active', b.dataset.sub === 'quiz');
        $('sub-drill').classList.toggle('active', b.dataset.sub === 'drill');
        if (b.dataset.sub === 'quiz') stopDrill();
      });
      el.qAnswers.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (b) answer(b.dataset.a);
      });
      el.qNext.addEventListener('click', newHand);
      $('quiz-reset').addEventListener('click', function () {
        stats = { total: 0, correct: 0, mistakes: {} };
        app.store.save('quiz', stats);
        renderStats();
      });

      $('drill-n').addEventListener('click', function (e) {
        var b = e.target.closest('.seg'); if (!b) return;
        Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle('active', x === b); });
        drill.n = Number(b.dataset.v);
      });
      var speed = $('drill-speed');
      speed.addEventListener('input', function () {
        drill.speed = parseFloat(speed.value);
        $('drill-speed-txt').textContent = drill.speed.toFixed(1).replace('.', ',') + ' s / karta';
      });
      $('drill-start').addEventListener('click', startDrill);
      $('drill-stop').addEventListener('click', stopDrill);
      $('drill-minus').addEventListener('click', function () { setGuess(drill.guess - 1); });
      $('drill-plus').addEventListener('click', function () { setGuess(drill.guess + 1); });
      $('drill-check').addEventListener('click', checkDrill);
      $('drill-again').addEventListener('click', function () { showDrill('drill-setup'); });

      renderDrillBest();
      newHand();
    },
    refresh: function () {
      // po zmianie zasad nowa ręka (poprawna odpowiedź mogła się zmienić)
      if (app && !quiz.answered) newHand();
    }
  };
})(typeof self !== 'undefined' ? self : this);
