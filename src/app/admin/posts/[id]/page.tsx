"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/utils/supabaseClient";
import { adminRpc, slugify } from "@/lib/admin/api";
import { Field, MarkdownField, Notice, dangerBtn, inputCls, primaryBtn } from "@/components/admin/ui";

type Msg = { type: "error" | "success"; text: string } | null;

export default function PostEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();

  const [loading, setLoading] = useState(!isNew);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  useEffect(() => {
    if (isNew) return;
    supabase
      .from("posts")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setMsg({ type: "error", text: "Post not found." });
          setLoading(false);
          return;
        }
        setTitle(data.title ?? "");
        setSlug(data.slug ?? "");
        setSlugTouched(true);
        setSummary(data.summary ?? "");
        setTags((data.tags ?? []).join(", "));
        setContent(data.content ?? "");
        setLoading(false);
      });
  }, [id, isNew]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      const savedId = await adminRpc<string>("admin_save_post", {
        p_id: isNew ? null : id,
        p_data: {
          title: title.trim(),
          slug: slug.trim(),
          summary: summary.trim() || null,
          content,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        },
      });
      setMsg({ type: "success", text: "Saved." });
      if (isNew) router.replace(`/admin/posts/${savedId}`);
    } catch (err) {
      const text = err instanceof Error ? err.message : "Save failed.";
      setMsg({ type: "error", text: text.includes("posts_slug_key") ? "That slug is already used." : text });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (window.prompt(`Delete this post permanently? Type DELETE to confirm.`) !== "DELETE") return;
    try {
      await adminRpc("admin_delete_post", { p_id: id });
      router.replace("/admin/posts");
    } catch (err) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Delete failed." });
    }
  }

  if (loading) return <p className="text-sm text-zinc-400">Loading...</p>;

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isNew ? "New post" : "Edit post"}</h1>
        <Link href="/admin/posts" className="text-sm text-zinc-400 hover:text-zinc-100 underline underline-offset-4">
          Back to list
        </Link>
      </div>

      <Field label="Title">
        <input
          className={inputCls}
          value={title}
          maxLength={200}
          required
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
        />
      </Field>

      <Field label="Slug" hint={isNew ? "URL: /blog/<slug>" : "Changing the slug breaks existing links to this post."}>
        <input
          className={inputCls}
          value={slug}
          required
          onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
        />
      </Field>

      <Field label="Summary (optional)">
        <input className={inputCls} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </Field>

      <Field label="Tags" hint="Comma separated, e.g. dp, graph">
        <input className={inputCls} value={tags} onChange={(e) => setTags(e.target.value)} />
      </Field>

      <Field label="Content (Markdown, KaTeX, [user:name])">
        <MarkdownField value={content} onChange={setContent} rows={20} />
      </Field>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving || !title.trim() || !content.trim()} className={primaryBtn}>
          {saving ? "Saving..." : "Save post"}
        </button>
        {!isNew && <button type="button" onClick={handleDelete} className={dangerBtn}>Delete</button>}
        <Notice msg={msg} />
      </div>
    </form>
  );
}
