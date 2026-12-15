# Task 2 Report — Chrome / menu

**Status:** DONE  
**Date:** 2026-12-15

## What changed
- Forced mobile `.burger`, `.cart-btn`, `.acct-btn`, `.search` to ≥44×44 (v4 overrides no longer shrink cart to 40)
- Search expand inset `left: 60px` so burger stays tappable; burger z-index above expand
- Menu transition uses `--dur` / `--ease`; kept `--menu-h` + `overflow-y: auto`
- Drop toggle + nav-promo-go restored to 44px tap targets

## Tests
- `syncMenuHeight` / `--menu-h` present in script.js
- Token assert: OK
- Browser 390×844: open/close ×3 with gw-bar — menuH 492px, promo in view, unlock + mainInert cleared on close; tap targets 44×44

## Commit
`fix: mobile chrome tap targets and menu sheet polish`
