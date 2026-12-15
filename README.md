# iGPU Playable

**Can my laptop's integrated GPU run it?** Pick a GPU (Radeon 890M/780M/680M/660M,
Intel Arc/Iris Xe/UHD, Vega 8, Apple M1/M2), RAM config and power mode → estimated
FPS range, recommended resolution/preset/upscaler, install size and a settings tip
for **450 PC games**, plus one static SEO page per game (`games/<slug>.html`).

Pure static site: no build step, no backend, no accounts, no tracking, no cookies.
~850 KB total. All FPS figures are labelled **estimates** (±30%) with a methodology
section — never presented as lab benchmarks.

## Files
| File | What |
|---|---|
| `index.html` / `styles.css` / `app.js` | Interactive finder (search, genre/verdict/size/story filters, sort, shareable URL state, copy-settings) |
| `data.js` | The dataset: 450 games + 9 GPUs. **Edit this to add games.** |
| `config.js` | **The only monetisation file**: tip-jar addresses, affiliate links, AdSense ID |
| `generate-pages.mjs` | Regenerates `games/*.html` + `sitemap.xml` + `robots.txt` from `data.js` |
| `games/` | 450 pre-generated per-game pages (SEO long-tail: “\<game\> on Radeon 680M”) |

## Run locally
```bash
cd build && python3 -m http.server 8765   # → http://127.0.0.1:8765
node generate-pages.mjs                    # after editing data.js / config.js siteUrl
```

## Deploy — ONE user step, then it's live (free, no domain purchase)
Recommended host: **Cloudflare Pages** (free `*.pages.dev` subdomain, unlimited static
bandwidth, commercial use allowed — unlike GitHub Pages, whose terms bar using it as
free hosting for an online business, and Vercel Hobby, which is non-commercial only).

> **The single step that needs the user:** create/log in to a free Cloudflare account
> (email + password only — no ID document, no phone, no card) and approve the deploy.
> Bolt can drive everything after login. Nothing else in this project needs the user
> until optional monetisation accounts (below).

1. User logs in at dash.cloudflare.com (free account).
2. Workers & Pages → Create → Pages → **Upload assets** → project name `igpu-playable`
   → drag this whole `build/` folder → Deploy. (No git, no build command.)
3. Site is live at `https://igpu-playable.pages.dev` (if the name is taken, pick
   another and update `siteUrl` in `config.js`, re-run `node generate-pages.mjs`,
   re-upload — canonical/sitemap URLs must match the real subdomain).
4. Optional, free, no ID: Google Search Console (verify via the pages.dev URL,
   submit `sitemap.xml`) and Bing Webmaster Tools. Bolt can do this in-browser
   once the user is logged in to their Google account — or skip; pages get indexed
   eventually either way, Search Console just speeds it up.

## Monetisation (in order; each step is optional and later)
1. **Tip jar — already live in the code, $0 setup, no account/ID.** Crypto addresses
   in `config.js` (existing EVM + Solana wallets), shown on the homepage and every
   game page with copy buttons.
2. **Affiliate links — user adds later** (needs the user's own affiliate account,
   e.g. Amazon Associates / local marketplace affiliate): paste into
   `config.js → affiliate.links`; they render labelled as affiliate links in the FAQ.
   Best fits: RAM sticks (the #1 iGPU upgrade), 780M laptops, Switch OLED itself.
3. **AdSense — user applies later** (needs user's Google account + site approval,
   realistically after some traffic exists): paste publisher ID into
   `config.js → adsensePublisherId`. Ads only load if the ID is set.

## Launch checklist (no spam, no fake personas)
- [ ] User: Cloudflare login + approve upload (the one step above)
- [ ] Bolt: verify live URL, fix `siteUrl` if subdomain differs, re-upload
- [ ] Bolt: Search Console + sitemap submit (if user logged in), Bing Webmaster
- [ ] Bolt: post **once, honestly, as the maker** where self-promo is allowed:
      r/lowspecgamer / r/lowendgaming (check each sub's self-promo rules first;
      lead with the free tool + methodology, disclose it's yours, no vote begging),
      Product Hunt / Hacker News “Show HN” only if genuinely ready for feedback
- [ ] Bolt: answer “can my 680M run X?” threads helpfully where the link genuinely
      answers the question (no drive-by link dropping)
- [ ] Weekly (Bolt, ~30 min): add 5–10 games to `data.js` (new releases + Game Pass
      additions), re-run generator, re-upload. Fresh pages = fresh long-tail queries.
- [ ] Month 2–3: check Search Console queries; expand pages for whatever ranks
- [ ] When traffic is real: user decides on affiliate/AdSense accounts (steps 2–3)

## Honesty rules baked in
FPS = estimates with ±30% disclaimer everywhere; affiliate links auto-labelled;
tips labelled voluntary/non-refundable with network warning; no fake reviews,
no invented “tested on my laptop” claims.
