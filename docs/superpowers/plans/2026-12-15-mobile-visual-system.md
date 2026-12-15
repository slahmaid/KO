# Mobile + desktop visual system Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reskin the KO redesign into a conversion-first Rival Morocco visual/interaction system (mobile 10/10 feel, desktop inherits) without changing commerce IA or money paths.

**Architecture:** Keep routes, cart, COD, and Apps Script contracts. Concentrate change in `styles.css` design tokens + surface overrides (v4/home, shop, PDP, cart, commande, header/menu). Touch `script.js` only for menu/cart interaction hardening already proven (`--menu-h`). Rebuild min CSS/JS via `_ops/build-min.js`. Ship big-bang to KO / `knockoutboxing.ma` after smoke.

**Tech Stack:** Static HTML, `styles.css` → `styles.*.min.css`, `script.js` → `script.min.js`, local `node _ops/dev-server.js`, browser smoke ~390×844.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-12-15-mobile-visual-system-design.md`
- Approach **1 — system reskin**; conversion wins vs brand theater
- Homepage lead copy **frozen**: « Vos gants Rival pour le sac ou le sparring. Choisissez selon votre entraînement. »
- No KOBG / `knockoutboxinggear.com` changes
- No price, stock, loyalty math, or Apps Script money-path changes
- No fake reviews, #1 claims, medical guarantees, invented proof
- Cart drawer stays without delivery/loyalty/giveaway notes
- Menu must keep `--menu-h` / `syncMenuHeight` behavior (no freeze with gw-bar)
- After CSS/JS: `$env:NODE_PATH="..\kobg-tools\node_modules"; node _ops/build-min.js`
- Push target: KO only (`KO-push` → `slahmaid/KO`)

## File map

| File | Role |
|---|---|
| `styles.css` | Tokens + surface reskin (header, home, shop, PDP, cart, commande, motion) |
| `script.js` | Only if chrome interaction needs fix; preserve `syncMenuHeight` |
| `index.html` (+ other templates only if structure must change for one composition) | Prefer CSS-only; HTML only when composition cannot be done in CSS |
| `_ops/build-min.js` | Rebuild min + critical CSS + `?v=` hashes |
| `_ops/CHANGES-visual-system.md` | Ops note after ship |
| `docs/superpowers/specs/2026-12-15-mobile-visual-system-design.md` | Mark status Implemented when done |

---

### Task 1: Design tokens — ink/paper/steel + motion primitives

**Files:**
- Modify: `styles.css` (`:root` block ~lines 9–38 and any later `:root` overrides in v3/v4 layers ~1009+)
- Test: `_ops/assert-visual-tokens.js` (create)

**Interfaces:**
- Produces CSS variables (exact names to set/keep):
  - `--bg`, `--surface`, `--surface-2`, `--ink`, `--ink-2`, `--muted`, `--line`, `--line-2`
  - `--accent` `#D7262E`, `--accent-ink` `#B4181F`, `--accent-soft`
  - `--display`, `--sans`, `--g`, `--r`, `--r-s`, `--r-l`, `--hdr`, `--safe-b`, `--safe-t`
  - **New:** `--ease: cubic-bezier(.22,1,.36,1);` `--dur: .28s;` `--stage: #E8E8E4;` (steel stage for product media)
- Consumes: existing class hooks (do not rename `.v4-hero`, `.pp-add`, `#cartDrawer`, etc.)

- [ ] **Step 1: Write the failing token assert**

Create `_ops/assert-visual-tokens.js`:

```javascript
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
```

- [ ] **Step 2: Run assert — expect FAIL**

Run: `node _ops/assert-visual-tokens.js`  
Expected: `FAIL missing tokens/rules: --ease:, --dur:, --stage:` (or subset)

- [ ] **Step 3: Update `:root` tokens**

In `styles.css` `:root`, keep Rival red accents; cool the greys toward steel/paper; add:

```css
  --stage: #E8E8E4;
  --ease: cubic-bezier(.22, 1, .36, 1);
  --dur: .28s;
```

