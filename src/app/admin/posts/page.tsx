"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/utils/supabaseClient";
import { primaryBtn } from "@/components/admin/ui";

type Row = { id: string; title: string; slug: string | null; username: string; created_at: string | null };

export default function AdminPosts() {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    supabase
      .from("posts")
      .select("id, title, slug, username, created_at")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data }) => setRows((data ?? []) as Row[]));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Posts</h1>
        <Link href="/admin/posts/new" className={primaryBtn}>New post</Link>
      </div>
      {!rows ? (
        <p className="text-sm text-zinc-400">Loading...</p>
      ) : (
        <div className="bg-[#111111] border border-zinc-800 rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
                <th className="py-2.5 px-4">Title</th>
                <th className="py-2.5 px-4">Slug</th>
                <th className="py-2.5 px-4">Author</th>
                <th className="py-2.5 px-4">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-900/50">
                  <td className="py-2 px-4">
                    <Link href={`/admin/posts/${p.id}`} className="hover:underline font-medium">{p.title}</Link>
                  </td>
                  <td className="py-2 px-4 text-zinc-400">{p.slug}</td>
                  <td className="py-2 px-4">{p.username}</td>
                  <td className="py-2 px-4 text-zinc-400 whitespace-nowrap">
                    {p.created_at ? new Date(p.created_at).toLocaleDateString("vi-VN") : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
