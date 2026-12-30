// The Graphics Lab panel for Canva. Drop this into a project made with Canva's own starter kit (see README.md).
import { Button, Checkbox, FormField, Rows, Select, Text, TextInput } from "@canva/app-ui-kit";
import { upload } from "@canva/asset";
import { addElementAtCursor, addElementAtPoint } from "@canva/design";
import { useFeatureSupport } from "@canva/app-hooks";
import { useState } from "react";

const LAB = "https://graphicslab.net/api/m/";
type Preset = { id: string; name: string; blanks: Record<string, string> };

export const App = () => {
  const [key, setKey] = useState(""), [open, setOpen] = useState(false), [left, setLeft] = useState(0), [presets, setPresets] = useState<Preset[]>([]);
  const [style, setStyle] = useState(""), [word, setWord] = useState(""), [line, setLine] = useState(""), [clear, setClear] = useState(true), [busy, setBusy] = useState(false), [note, setNote] = useState("");
  const can = useFeatureSupport(), add = [addElementAtPoint, addElementAtCursor].find((f) => can(f));
  const ask = async (what: string, body?: unknown) => {
    const r = await fetch(LAB + what, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + key.trim(), "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "The lab did not answer. Try again.");
    return d;
  };
  const run = (f: () => Promise<void>) => async () => { setBusy(true); setNote(""); try { await f(); } catch (e) { setNote((e as Error).message); } setBusy(false); };
  const pick = (id: string, L = presets) => { const p = L.find((x) => x.id === id); setStyle(id); setWord(p?.blanks.word ?? ""); setLine(p?.blanks.line ?? ""); };
  const connect = run(async () => { setLeft((await ask("me")).pictures); const L = (await ask("list", { kind: "presets", limit: 400 })).items; setPresets(L); pick(L[0].id, L); setOpen(true); });
  const make = run(async () => {
    if (!add) throw new Error("Canva cannot add pictures to this kind of design");
    const r = await ask("picture", { style, blanks: { word, line }, clear, as: "png" }), url = "data:image/png;base64," + r.data;
    setLeft(r.me.pictures);
    const a = await upload({ type: "image", mimeType: "image/png", url, thumbnailUrl: url, width: r.w, height: r.h, aiDisclosure: "app_generated" });
    await add({ type: "image", ref: a.ref, altText: { text: word || "Graphics Lab picture", decorative: false } });
    setNote("Added to your design");
  });
  if (!open) return (<Rows spacing="2u"><Text>Make a key at graphicslab.net, in Tools, then Account.</Text><FormField label="Your key" value={key} control={(p) => <TextInput {...p} onChange={setKey} />} /><Button variant="primary" onClick={connect} loading={busy} disabled={!key.trim()}>Connect</Button>{note ? <Text>{note}</Text> : null}</Rows>);
  return (<Rows spacing="2u"><Text>{left} AI pictures left</Text>
    <FormField label="Preset" value={style} control={(p) => <Select {...p} stretch searchable options={presets.map((x) => ({ value: x.id, label: x.name }))} onChange={(v) => pick(v)} />} />
    <FormField label="Main words" value={word} control={(p) => <TextInput {...p} onChange={setWord} />} />
    <FormField label="Small line" value={line} control={(p) => <TextInput {...p} onChange={setLine} />} />
    <Checkbox label="Clear background" checked={clear} onChange={(_, v) => setClear(v)} />
    <Button variant="primary" onClick={make} loading={busy}>Make it, uses 1 picture</Button>{note ? <Text>{note}</Text> : null}</Rows>);
};
