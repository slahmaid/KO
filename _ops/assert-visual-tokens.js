'use strict';
const fs = require('fs');
const path = require('path');
const css = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
const need = ['--ease:', '--dur:', '--stage:', '--accent: #D7262E', 'prefers-reduced-motion'];
const missing = need.filter((s) => !css.includes(s));
if (missing.length) {
  console.error('FAIL missing tokens/rules:', missing.join(', '));
  process.exit(1);
}
console.log('OK visual tokens present');
