"use client";

import { useEffect, useState } from "react";
import { adminRpc } from "@/lib/admin/api";

type Row = {
  id: number;
  at: string;
  actor: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
};

export default function AuditPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    adminRpc<Row[]>("admin_list_audit", { p_limit: 200 })
      .then(setRows)
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Audit log</h1>
      {err && <p className="text-sm text-red-400">{err} (Owner only)</p>}
      {!rows && !err && <p className="text-sm text-zinc-400">Loading...</p>}
      {rows && (
        <div className="bg-[#111111] border border-zinc-800 rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
                <th className="py-2.5 px-4">When</th>
                <th className="py-2.5 px-4">Who</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 px-4 text-zinc-400 whitespace-nowrap">
                    {new Date(r.at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                  </td>
                  <td className="py-2 px-4">{r.actor ?? "?"}</td>
                  <td className="py-2 px-4">{r.action}</td>
                  <td className="py-2 px-4 text-zinc-300">
                    {r.target_type} #{r.target_id}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={4} className="py-6 px-4 text-zinc-400">No entries yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
