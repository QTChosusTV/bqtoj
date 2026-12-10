"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/utils/supabaseClient";
import { useMyRole } from "@/lib/admin/api";

// UX gate only. Every write is enforced inside Postgres (admin_* functions),
// so bypassing this layout in devtools gets an attacker nothing.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const role = useMyRole();

  useEffect(() => {
    async function verifyRole() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return setAuthorized(false);
      const { data, error } = await supabase.rpc("is_admin_or_owner");
      setAuthorized(!error && !!data);
    }
    verifyRole();
  }, []);

  if (authorized === null) return null;
  if (!authorized) notFound();

  return (
    <div className="max-w-6xl mx-auto px-5 py-6 text-zinc-100">
      <nav className="flex flex-wrap items-center gap-4 text-sm mb-6 border-b border-zinc-800 pb-3">
        <Link href="/admin" className="font-semibold text-zinc-100">Admin</Link>
        <Link href="/admin/contests" className="text-zinc-400 hover:text-zinc-100">Contests</Link>
        <Link href="/admin/posts" className="text-zinc-400 hover:text-zinc-100">Posts</Link>
        <Link href="/admin/problems" className="text-zinc-400 hover:text-zinc-100">Problems</Link>
        {role === "Owner" && (
          <Link href="/admin/audit" className="text-zinc-400 hover:text-zinc-100">Audit log</Link>
        )}
        <span className="ml-auto text-xs text-zinc-500">{role}</span>
      </nav>
      {children}
    </div>
  );
}
