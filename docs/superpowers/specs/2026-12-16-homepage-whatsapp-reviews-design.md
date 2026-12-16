# Homepage WhatsApp reviews

**Date:** 2026-12-16  
**Status:** Approved in chat (founder) — awaiting spec file review before plan  
**Surface:** Home « Avis clients » (+ product pages via existing matcher)  
**Repo:** redesign / KO (`knockoutboxing.ma`)

## Goal

Publish **six real WhatsApp customer messages** (founder-confirmed consent for all) in the existing reviews pipeline so the homepage shows an « Avis clients » section again. Mask phones to **last 3 digits only**. Never invent ratings, rewrite quotes, or store full phone numbers.

## Non-goals

- No new carousel / custom homepage visual system for reviews.
- No WhatsApp screenshots in this pass.
- No star ratings or AggregateRating from these entries (`source: whatsapp` has no rating).
- No homepage lead change; no KOBG/`.com` publish.
- No inventing surname initials when only a first name was provided.

## Locked decisions

| Topic | Choice |
|---|---|
| Approach | Fill existing `assets/reviews.js` + small renderer support for masked phone |
| Consent | Founder confirmed **yes for all six** |
| Phone display | `•••` + last 3 digits only (`phoneTail`); full numbers never in repo/HTML |
| Names | First name as given (e.g. `Ali`, `Zouhair`) — no invented family initial |
| Quotes | Word-for-word from founder paste (trim whitespace only; no rewrite) |
| Placement | Existing injector above FAQ / « Laisser un avis » |

## Data model addition

Optional field on a review object:

- `phoneTail` — string of **exactly 3 digits**. Renderer shows `•••{phoneTail}` in figcaption meta. Ignore if missing or not `/^\d{3}$/`.

Still forbidden: full `telephone` / `phone` fields in `reviews.js` or rendered markup.

## The six reviews (canonical)

| # | name | city | product (slug prefix) | productName | phoneTail | text (verbatim) |
|---|---|---|---|---|---|---|
| 1 | Ali | Rabat | `rs100-professional-noir` | RS100 Professional Noir 14 oz | 707 | Merci beaucoup vraiment la qualité top padding wa3er j’avais des problèmes au poignet et falanges daba walo je ressens rien qualité professionelles tbarkellah merci beaucoup. |
| 2 | Zouhair | Casablanca | `rs100-professional-blanc` | RS100 Professional Blanc 16 oz | 302 | Akhe tbarkelah elikum ahssen qualité khdit mn maghreb lah yser likum ❤️ 🙏 |
| 3 | Abdelillah | Casablanca | `rs100-professional-rouge` | RS100 Professional Rouge 16 oz | 952 | Les gants Machalah professionnel saraha Hta fel lebssa dyalhom comfort w mehkoumin saraha |
| 4 | Anouar | Casablanca | `rs100-professional-vert` | RS100 Professional Vert 16 oz | 899 | Laynawrak khouya lahoma barik service mezyan khouya ligat rival lahoma barik khouya laykemel belkhyr🫡 |
| 5 | Brahim | Al Hoceima | `rb10-intelli-shock-noir-or` | RB10 Intelli-Shock Doré L | 822 | خويا راه وصلاتني السلعة اللهم بارك |
| 6 | Rayan | Casablanca | `rs100-professional-vert` | RS100 Professional Vert 14 oz | 210 | Merci beaucoup Knockout Boxing Gear les gants rivals sont top et le service rien à dire💯 |

All: `source: 'whatsapp'`. No `rating`. No `url` required.

**Note:** « Doré » maps to catalog colour **Noir/Or** → slug `rb10-intelli-shock-noir-or`.

## Implementation sketch

1. Document `phoneTail` in the header comment of `assets/reviews.js`.
2. Set `window.KOBG_REVIEWS = [ …six objects… ]`.
3. In `script.js` reviews renderer: if `phoneTail` matches `/^\d{3}$/`, append `•••{phoneTail}` to the meta line (with existing ` · ` join).
4. Rebuild min (`script.min.js`); sync KO; smoke that `#avis` appears on home with 6 cards and no full phone in HTML source.
5. Changelog note in `_ops/CHANGES-*.md`.

## Privacy / legal

- Full WhatsApp numbers from the founder paste must **not** appear in git, HTML, or JS.
- Site privacy copy already says order phones for the leave-a-review form are never published; masked tails here are an explicit founder request for social-proof verification, limited to 3 digits.
- Consent: founder attested each customer agreed to publish name + city + product + message + masked phone.

## Success criteria

- Home shows « Avis clients » with all 6 quotes after load.
- Each card shows source WhatsApp and `•••` + 3 digits when `phoneTail` set.
- `rg` / page source: zero matches for the six full numbers.
- No stars on these cards; no AggregateRating from them.
- Homepage frozen lead unchanged.
