# Task 3 Report — Home composition

**Status:** DONE
**Date:** 2026-12-15

## What changed
- Lead string made contiguous in `index.html` (frozen copy preserved; assert passes)
- Mobile hero: brand/kicker first, then lead, CTA, film + sac/sparring
- Cat tiles use `--stage`; no card shadows; tighter first-fold spacing

## Tests
- Lead assert: OK lead
- build-min: exit 0
- Browser 390-ish: brand → CTA → lead → film visible; sac/sparring links present

## Commit
`feat: home first-viewport composition (lead frozen)`
