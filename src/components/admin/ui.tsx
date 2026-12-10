'use client'

import { useState } from 'react'
import MarkdownRenderer from '@/components/renderer/MarkdownRenderer'

export const inputCls =
  'w-full px-3 py-2 text-sm rounded-md bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400'

export const primaryBtn =
  'px-4 py-2 text-sm font-medium rounded-md bg-zinc-100 text-zinc-950 hover:bg-zinc-200 disabled:opacity-50 cursor-pointer'

export const dangerBtn =
  'px-4 py-2 text-sm font-medium rounded-md border border-red-900 bg-red-950/40 text-red-300 hover:bg-red-950 disabled:opacity-50 cursor-pointer'

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-200 mb-1.5">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-zinc-400">{hint}</p>}
    </div>
  )
}

export function Notice({ msg }: { msg: { type: 'error' | 'success'; text: string } | null }) {
  if (!msg) return null
  return (
    <p
      role="status"
      className={`text-sm ${msg.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}
    >
      {msg.text}
    </p>
  )
}

/** Textarea with a Write / Preview toggle that uses the site's real renderer. */
export function MarkdownField({
  value,
  onChange,
  rows = 12,
  maxLength,
}: {
  value: string
  onChange: (v: string) => void
  rows?: number
  maxLength?: number
}) {
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const tabCls = (on: boolean) =>
    `px-2.5 py-1 text-xs cursor-pointer ${
      on ? 'bg-zinc-800 text-zinc-100 font-medium' : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
    }`

  return (
    <div>
      <div className="flex justify-end mb-1.5">
        <div className="inline-flex rounded-md border border-zinc-700 overflow-hidden">
          <button type="button" onClick={() => setTab('write')} className={tabCls(tab === 'write')}>
            Write
          </button>
          <button
            type="button"
            onClick={() => setTab('preview')}
            className={`${tabCls(tab === 'preview')} border-l border-zinc-700`}
          >
            Preview
          </button>
        </div>
      </div>
      {tab === 'write' ? (
        <textarea
          rows={rows}
          value={value}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className={`${inputCls} font-mono`}
        />
      ) : (
        <div className="min-h-[200px] p-3 rounded-md bg-zinc-950 border border-zinc-800 text-sm">
          {value.trim() ? (
            <MarkdownRenderer content={value} />
          ) : (
            <p className="text-zinc-500">Nothing to preview yet.</p>
          )}
        </div>
      )}
    </div>
  )
}
