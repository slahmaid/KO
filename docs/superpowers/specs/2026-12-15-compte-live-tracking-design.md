# Compte — live order progress (no carrier branding)

**Date:** 2026-12-15  
**Status:** Approved in chat (founder) — awaiting spec file review before plan  
**Surface:** `/compte` « Mes commandes » only  
**Repo:** redesign / KO (`knockoutboxing.ma`)

## Goal

Replace the flat dual UI (KOBG stepper + “Suivi Ozon Express” text) with **one** vertical progress rail that feels live, using shop + carrier data under the hood, while **never** exposing Ozon Express (name, link, tracking number, raw carrier statut, or courier comments that name the carrier).

## Non-goals

- No change to admin `/admin-redesign` (stays Ozon-aware).
- No Apps Script API contract change; no new endpoints.
- No WebSocket / polling loop in the browser beyond the existing `my_orders` load (server already refreshes stale tracking).
- No fake urgency, reviews, or invented delivery ETAs.
- Homepage / checkout / thank-you pages unchanged.

## Decisions (locked)

| Topic | Choice |
|---|---|
| Shape | Approach **A** — one combined customer journey rail |
| Carrier branding | Hidden completely on compte |
| Tracking number | **Hidden** (option 1) |
| “Live” meaning | Status derived from latest KOBG `statut` + mapped carrier events already returned by `my_orders` |

## Customer-facing steps

Normal pipeline (4 steps):

1. **Commande reçue** — order stored (`Nouvelle`)
2. **Confirmée** — team confirmed, or early carrier states (nouveau colis / attente de ramassage)
3. **En livraison** — parcel with courier / in distribution (ramassé, expédié, reçu, mise en distribution, reporté, etc.)
4. **Livrée** — delivered / paid

Terminal (no 4-step rail; badge + short copy only):

- **Annulée**
- **Retournée** (refusé / retour carrier → same customer label)

Helper line under the rail reuses existing foot messages (e.g. “Nous vous appelons pour confirmer.” / “Chez le livreur : paiement à la réception.”) based on resolved step — **without** naming the carrier.

## Mapping rules (browser)

Inputs already on each order object from `my_orders`:

- `statut` — KOBG pipeline
- `ozonStatut`, `ozonSuivi[]` — used only as mapping sources; **not rendered**
- `suivi[]` — KOBG status history for timestamps when useful
- `tracking` — must not appear in the DOM/text for customers

Resolution order:

1. If `statut` is `Annulée` → terminal Annulée.
2. Else if `statut` is `Retournée` **or** carrier fold matches refuse/retour → terminal Retournée.
3. Else compute a progress index 0…3 from the **furthest** of:
   - mapped `statut` (Nouvelle=0, Confirmée=1, Expédiée=2, Livrée=3)
   - mapped latest `ozonStatut` / last `ozonSuivi[].to` (same fold rules as `ozonMapStatus_` in Apps Script, plus Confirmée-level for nouveau colis / attente de ramassage)
4. Never move the visible rail **backwards** relative to KOBG `statut` alone when carrier data is missing (guest of incomplete poll): prefer max(shop, carrier).

Timestamps: show `small` under a step when `suivi` or mapped `ozonSuivi` has an `at` for that stage; omit if unknown. Do not show raw carrier event labels.

## UI / a11y / motion

- Vertical `ol` progress rail (evolve or replace `.acct-steps`); remove `.acct-ozon*` markup from order cards.
- Current step: `aria-current="step"`; filled past steps; muted upcoming.
- Light pulse or fill on current step; honor `prefers-reduced-motion`.
- Keep order id, badge, items, COD total, loyalty lines as today.
- Match existing compte tokens (`--ink`, `--line`, `--surface`); no new purple/glow aesthetic.

## Files

- `assets/account.js` — build rail HTML + mapping helpers; drop Ozon customer markup
- `styles.css` (+ rebuild min / page CSS via `_ops/build-min.js`) — rail styles; retire unused `.acct-ozon*` customer rules (or leave unused for admin if shared — account-only classes can be removed)
- Spec/plan only under `docs/superpowers/`; no DR for copy beyond locked labels above

## Verification

- Logged-in order **without** tracking: rail follows `statut` only; no carrier strings in HTML.
- Order **with** tracking + `ozonStatut` “Nouveau Colis”: step Confirmée (or En livraison only after mapped ship states); **no** tracking code, “Ozon”, or external link in the page source for that card.
- Livrée / Annulée / Retournée: correct terminal presentation.
- `node _ops/build-min.js` after CSS change; smoke `/compte` on mobile width.
- Admin Ozon card still shows tracking / cities (regression check).

## Out of scope follow-ups (explicit)

- Customer-facing public track page on KOBG domain
- SMS / WhatsApp status push
- Showing courier phone from carrier comments
