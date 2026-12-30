// Makes a picture with the lab and puts it in the open Photoshop file as a smart object. The key is kept in Photoshop's own secure storage.
const {app, core, action} = require("photoshop"), {storage} = require("uxp"), fs = storage.localFileSystem, LAB = "https://graphicslab.net/api/m/";
const $ = i => document.getElementById(i), say = t => { $("say").textContent = t; };
let key = "", all = [];
async function ask(what, body) {
  const r = await fetch(LAB + what, {method: body ? "POST" : "GET", headers: {authorization: "Bearer " + key, "content-type": "application/json"}, ...(body ? {body: JSON.stringify(body)} : {})});
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "The lab did not answer. Try again.");
  return d;
}
const left = n => { $("left").textContent = `${n} AI picture${n === 1 ? "" : "s"} left`; };
function fill() {
  const q = $("find").value.toLowerCase(), L = all.filter(p => `${p.name} ${p.kind}`.toLowerCase().includes(q)).slice(0, 80);
  $("style").innerHTML = "";
  for (const p of L) { const o = document.createElement("option"); o.value = p.id; o.textContent = p.name; $("style").appendChild(o); }
  if (L[0]) { $("style").value = L[0].id; blanks(); }
}
function blanks() { const p = all.find(x => x.id === $("style").value); if (p) { $("word").value = p.blanks.word || ""; $("line").value = p.blanks.line || ""; } }
async function open() {
  left((await ask("me")).pictures);
  all = (await ask("list", {kind: "presets", limit: 400})).items;
  $("sign").hidden = true; $("work").hidden = false; fill(); say("");
}
async function place(data) {
  if (!app.documents.length) throw new Error("Open a Photoshop file first");
  const raw = Uint8Array.from(atob(data), c => c.charCodeAt(0)), f = await (await fs.getTemporaryFolder()).createFile("graphics-lab.png", {overwrite: true});
  await f.write(raw.buffer, {format: storage.formats.binary});
  const token = fs.createSessionToken(f);
  await core.executeAsModal(() => action.batchPlay([{_obj: "placeEvent", null: {_path: token, _kind: "local"}, freeTransformCenterState: {_enum: "quadCenterState", _value: "QCSAverage"}}], {}), {commandName: "Place from Graphics Lab"});
}
const busy = async (b, f) => { b.disabled = true; try { await f(); } catch (e) { say(e.message); } b.disabled = false; };
$("save").onclick = () => busy($("save"), async () => { key = $("key").value.trim(); say("Connecting"); await open(); await storage.secureStorage.setItem("key", key); $("key").value = ""; });
$("out").onclick = async () => { await storage.secureStorage.removeItem("key"); key = ""; $("work").hidden = true; $("sign").hidden = false; };
$("kind").onchange = () => { const p = $("kind").value === "preset"; $("presets").hidden = !p; $("free").hidden = p; };
$("find").oninput = fill; $("style").onchange = blanks;
$("go").onclick = () => busy($("go"), async () => {
  if (!app.documents.length) throw new Error("Open a Photoshop file first");   // before a picture is used
  say("Making it, about 20 seconds");
  const o = {clear: $("clear").checked, as: "png"}, r = await ask("picture", $("kind").value === "preset" ? {...o, style: $("style").value, blanks: {word: $("word").value, line: $("line").value}} : {...o, prompt: $("prompt").value});
  left(r.me.pictures); await place(r.data); say("Placed on its own layer");
});
(async () => { try { const k = await storage.secureStorage.getItem("key"); if (k) { key = new TextDecoder().decode(k); await open(); } } catch (e) { say(e.message); } })();
