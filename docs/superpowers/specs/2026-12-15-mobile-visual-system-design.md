# Mobile + desktop visual system (conversion-first)

**Date:** 2026-12-15  
**Status:** Spec approved — plan at `docs/superpowers/plans/2026-12-15-mobile-visual-system.md`  
**Surfaces:** Home, shop, PDP, cart drawer, commande; header/menu/search chrome  
**Repo:** redesign / KO (`knockoutboxing.ma`)  
**Decision Request:** Propose **DR-VISUAL-SYSTEM** (founder approves money/domain/lead-copy separately if opened)

## Goal

Ship a **10/10 mobile UX** (desktop inherits the same system) via a **full visual/interaction reskin** of the existing commerce IA — Rival Morocco fight-shop feel + brand theater where it does not add taps. **Conversion wins** whenever brand theater conflicts with the sell path.

## Non-goals

- No changes to **KOBG** / `knockoutboxinggear.com` (old live stays).
- No price, stock, loyalty math, or Apps Script money-path changes.
- No new payment methods, fake reviews, #1 claims, medical guarantees, or invented proof.
- No new IA (no new checkout steps, no magazine nav model).
- Not a partial “polish Pass 1–7 redo” without this DR — this DR *is* the authorization for the visual blast radius.

## Decisions (locked in brainstorming)

| Topic | Choice |
|---|---|
| Scope class | Full mobile redesign **and** desktop visual system |
| Ship shape | **One big bang** on KO / `.ma` |
| Dual goals | Conversion **and** brand theater |
| Conflict rule | **Conversion first**, brand second |
| Approach | **1 — System reskin** (keep IA + money paths; rebuild tokens + chrome + key surfaces) |
| Homepage lead copy | **Frozen** by default (« Vos gants Rival pour le sac ou le sparring. Choisissez selon votre entraînement. »). Layout may change. Copy rewrite needs a **separate** lead-copy DR. |

## Hard constraints

- Stock truth stays visible (épuisé sizes disabled / honest).
- Menu sheet must use measured space under sticky header (`--menu-h` / equivalent) — no freeze with giveaway bar.
- Cart drawer stays lean (no delivery/loyalty/giveaway note stack in the drawer).
- Safe areas, 44px-class tap targets, and mutual sanity of menu vs cart (no body-lock trap).

## Visual direction

**“Rival Morocco fight shop”** — credible product/gym, not lifestyle magazine, not purple SaaS.

- **Ink / paper / steel** + Rival red for CTA/accent only  
- Keep Geist/Inter; tighter display on titles; quieter UI chrome  
- Denser cart/checkout; more air on home brand moments  
- 2–3 purposeful motions (menu, cart, PDP add) — no glow / pill circus  
- Product-first imagery; no fake collages or invented endorsements  

### Surface jobs

| Surface | Job |
|---|---|
| Home hero | One composition; brand + frozen lead + sac/sparring paths (≤ current tap count) |
| Shop / cards | Scan price/size/OOS; add fast; filter sheet thumb-friendly |
| PDP | Gallery + size + sticky buy; secondary lines must not steal the buy control |
| Cart | Totals + optional upsell + checkout only |
| Commande | Short COD form, large taps, city suggestions, clear submit |

## Architecture

**Keep:** routes, `localStorage` cart, COD → `ORDER_ENDPOINT`, catalog validation, Ozon admin path, compte tracking (already shipped).

**Change:** CSS tokens and surface styles; header/menu/search behavior polish; home/shop/PDP/cart/commande presentation; shared mobile interaction hardening. Prefer extending `styles.css` + existing components over new frameworks.

**Data flow:** unchanged — browser cart → PDP/`commande` → Apps Script → sheet.

## Error / edge cases

- Empty cart → clear CTA to shop  
- OOS: cannot add; existing alerts remain  
- Menu open with gw-bar: sheet fits viewport; close always works  
- `prefers-reduced-motion`: no essential motion dependency  

## Verification (before claiming done / push KO)

1. `node _ops/build-min.js` (+ `--check`)  
2. Mobile smoke (~390px): home → in-stock PDP → add → cart → commande UI  
3. Menu open/close with giveaway bar visible; cart open/close; no trapped scroll  
4. Desktop smoke: header, shop, PDP, cart not regress  
5. Push KO only after smoke; live confirm on `knockoutboxing.ma`

## Rollout

1. Spec review → `writing-plans` → implement  
2. Big-bang release to **KO** → `.ma`  
3. `.com` / KOBG untouched until a future cutover DR  

## Risks

| Risk | Mitigation |
|---|---|
| Large CSS blast radius | Checklist smoke; no partial untested push |
| Brand theater slows COD | Conversion-first rule; cut chrome that adds taps |
| Accidental lead rewrite | Lead copy frozen unless separate DR |
| Domain confusion | Test and advertise redesign on `.ma` only |

## Open founder decisions (not blocked for plan)

- Approve **DR-VISUAL-SYSTEM** formally (this spec is the body).  
- Optional later: lead-copy DR; `.com` cutover DR; gym proof DR.  
