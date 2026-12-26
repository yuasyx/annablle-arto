import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/adminAuth'

// Создание, изменение и удаление товаров. В базу пишет только сервер.
const FIELDS = ['name', 'slug', 'description', 'price', 'price_old', 'price_10', 'price_20', 'min_qty',
  'category_id', 'is_new', 'is_featured', 'in_stock', 'is_hidden', 'images']

type ColorInput = { name: string; hex: string; images: string[]; sizes: string[] }
const fail = (error: string, status = 500) => NextResponse.json({ error }, { status })
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter(s => typeof s === 'string' && s) : [])

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req)
  if (denied) return denied
  const body = await req.json().catch(() => null)
  const product: Record<string, unknown> = {}
  for (const f of FIELDS) if (body?.product?.[f] !== undefined) product[f] = body.product[f]
  const colors: ColorInput[] = (Array.isArray(body?.colors) ? body.colors : [])
    .filter((c: any) => typeof c?.name === 'string' && c.name)
    .map((c: any) => ({ name: c.name, hex: String(c.hex || '#3a2828'), images: strings(c.images), sizes: strings(c.sizes) }))
  if (!product.name || colors.length === 0) return fail('Заполните название и хотя бы один цвет', 400)

  let productId: string
  if (body.id) {
    productId = String(body.id)
    const { data, error } = await supabaseAdmin.from('products').update(product).eq('id', productId).select('id')
    if (error) return fail('Ошибка сохранения товара: ' + error.message)
    if (!data?.length) return fail('Товар не найден', 404)
    for (const table of ['product_colors', 'product_variants']) {
      const { error: delErr } = await supabaseAdmin.from(table).delete().eq('product_id', productId)
      if (delErr) return fail('Ошибка обновления цветов: ' + delErr.message)
    }
  } else {
    const { data, error } = await supabaseAdmin.from('products').insert(product).select('id').single()
    if (error || !data) return fail('Ошибка создания товара: ' + (error?.message || ''))
    productId = data.id
  }

  const { error: colorErr } = await supabaseAdmin.from('product_colors').insert(
    colors.map((c, i) => ({ product_id: productId, name: c.name, hex: c.hex, images: c.images, sort_order: i })))
  if (colorErr) return fail('Ошибка сохранения цветов: ' + colorErr.message)

  // Варианты (размер + цвет) нужны карточке товара и фильтрам
  const variants = colors.flatMap(c => c.sizes.map(size => ({ product_id: productId, size, color: c.name })))
  if (variants.length > 0) {
    const { error: varErr } = await supabaseAdmin.from('product_variants').insert(variants)
    if (varErr) return fail('Ошибка сохранения размеров: ' + varErr.message)
  }
  return NextResponse.json({ id: productId })
}

export async function DELETE(req: NextRequest) {
  const denied = requireAdmin(req)
  if (denied) return denied
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return fail('Не указан товар', 400)
  for (const [table, column] of [['product_colors', 'product_id'], ['product_variants', 'product_id'], ['products', 'id']]) {
    const { error } = await supabaseAdmin.from(table).delete().eq(column, id)
    if (error) return fail('Ошибка удаления: ' + error.message)
  }
  return NextResponse.json({ success: true })
}
