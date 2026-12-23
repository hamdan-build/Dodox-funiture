const sharp = (await import("sharp")).default;
// Crop symbol region from reference (top ~62% of image) and scale to 560 wide.
const ref = "/tmp/arena-coding-uploads/xirel-furniture-logo-preview-ivory.png";
const meta = await sharp(ref).metadata();
const cropH = Math.round(meta.height * 0.63);
const refCropped = await sharp(ref).extract({ left: 0, top: 0, width: meta.width, height: cropH }).resize(560).flatten({ background: "#F3EFE5" }).png().toBuffer();
const mine = await sharp("/tmp/xirel-symbol.svg", { density: 300 }).resize(560).flatten({ background: "#F3EFE5" }).png().toBuffer();
const h1 = (await sharp(refCropped).metadata()).height;
const h2 = (await sharp(mine).metadata()).height;
const W = 1160, H = Math.max(h1, h2) + 20;
await sharp({ create: { width: W, height: H, channels: 3, background: "#F3EFE5" } })
  .composite([
    { input: refCropped, left: 10, top: 10 },
    { input: mine, left: 590, top: 10 },
  ])
  .png().toFile("/tmp/xirel-compare.png");
console.log("compare written", meta.width, meta.height);
