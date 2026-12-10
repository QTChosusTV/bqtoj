"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { adminRpc, useMyRole } from "@/lib/admin/api";
import { Field, MarkdownField, Notice, dangerBtn, inputCls, primaryBtn } from "@/components/admin/ui";

type Msg = { type: "error" | "success"; text: string } | null;

type ProblemRow = {
  title: string;
  difficulty: number | null;
  tags: { tagName: string }[] | null;
  statement: string | null;
  constrains: string | null;
  examples: string | null;
  explaination: string | null;
  time_out: number | null;
};

export default function ProblemEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const role = useMyRole();

  const [loading, setLoading] = useState(!isNew);
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState("800");
  const [timeOut, setTimeOut] = useState("2");
  const [tags, setTags] = useState("");
  const [statement, setStatement] = useState("");
  const [constrains, setConstrains] = useState("");
  const [examples, setExamples] = useState("");
  const [explaination, setExplaination] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  useEffect(() => {
    if (isNew) return;
    adminRpc<ProblemRow>("admin_get_problem", { p_id: id })
      .then((p) => {
        setTitle(p.title ?? "");
        setDifficulty(String(p.difficulty ?? ""));
        setTimeOut(String(p.time_out ?? 2));
        setTags((p.tags ?? []).map((t) => t.tagName).join(", "));
        setStatement(p.statement ?? "");
        setConstrains(p.constrains ?? "");
        setExamples(p.examples ?? "");
        setExplaination(p.explaination ?? "");
      })
      .catch((e) => setMsg({ type: "error", text: e.message }))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      const savedId = await adminRpc<string>("admin_save_problem", {
        p_id: isNew ? null : id,
        p_data: {
          title: title.trim(),
          difficulty: Number(difficulty),
          time_out: Number(timeOut),
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
            .map((tagName) => ({ tagName })),
          statement,
          constrains,
          examples,
          explaination: explaination.trim() ? explaination : null,
        },
      });
      setMsg({ type: "success", text: "Saved." });
      if (isNew) router.replace(`/admin/problems/${savedId}`);
    } catch (err) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Save failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const typed = window.prompt(
      `Delete problem #${id} and its testcases permanently? Type its ID (${id}) to confirm.`
    );
    if (typed !== id) return;
    try {
      await adminRpc("admin_delete_problem", { p_id: id });
      router.replace("/admin/problems");
    } catch (err) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Delete failed." });
    }
  }

  if (loading) return <p className="text-sm text-zinc-400">Loading...</p>;

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isNew ? "New problem" : `Edit problem #${id}`}</h1>
        <Link href="/admin/problems" className="text-sm text-zinc-400 hover:text-zinc-100 underline underline-offset-4">
          Back to list
        </Link>
      </div>

      {isNew && (
        <p className="text-sm text-amber-400">
          Testcases are not editable here yet. After creating the problem, add its row to the
          testcases table (or use your existing process) before anyone can submit.
        </p>
      )}

      <Field label="Title">
        <input className={inputCls} value={title} maxLength={200} required onChange={(e) => setTitle(e.target.value)} />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Difficulty (Elo)" hint="0 - 4000">
          <input type="number" className={inputCls} value={difficulty} onChange={(e) => setDifficulty(e.target.value)} required />
        </Field>
        <Field label="Time limit (seconds)" hint="0.05 - 15">
          <input type="number" step="0.05" className={inputCls} value={timeOut} onChange={(e) => setTimeOut(e.target.value)} required />
        </Field>
      </div>

      <Field label="Tags" hint="Comma separated. 'contest-problem' hides it from the public problemset; 'special' is for special judges.">
        <input className={inputCls} value={tags} onChange={(e) => setTags(e.target.value)} />
      </Field>

      <Field label="Statement (Markdown & KaTeX)">
        <MarkdownField value={statement} onChange={setStatement} rows={14} />
      </Field>

      <Field label="Constraints">
        <MarkdownField value={constrains} onChange={setConstrains} rows={4} />
      </Field>

      <Field label="Examples" hint="One [i] line per input line, then [o] lines for the output. Repeat for more examples.">
        <textarea rows={8} className={`${inputCls} font-mono`} value={examples} onChange={(e) => setExamples(e.target.value)} spellCheck={false} />
      </Field>

      <Field label="Explanation (optional)">
        <MarkdownField value={explaination} onChange={setExplaination} rows={8} />
      </Field>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving || !title.trim()} className={primaryBtn}>
          {saving ? "Saving..." : "Save problem"}
        </button>
        {!isNew && role === "Owner" && (
          <button type="button" onClick={handleDelete} className={dangerBtn}>Delete</button>
        )}
        <Notice msg={msg} />
      </div>
    </form>
  );
}
