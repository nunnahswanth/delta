import { diffLines, diffWordsWithSpace, type ChangeObject } from "diff";

export type Seg = { text: string; kind: "same" | "add" | "del" };
export type Row =
  | { type: "same"; left: number; right: number; text: string }
  | { type: "change"; left?: number; right?: number; del?: Seg[]; add?: Seg[] };

export type DiffOptions = { ignoreWhitespace: boolean; ignoreCase: boolean };

const toLines = (v: string) => {
  const lines = v.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
};

/** Word-level segments for one changed line pair. */
function inline(a: string, b: string): { del: Seg[]; add: Seg[] } {
  const parts = diffWordsWithSpace(a, b);
  const del: Seg[] = [];
  const add: Seg[] = [];
  for (const p of parts) {
    if (p.added) add.push({ text: p.value, kind: "add" });
    else if (p.removed) del.push({ text: p.value, kind: "del" });
    else {
      del.push({ text: p.value, kind: "same" });
      add.push({ text: p.value, kind: "same" });
    }
  }
  return { del, add };
}

/** Rows aligned for a side-by-side view. Removed and added runs are paired line by line. */
export function buildRows(a: string, b: string, opts: DiffOptions) {
  // Diff a normalised copy, then read the original lines back by position,
  // so both sides always show the text exactly as it was pasted.
  const norm = (t: string) => (opts.ignoreCase ? t.toLowerCase() : t);
  const changes: ChangeObject<string>[] = diffLines(norm(a), norm(b), {
    ignoreWhitespace: opts.ignoreWhitespace,
  });
  const aLines = toLines(a);
  const bLines = toLines(b);
  const rows: Row[] = [];
  let l = 1;
  let r = 1;
  let added = 0;
  let removed = 0;

  for (let i = 0; i < changes.length; i++) {
    const c = changes[i];
    if (!c.added && !c.removed) {
      for (let k = toLines(c.value).length; k > 0; k--) {
        rows.push({ type: "same", left: l, right: r, text: aLines[l - 1] ?? "" });
        l++;
        r++;
      }
      continue;
    }
    // Gather a removed run followed by an added run (in either order).
    let dels: string[] = [];
    let adds: string[] = [];
    const take = (src: string[], from: number, count: number) => src.slice(from - 1, from - 1 + count);
    if (c.removed) {
      dels = take(aLines, l, toLines(c.value).length);
      if (changes[i + 1]?.added) adds = take(bLines, r, toLines(changes[++i].value).length);
    } else {
      adds = take(bLines, r, toLines(c.value).length);
      if (changes[i + 1]?.removed) dels = take(aLines, l, toLines(changes[++i].value).length);
    }
    removed += dels.length;
    added += adds.length;
    const n = Math.max(dels.length, adds.length);
    for (let k = 0; k < n; k++) {
      const d = dels[k];
      const a2 = adds[k];
      if (d !== undefined && a2 !== undefined) {
        const seg = inline(d, a2);
        rows.push({ type: "change", left: l++, right: r++, del: seg.del, add: seg.add });
      } else if (d !== undefined) {
        rows.push({ type: "change", left: l++, del: [{ text: d, kind: "same" }] });
      } else {
        rows.push({ type: "change", right: r++, add: [{ text: a2!, kind: "same" }] });
      }
    }
  }
  return { rows, added, removed };
}

/** Sort object keys recursively so key order does not show up as a change. */
export function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((k) => [k, sortKeys((value as Record<string, unknown>)[k])]),
    );
  }
  return value;
}

export function normaliseJson(text: string, sort: boolean): { ok: true; text: string } | { ok: false; error: string } {
  if (!text.trim()) return { ok: true, text: "" };
  try {
    const parsed = JSON.parse(text);
    return { ok: true, text: JSON.stringify(sort ? sortKeys(parsed) : parsed, null, 2) + "\n" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON" };
  }
}
