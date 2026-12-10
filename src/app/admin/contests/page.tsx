"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/utils/supabaseClient";
import { primaryBtn } from "@/components/admin/ui";

type Row = { id: number; name: string | null; time_start: string | null; time_end: string | null; format: string };

export default function AdminContests() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    supabase
      .from("contests")
      .select("id, name, time_start, time_end, format")
      .order("time_start", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error("contests list:", error);
          setErr(error.message);
        }
        setRows((data ?? []) as Row[]);
      });
  }, []);

  const fmt = (s: string | null) =>
    s ? new Date(s).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "-";

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Contests{rows ? ` (${rows.length})` : ""}</h1>
        <Link href="/admin/contests/new" className={primaryBtn}>New contest</Link>
      </div>
      {err && <p className="text-sm text-red-400 mb-3">Error: {err}</p>}
      {!rows ? (
        <p className="text-sm text-zinc-400">Loading...</p>
      ) : (
        <div className="bg-[#111111] border border-zinc-800 rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">Name</th>
                <th className="py-2.5 px-4">Start (ICT)</th>
                <th className="py-2.5 px-4">End (ICT)</th>
                <th className="py-2.5 px-4">Format</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-900/50">
                  <td className="py-2 px-4 tabular-nums">{c.id}</td>
                  <td className="py-2 px-4">
                    <Link href={`/admin/contests/${c.id}`} className="hover:underline font-medium">
                      {c.name ?? "(unnamed)"}
                    </Link>
                  </td>
                  <td className="py-2 px-4 text-zinc-400 whitespace-nowrap">{fmt(c.time_start)}</td>
                  <td className="py-2 px-4 text-zinc-400 whitespace-nowrap">{fmt(c.time_end)}</td>
                  <td className="py-2 px-4 uppercase">{c.format}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}