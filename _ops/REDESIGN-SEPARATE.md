# Redesign lab — keep this copy OFF the live shop

This folder is a **copy** of knockoutboxinggear.com. Ozon Express, the new Gestion columns, and `/admin-redesign` must **never** touch the production Google Sheet or Apps Script.

| Live shop (do not touch) | This redesign lab |
|---|---|
| `knockoutboxinggear.com` | Your preview / staging host |
| Production Google Sheet + its Apps Script | **New** blank Sheet + **new** Apps Script project |
| `/admin` on the live site | `/admin-redesign` in this repo |
| Existing `/exec` URL (already removed from this copy) | A **new** `/exec` URL you create below |

If you paste `_ops/order-apps-script.gs` into the **live** Apps Script project, lab orders and Ozon parcels land in production. Don’t.

---

## 1. Create a brand-new Google Sheet

1. Google Drive → **New › Google Sheets**.
2. Name it clearly, e.g. `KOBG redesign — commandes (lab)`.
3. Leave it empty (no need to copy the live sheet).

## 2. Attach a new Apps Script (not the live one)

1. In **that** sheet: **Extensions › Apps Script**.
2. Delete any default code → paste the full contents of `_ops/order-apps-script.gs` → **Save**.
3. Project settings › Script properties — add at least:

| Property | Value |
|---|---|
| `OZON_CUSTOMER_ID` | your Ozon client id (property **name** = `OZON_CUSTOMER_ID`, value = e.g. `103869`) |
| `OZON_API_KEY` | your Ozon API key (property **name** = `OZON_API_KEY`, value = the key — never paste the key into the `.gs` source) |
| `NOTIFY_EMAIL` | optional order-alert inbox (omit to skip e-mail while the `NOTIFY_EMAIL` constant is empty) |
| `META_CAPI_TOKEN` | optional; Conversions API token for pixel `1671515294502023` (same as the browser pixel) |

4. In the editor, set at the top of the script (CONFIG block) — already set in the file for this host:
   - `SITE_URL` → `https://knockoutboxing.ma/` (this redesign). **Not** `https://knockoutboxinggear.com/`.
   - `META_PIXEL_ID` → `1671515294502023` (same as `assets/meta-pixel.js`; CAPI stays off until `META_CAPI_TOKEN` is set).
   - Optionally `CATALOG_BACKUP_URL` → raw `assets/search-index.js` of **this** redesign repo only.
5. **Ozon credentials** must look like this in Script Properties (wrong = property names equal to the id/key themselves — Ozon then always returns `no_ozon`):

```
OZON_CUSTOMER_ID = 103869
OZON_API_KEY     = <your key from Compte › API>
```

Do **not** edit `ozonCreds_()` to call `getProperty('103869')` — the property **names** stay `OZON_CUSTOMER_ID` / `OZON_API_KEY`.
6. Run **`setup`** once → approve Sheets + UrlFetch (`api.ozonexpress.ma`, and your `SITE_URL` if set).
7. Run **`generateAdminKey`** → save the printed key in a password manager (redesign admin only).

## 3. Deploy a new web app URL

1. **Deploy › New deployment › Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
2. Copy the `/exec` URL.
3. Put that URL in **both** places in this repo (still empty on purpose until you do this):
   - `ORDER_ENDPOINT` in `script.js`
   - `ADMIN_ENDPOINT` in `assets/admin.js`
4. Run `node _ops/build-min.js` (so `script.min.js` picks up the endpoint).
5. **Never** paste the live shop’s old `/exec` URL back into this redesign.

## 4. Use the redesign admin panel

- Open **`/admin-redesign`** (not the live `/admin`).
- `/admin` in this repo only redirects here and explains the split.
- Log in with the **new** admin key from step 2.7.
- Browser storage keys are `kobg-redesign-*` so they don’t clash with the live site’s cart / account / admin session.

## 5. Smoke-test (lab only)

1. Place a test order on the redesign preview.
2. Confirm a new row in **your lab sheet** (not production).
3. In `/admin-redesign`, create an Ozon parcel → tracking appears.
4. Signed-in `/compte` on the redesign shows the Ozon suivi.

## Checklist — original stays untouched

- [ ] New Sheet name does not look like the live one you’ll open by mistake
- [ ] Apps Script project is bound to that new Sheet only
- [ ] `SITE_URL` is not `knockoutboxinggear.com`
- [ ] `ORDER_ENDPOINT` / `ADMIN_ENDPOINT` are the **new** `/exec` (or still `''` offline)
- [ ] You did **not** open Extensions › Apps Script from the production sheet to paste this file
- [ ] Ozon key lives only in Script Properties of the **lab** project
