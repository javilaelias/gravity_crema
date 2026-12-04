import sharp from "sharp";
const R = "android/app/src/main/res/";
const circle = (s) => Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s/2}" cy="${s/2}" r="${s/2}"/></svg>`);
const mask = async (buf, s) => sharp(buf).resize(s, s).composite([{ input: circle(s), blend: "dest-in" }]).png().toBuffer();
const S = 220;
const any = await sharp("public/icons/icon-512.png").resize(S, S).png().toBuffer();
// maskable shown with the minimal safe-zone mask (circle of 80% diameter)
const mk = await sharp("public/icons/maskable-512.png").resize(S, S).png().toBuffer();
const mkSafe = await sharp(mk).extract({ left: 22, top: 22, width: 176, height: 176 }).png().toBuffer();
const mkSafeC = await mask(mkSafe, 176);
// adaptive: bg #5B1020 + foreground, visible 72/108, circle mask
const fg = await sharp(R + "mipmap-xxxhdpi/ic_launcher_foreground.png").toBuffer();
const ad = await sharp({ create: { width: 432, height: 432, channels: 4, background: "#5B1020" } }).composite([{ input: fg }]).png().toBuffer();
const adVis = await sharp(ad).extract({ left: 72, top: 72, width: 288, height: 288 }).png().toBuffer();
const adC = await mask(adVis, S);
const leg = await sharp(R + "mipmap-mdpi/ic_launcher.png").resize(96, 96, { kernel: "nearest" }).png().toBuffer();
const fav = await sharp("public/favicon.svg").resize(32, 32).png().toBuffer();
const favBig = await sharp(fav).resize(96, 96, { kernel: "nearest" }).png().toBuffer();
await sharp({ create: { width: 1080, height: 260, channels: 4, background: "#ece6da" } })
  .composite([
    { input: any, left: 20, top: 20 },
    { input: mkSafeC, left: 272, top: 42 },
    { input: adC, left: 480, top: 20 },
    { input: leg, left: 730, top: 82 },
    { input: favBig, left: 860, top: 82 },
  ]).png().toFile("qa/g5-marca/icons-sheet.png");
await sharp(R + "drawable-port-xhdpi/splash.png").resize(240).png().toFile("qa/g5-marca/android-splash.png");
