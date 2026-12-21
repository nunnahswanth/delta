"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { buildRows, normaliseJson, type Row, type Seg } from "@/lib/rows";
import { JSON_A, JSON_B, TEXT_A, TEXT_B } from "@/lib/samples";

type Mode = "text" | "json";
type View = "split" | "unified";

export function DiffTool() {
  const [mode, setMode] = useState<Mode>("json");
  const [view, setView] = useState<View>("split");
  const [left, setLeft] = useState(JSON_A);
  const [right, setRight] = useState(JSON_B);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [sortKeys, setSortKeys] = useState(true);

  const a = useDeferredValue(left);
  const b = useDeferredValue(right);

  const prepared = useMemo(() => {
    if (mode === "text") return { a, b, errors: [null, null] as (string | null)[] };
    const na = normaliseJson(a, sortKeys);
    const nb = normaliseJson(b, sortKeys);
    return {
      a: na.ok ? na.text : "",
      b: nb.ok ? nb.text : "",
      errors: [na.ok ? null : na.error, nb.ok ? null : nb.error],
    };
  }, [a, b, mode, sortKeys]);

  const result = useMemo(
    () => buildRows(prepared.a, prepared.b, { ignoreWhitespace, ignoreCase }),
    [prepared, ignoreWhitespace, ignoreCase],
  );

  function switchMode(m: Mode) {
    setMode(m);
    if (m === "json") {
      setLeft(JSON_A);
      setRight(JSON_B);
    } else {
      setLeft(TEXT_A);
      setRight(TEXT_B);
    }
  }

  const identical = result.added === 0 && result.removed === 0 && !prepared.errors.some(Boolean);

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={mode} onChange={(v) => switchMode(v as Mode)} options={[["text", "Text"], ["json", "JSON"]]} label="Mode" />
        <Segmented value={view} onChange={(v) => setView(v as View)} options={[["split", "Split"], ["unified", "Unified"]]} label="View" />
        <div className="flex flex-wrap items-center gap-4 text-[13px]">
          <Check label="Ignore whitespace" checked={ignoreWhitespace} onChange={setIgnoreWhitespace} />
          <Check label="Ignore case" checked={ignoreCase} onChange={setIgnoreCase} />
          {mode === "json" && <Check label="Sort keys" checked={sortKeys} onChange={setSortKeys} />}
        </div>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            className="nulo-btn"
            onClick={() => {
              setLeft(right);
              setRight(left);
            }}
          >
            Swap
          </button>
          <button
            type="button"
            className="nulo-btn"
            onClick={() => {
              setLeft("");
              setRight("");
            }}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid gap-4 md:grid-cols-2">
        <Editor label="Original" value={left} onChange={setLeft} error={prepared.errors[0]} />
        <Editor label="Changed" value={right} onChange={setRight} error={prepared.errors[1]} />
      </div>

      {/* Summary */}
      <div className="flex flex-wrap items-center gap-4 border-y border-line py-3 text-[13px]">
        <span className="nulo-label">Result</span>
        {identical ? (
          <span>No differences.</span>
        ) : (
          <>
            <span className="font-mono text-[#1f9d55]">+{result.added}</span>
            <span className="font-mono text-[#e5484d]">−{result.removed}</span>
            <span className="text-muted">
              {result.rows.filter((r) => r.type === "change").length} changed rows of {result.rows.length}
            </span>
          </>
        )}
      </div>

      {/* Output */}
      <div className="nulo-panel overflow-x-auto font-mono text-[12.5px] leading-[1.7]">
        {result.rows.length === 0 ? (
          <p className="p-6 font-sans text-[13px] text-muted">Paste text on both sides to compare.</p>
        ) : view === "split" ? (
          <SplitView rows={result.rows} />
        ) : (
          <UnifiedView rows={result.rows} />
        )}
      </div>
    </div>
  );
}

