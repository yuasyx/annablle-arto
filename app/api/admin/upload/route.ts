import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/adminAuth'

// Одноразовая ссылка на загрузку фото: файл идёт из браузера прямо в Supabase,
// но разрешение на каждый файл выдаёт сервер.
const BUCKET = 'product-images'
const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif']

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req)
  if (denied) return denied
  const body = await req.json().catch(() => null)
  const ext = String(body?.ext || '').toLowerCase()
  if (!EXTENSIONS.includes(ext)) return NextResponse.json({ error: 'Поддерживаются фото JPG, PNG, WEBP, GIF и AVIF' }, { status: 400 })

  const path = `products/${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`
  const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(path)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({
    bucket: BUCKET, path, token: data.token,
    publicUrl: supabaseAdmin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl,
  })
}
