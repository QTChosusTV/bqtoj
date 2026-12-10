import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabaseClient'

/** Calls a Postgres function with the logged-in user's own JWT.
 *  The database decides whether the call is allowed; this is just plumbing. */
export async function adminRpc<T = unknown>(
  fn: string,
  args: Record<string, unknown> = {}
): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) {
    throw new Error(error.code === '42501' ? 'Not allowed (permission denied).' : error.message)
  }
  return data as T
}

/** '' | 'Admin' | 'Owner' (null while loading). Used only to hide buttons; never for security. */
export function useMyRole() {
  const [role, setRole] = useState<string | null>(null)
  useEffect(() => {
    adminRpc<string>('admin_my_role')
      .then((r) => setRole(r ?? ''))
      .catch(() => setRole(''))
  }, [])
  return role
}

export function slugify(s: string) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

/** ISO string -> value for <input type="datetime-local"> in the browser's timezone */
export function toLocalInput(iso: string | null | undefined) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** datetime-local value -> ISO string (UTC) */
export function fromLocalInput(v: string) {
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}