const DEL_BG = "bg-[#e5484d]/10";
const ADD_BG = "bg-[#1f9d55]/10";
const DEL_MARK = "bg-[#e5484d]/30";
const ADD_MARK = "bg-[#1f9d55]/30";

function Segs({ segs, kind }: { segs?: Seg[]; kind: "add" | "del" }) {
  if (!segs) return null;
  return (
    <>
      {segs.map((s, i) => (
        <span key={i} className={s.kind === "same" ? "" : kind === "add" ? ADD_MARK : DEL_MARK}>
          {s.text}
        </span>
      ))}
    </>
  );
}

function Num({ n }: { n?: number }) {
  return <td className="w-12 select-none border-r border-line px-2 text-right align-top text-muted">{n ?? ""}</td>;
}

function SplitView({ rows }: { rows: Row[] }) {
  return (
    <table className="w-full min-w-[720px] table-fixed border-collapse">
      <colgroup>
        <col className="w-12" />
        <col />
        <col className="w-12" />
        <col />
      </colgroup>
      <tbody>
        {rows.map((r, i) =>
          r.type === "same" ? (
            <tr key={i}>
              <Num n={r.left} />
              <td className="whitespace-pre-wrap break-all px-3">{r.text}</td>
              <Num n={r.right} />
              <td className="whitespace-pre-wrap break-all px-3">{r.text}</td>
            </tr>
          ) : (
            <tr key={i}>
              <Num n={r.left} />
              <td className={`whitespace-pre-wrap break-all px-3 ${r.del ? DEL_BG : "bg-panel"}`}>
                <Segs segs={r.del} kind="del" />
              </td>
              <Num n={r.right} />
              <td className={`whitespace-pre-wrap break-all px-3 ${r.add ? ADD_BG : "bg-panel"}`}>
                <Segs segs={r.add} kind="add" />
              </td>
            </tr>
          ),
        )}
      </tbody>
    </table>
  );
}

function UnifiedView({ rows }: { rows: Row[] }) {
  const lines: { left?: number; right?: number; sign: string; cls: string; body: React.ReactNode }[] = [];
  // Within each change block, list removals first, then additions.
  let block: Row[] = [];
  const flush = () => {
    for (const r of block)
      if (r.type === "change" && r.del) lines.push({ left: r.left, sign: "−", cls: DEL_BG, body: <Segs segs={r.del} kind="del" /> });
    for (const r of block)
      if (r.type === "change" && r.add) lines.push({ right: r.right, sign: "+", cls: ADD_BG, body: <Segs segs={r.add} kind="add" /> });
    block = [];
  };
  for (const r of rows) {
    if (r.type === "change") block.push(r);
    else {
      flush();
      lines.push({ left: r.left, right: r.right, sign: " ", cls: "", body: r.text });
    }
  }
  flush();
  return (
    <table className="w-full min-w-[560px] border-collapse">
      <tbody>
        {lines.map((l, i) => (
          <tr key={i} className={l.cls}>
            <Num n={l.left} />
            <Num n={l.right} />
            <td className="w-6 select-none text-center text-muted">{l.sign}</td>
            <td className="whitespace-pre-wrap break-all pr-3">{l.body}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Editor({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error: string | null;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="flex items-center justify-between">
        <span className="nulo-label">{label}</span>
        <span className="text-[11px] text-muted">{value.split("\n").length} lines</span>
      </span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className="nulo-input h-56 resize-y font-mono text-[12.5px] leading-relaxed"
      />
      <span className="h-4 text-[12px] text-[#e5484d]">{error ? `Invalid JSON: ${error}` : ""}</span>
    </label>
  );
}

function Segmented({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
  label: string;
}) {
  return (
    <div className="flex border border-line" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={`h-8 px-3.5 text-[12px] ${value === v ? "bg-invert-bg text-invert-fg" : "text-muted hover:text-fg"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-current" />
      {label}
    </label>
  );
}
