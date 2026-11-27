#!/usr/bin/env node
/* Minimalny runner testów bez bibliotek. Użycie: node tests/run.js */
'use strict';

var tests = [];
global.test = function (name, fn) { tests.push({ name: name, fn: fn }); };
global.assertEqual = function (actual, expected, msg) {
  if (actual !== expected) {
    throw new Error((msg ? msg + ': ' : '') + 'oczekiwano ' + JSON.stringify(expected) + ', jest ' + JSON.stringify(actual));
  }
};
global.assert = function (cond, msg) { if (!cond) throw new Error(msg || 'asercja nie przeszła'); };

var fs = require('fs');
var path = require('path');
fs.readdirSync(__dirname)
  .filter(function (f) { return /\.test\.js$/.test(f); })
  .sort()
  .forEach(function (f) { require(path.join(__dirname, f)); });

var passed = 0, failed = 0;
tests.forEach(function (t) {
  try {
    t.fn();
    passed++;
    console.log('  ✓ ' + t.name);
  } catch (e) {
    failed++;
    console.log('  ✗ ' + t.name + '\n      ' + e.message);
  }
});
console.log('\n' + passed + ' przeszło, ' + failed + ' nie przeszło (razem ' + tests.length + ')');
process.exit(failed ? 1 : 0);