Ensure `prefers-reduced-motion` block still zeroes non-essential animation (existing ~line 44). Do **not** remove `--accent` / lead-related classes.

- [ ] **Step 4: Run assert — expect PASS**

Run: `node _ops/assert-visual-tokens.js`  
Expected: `OK visual tokens present`

- [ ] **Step 5: Rebuild min**

Run (PowerShell from repo root):

```powershell
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"
node _ops/build-min.js
```

Expected: exit 0; pages relinked.

- [ ] **Step 6: Commit (KO-push sync)**

```bash
# via KO-push robocopy pattern used in this project, then:
git add styles.css styles.min.css styles.*.min.css script.min.js index.html _ops/assert-visual-tokens.js
git commit -m "feat: visual system tokens (ease, dur, stage)"
```

---

### Task 2: Chrome — header, menu sheet, search, cart button

**Files:**
- Modify: `styles.css` (mobile header/menu block ~154–187; one-viewport/`--menu-h` block ~2058+; search chrome)
- Modify: `script.js` only if `syncMenuHeight` regresses — do not remove it
- Test: browser smoke + token assert still passes

**Interfaces:**
- Consumes: `syncMenuHeight()`, `--menu-h`, `body.menu-open`, `#mainNav`, `#burger`, `#cartBtn`
- Produces: tap targets ≥44px; menu sheet fits under header with gw-bar; cart button borderless (already)

- [ ] **Step 1: Confirm menu height contract still present**

Run: `Select-String -Path script.js -Pattern "syncMenuHeight|--menu-h"`  
Expected: matches in `script.js`

- [ ] **Step 2: Tighten mobile chrome CSS**

In the mobile `@media (max-width: 1180px), (max-aspect-ratio: 4/5)` header/nav rules:

- `.burger`, `.cart-btn`, `.search`, `.acct-btn`: min 44×44 hit area  
- Keep `body.menu-open .nav` height `var(--menu-h, …)` + `overflow-y: auto`  
- Menu links: readable display type; no `min-height: 0` flex crush on links  
- Search expand must not cover burger permanently  

Do not reintroduce `overflow: hidden` on `.nav` without `--menu-h`.

- [ ] **Step 3: Smoke menu with gw-bar**

Run: `node _ops/dev-server.js` → open `http://localhost:8080/` at 390×844 → open/close burger twice with giveaway bar visible.  
Expected: sheet covers remaining viewport; promo reachable; page unlocks on close; hero not stuck `inert`.

- [ ] **Step 4: Rebuild min + commit**

```powershell
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"; node _ops/build-min.js
git commit -m "fix: mobile chrome tap targets and menu sheet polish"
```

---

### Task 3: Home — one composition first viewport

**Files:**
- Modify: `styles.css` (`.v4-hero`, `.v4-h1`, path tiles, gw-bar interaction with header)
- Modify: `index.html` **only if** CSS cannot enforce one composition (prefer CSS)
- Test: visual + lead string assert

**Interfaces:**
- Lead text must remain exactly:  
  `Vos gants Rival pour le sac ou le sparring. Choisissez selon votre entraînement.`
- Primary actions: sac / sparring (and existing best-sellers CTA if kept without crowding hero)

- [ ] **Step 1: Lead freeze assert**

```powershell
node -e "const fs=require('fs');const t=fs.readFileSync('index.html','utf8');if(!t.includes('Vos gants Rival pour le sac ou le sparring. Choisissez selon votre entraînement.')){console.error('LEAD MISSING');process.exit(1)}console.log('OK lead')"
```

Expected: `OK lead`

- [ ] **Step 2: Restyle home hero for one composition**

In `styles.css` v4 hero rules:

- First viewport: brand mark/badge + lead + one CTA group + one dominant visual plane  
- Remove competing chrome from first fold via spacing (not by deleting giveaway bar)  
- Sac/sparring tiles: clear hierarchy, no card-shadow stack  
- Use `--stage` behind product photography  

