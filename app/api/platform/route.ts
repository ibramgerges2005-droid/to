import { NextResponse } from 'next/server'

const TABLE = 'platform_state'
const ROW_ID = 'main'

function getConfig() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim()
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim()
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
      const errText = await res.text()
      return NextResponse.json({ configured: true, data: null, status: res.status, error: errText }, { status: 200 })
    }
    const rows = (await res.json()) as Array<{ data: unknown }>
    return NextResponse.json({ configured: true, data: rows[0]?.data ?? null })
  } catch (e) {
    return NextResponse.json({ configured: true, data: null, error: String(e) })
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
    const errText = res.ok ? '' : await res.text()
    return NextResponse.json({ configured: true, ok: res.ok, status: res.status, error: errText })
  } catch (e) {
    return NextResponse.json({ configured: true, ok: false, error: String(e) })
  }
}
