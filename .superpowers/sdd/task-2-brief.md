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
