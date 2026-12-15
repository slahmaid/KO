# Changes — mobile menu freeze (15 Dec 2026)

## Bug
Opening the mobile menu sometimes locked the page (scroll + taps dead). Most common with the giveaway bar still visible at the top of the homepage.

## Root cause
The one-viewport menu CSS sized the sheet as `100dvh − --hdr` while it starts at `top: 100%` of the sticky header. With the gw-bar above the header, that made the sheet extend past the viewport. Combined with `overflow: hidden` on the nav and `body.menu-open { overflow: hidden }`, touch handling could trap.

## Fix
- JS sets `--menu-h` to `innerHeight − header.getBoundingClientRect().bottom` on open / resize / visualViewport resize.
- Open menu uses that height (absolute under the header — not `position: fixed`, which collapses inside `.header`’s `backdrop-filter`).
- `overflow-y: auto` again so a short viewport never traps.
- Rebuilt min CSS/JS via `_ops/build-min.js`.
