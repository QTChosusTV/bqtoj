"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminRpc } from "@/lib/admin/api";
import { getEloClass } from "@/utils/eloDisplay";
import { primaryBtn, inputCls } from "@/components/admin/ui";

type Row = {
  id: number;
  title: string;
  difficulty: number | null;
  tags: { tagName: string }[] | null;
  created_at: string | null;
};

const PAGE = 50;

export default function AdminProblems() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    setRows(null);
    adminRpc<Row[]>("admin_list_problems", {
      p_search: query,
      p_limit: PAGE,
      p_offset: page * PAGE,
    })
      .then(setRows)
      .catch((e) => setErr(e.message));
  }, [query, page]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl font-bold">Problems</h1>
        <div className="flex gap-2">
          <form
            className="flex gap-2"
            onSubmit={(e) => { e.preventDefault(); setPage(0); setQuery(search.trim()); }}
          >
            <input className={`${inputCls} w-56`} placeholder="Title or ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <button type="submit">Search</button>
          </form>
          <Link href="/admin/problems/new" className={primaryBtn}>New problem</Link>
        </div>
      </div>

      {err && <p className="text-sm text-red-400">{err}</p>}
      {!rows && !err && <p className="text-sm text-zinc-400">Loading...</p>}
      {rows && (
        <>
          <div className="bg-[#111111] border border-zinc-800 rounded-lg overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
                  <th className="py-2.5 px-4">ID</th>
                  <th className="py-2.5 px-4">Title</th>
                  <th className="py-2.5 px-4">Elo</th>
                  <th className="py-2.5 px-4">Tags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {rows.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-900/50">
                    <td className="py-2 px-4 tabular-nums">{p.id}</td>
                    <td className="py-2 px-4">
                      <Link href={`/admin/problems/${p.id}`} className={`hover:underline font-medium ${getEloClass(p.difficulty ?? 0)}`}>
                        {p.title}
                      </Link>
                    </td>
                    <td className="py-2 px-4 tabular-nums">{p.difficulty ?? "-"}</td>
                    <td className="py-2 px-4 text-zinc-400">{(p.tags ?? []).map((t) => t.tagName).join(", ")}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={4} className="py-6 px-4 text-zinc-400">No problems found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-center gap-3 mt-4">
            <button disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Prev</button>
            <span className="text-sm text-zinc-400 self-center">Page {page + 1}</span>
            <button disabled={rows.length < PAGE} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        </>
      )}
    </div>
  );
}
