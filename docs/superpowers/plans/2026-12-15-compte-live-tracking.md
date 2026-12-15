# Compte live order progress Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On `/compte` order cards, show one vertical live progress rail driven by shop + carrier data, with zero Ozon Express branding or tracking codes visible to customers.

**Architecture:** Pure front-end change in `assets/account.js`: map `statut` + `ozonStatut`/`ozonSuivi` to a 4-step customer journey (or terminal Annulée/Retournée), render a single `ol.acct-track` rail, delete customer Ozon markup. Style in `styles.css` and rebuild min CSS. No Apps Script / admin changes.

**Tech Stack:** Static site JS (`assets/account.js`), CSS (`styles.css` → `node _ops/build-min.js`), existing `my_orders` JSON fields.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-12-15-compte-live-tracking-design.md`
- Never render: “Ozon”, tracking number, `ozonUrl`, raw carrier statut strings, courier comments
- Customer step labels (verbatim): Commande reçue · Confirmée · En livraison · Livrée (+ terminals Annulée / Retournée)
- Progress index = max(shop-mapped, carrier-mapped); never invent ETAs
- Preserve COD foot helper lines via existing `STATUS[*][1]` copy (mapped to resolved step)
- Admin `/admin-redesign` Ozon UI untouched
- After CSS: run `node _ops/build-min.js`

## File map

| File | Role |
|---|---|
| `assets/account.js` | Mapping helpers + `orderHTML` rail; remove `.acct-ozon` block |
| `styles.css` | `.acct-track` rail; remove unused `.acct-ozon*` customer rules; add missing order-card bits if needed |
| `_ops/build-min.js` | Rebuild `styles.min.css` / page CSS after CSS edits |

---

### Task 1: Progress mapping helpers + rail HTML in `account.js`

**Files:**
- Modify: `assets/account.js` (orders section ~292–333)
- Test: manual DOM checks listed in steps (no dedicated Jest harness for account.js)

**Interfaces:**
- Produces: `foldStatus_(s)`, `carrierRank_(label)`, `shopRank_(statut)`, `resolveTrack_(o)` → `{ terminal, rank, label, badge, foot, whenByRank }`, `trackHTML_(o, e)` → HTML string
- Consumes: order fields `statut`, `suivi[]`, `ozonStatut`, `ozonSuivi[]` (read-only; do not output carrier text)

- [ ] **Step 1: Replace the orders STATUS/STEPS/`orderHTML` block with mapping + rail**

In `assets/account.js`, replace from `const STATUS = {` through the end of `orderHTML` with:

```javascript
  // Customer-facing journey (carrier data maps in; never rendered raw).
  const TRACK = [
    { key: 'recu', label: 'Commande reçue', foot: 'Nous vous appelons pour confirmer.', badge: 'new' },
    { key: 'conf', label: 'Confirmée', foot: 'En préparation.', badge: 'ok' },
    { key: 'ship', label: 'En livraison', foot: 'Chez le livreur : paiement à la réception.', badge: 'ship' },
    { key: 'done', label: 'Livrée', foot: 'Merci pour votre confiance.', badge: 'done' },
  ];
  const foldStatus_ = (s) => String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const shopRank_ = (statut) => {
    if (statut === 'Nouvelle') return 0;
    if (statut === 'Confirmée') return 1;
    if (statut === 'Expédiée') return 2;
    if (statut === 'Livrée') return 3;
    return -1;
  };
  // Same fold ideas as ozonMapStatus_ in order-apps-script.gs — ranks only.
  const carrierRank_ = (label) => {
    const n = foldStatus_(label);
    if (!n) return -1;
    if (/\brefuse|\bretour/.test(n)) return -2; // terminal Retournée signal
    if (/\blivre|\bpaye/.test(n)) return 3;
    if (/ramasse|expedie|\brecu\b|mise en distribution|reporte|boite vocale|pas de reponse/.test(n)) return 2;
    if (/nouveau colis|attente de ramassage/.test(n)) return 1;
    return -1;
  };
  const resolveTrack_ = (o) => {
    const statut = o.statut || 'Nouvelle';
    if (statut === 'Annulée') {
      return { terminal: 'Annulée', rank: -1, label: 'Annulée', badge: 'off', foot: '', whenByRank: {} };
    }
    const carrierLabels = [o.ozonStatut]
      .concat((o.ozonSuivi || []).map((h) => h && h.to))
      .filter(Boolean);
    let cMax = -1, retourned = false;
    carrierLabels.forEach((lab) => {
      const r = carrierRank_(lab);
      if (r === -2) retourned = true;
      else if (r > cMax) cMax = r;
    });
    if (statut === 'Retournée' || retourned) {
      return { terminal: 'Retournée', rank: -1, label: 'Retournée', badge: 'off', foot: '', whenByRank: {} };
    }
    const sRank = shopRank_(statut);
    const rank = Math.max(sRank < 0 ? 0 : sRank, cMax < 0 ? 0 : cMax, 0);
    const whenByRank = {};
    (o.suivi || []).forEach((h) => {
      const r = shopRank_(h && h.to);
      if (r >= 0 && h.at) whenByRank[r] = h.at;
    });
    (o.ozonSuivi || []).forEach((h) => {
      const r = carrierRank_(h && h.to);
      if (r >= 0 && h.at && !whenByRank[r]) whenByRank[r] = h.at;
    });
    const step = TRACK[Math.min(rank, TRACK.length - 1)];
    return { terminal: '', rank, label: step.label, badge: step.badge, foot: step.foot, whenByRank };
  };
  const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
  function trackHTML_(o, e) {
    const t = resolveTrack_(o);
    if (t.terminal) return '';
    return `<ol class="acct-track" aria-label="Suivi de commande">${TRACK.map((step, i) => {
      const cls = i < t.rank ? 'is-past' : i === t.rank ? 'is-now' : 'is-todo';
      const cur = i === t.rank ? ' aria-current="step"' : '';
      const when = t.whenByRank[i] ? `<small>${e(t.whenByRank[i])}</small>` : '';
      return `<li class="${cls}"${cur}><span class="acct-track-dot" aria-hidden="true"></span><span class="acct-track-body"><span class="acct-track-label">${e(step.label)}</span>${when}</span></li>`;
    }).join('')}</ol>`;
  }
  function orderHTML(o) {
    const e = A.esc;
    const t = resolveTrack_(o);
    const items = (o.items || []).map((it) => `<li><span>${e(it.qty)} × ${e(it.name)}</span>${[it.colour, it.size].filter(Boolean).length ? `<small>${e([it.colour, it.size].filter(Boolean).join(' · '))}</small>` : ''}</li>`).join('');
    // Intentionally omit o.tracking / ozon* from markup.
    return `<li class="acct-order">
      <div class="acct-order-top">
        <p class="acct-order-id"><span>N°</span> <strong>${e(o.id)}</strong></p>
        <p class="acct-badge acct-badge--${e(t.badge)}">${e(t.label)}</p>
      </div>
      <p class="acct-order-meta">${e(o.recu)} · ${e(plural(+o.nb || 0, 'article'))}${o.promo ? ' · remise appliquée' : ''}</p>
      <ul class="acct-order-items">${items}</ul>
      ${trackHTML_(o, e)}
      ${+o.points || +o.pointsEarned ? `<p class="acct-order-pts">${+o.points ? `<span>Points utilisés : -${A.formatDH(+o.points)}</span>` : ''}${+o.pointsEarned > 0 ? `<span class="is-plus">Points gagnés : +${A.formatDH(+o.pointsEarned)}</span>` : ''}</p>` : ''}
      <div class="acct-order-foot"><span>${e(t.foot)}</span><strong>${A.formatDH(+o.total || 0)}</strong></div>
    </li>`;
  }
```

- [ ] **Step 2: Sanity-check mapping in the browser console (or a 10-line node scratch)**

Run from repo root:

```bash
node -e "const foldStatus_=(s)=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(); const carrierRank_=(label)=>{const n=foldStatus_(label); if(!n)return -1; if(/\brefuse|\bretour/.test(n))return -2; if(/\blivre|\bpaye/.test(n))return 3; if(/ramasse|expedie|\brecu\b|mise en distribution|reporte|boite vocale|pas de reponse/.test(n))return 2; if(/nouveau colis|attente de ramassage/.test(n))return 1; return -1;}; console.log(carrierRank_('Nouveau Colis'), carrierRank_('Expédié'), carrierRank_('Livré'), carrierRank_('Retourné'));"
```

Expected stdout: `1 2 3 -2`

- [ ] **Step 3: Grep compte markup for forbidden strings**

After implementing, search the new `orderHTML` / `trackHTML_` for forbidden literals:

```bash
rg -n "Ozon|ozonUrl|tracking|Suivre sur|Statut transporteur|acct-ozon" assets/account.js
```

Expected: matches only inside comments or read-only field names like `o.ozonStatut` / `o.ozonSuivi` / `o.tracking` used for mapping — **zero** HTML string fragments containing customer-visible Ozon/tracking UI.

---

### Task 2: Rail CSS + remove customer Ozon styles

**Files:**
- Modify: `styles.css` (account section ~804–823)
- Run: `node _ops/build-min.js`

**Interfaces:**
- Consumes: classes `.acct-track`, `.acct-track-dot`, `.acct-track-body`, `.acct-track-label`, `.is-past`, `.is-now`, `.is-todo` from Task 1
- Produces: styled vertical rail matching compte tokens

- [ ] **Step 1: Replace `.acct-ozon*` block with track + order-card styles**

In `styles.css`, replace lines that define `.acct-ozon` through `.acct-ozon-hist small` with:

```css
.acct-order { display: grid; gap: 12px; padding: 20px; border-radius: var(--r-l); border: 1px solid var(--line); background: #fff; }
.acct-order-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; align-items: center; }
.acct-order-id { margin: 0; font-size: 13px; color: var(--muted); }
.acct-order-id strong { color: var(--ink); font-size: 15px; letter-spacing: .02em; }
.acct-order-meta { margin: 0; font-size: 13.5px; color: var(--ink-2); }
.acct-order-items { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.acct-order-items li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 12px; font-size: 14.5px; }
.acct-order-items small { color: var(--muted); }
.acct-order-pts { margin: 0; display: flex; flex-wrap: wrap; gap: 8px 14px; font-size: 13px; color: var(--ink-2); }
.acct-order-pts .is-plus { color: var(--ink); font-weight: 600; }
.acct-order-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; align-items: baseline; padding-top: 8px; border-top: 1px solid var(--line); font-size: 14px; color: var(--ink-2); }
.acct-order-foot strong { color: var(--ink); font-size: 18px; font-variant-numeric: tabular-nums; }
.acct-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: var(--pill); font-size: 12px; font-weight: 700; letter-spacing: .02em; background: var(--surface); color: var(--ink); }
.acct-badge--new { background: #fff1f0; color: #9b1c1c; }
.acct-badge--ok { background: #eef5ff; color: #1d4f91; }
.acct-badge--ship { background: #fff6e8; color: #9a5b00; }
.acct-badge--done { background: #eaf7ee; color: #1b6b34; }
.acct-badge--off { background: var(--surface-2, #eee); color: var(--muted); }
.acct-track { margin: 4px 0 0; padding: 0; list-style: none; display: grid; gap: 0; }
.acct-track li { display: grid; grid-template-columns: 18px 1fr; gap: 12px; align-items: start; position: relative; padding: 0 0 16px; }
.acct-track li:last-child { padding-bottom: 0; }
.acct-track li:not(:last-child)::before { content: ""; position: absolute; left: 8px; top: 16px; bottom: 0; width: 2px; background: var(--line); }
.acct-track li.is-past::before, .acct-track li.is-now::before { background: var(--ink); }
.acct-track-dot { width: 18px; height: 18px; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--line); background: #fff; margin-top: 1px; }
.acct-track li.is-past .acct-track-dot { background: var(--ink); box-shadow: none; }
.acct-track li.is-now .acct-track-dot { background: #fff; box-shadow: inset 0 0 0 2px var(--ink), 0 0 0 3px color-mix(in srgb, var(--ink) 18%, transparent); animation: acct-track-pulse 1.6s ease-in-out infinite; }
.acct-track-body { display: grid; gap: 2px; min-width: 0; }
.acct-track-label { font-size: 14.5px; font-weight: 600; color: var(--muted); }
.acct-track li.is-past .acct-track-label, .acct-track li.is-now .acct-track-label { color: var(--ink); }
.acct-track li.is-now .acct-track-label { font-weight: 750; }
.acct-track small { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
@keyframes acct-track-pulse { 0%, 100% { box-shadow: inset 0 0 0 2px var(--ink), 0 0 0 3px color-mix(in srgb, var(--ink) 12%, transparent); } 50% { box-shadow: inset 0 0 0 2px var(--ink), 0 0 0 6px color-mix(in srgb, var(--ink) 8%, transparent); } }
@media (prefers-reduced-motion: reduce) { .acct-track li.is-now .acct-track-dot { animation: none; } }
```

- [ ] **Step 2: Rebuild min CSS**

```bash
node _ops/build-min.js
```

Expected: exits 0; `styles.min.css` / relevant page CSS updated.

- [ ] **Step 3: Confirm `.acct-ozon` gone from CSS**

```bash
rg -n "acct-ozon" styles.css styles.min.css
```

Expected: no matches (or only map file noise). Admin CSS must remain untouched (`assets/admin.css`).

---

### Task 3: Verification on compte + admin regression

**Files:**
- Verify only (no new files)

- [ ] **Step 1: Local smoke — order without tracking**

Open `/compte` signed in with an order `statut: Nouvelle` and no `tracking`. Confirm:
- Rail shows 4 steps; current = Commande reçue
- Badge = Commande reçue (or Reçue label from TRACK)
- View-source / Inspect: no tracking code, no “Ozon”

- [ ] **Step 2: Local smoke — shipped with carrier “Nouveau Colis” / “Expédié”**

Using a real lab order (or temporary fixture in DevTools by patching the painted list): `statut: Expédiée`, `ozonStatut: 'Nouveau Colis'` → rail current at least Confirmée; with `ozonStatut: 'Expédié'` → En livraison. Still no Ozon strings in DOM.

- [ ] **Step 3: Terminal states**

`Annulée` / `Retournée`: no `.acct-track` list; badge shows terminal label; foot helper empty.

- [ ] **Step 4: Admin regression**

Open `/admin-redesign` order drawer: Ozon card (cities / créer colis / tracking) still present and labelled for the team.

- [ ] **Step 5: Commit (only if founder asked to commit / push)**

If committing to KO:

```bash
git add assets/account.js styles.css styles.min.css styles.*.min.css docs/superpowers/specs/2026-12-15-compte-live-tracking-design.md docs/superpowers/plans/2026-12-15-compte-live-tracking.md
git commit -m "feat: compte live order progress without carrier branding"
```

Do not commit until the founder asks to update the repo.

---

## Spec coverage (self-review)

| Spec requirement | Task |
|---|---|
| One combined rail | Task 1 |
| No Ozon / tracking in UI | Task 1 grep + Task 3 |
| Mapping Nouveau→Confirmée, ship states→En livraison, Livré→Livrée, refuse→Retournée | Task 1 |
| Terminal Annulée/Retournée | Task 1 |
| Foot helpers | Task 1 `TRACK[].foot` |
| Motion + reduced-motion | Task 2 |
| build-min | Task 2 |
| Admin untouched | Task 3 |
| No Apps Script change | (none) |

## Placeholder scan

None — full code blocks and exact commands included.
