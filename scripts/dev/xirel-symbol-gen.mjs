// ---------------------------------------------------------------------------
// TEMPORARY Xirel symbol generator — Concept A "middle" four-piece interlock.
// Geometric reconstruction from the approved preview artwork (client-owned,
// not in repo). FINAL outlined SVG must replace these paths in place; see
// public/brand/README.md. Outputs:
//   public/brand/xirel-symbol.svg       full-colour artwork (docs/print/light)
//   public/brand/xirel-symbol-mono.svg  solid silhouette (CSS mask / engraving)
//   app/icon.svg                        browser icon (ivory on timber)
// Run: node scripts/dev/xirel-symbol-gen.mjs   (uses workspace sharp)
// ---------------------------------------------------------------------------
import { writeFileSync, mkdirSync } from "node:fs";

const timber = "#6E4B2F";
const timberEdge = "#4C341F";
const grain = "#A5825C";

// viewBox 112x100. Slit x54-58 from y28. Channel y51-59. Deep top V, waist, flared base.
const topL = "M0 3 L41 0 L54 28 L54 73 L45 79 L45 51 L11 51 Z";
const botL = "M20 59 L43 59 L43 81 L54 81 L54 95 L50 99 L12 99 L5 95 Z";
const mirror = 'transform="translate(112,0) scale(-1,1)"';

const grainGroup = `<g stroke="${grain}" stroke-width="0.9" stroke-linecap="round" opacity="0.5" fill="none">
    <path d="M8 8 L30 40"/>
    <path d="M104 8 L82 40"/>
    <path d="M22 66 L36 90"/>
    <path d="M90 66 L76 90"/>
  </g>`;

const colored = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 100" role="img" aria-labelledby="xirel-symbol-title">
  <title id="xirel-symbol-title">Xirel Furniture symbol — four-piece interlocking mark (TEMPORARY vector)</title>
  <g fill="${timber}" stroke="${timberEdge}" stroke-width="1.5" stroke-linejoin="round">
    <path d="${topL}"/>
    <path d="${topL}" ${mirror}/>
    <path d="${botL}"/>
    <path d="${botL}" ${mirror}/>
  </g>
  ${grainGroup}
</svg>
`;

const mono = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 100" fill="#000000">
  <g stroke="#000000" stroke-width="1.5" stroke-linejoin="round">
    <path d="${topL}"/>
    <path d="${topL}" ${mirror}/>
    <path d="${botL}"/>
    <path d="${botL}" ${mirror}/>
  </g>
</svg>
`;

// Browser icon: ivory silhouette on timber square, art scaled into 64x64.
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#292820"/>
  <g transform="translate(7,9.7) scale(0.4464)" fill="#F3EFE5" stroke="#F3EFE5" stroke-width="1.5" stroke-linejoin="round">
    <path d="${topL}"/>
    <path d="${topL}" ${mirror}/>
    <path d="${botL}"/>
    <path d="${botL}" ${mirror}/>
  </g>
</svg>
`;

mkdirSync("public/brand", { recursive: true });
writeFileSync("public/brand/xirel-symbol.svg", colored);
writeFileSync("public/brand/xirel-symbol-mono.svg", mono);
writeFileSync("app/icon.svg", icon);

// Preview PNG for visual QA
const sharp = (await import("sharp")).default;
await sharp(Buffer.from(colored), { density: 300 }).resize(560).flatten({ background: "#F3EFE5" }).png().toFile("/tmp/xirel-symbol-preview.png");
console.log("wrote public/brand/xirel-symbol.svg, public/brand/xirel-symbol-mono.svg, app/icon.svg");
