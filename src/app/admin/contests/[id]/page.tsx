"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/utils/supabaseClient";
import { adminRpc, fromLocalInput, toLocalInput, useMyRole } from "@/lib/admin/api";
import { Field, MarkdownField, Notice, dangerBtn, inputCls, primaryBtn } from "@/components/admin/ui";

type ProblemRow = { pid: string; pname: string; score: string };
type Msg = { type: "error" | "success"; text: string } | null;

export default function ContestEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const role = useMyRole();

  const [loading, setLoading] = useState(!isNew);
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [eloMin, setEloMin] = useState("0");
  const [eloMax, setEloMax] = useState("9999");
  const [link, setLink] = useState("");
  const [format, setFormat] = useState("icpc");
  const [descriptions, setDescriptions] = useState("");
  const [rows, setRows] = useState<ProblemRow[]>([]);
  const [rowsDirty, setRowsDirty] = useState(false);
  const [started, setStarted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  useEffect(() => {
    if (isNew) return;
    adminRpc<Record<string, any>>("admin_get_contest", { p_id: id })
      .then((data) => ({ data, error: null as null | boolean }))
      .catch(() => ({ data: null, error: true as null | boolean }))
      .then(({ data, error }) => {
        if (error || !data) {
          setMsg({ type: "error", text: "Contest not found." });
          setLoading(false);
          return;
        }
        setName(data.name ?? "");
        setStart(toLocalInput(data.time_start));
        setEnd(toLocalInput(data.time_end));
        setEloMin(String(data.elo_min ?? 0));
        setEloMax(String(data.elo_max ?? 9999));
        setLink(data.link ?? "");
        setFormat(String(data.format ?? "icpc").toLowerCase());
        setDescriptions(data.descriptions ?? "");
        setStarted(!!data.time_start && new Date(data.time_start).getTime() <= Date.now());
        const arr = Array.isArray(data.problems) ? data.problems : [];
        setRows(
          arr.map((p: { pid: number; pname: string; score?: number }) => ({
            pid: String(p.pid),
            pname: p.pname ?? "",
            score: p.score !== undefined ? String(p.score) : "",
          }))
        );
        setLoading(false);
      });
  }, [id, isNew]);

  function updateRow(i: number, patch: Partial<ProblemRow>) {
    setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
    setRowsDirty(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    const iso1 = fromLocalInput(start);
    const iso2 = fromLocalInput(end);
    if (!iso1 || !iso2) return setMsg({ type: "error", text: "Start and end time are required." });

    const data: Record<string, unknown> = {
      name: name.trim(),
      time_start: iso1,
      time_end: iso2,
      elo_min: Number(eloMin),
      elo_max: Number(eloMax),
      link: link.trim() || null,
      format,
      descriptions,
    };
    // Only send the problem list if it was edited, so untouched rows keep any extra keys.
    if (isNew || rowsDirty) {
      data.problems = rows.map((r) => ({
        pid: Number(r.pid),
        pname: r.pname.trim(),
        ...(r.score.trim() !== "" ? { score: Number(r.score) } : {}),
      }));
    }

    setSaving(true);
    try {
      const savedId = await adminRpc<string>("admin_save_contest", {
        p_id: isNew ? null : id,
        p_data: data,
      });
      setMsg({ type: "success", text: "Saved." });
      setRowsDirty(false);
      if (isNew) router.replace(`/admin/contests/${savedId}`);
    } catch (err) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Save failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const typed = window.prompt(`Delete contest #${id} permanently? Type its ID (${id}) to confirm.`);
    if (typed !== id) return;
    try {
      await adminRpc("admin_delete_contest", { p_id: id });
      router.replace("/admin/contests");
    } catch (err) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Delete failed." });
    }
  }

  if (loading) return <p className="text-sm text-zinc-400">Loading...</p>;

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isNew ? "New contest" : `Edit contest #${id}`}</h1>
        <Link href="/admin/contests" className="text-sm text-zinc-400 hover:text-zinc-100 underline underline-offset-4">
          Back to list
        </Link>
      </div>

      <Field label="Name">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Start" hint="Your browser's timezone">
          <input type="datetime-local" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} required />
        </Field>
        <Field label="End">
          <input type="datetime-local" className={inputCls} value={end} onChange={(e) => setEnd(e.target.value)} required />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Elo min">
          <input type="number" className={inputCls} value={eloMin} onChange={(e) => setEloMin(e.target.value)} />
        </Field>
        <Field label="Elo max" hint="9999 = everyone">
          <input type="number" className={inputCls} value={eloMax} onChange={(e) => setEloMax(e.target.value)} />
        </Field>
        <Field label="Format">
          <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="icpc">ICPC</option>
            <option value="ioi">IOI</option>
            <option value="oi">OI</option>
          </select>
        </Field>
      </div>

      <Field label="Link" hint="Leave empty to use /contest/<id>. Must start with /name or https://">
        <input className={inputCls} value={link} onChange={(e) => setLink(e.target.value)} />
      </Field>

      <Field
        label="Problems"
        hint={started ? "The contest has started, so the problem list is locked." : "Order = A, B, C... on the standings."}
      >
        <div className="space-y-2">
          {rows.map((r, i) => (
            <div key={i} className="flex gap-2">
              <input className={`${inputCls} w-28`} placeholder="Problem ID" inputMode="numeric" value={r.pid} disabled={started}
                onChange={(e) => updateRow(i, { pid: e.target.value })} />
              <input className={`${inputCls} w-24`} placeholder="Label" value={r.pname} disabled={started}
                onChange={(e) => updateRow(i, { pname: e.target.value })} />
              <input className={`${inputCls} w-28`} placeholder="Score" inputMode="numeric" value={r.score} disabled={started}
                onChange={(e) => updateRow(i, { score: e.target.value })} />
              {!started && (
                <button type="button" onClick={() => { setRows((x) => x.filter((_, j) => j !== i)); setRowsDirty(true); }}>
                  Remove
                </button>
              )}
            </div>
          ))}
          {!started && (
            <button type="button" onClick={() => { setRows((x) => [...x, { pid: "", pname: String.fromCharCode(65 + x.length), score: "" }]); setRowsDirty(true); }}>
              + Add problem
            </button>
          )}
        </div>
      </Field>

      <Field label="Description (Markdown & KaTeX)">
        <MarkdownField value={descriptions} onChange={setDescriptions} rows={14} />
      </Field>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className={primaryBtn}>
          {saving ? "Saving..." : "Save contest"}
        </button>
        {!isNew && role === "Owner" && (
          <button type="button" onClick={handleDelete} className={dangerBtn}>Delete</button>
        )}
        <Notice msg={msg} />
      </div>
    </form>
  );
}
