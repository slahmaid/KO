### Task 1: Design tokens — ink/paper/steel + motion primitives

**Files:**
- Modify: `styles.css` (`:root` block ~lines 9–38 and any later `:root` overrides in v3/v4 layers ~1009+)
- Test: `_ops/assert-visual-tokens.js` (create)

**Interfaces:**
- Produces CSS variables (exact names to set/keep):
  - `--bg`, `--surface`, `--surface-2`, `--ink`, `--ink-2`, `--muted`, `--line`, `--line-2`
  - `--accent` `#D7262E`, `--accent-ink` `#B4181F`, `--accent-soft`
  - `--display`, `--sans`, `--g`, `--r`, `--r-s`, `--r-l`, `--hdr`, `--safe-b`, `--safe-t`
  - **New:** `--ease: cubic-bezier(.22,1,.36,1);` `--dur: .28s;` `--stage: #E8E8E4;` (steel stage for product media)
- Consumes: existing class hooks (do not rename `.v4-hero`, `.pp-add`, `#cartDrawer`, etc.)

- [ ] **Step 1: Write the failing token assert**

Create `_ops/assert-visual-tokens.js`:

```javascript
'use strict';
const fs = require('fs');
const path = require('path');
const css = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
const need = ['--ease:', '--dur:', '--stage:', '--accent: #D7262E', 'prefers-reduced-motion'];
const missing = need.filter((s) => !css.includes(s));
if (missing.length) {
  console.error('FAIL missing tokens/rules:', missing.join(', '));
  process.exit(1);
}
console.log('OK visual tokens present');
```

- [ ] **Step 2: Run assert — expect FAIL**

Run: `node _ops/assert-visual-tokens.js`  
Expected: `FAIL missing tokens/rules: --ease:, --dur:, --stage:` (or subset)

- [ ] **Step 3: Update `:root` tokens**

In `styles.css` `:root`, keep Rival red accents; cool the greys toward steel/paper; add:

```css
  --stage: #E8E8E4;
  --ease: cubic-bezier(.22, 1, .36, 1);
  --dur: .28s;
```

Ensure `prefers-reduced-motion` block still zeroes non-essential animation (existing ~line 44). Do **not** remove `--accent` / lead-related classes.

- [ ] **Step 4: Run assert — expect PASS**

Run: `node _ops/assert-visual-tokens.js`  
Expected: `OK visual tokens present`

- [ ] **Step 5: Rebuild min**

Run (PowerShell from repo root):

```powershell
$env:NODE_PATH = "C:\Users\PC\KOBG-redesign\kobg-tools\node_modules"
node _ops/build-min.js
```

Expected: exit 0; pages relinked.

- [ ] **Step 6: Commit (KO-push sync)**

```bash
# via KO-push robocopy pattern used in this project, then:
git add styles.css styles.min.css styles.*.min.css script.min.js index.html _ops/assert-visual-tokens.js
git commit -m "feat: visual system tokens (ease, dur, stage)"
```

---

