# Homepage WhatsApp Reviews Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish six consented WhatsApp customer quotes on the homepage via the existing reviews pipeline, with phones masked to last 3 digits only.

**Architecture:** Extend `assets/reviews.js` with the six review objects (`phoneTail` + verbatim text). Teach `script.js` reviews renderer to append `•••{phoneTail}` when valid. Rebuild min and sync KO only.

**Tech Stack:** Static site JS (`reviews.js`, `script.js` → `script.min.js`), existing DOM injector for `#avis`.

**Spec:** `docs/superpowers/specs/2026-12-16-homepage-whatsapp-reviews-design.md`

## Global Constraints

- Real WhatsApp quotes only — trim whitespace, never rewrite
- Full phone numbers never in git, HTML, or JS — only `phoneTail` (3 digits)
- No `rating` on these entries; no AggregateRating from WhatsApp
- Homepage frozen lead unchanged
- KO / `knockoutboxing.ma` only; protect `CNAME`
- Names = first name as given (no invented family initial)

## File map

| File | Role |
|---|---|
| `assets/reviews.js` | Canonical review list + `phoneTail` docs |
| `script.js` | Renderer meta line for `phoneTail` |
| `_ops/build-min.js` | Rebuild `script.min.js` + cache bust |
| `_ops/CHANGES-reviews-whatsapp.md` | Ship note |

---

### Task 1: Renderer supports `phoneTail`

**Files:**
- Modify: `script.js` (customer reviews block ~2919–2931)
- Test: `_ops/assert-review-phone-tail.js` (new)

**Interfaces:**
- Consumes: review object may include `phoneTail: string`
- Produces: figcaption meta includes `•••NNN` only when `/^\d{3}$/.test(phoneTail)`

- [ ] **Step 1: Write failing assert**

Create `_ops/assert-review-phone-tail.js` that reads `script.js` and fails unless the reviews renderer:
1. Mentions `phoneTail`
2. Uses a `/^\d{3}$/` (or equivalent) guard
3. Emits the `•••` prefix in the built meta string path

```js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const start = src.indexOf('customer reviews');
const chunk = src.slice(start, start + 12000);
const bad = [];
if (!/phoneTail/.test(chunk)) bad.push('missing phoneTail handling');
if (!/\\d\{3\}/.test(chunk) && !/^\d{3}$/.test('')) {/* check for digit-3 pattern in source */}
if (!/•••/.test(chunk) && !/\\u2022\\u2022\\u2022/.test(chunk) && !/\.\.\./.test(chunk)) {
  // prefer literal ••• in source
}
```

Prefer a simple check: `chunk` must match `/phoneTail/`, `/\^\\d\{3\}\$/` (as source text), and `/•••/`.

- [ ] **Step 2: Run assert — expect FAIL**

```bash
node _ops/assert-review-phone-tail.js
```

- [ ] **Step 3: Implement in `script.js`**

Where meta is built:

```js
const phone = /^\d{3}$/.test(r.phoneTail || '') ? `•••${r.phoneTail}` : '';
const meta = [r.city, r.product && typeof r.productName === 'string' ? r.productName : '', phone, when(r.date)]
  .filter((v) => typeof v === 'string' && v.trim()).map(esc).join(' · ');
```

- [ ] **Step 4: Run assert — expect PASS**

- [ ] **Step 5: Commit (KO-push sync)**

```
fix: show masked phoneTail on WhatsApp reviews
```

---

### Task 2: Populate the six reviews

**Files:**
- Modify: `assets/reviews.js`
- Test: `_ops/assert-reviews-whatsapp.js` (new)

**Interfaces:**
- Consumes: Task 1 renderer
- Produces: `window.KOBG_REVIEWS` length 6; each has `source:'whatsapp'`, verbatim `text`, `phoneTail` 3 digits; **zero** full founder phones in file

- [ ] **Step 1: Write failing assert**

`_ops/assert-reviews-whatsapp.js` must:
1. `vm`/`Function` eval or regex-parse that `KOBG_REVIEWS.length === 6`
2. Every entry: `source === 'whatsapp'`, name/text/city/product/productName/phoneTail present
3. Every `phoneTail` matches `/^\d{3}$/`
4. File must **not** contain any of: `772126707`, `675113302`, `694011952`, `605041899`, `778567822`, `704996210` (digits only forms of the full numbers)

- [ ] **Step 2: Run — expect FAIL (empty list)**

- [ ] **Step 3: Update `reviews.js` header** to document `phoneTail`

- [ ] **Step 4: Set `KOBG_REVIEWS`** to the six objects from the spec table (verbatim texts)

- [ ] **Step 5: Run assert — PASS**

- [ ] **Step 6: Commit**

```
feat: add six consented WhatsApp customer reviews
```

---

### Task 3: Build, verify, ship KO

**Files:**
- Modify: `script.min.js` (via build), HTML `?v=` hashes
- Create: `_ops/CHANGES-reviews-whatsapp.md`

- [ ] **Step 1: Rebuild**

```powershell
$env:NODE_PATH="..\kobg-tools\node_modules"; node _ops/build-min.js
```

- [ ] **Step 2: Smoke**

```powershell
node _ops/assert-review-phone-tail.js
node _ops/assert-reviews-whatsapp.js
node _ops/dev-server.js
```

Manual: open `/`, confirm `#avis` has 6 cards, meta shows `•••707` etc., View Source has no full phones.

- [ ] **Step 3: Sync KO-push** (styles/script/html/`assets/reviews.js`/`_ops/assert-*`/`CHANGES-*`; never overwrite `CNAME` — must stay `knockoutboxing.ma`)

- [ ] **Step 4: Commit + push KO**

```
feat: ship WhatsApp reviews on homepage
```

---

## Spec coverage

| Spec item | Task |
|---|---|
| Six verbatim WhatsApp quotes | 2 |
| `phoneTail` / `•••NNN` only | 1–2 |
| No ratings | 2 |
| Existing `#avis` injector | 1–3 |
| Full phones absent from repo | 2–3 |
| Frozen lead | unchanged |
