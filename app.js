import { GAMES, GPUS, GENRES } from "./data.js";
import { CONFIG } from "./config.js";

const $ = (id) => document.getElementById(id);
const els = { gpu:$("gpu"), ram:$("ram"), power:$("power"), q:$("q"), genre:$("genre"),
  verdict:$("verdict"), maxSize:$("maxSize"), storyOnly:$("storyOnly"), sort:$("sort"),
  grid:$("grid"), stats:$("stats"), empty:$("empty") };

els.gpu.innerHTML = GPUS.map(g=>`<option value="${g.id}">${g.name}</option>`).join("");
els.gpu.value = "680m";
els.genre.innerHTML += GENRES.map(g=>`<option>${g}</option>`).join("");
$("gameCount").textContent = GAMES.length;

// Restore state from share link (?gpu=780m&q=doom&genre=FPS…)
const params = new URLSearchParams(location.search);
for (const [k,el] of [["gpu",els.gpu],["ram",els.ram],["power",els.power],["q",els.q],
  ["genre",els.genre],["verdict",els.verdict],["maxSize",els.maxSize],["sort",els.sort]]) {
  if (params.has(k)) el.value = params.get(k);
}
if (params.get("story")==="1") els.storyOnly.checked = true;

function factor(){
  const gpu = GPUS.find(g=>g.id===els.gpu.value) || GPUS[2];
  return gpu.factor * parseFloat(els.ram.value) * parseFloat(els.power.value);
}
function verdictOf(mid){
  if (mid>=60) return ["great","Great"];
  if (mid>=40) return ["playable","Playable"];
  if (mid>=30) return ["rough","Rough"];
  return ["skip","Skip it"];
}
const esc = s => s.replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function render(){
  const f = factor(), q = els.q.value.trim().toLowerCase();
  let rows = GAMES.map(g=>{
    const lo = Math.max(5, Math.round(g.fpsLo*f)), hi = Math.max(lo+2, Math.round(g.fpsHi*f));
    const mid = (lo+hi)/2, [vClass,vLabel] = verdictOf(mid);
    return {...g, lo, hi, mid, vClass, vLabel};
  }).filter(g =>
    (!q || g.name.toLowerCase().includes(q)) &&
    (!els.genre.value || g.genre===els.genre.value) &&
    (!els.verdict.value || g.vClass===els.verdict.value) &&
    (!els.maxSize.value || g.sizeGB <= +els.maxSize.value) &&
    (!els.storyOnly.checked || g.story>=4)
  );
  const by = { fps:(a,b)=>b.mid-a.mid, story:(a,b)=>b.story-a.story||b.mid-a.mid,
               size:(a,b)=>a.sizeGB-b.sizeGB, name:(a,b)=>a.name.localeCompare(b.name) };
  rows.sort(by[els.sort.value] || by.fps);

  const gpuName = (GPUS.find(g=>g.id===els.gpu.value)||{}).name || "";
  const great = rows.filter(g=>g.vClass==="great").length;
  const shown = rows.slice(0, 180);
  els.stats.textContent = `${rows.length} games · ${great} run great (60+ FPS est.) on ${gpuName}` +
    (rows.length>shown.length ? ` · showing first ${shown.length} — search or filter to narrow down` : "");
  els.empty.hidden = rows.length>0;

  els.grid.innerHTML = shown.map(g=>`
  <article class="game">
    <span class="verdict v-${g.vClass}">${g.vLabel}</span>
    <h3><a href="games/${g.slug}.html">${esc(g.name)}</a></h3>
    <div class="meta">${g.genre} · ${g.year} · ${g.sizeGB} GB install ${g.story?`· <span class="stars" title="Story ${g.story}/5">${"★".repeat(g.story)}${"☆".repeat(5-g.story)}</span>`:""}</div>
    <div class="fps"><b>${g.lo}–${g.hi}</b><span>FPS est. at recommended settings</span></div>
    <div class="bar"><i class="v-${g.vClass}" style="width:${Math.min(100,g.mid/1.2)}%"></i></div>
    <dl class="settings">
      <dt>Resolution</dt><dd>${g.res}</dd>
      <dt>Preset</dt><dd>${esc(g.preset)}</dd>
      <dt>Upscaler</dt><dd>${esc(g.upscaler)}</dd>
      <dt>Verdict</dt><dd>${g.vLabel} on your GPU</dd>
    </dl>
    <p class="tip-text">${esc(g.tip)}</p>
    <div class="row">
      <a href="games/${g.slug}.html">Full settings →</a>
      <button class="copy" type="button" data-copy-game="${g.slug}">Copy settings</button>
    </div>
  </article>`).join("");

  // Keep URL shareable without reloading
  const p = new URLSearchParams();
  if (els.gpu.value!=="680m") p.set("gpu",els.gpu.value);
  if (els.ram.value!=="1") p.set("ram",els.ram.value);
  if (els.power.value!=="1") p.set("power",els.power.value);
  if (q) p.set("q",els.q.value.trim());
  if (els.genre.value) p.set("genre",els.genre.value);
  if (els.verdict.value) p.set("verdict",els.verdict.value);
  if (els.maxSize.value) p.set("maxSize",els.maxSize.value);
  if (els.storyOnly.checked) p.set("story","1");
  if (els.sort.value!=="fps") p.set("sort",els.sort.value);
  history.replaceState(null,"", p.toString()?`?${p}`:location.pathname);
  window.__rows = rows; // for copy handler + tests
}

let toastTimer;
function toast(msg){
  const t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2200);
}
async function copyText(text,msg){
  try{ await navigator.clipboard.writeText(text); toast(msg); }
  catch{ toast("Copy failed — select and copy manually"); }
}

document.addEventListener("click", e=>{
  const copyBtn = e.target.closest("[data-copy]");
  if (copyBtn) return copyText($(copyBtn.dataset.copy).textContent.trim(),"Address copied");
  const gameBtn = e.target.closest("[data-copy-game]");
  if (gameBtn){
    const g = (window.__rows||[]).find(x=>x.slug===gameBtn.dataset.copyGame);
    if (g) copyText(`${g.name} — est. ${g.lo}–${g.hi} FPS · ${g.res} · ${g.preset} · Upscaler: ${g.upscaler} · ${g.sizeGB}GB install. Tip: ${g.tip} (via iGPU Playable)`,"Settings copied");
  }
});
$("share").addEventListener("click",()=>copyText(location.href,"Share link copied"));
for (const el of [els.gpu,els.ram,els.power,els.genre,els.verdict,els.maxSize,els.storyOnly,els.sort])
  el.addEventListener("change",render);
els.q.addEventListener("input",render);

// Tip jar + optional monetisation slots (config.js)
$("tipGoal").textContent = CONFIG.tipJar.goalLabel;
$("tipEvm").textContent = CONFIG.tipJar.evm;
$("tipSol").textContent = CONFIG.tipJar.solana;
if (CONFIG.affiliate.links.length){
  $("affiliate").innerHTML = "<p><strong>Affiliate links</strong> (we may earn a commission, price unchanged):</p><ul>"+
    CONFIG.affiliate.links.map(l=>`<li><a href="${esc(l.url)}" rel="sponsored noopener">${esc(l.label)}</a></li>`).join("")+"</ul>";
}
if (CONFIG.adsensePublisherId){
  const s=document.createElement("script"); s.async=true; s.crossOrigin="anonymous";
  s.src=`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CONFIG.adsensePublisherId}`;
  document.head.appendChild(s);
}
render();
