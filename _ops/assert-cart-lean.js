'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const j = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
if (j.includes('gw-chance--cart')) {
  console.error('cart chance back');
  process.exit(1);
}
const h = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (/id="cartFoot"[\s\S]{0,800}cart-note/.test(h)) {
  console.error('cart notes back');
  process.exit(1);
}
console.log('OK cart lean');
