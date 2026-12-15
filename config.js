// ── Monetisation config: the ONLY file to edit to switch revenue on ──
// 1) Tip jar (live day one, no account/ID needed): crypto addresses below.
//    EVM = Ethereum/Base/Polygon etc. Solana = SOL/USDC-SPL.
// 2) Affiliate: paste your own links later (needs your account). Empty = hidden.
// 3) AdSense: paste publisher ID later (needs your account + approval). Empty = off.
export const CONFIG = {
  siteName: "iGPU Playable",
  siteUrl: "https://igpu-playable.pages.dev", // update after deploy if name differs
  tipJar: {
    evm: "0xcD084896b867491C4099759044455B6613CadA8b",
    solana: "F8seJkvW3dqkpWifqEb4uwh1kQfpQwKeQMAsBHuakVvt",
    goalLabel: "Tips help keep the database updated with new games and GPUs",
  },
  affiliate: {
    // e.g. { label:"Ryzen laptops with Radeon 780M", url:"https://…" }
    links: [],
  },
  adsensePublisherId: "", // e.g. "ca-pub-XXXXXXXXXXXXXXXX"
};
