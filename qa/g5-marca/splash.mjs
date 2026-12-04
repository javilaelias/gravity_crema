import { chromium } from "playwright";
const base = process.argv[2];
const browser = await chromium.launch();
const out = [];
for (const [lang, theme, reduce] of [["es","light",true],["en","dark",true],["es","dark",false],["en","light",false]]) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, reducedMotion: reduce ? "reduce" : "no-preference" });
  await ctx.addInitScript(([l,t]) => { localStorage.setItem("gravity-crema-preferences-v1", JSON.stringify({ language: l, theme: t })); }, [lang, theme]);
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", e => errors.push(e.message)); page.on("console", m => m.type()==="error" && errors.push(m.text()));
  await page.goto(base);
  await page.waitForSelector(".app-splash svg.app-splash__mark");
  await page.waitForTimeout(250);
  const info = await page.evaluate(() => { const s = document.querySelector(".app-splash"); const cs = getComputedStyle(s);
    return { theme: document.documentElement.dataset.theme, lang: document.documentElement.lang, color: cs.color, label: s.getAttribute("aria-label"), text: s.innerText.replace(/\n/g," | "), anim: getComputedStyle(document.querySelector(".app-splash__loader i")).animationName }; });
  await page.screenshot({ path: `qa/g5-marca/splash-${lang}-${theme}${reduce?"-reduce":""}.png` });
  await page.waitForSelector(".app-splash", { state: "detached", timeout: 5000 });
  const icons = await page.evaluate(async () => Promise.all(["/favicon.svg","/icons/icon-192.png","/icons/icon-512.png","/icons/maskable-512.png","/manifest.webmanifest"].map(async u => (await fetch(u)).status)));
  out.push({ lang, theme, reduce, ...info, icons, errors });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
