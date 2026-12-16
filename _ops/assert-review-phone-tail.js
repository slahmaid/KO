#!/usr/bin/env node
/** Assert script.js reviews renderer supports masked phoneTail (•••NNN). */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const start = src.indexOf('customer reviews');
if (start < 0) {
  console.error('assert-review-phone-tail: reviews block not found');
  process.exit(1);
}
const chunk = src.slice(start, start + 14000);
const bad = [];
if (!/phoneTail/.test(chunk)) bad.push('missing phoneTail handling');
if (!/\\d\{3\}/.test(chunk)) bad.push('missing /^\\d{3}$/ guard for phoneTail');
if (!/•••/.test(chunk)) bad.push('missing ••• mask prefix');
if (bad.length) {
  console.error('assert-review-phone-tail: FAIL\n- ' + bad.join('\n- '));
  process.exit(1);
}
console.log('assert-review-phone-tail: ok');
