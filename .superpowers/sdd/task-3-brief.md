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
