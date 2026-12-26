import { NextRequest, NextResponse } from 'next/server'
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, adminConfigured, checkPassword, createSession } from '@/lib/adminAuth'

export async function POST(req: NextRequest) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: 'Пароль админки не задан: добавьте ADMIN_PASSWORD в настройках Vercel' }, { status: 503 })
  }
  const body = await req.json().catch(() => null)
  if (!checkPassword(body?.password)) {
    await new Promise(r => setTimeout(r, 700)) // замедляем подбор пароля
    return NextResponse.json({ error: 'Неверный пароль' }, { status: 401 })
  }
  const res = NextResponse.json({ ok: true })
  res.cookies.set(ADMIN_COOKIE, createSession(), {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production',
    path: '/api/admin', maxAge: ADMIN_SESSION_SECONDS,
  })
  return res
}
