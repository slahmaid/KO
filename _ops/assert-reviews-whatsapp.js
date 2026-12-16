#!/usr/bin/env node
/** Assert assets/reviews.js has six WhatsApp reviews with phoneTail only (no full numbers). */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const file = path.join(root, 'assets', 'reviews.js');
const src = fs.readFileSync(file, 'utf8');

const FORBIDDEN = ['772126707', '675113302', '694011952', '605041899', '778567822', '704996210'];
const digitsOnly = src.replace(/\D/g, '');
const bad = [];
for (const n of FORBIDDEN) {
  if (digitsOnly.includes(n) || src.includes(n)) bad.push('full phone leak: ' + n);
}

const sandbox = { window: {} };
vm.runInNewContext(src, sandbox);
const list = sandbox.window.KOBG_REVIEWS;
if (!Array.isArray(list)) bad.push('KOBG_REVIEWS is not an array');
else if (list.length !== 6) bad.push('expected 6 reviews, got ' + list.length);
else {
  list.forEach((r, i) => {
    if (!r || typeof r !== 'object') { bad.push(`#${i}: not an object`); return; }
    if (r.source !== 'whatsapp') bad.push(`#${i}: source must be whatsapp`);
    if (typeof r.name !== 'string' || !r.name.trim()) bad.push(`#${i}: missing name`);
    if (typeof r.text !== 'string' || !r.text.trim()) bad.push(`#${i}: missing text`);
    if (typeof r.city !== 'string' || !r.city.trim()) bad.push(`#${i}: missing city`);
    if (typeof r.product !== 'string' || !r.product.trim()) bad.push(`#${i}: missing product`);
    if (typeof r.productName !== 'string' || !r.productName.trim()) bad.push(`#${i}: missing productName`);
    if (!/^\d{3}$/.test(r.phoneTail || '')) bad.push(`#${i}: phoneTail must be exactly 3 digits`);
    if (r.rating != null) bad.push(`#${i}: WhatsApp reviews must not have rating`);
    if (r.telephone || r.phone) bad.push(`#${i}: full phone field forbidden`);
  });
}

if (bad.length) {
  console.error('assert-reviews-whatsapp: FAIL\n- ' + bad.join('\n- '));
  process.exit(1);
}
console.log('assert-reviews-whatsapp: ok', list.length, 'reviews');
