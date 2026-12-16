// Generates long-tail SEO landing pages + full sitemap.
// Run AFTER generate-pages.mjs: node generate-seo.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { GAMES, GPUS } from "./data.js";
import { CONFIG } from "./config.js";

const esc = s => String(s).replace(/[&<>\"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const verdict = mid => mid>=60?"Great":mid>=40?"Playable":mid>=30?"Rough":"Skip it";
const scaled = (g,f)=>{const lo=Math.max(5,Math.round(g.fpsLo*f)),hi=Math.max(lo+2,Math.round(g.fpsHi*f));return{lo,hi,mid:(lo+hi)/2};};
const OG = `${CONFIG.siteUrl}/og.svg`;

function shareBlock(url,title){
  const u=encodeURIComponent(url),t=encodeURIComponent(title);
  return `<p class="share">Share:
<a href="https://twitter.com/intent/tweet?text=${t}&url=${u}" target="_blank" rel="noopener">X</a> ·
<a href="https://www.reddit.com/submit?url=${u}&title=${t}" target="_blank" rel="noopener">Reddit</a> ·
<a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a> ·
<a href="#" onclick="navigator.clipboard.writeText('${url}');this.textContent='Copied!';return false">Copy link</a></p>`;
}
function page({path,title,desc,h1,body}){
  const url=`${CONFIG.siteUrl}/${path}`;
  writeFileSync(new URL(`./${path}`,import.meta.url),`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | iGPU Playable</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${OG}"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${OG}">
<link rel="icon" href="${path.includes("/")?"../":""}icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${path.includes("/")?"../":""}styles.css">
<style>table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px;border-bottom:1px solid var(--line)}</style>
</head><body><main class="wrap" style="padding-top:34px">
<p><a href="${path.includes("/")?"../":"./"}">← iGPU Playable — all 450 games</a></p>
<h1>${esc(h1)}</h1>
<section class="card prose">
${body}
<p class="fine">FPS figures are estimates (±30%) assuming 16GB dual-channel RAM, plugged in, at each game's recommended settings. Single-channel RAM or battery power can cut FPS 20–40%. Not lab benchmarks — see <a href="${path.includes("/")?"../":""}#method">methodology</a>.</p>
${shareBlock(url,title)}
</section>
<section class="card prose"><h2>Saved you a bad purchase?</h2>
<p>${esc(CONFIG.tipJar.goalLabel)}</p>
<p>EVM: <code>${CONFIG.tipJar.evm}</code><br>Solana: <code>${CONFIG.tipJar.solana}</code></p>
<p class="fine">Voluntary, non-refundable. Verify address + network before sending.</p></section>
</main></body></html>
`);
  return url;
}
const gameLink=(g,f,prefix="")=>{const s=scaled(g,f);return `<tr><td><a href="${prefix}games/${g.slug}.html">${esc(g.name)}</a></td><td>${esc(g.genre)}</td><td><strong>${s.lo}–${s.hi} FPS</strong></td><td>${g.res} ${esc(g.preset)}</td><td>${verdict(s.mid)}</td></tr>`;};
const table=(list,f,prefix="")=>`<table><thead><tr><th>Game</th><th>Genre</th><th>Estimated FPS</th><th>Settings</th><th>Verdict</th></tr></thead><tbody>\n${list.map(g=>gameLink(g,f,prefix)).join("\n")}\n</tbody></table>`;

mkdirSync(new URL("./gpu",import.meta.url),{recursive:true});
const urls=[`${CONFIG.siteUrl}/`];

// Per-GPU landing pages: "best games for <GPU>"
const GPU_PAGES=[
 {id:"680m",slug:"radeon-680m",short:"Radeon 680M",laptops:"Ryzen 7 6800H / 7735HS laptops (e.g. ASUS ROG Flow, Lenovo IdeaPad Pro, Axioo Hype 7)"},
 {id:"780m",slug:"radeon-780m",short:"Radeon 780M",laptops:"Ryzen 7 7840U / 8845HS laptops and handhelds"},
 {id:"890m",slug:"radeon-890m",short:"Radeon 890M",laptops:"Ryzen AI 9 HX 370 laptops"},
 {id:"660m",slug:"radeon-660m",short:"Radeon 660M",laptops:"Ryzen 5 6600H / 7535HS laptops"},
 {id:"irisxe",slug:"intel-iris-xe",short:"Intel Iris Xe",laptops:"Intel Core i5/i7 11th–13th gen laptops (96EU)"},
 {id:"arc140",slug:"intel-arc",short:"Intel Arc 140V/130V",laptops:"Intel Core Ultra 200V laptops"},
 {id:"vega8",slug:"radeon-vega-8",short:"Radeon Vega 8",laptops:"Ryzen 5 5500U / 5700U laptops"},
 {id:"uhd",slug:"intel-uhd",short:"Intel UHD Graphics",laptops:"budget Intel laptops without Iris Xe"},
];
for(const p of GPU_PAGES){
  const gpu=GPUS.find(x=>x.id===p.id), f=gpu.factor;
  const ranked=[...GAMES].map(g=>({g,s:scaled(g,f)})).sort((a,b)=>b.s.mid-a.s.mid);
  const great=ranked.filter(x=>x.s.mid>=60).map(x=>x.g);
  const playable=ranked.filter(x=>x.s.mid>=40&&x.s.mid<60).map(x=>x.g);
  const story=[...GAMES].filter(g=>g.story>=4&&scaled(g,f).mid>=40).sort((a,b)=>b.story-a.story||scaled(b,f).mid-scaled(a,f).mid).slice(0,15);
  const skip=ranked.filter(x=>x.s.mid<30).slice(-10).map(x=>x.g);
  const body=`
<p>What actually runs well on the <strong>${p.short}</strong> (${p.laptops})? We estimate FPS for <strong>450 PC games</strong> on integrated graphics: <strong>${great.length} run great (60+ FPS)</strong> and <strong>${playable.length} more are playable (40–60 FPS)</strong> at settings that still look good. No discrete GPU required — dual-channel RAM and being plugged in matter more than anything.</p>
<h2>Best games for ${p.short} — smooth 60+ FPS</h2>
${table(great.slice(0,40),f,"../")}
<h2>Great story games that run on ${p.short}</h2>
${table(story,f,"../")}
<h2>Playable at 40–60 FPS</h2>
${table(playable.slice(0,30),f,"../")}
<h2>Skip these on ${p.short}</h2>
<p>Estimated under 30 FPS even at low settings — save your money and disk space:</p>
<ul>${skip.map(g=>`<li><a href="../games/${g.slug}.html">${esc(g.name)}</a> — est. ${scaled(g,f).lo}–${scaled(g,f).hi} FPS</li>`).join("")}</ul>
<p><a href="../?gpu=${p.id}">Open the interactive finder preset to ${p.short} →</a></p>
<h2>Other integrated GPUs</h2>
<ul>${GPU_PAGES.filter(x=>x.id!==p.id).map(x=>`<li><a href="${x.slug}.html">Best games for ${x.short}</a></li>`).join("")}</ul>`;
  urls.push(page({path:`gpu/${p.slug}.html`,
    title:`Best games for ${p.short} (2026) — ${great.length} games at 60+ FPS, FPS estimates for 450 games`,
    desc:`Best PC games for ${p.short} integrated graphics: ${great.length} games estimated 60+ FPS, ${playable.length} playable at 40–60 FPS, with recommended settings, resolution and install size for 450 games.`,
    h1:`Best games for ${p.short}`,body}));
}

// Long-tail list pages
const lists=[
 {path:"low-end-pc-games.html",title:"Low-end PC games 2026 — 100+ games that run on Intel UHD & Vega 8",
  desc:"Low-end PC games that actually run in 2026 on Intel UHD Graphics, Radeon Vega 8 and other weak integrated GPUs, with FPS estimates and settings.",
  h1:"Low-end PC games (2026)",
  intro:`<p>Weak laptop? These games are estimated playable (40+ FPS) even on <strong>Intel UHD Graphics</strong> or <strong>Radeon Vega 8</strong> — the bottom of the integrated-graphics ladder. FPS shown is for Vega 8; UHD runs roughly half that, so favour the 100+ FPS rows there.</p>`,
  list:[...GAMES].filter(g=>scaled(g,0.45).mid>=40).sort((a,b)=>scaled(b,0.45).mid-scaled(a,0.45).mid).slice(0,60),f:0.45},
 {path:"best-story-games-igpu.html",title:"Best story games for integrated graphics — GTA V, RDR2, Witcher & more on 680M",
  desc:"Story-rich PC games that run on Radeon 680M / 780M and Iris Xe laptops, with FPS estimates and settings that keep textures high.",
  h1:"Best story games on integrated graphics",
  intro:`<p>Want a story that fills your head, on a laptop with no discrete GPU? These are the highest-rated story games estimated playable on a <strong>Radeon 680M</strong> — keep texture quality high, lower shadows and resolution first.</p>`,
  list:[...GAMES].filter(g=>g.story>=4&&scaled(g,1).mid>=30).sort((a,b)=>b.story-a.story||scaled(b,1).mid-scaled(a,1).mid).slice(0,40),f:1},
 {path:"esports-games-igpu.html",title:"Esports games on integrated graphics — Valorant, CS2, Fortnite FPS on 680M & Iris Xe",
  desc:"Competitive FPS and esports titles on Radeon 680M, 780M and Intel Iris Xe: estimated FPS at competitive settings for Valorant, CS2, Apex, Fortnite and more.",
  h1:"Esports & competitive games on iGPU",
  intro:`<p>Competitive games are where integrated graphics shine: most are CPU-bound and tuned to run on anything. Estimated FPS on <strong>Radeon 680M</strong> at competitive settings below — Iris Xe lands around 60% of these numbers.</p>`,
  list:[...GAMES].filter(g=>["FPS","Shooter","MOBA","Battle Royale"].includes(g.genre)||/valorant|counter|apex|fortnite|overwatch|siege|league|dota|rocket/i.test(g.name)).sort((a,b)=>scaled(b,1).mid-scaled(a,1).mid).slice(0,40),f:1},
 {path:"games-under-10gb.html",title:"Best PC games under 10GB for low-end laptops & integrated graphics",
  desc:"Small-install PC games under 10GB that run well on integrated graphics (Radeon 680M, Iris Xe, Vega 8), with FPS estimates.",
  h1:"Best games under 10 GB",
  intro:`<p>SSD nearly full? These games install in <strong>under 10 GB</strong> and are estimated playable on a <strong>Radeon 680M</strong> — no 100 GB downloads, no discrete GPU.</p>`,
  list:[...GAMES].filter(g=>g.sizeGB<10&&scaled(g,1).mid>=40).sort((a,b)=>scaled(b,1).mid-scaled(a,1).mid).slice(0,50),f:1},
];
for(const L of lists){
  urls.push(page({path:L.path,title:L.title,desc:L.desc,h1:L.h1,
    body:`${L.intro}\n${table(L.list,L.f)}\n<p><a href="./">Search all 450 games in the interactive finder →</a></p>
<h2>By GPU</h2><ul>${GPU_PAGES.map(x=>`<li><a href="gpu/${x.slug}.html">Best games for ${x.short}</a></li>`).join("")}</ul>`}));
}

urls.push(...GAMES.map(g=>`${CONFIG.siteUrl}/games/${g.slug}.html`));
writeFileSync(new URL("./sitemap.xml",import.meta.url),
`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`+
urls.map(u=>`  <url><loc>${u}</loc></url>`).join("\n")+`\n</urlset>\n`);
console.log(`SEO pages: ${GPU_PAGES.length} GPU + ${lists.length} lists; sitemap ${urls.length} URLs`);
