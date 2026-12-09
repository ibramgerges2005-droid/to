import { NextResponse } from 'next/server'

const TABLE = 'platform_state'
const ROW_ID = 'main'

function getConfig() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return { url: url.replace(/\/+$/, ''), key }
}

export async function GET() {
  const cfg = getConfig()
  if (!cfg) {
    return NextResponse.json({ configured: false, data: null })
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${TABLE}?id=eq.${ROW_ID}&select=data`, {
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
      },
      cache: 'no-store',
    })
    if (!res.ok) {
      return NextResponse.json({ configured: true, data: null, error: res.statusText }, { status: 200 })
    }
    const rows = (await res.json()) as Array<{ data: unknown }>
    return NextResponse.json({ configured: true, data: rows[0]?.data ?? null })
  } catch {
    return NextResponse.json({ configured: true, data: null })
  }
}

export async function POST(req: Request) {
  const cfg = getConfig()
  if (!cfg) {
    return NextResponse.json({ configured: false, ok: false })
  }
  try {
    const body = await req.json()
    const res = await fetch(`${cfg.url}/rest/v1/${TABLE}`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: ROW_ID,
        data: body,
        updated_at: new Date().toISOString(),
      }),
    })
    return NextResponse.json({ configured: true, ok: res.ok })
  } catch {
    return NextResponse.json({ configured: true, ok: false })
  }
}