Do **not** change lead copy. Do **not** invent new claims.

- [ ] **Step 3: Mobile screenshot check**

390×844 homepage: lead readable; both paths tappable without opening menu; no FOUC after `build-min`.

- [ ] **Step 4: Re-run lead assert + build-min + commit**

```powershell
node -e "..." # same lead assert
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"; node _ops/build-min.js
git commit -m "feat: home first-viewport composition (lead frozen)"
```

---

### Task 4: Shop grids + product cards + filter sheet

**Files:**
- Modify: `styles.css` (`.product`, `.tag`, `.v2-sheet` / filter sheet, `.shop-bar`)
- Test: `/gants` mobile add-to-cart with size select

**Interfaces:**
- Consumes: `.product-add`, size `<select>`, existing OOS disabled options
- Produces: clearer price/OOS; tags smaller on mobile (already partly done); sheet thumb-friendly

- [ ] **Step 1: Card density pass**

Update product card rules for mobile:

- Name/price hierarchy: price never smaller than secondary meta  
- Tags: keep compact (`clamp` already); no overlapping media  
- Add button: full-width or ≥44px height on mobile  

- [ ] **Step 2: Filter/sort sheet**

For `html.v2-sheet-open` / `.v2-sheet-panel`:

- max-height with `dvh` + safe-area  
- Large done button  
- overscroll-contain  

- [ ] **Step 3: Smoke `/gants`**

Add an in-stock size to cart; open filter sheet; close; confirm page scroll restored.

- [ ] **Step 4: build-min + commit**

```powershell
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"; node _ops/build-min.js
git commit -m "feat: shop cards and filter sheet mobile density"
```

---

### Task 5: PDP — gallery, size, sticky buy

**Files:**
- Modify: `styles.css` (`.pp-page`, `.pp-gallery`, `.pp-buy`, `.pp-bar`, `.pp-sizes`, `.gw-chance--pp`)
- Test: `/rs11v-evolution-noir` mobile

**Interfaces:**
- Consumes: `.pp-add`, `.pp-bar-add`, size buttons/select, existing OOS
- Produces: sticky buy always reachable; giveaway line below buy, not covering it

- [ ] **Step 1: Buy block layout**

- Size controls ≥44px  
- `.pp-add` / `.pp-bar` primary accent  
- `.gw-chance--pp` after actions, muted, does not push sticky bar off-screen  

- [ ] **Step 2: Gallery**

- Media on `--stage`  
- Thumbs scrollable; no horizontal page bleed  

- [ ] **Step 3: Smoke**

Pick in-stock size → add → cart count increments → sticky bar still works.

- [ ] **Step 4: build-min + commit**

```powershell
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"; node _ops/build-min.js
git commit -m "feat: PDP mobile buy block and gallery stage"
```

---

### Task 6: Cart drawer + commande checkout UI

**Files:**
- Modify: `styles.css` (`.cart-drawer`, `.cart-foot`, `.cart-checkout`, `.cod-*`, `.co-*`)
- Verify: no `#cartFoot .cart-note` / `.gw-chance--cart` injection (already removed in `script.js`)
- Test: cart → `/commande`

**Interfaces:**
- Consumes: `#cartFoot`, `#cartCheckout`, `#codNom`, `#codVille`, `#codTel`, `.cod-submit`
- Produces: dense totals; large submit; form fields comfortable on phone

- [ ] **Step 1: Guard assert — cart notes stay gone**

```powershell
node -e "const fs=require('fs');const j=fs.readFileSync('script.js','utf8');if(j.includes('gw-chance--cart')){console.error('cart chance back');process.exit(1)}const h=fs.readFileSync('index.html','utf8');if(/id=\"cartFoot\"[\s\S]{0,800}cart-note/.test(h)){console.error('cart notes back');process.exit(1)}console.log('OK cart lean')"
```

Expected: `OK cart lean`

- [ ] **Step 2: Cart foot density**

