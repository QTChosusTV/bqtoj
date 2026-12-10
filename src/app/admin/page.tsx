"use client";

import Link from "next/link";

const CARDS = [
  { href: "/admin/contests", title: "Contests", text: "Create, edit and delete contests." },
  { href: "/admin/posts", title: "Posts", text: "Write and manage blog posts." },
  { href: "/admin/problems", title: "Problems", text: "Create and edit problem statements." },
];

export default function AdminHome() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Admin panel</h1>
      <p className="text-sm text-zinc-400 mb-6">
        All changes are checked by the database and recorded in the audit log.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {CARDS.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="block bg-[#111111] border border-zinc-800 hover:border-zinc-600 rounded-lg p-5"
          >
            <h2 className="font-semibold text-zinc-100">{c.title}</h2>
            <p className="mt-1 text-sm text-zinc-400">{c.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
