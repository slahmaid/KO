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
