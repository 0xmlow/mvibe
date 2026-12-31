// The few controls the studio is built from. One place for labels, focus and pressed state.
import { useId, useState, type ReactNode } from "react";

export function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return <section className="block"><h2>{title}</h2>{children}{note && <p className="note">{note}</p>}</section>;
}

export function Group({ label, hint, hideLabel, inline, children }: { label: string; hint?: string; hideLabel?: boolean; inline?: boolean; children: ReactNode }) {
  const id = useId();
  return <div className={`group ${inline ? "inline" : ""}`} role="group" aria-labelledby={id}><span id={id} className={hideLabel ? "sr-only" : "group-label"}>{label}{hint && <small>{hint}</small>}</span>{children}</div>;
}

export function Segmented<T extends string | number>({ options, value, onChange, columns = 2, disabled, ...group }: {
  label: string; hint?: string; hideLabel?: boolean; inline?: boolean; options: Array<[T, string]>; value: T; onChange: (value: T) => void; columns?: number; disabled?: boolean;
}) {
  return <Group {...group}><div className="segmented" style={{ gridTemplateColumns: `repeat(${columns},1fr)` }}>
    {options.map(([key, text]) => <button key={key} type="button" aria-pressed={key === value} disabled={disabled} onClick={() => onChange(key)}>{text}</button>)}
  </div></Group>;
}

export function Slider({ label, value, min, max, step, digits, onChange, onCommit }: { label: string; value: number; min: number; max: number; step: number; digits?: number; onChange: (value: number) => void; onCommit?: (value: number) => void }) {
  const commit = (e: { currentTarget: HTMLInputElement }) => onCommit?.(Number(e.currentTarget.value));
  return <label className="field slider"><span title={label}>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} /><output>{value.toFixed(digits ?? (step >= 1 ? 0 : 2))}</output></label>;
}

export function ActionButton({ children, onClick, primary, disabled }: { children: ReactNode; onClick: () => void; primary?: boolean; disabled?: boolean }) {
  return <button type="button" className={`action ${primary ? "primary" : ""}`} onClick={onClick} disabled={disabled}>{children}</button>;
}

/** A drop zone that is also a button, so it works from the keyboard. */
export function DropTarget({ label, onPick, onFiles, disabled }: { label: string; onPick: () => void; onFiles: (files: File[]) => void; disabled?: boolean }) {
  const [over, setOver] = useState(false);
  return <button type="button" className={`drop-target ${over ? "over" : ""}`} disabled={disabled} onClick={onPick}
    onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
    onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled && e.dataTransfer.files.length) onFiles(Array.from(e.dataTransfer.files)); }}>{label}</button>;
}
