# CHANGES — Mobile + desktop visual system (2026-12-15)

**Ship target:** KO / `knockoutboxing.ma` only  
**Not touched:** KOBG / `knockoutboxinggear.com`

## What shipped

Conversion-first Rival Morocco reskin (Approach 1 — system reskin):

1. **Tokens** — `--stage` steel `#E8E8E4`, `--ease`, `--dur`; accent `#D7262E` kept  
2. **Chrome** — ≥44px taps; search expand leaves burger; `--menu-h` menu sheet with gw-bar  
3. **Home** — brand-first mobile fold; lead copy **frozen**  
4. **Shop** — touch size + Ajouter on cards; denser filter sheet  
5. **PDP** — stage gallery; accent sticky buy; giveaway line after actions  
6. **Cart / commande** — lean cart footer (no delivery/loyalty/giveaway notes in drawer); 48px form fields  
7. **Motion** — menu/cart/toast/add use `--dur` / `--ease`; global `prefers-reduced-motion` retained  

## Lead (frozen)

« Vos gants Rival pour le sac ou le sparring. Choisissez selon votre entraînement. »

## Money / legal

No price, stock, loyalty math, or Apps Script contract changes. No fake reviews or #1 claims.

## Verify

- `node _ops/assert-visual-tokens.js`
- `node _ops/assert-cart-lean.js`
- `node _ops/build-min.js --check`
- `node _ops/test-backend.js`
- Mobile smoke: home → gants → PDP → cart → commande  
