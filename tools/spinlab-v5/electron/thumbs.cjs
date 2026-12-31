// World cards for the Worlds tab: one still per world, the same marble lion in each.
//   npx electron electron/thumbs.cjs            all worlds
//   npx electron electron/thumbs.cjs Neon Moon  just these
// Needs a fresh `npm run desktop:build`. Writes public/worlds/<slug>.jpg.
const path = require("node:path");
const fs = require("node:fs");
const { app, BrowserWindow, nativeImage } = require("electron");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
app.commandLine.appendSwitch("enable-unsafe-swiftshader");
require("./batch.cjs").ownStorage(app);
app.whenReady().then(async () => {
  const out = path.join(__dirname, "..", "public", "worlds");
  fs.mkdirSync(out, { recursive: true });
  const window = new BrowserWindow({ width: 1540, height: 980, show: false, webPreferences: { sandbox: true, backgroundThrottling: false } });
  await window.loadFile(path.join(__dirname, "..", "desktop-dist", "index.html"));
  const run = (code) => window.webContents.executeJavaScript(code, true);
  for (let i = 0; i < 80 && !(await run("!!window.__spinlab?.ready")); i++) await wait(250);
  await wait(1500);
  await run(`(async () => { const s = window.__spinlab; s.setStageSize(640, 480); s.setMove("hero"); s.setLens("deep"); s.setGrain(0); s.setBrand(true); await s.loadLibrary("tds_lion"); })()`);
  const asked = process.argv.slice(2).filter((a) => !a.endsWith(".cjs") && !a.startsWith("-") && a !== "YES");
  const worlds = asked.length ? asked : await run("Object.keys(window.__spinlab.tone())");
  for (const name of worlds) {
    await run(`window.__spinlab.setScene(${JSON.stringify(name)})`);
    for (let k = 0; k < 100 && (await run("window.__spinlab.sceneOnStage()")) !== name; k++) await wait(50);
    await wait(60);
    await run("window.__spinlab.setStartAngle(0.55); window.__spinlab.autoFrame(0.72, 0.2, 'hero')");
    const { base64 } = await run("window.__spinlab.poster(0, 1)");
    const image = nativeImage.createFromBuffer(Buffer.from(base64, "base64")).resize({ width: 320, quality: "best" });
    fs.writeFileSync(path.join(out, `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`), image.toJPEG(82));
    console.log(name);
  }
  app.exit(0);
}).catch((error) => { console.error(error); app.exit(1); });
