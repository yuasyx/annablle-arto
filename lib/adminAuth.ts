import { createHash, createHmac, timingSafeEqual } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'

// Вход в админку: после верного пароля сервер ставит подписанную httpOnly-cookie,
// и каждый запрос к /api/admin/* проверяет её здесь. Только для серверного кода.
export const ADMIN_COOKIE = 'pp_admin'
export const ADMIN_SESSION_SECONDS = 12 * 60 * 60

const digest = (s: string) => createHash('sha256').update(s).digest()

/** Пароль админки. Запасного пароля нет: пока ADMIN_PASSWORD не задан, вход закрыт. */
export const adminConfigured = () => !!process.env.ADMIN_PASSWORD

export function checkPassword(password: unknown): boolean {
  if (!adminConfigured() || typeof password !== 'string') return false
  return timingSafeEqual(digest(password), digest(process.env.ADMIN_PASSWORD!))
}

// Пароль входит в ключ подписи: после смены пароля старые сессии перестают действовать
const sign = (expires: string) =>
  createHmac('sha256', `${process.env.SUPABASE_SERVICE_ROLE_KEY}:${process.env.ADMIN_PASSWORD}`)
    .update(`admin:${expires}`).digest('hex')

export function createSession(): string {
  const expires = String(Date.now() + ADMIN_SESSION_SECONDS * 1000)
  return `${expires}.${sign(expires)}`
}

export function isAdmin(req: NextRequest): boolean {
  if (!adminConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return false
  const [expires, mac] = (req.cookies.get(ADMIN_COOKIE)?.value || '').split('.')
  if (!expires || !mac || !(Number(expires) > Date.now())) return false
  return timingSafeEqual(digest(mac), digest(sign(expires)))
}

/** Возвращает ответ 401, если запрос не из админки, иначе null. */
export const requireAdmin = (req: NextRequest) =>
  isAdmin(req) ? null : NextResponse.json({ error: 'Войдите в админку заново' }, { status: 401 })
