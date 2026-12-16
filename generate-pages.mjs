// Generates games/<slug>.html (one SEO page per game) + sitemap.xml from data.js
// Run: node generate-pages.mjs   (re-run after editing data.js or config siteUrl)
import { writeFileSync, mkdirSync } from "node:fs";
import { GAMES, GPUS } from "./data.js";
import { CONFIG } from "./config.js";

mkdirSync(new URL("./games", import.meta.url), { recursive:true });
const esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const verdict = mid => mid>=60?"Great":mid>=40?"Playable":mid>=30?"Rough":"Skip it";

for (const g of GAMES){
  const mid=(g.fpsLo+g.fpsHi)/2;
  const rows = GPUS.map(gpu=>{
    const lo=Math.max(5,Math.round(g.fpsLo*gpu.factor)), hi=Math.max(lo+2,Math.round(g.fpsHi*gpu.factor));
    return `<tr><td>${esc(gpu.name)}</td><td><strong>${lo}–${hi} FPS</strong></td><td>${verdict((lo+hi)/2)}</td></tr>`;
  }).join("\n");
  const related = GAMES.filter(x=>x.genre===g.genre && x.slug!==g.slug).slice(0,4)
    .map(x=>`<li><a href="${x.slug}.html">${esc(x.name)} on integrated graphics</a></li>`).join("");
  const title = `${g.name} on Radeon 680M / integrated graphics — FPS estimate & best settings`;
  const desc = `Can integrated graphics run ${g.name}? Estimated ${g.fpsLo}–${g.fpsHi} FPS on Radeon 680M at ${g.res} ${g.preset} (${g.upscaler}). Estimates for 780M, Iris Xe, Vega 8 and more, plus install size (${g.sizeGB} GB).`;
  writeFileSync(new URL(`./games/${g.slug}.html`, import.meta.url), `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | iGPU Playable</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${CONFIG.siteUrl}/games/${g.slug}.html">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${CONFIG.siteUrl}/games/${g.slug}.html"><meta property="og:image" content="${CONFIG.siteUrl}/og.svg"><meta name="twitter:image" content="${CONFIG.siteUrl}/og.svg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../icon.svg" type="image/svg+xml"><link rel="stylesheet" href="../styles.css">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":`Can a Radeon 680M run ${g.name}?`,"acceptedAnswer":{"@type":"Answer","text":`Estimated ${g.fpsLo}–${g.fpsHi} FPS at ${g.res}, ${g.preset} preset, upscaler: ${g.upscaler}. Verdict: ${verdict(mid)}. Estimates vary ±30% by laptop cooling, TDP and RAM configuration.`}}]})}</script>
<style>table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px;border-bottom:1px solid var(--line)}</style>
</head><body><main class="wrap" style="padding-top:34px">
<p><a href="../">← iGPU Playable — all games</a></p>
<h1>${esc(g.name)} on integrated graphics</h1>
<p class="sub">${g.genre} · ${g.year} · ${g.sizeGB} GB install${g.story?` · Story ${g.story}/5`:""}</p>
<section class="card prose">
<h2>Recommended settings (Radeon 680M baseline)</h2>
<p><strong>Estimated ${g.fpsLo}–${g.fpsHi} FPS</strong> — verdict: <strong>${verdict(mid)}</strong> — at <strong>${g.res}</strong>, <strong>${esc(g.preset)}</strong> preset, upscaler: <strong>${esc(g.upscaler)}</strong>.</p>
<p>${esc(g.tip)}</p>
<h2>Estimated FPS by integrated GPU</h2>
<table><thead><tr><th>GPU</th><th>Estimated FPS</th><th>Verdict</th></tr></thead><tbody>
${rows}
</tbody></table>
<p class="fine">Estimates assume 16GB dual-channel RAM, plugged in, at the settings above. Single-channel RAM or battery power can cut FPS by 20–40%. Real results vary ±30% — see <a href="../#method">methodology</a>. Not a lab benchmark.</p>
<p><a href="../?q=${encodeURIComponent(g.name)}">Compare in the interactive finder →</a></p>
<p class="share">Share: <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(g.name+" on integrated graphics: est. "+g.fpsLo+"–"+g.fpsHi+" FPS on Radeon 680M")}&url=${encodeURIComponent(CONFIG.siteUrl+"/games/"+g.slug+".html")}" target="_blank" rel="noopener">X</a> · <a href="https://www.reddit.com/submit?url=${encodeURIComponent(CONFIG.siteUrl+"/games/"+g.slug+".html")}&title=${encodeURIComponent("Can integrated graphics run "+g.name+"?")}" target="_blank" rel="noopener">Reddit</a> · <a href="https://wa.me/?text=${encodeURIComponent(g.name+" iGPU FPS estimate "+CONFIG.siteUrl+"/games/"+g.slug+".html")}" target="_blank" rel="noopener">WhatsApp</a> · <a href="#" onclick="navigator.clipboard.writeText('${CONFIG.siteUrl}/games/${g.slug}.html');this.textContent='Copied!';return false">Copy link</a></p>
${related?`<h2>More ${esc(g.genre)} games on iGPU</h2><ul>${related}</ul>`:""}
</section>
<section class="card prose"><h2>Saved you a bad purchase?</h2>
<p>${esc(CONFIG.tipJar.goalLabel)}</p>
<p>EVM: <code>${CONFIG.tipJar.evm}</code><br>Solana: <code>${CONFIG.tipJar.solana}</code></p>
<p class="fine">Voluntary, non-refundable. Verify address + network before sending.</p></section>
</main></body></html>\n`);
}

const urls = [`${CONFIG.siteUrl}/`, ...GAMES.map(g=>`${CONFIG.siteUrl}/games/${g.slug}.html`)];
writeFileSync(new URL("./sitemap.xml", import.meta.url),
`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`+
urls.map(u=>`  <url><loc>${u}</loc></url>`).join("\n")+`\n</urlset>\n`);
writeFileSync(new URL("./robots.txt", import.meta.url),
`User-agent: *\nAllow: /\nSitemap: ${CONFIG.siteUrl}/sitemap.xml\n`);
console.log(`Generated ${GAMES.length} game pages + sitemap.xml + robots.txt`);
