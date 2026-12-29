import { NextRequest, NextResponse } from "next/server"

// Сайт закрыт для посетителей: true — все видят заглушку, false — сайт открыт как обычно.
const SITE_CLOSED = true

// Доступ по личной ссылке /?access=КОД: код запоминается в браузере, и сайт открывается целиком.
// Здесь лежит только sha256 кода, сам код в репозиторий не кладём.
const ACCESS_SHA256 = "d8f28026ac1a888a98bbd84797e69f7a167b20fcfeb102737e668dddc8144c80"
const ACCESS_COOKIE = "pp_view"
const ACCESS_SECONDS = 180 * 24 * 60 * 60

// Работают всегда: админка и подтверждение оплаты от Robokassa
const ALWAYS_OPEN = ["/admin", "/api/admin", "/api/admin-auth", "/api/payment/robokassa/result"]

const PAGE = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Сайт временно закрыт</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff;color:#1d1b19;font-family:Montserrat,-apple-system,"Segoe UI",sans-serif;text-align:center}
main{padding:24px}h1{margin:0;font-size:20px;font-weight:500;letter-spacing:.08em}p{margin:14px 0 0;font-size:14px;color:#6d6761}</style></head>
<body><main><h1>Сайт временно закрыт</h1><p>Пожалуйста, загляните позже.</p></main></body></html>`

async function validCode(code: string | null | undefined) {
  if (!code) return false
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code))
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("") === ACCESS_SHA256
}

export async function middleware(req: NextRequest) {
  const url = req.nextUrl
  const code = url.searchParams.get("access")

  // Ссылка с кодом не ломается и после открытия сайта: просто ведёт на чистый адрес
  if (code !== null) {
    const clean = url.clone()
    clean.searchParams.delete("access")
    const res = NextResponse.redirect(clean)
    res.headers.set("Cache-Control", "no-store")
    if (await validCode(code)) {
      res.cookies.set(ACCESS_COOKIE, code, {
        httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
        path: "/", maxAge: ACCESS_SECONDS,
      })
    }
    return res
  }

  if (!SITE_CLOSED) return NextResponse.next()
  if (ALWAYS_OPEN.some(p => url.pathname === p || url.pathname.startsWith(p + "/"))) return NextResponse.next()
  if (await validCode(req.cookies.get(ACCESS_COOKIE)?.value)) return NextResponse.next()

  // 503 говорит поисковикам, что это временно
  return new NextResponse(PAGE, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "86400" },
  })
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|robots.txt).*)"],
}