- Totals stacked tightly  
- `.cart-checkout` full width, min-height 48px  
- Upsell row (if present) single line, dismissible by scrolling, not blocking checkout  

- [ ] **Step 3: Commande form**

- `.cod-field input` min-height 48px  
- Submit `.cod-submit` full width  
- Errors use `--accent-soft` / `--accent-ink` (existing)  
- Keep loyalty/giveaway on **commande** page (allowed by spec)

- [ ] **Step 4: Smoke**

Home add → cart → Acheter maintenant → fill nom/ville/tel on local fake backend (submit optional).

- [ ] **Step 5: build-min + commit**

```powershell
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"; node _ops/build-min.js
git commit -m "feat: cart and commande mobile conversion density"
```

---

### Task 7: Motion (3 purposeful) + reduced-motion + desktop inherit

**Files:**
- Modify: `styles.css` (transitions on menu, cart drawer, PDP add feedback)
- Test: `prefers-reduced-motion: reduce` emulation

**Interfaces:**
- Uses `--dur` and `--ease` from Task 1
- Menu: opacity/transform already exist — align duration to `var(--dur)`  
- Cart drawer: slide/fade with `--ease`  
- PDP add / toast: short feedback only  

- [ ] **Step 1: Wire transitions to tokens**

Replace ad-hoc `.22s` / `.25s` on `.nav`, `#cartDrawer` / `.cart-drawer`, `.toast` with `var(--dur) var(--ease)` where those elements animate.

- [ ] **Step 2: Reduced motion**

Confirm existing global reduce rule still applies; no new infinite animations.

- [ ] **Step 3: Desktop pass (≥900px)**

Header, mega/desktop nav, product grid, PDP two-column — no broken sticky; no mobile-only overflow bugs.

- [ ] **Step 4: build-min + commit**

```powershell
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"; node _ops/build-min.js
git commit -m "feat: motion tokens for menu, cart, toast"
```

---

### Task 8: Verification gate + CHANGES + push KO

**Files:**
- Create: `_ops/CHANGES-visual-system.md`
- Modify: spec status line → Implemented (after verify)
- Test: full checklist below

- [ ] **Step 1: Automated checks**

```powershell
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"
node _ops/assert-visual-tokens.js
node _ops/build-min.js --check
node _ops/test-backend.js
```

Expected: tokens OK; min up to date; **76/76** (or current full pass) backend tests.

- [ ] **Step 2: Manual mobile checklist (~390×844)**

1. Home lead frozen; sac/sparring work  
2. Menu open/close with gw-bar — no freeze  
3. `/gants` add in-stock → cart lean footer  
4. PDP size → add → sticky buy  
5. `/commande` fields usable; submit to `__api` optional  
6. Desktop home + PDP smoke  

- [ ] **Step 3: Write CHANGES**

`_ops/CHANGES-visual-system.md` — what shipped, lead frozen, `.com` untouched.

- [ ] **Step 4: Sync KO-push and push**

Use established robocopy → `git commit` (if needed) → `git push origin main` to `slahmaid/KO`.  
Confirm live `https://knockoutboxing.ma/script.min.js` stamp matches new build.

- [ ] **Step 5: Mark spec Implemented**

Update status in `docs/superpowers/specs/2026-12-15-mobile-visual-system-design.md`.

---

## Spec coverage (self-review)

| Spec requirement | Task |
|---|---|
| Tokens / Rival Morocco direction | Task 1 |
| Header/menu/search chrome + no freeze | Task 2 |
| Home one composition + lead frozen | Task 3 |
| Shop cards / filter sheet | Task 4 |
| PDP gallery + sticky buy | Task 5 |
| Cart lean + commande density | Task 6 |
| Motion 2–3 + reduced-motion | Task 7 |
| Big bang verify + KO / `.ma` only | Task 8 |
| No KOBG / money-path / fake claims | Global Constraints |

No TBD placeholders. Commit messages are feat/fix scoped per task.
