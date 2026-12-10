import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { priceLines, SECTION_KEYS } from '@/lib/wholesale'

// Оптовая заявка. Цены и минимальный заказ пересчитываются здесь по данным из базы,
// а не берутся из браузера.
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = str(body.customer_name, 120)
    const phone = str(body.customer_phone, 30)
    const company = str(body.company, 200)
    const country = str(body.country, 50) || 'Казахстан'
    const city = str(body.city, 100)
    const notes = str(body.notes, 1000)
    if (!name || !phone || !city) return NextResponse.json({ error: 'Заполните имя, телефон и город' }, { status: 400 })
    if (phone.replace(/\D/g, '').length < 7) return NextResponse.json({ error: 'Проверьте номер телефона' }, { status: 400 })

    const raw: any[] = Array.isArray(body.items) ? body.items.slice(0, 200) : []
    const wanted = raw
      .map(i => ({ product_id: str(i?.product_id, 64), size: str(i?.size, 40), color: str(i?.color, 80) || null, qty: Math.floor(Number(i?.qty)) }))
      .filter(i => i.product_id && i.size && i.qty > 0 && i.qty <= 100000)
    if (wanted.length === 0) return NextResponse.json({ error: 'Заявка пустая' }, { status: 400 })

    const ids = Array.from(new Set(wanted.map(i => i.product_id)))
    const { data: products, error: pErr } = await supabaseAdmin
      .from('products')
      .select('id, name, price, price_10, price_20, min_qty, is_hidden, in_stock, categories(section)')
      .in('id', ids)
    if (pErr) throw pErr

    const byId = new Map((products || []).map((p: any) => [p.id, p]))
    const items = wanted.map(i => ({ product: byId.get(i.product_id), size: i.size, color: i.color, qty: i.qty }))
    if (items.some(i => !i.product || i.product.is_hidden || !i.product.in_stock || !SECTION_KEYS.includes(i.product.categories?.section))) {
      return NextResponse.json({ error: 'Некоторые товары больше недоступны. Обновите страницу.' }, { status: 400 })
    }

    const priced = priceLines(items as any)
    if (priced.hasBelowMin) return NextResponse.json({ error: 'Не набран минимальный заказ по одной из моделей' }, { status: 400 })

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        status: 'pending',
        customer_name: name,
        customer_phone: phone,
        city: country === 'Казахстан' ? city : `${city}, ${country}`,
        address: company ? `Компания: ${company}` : '—',
        delivery_method: 'manager',
        payment_method: 'manual',
        total_amount: priced.total,
        notes: ['ОПТ', notes].filter(Boolean).join(' · '),
      })
      .select()
      .single()
    if (orderError) throw orderError

    const { error: itemsError } = await supabaseAdmin.from('order_items').insert(
      priced.lines.map(l => ({
        order_id: order.id,
        product_id: (l.product as any).id,
        product_name: (l.product as any).name,
        size: l.size,
        color: l.color,
        qty: l.qty,
        price: l.unit,
      }))
    )
    if (itemsError) throw itemsError

    return NextResponse.json({ success: true, order_id: order.id, order_number: order.order_number, total_amount: priced.total })
  } catch (error) {
    console.error('Order error:', error)
    return NextResponse.json({ error: 'Ошибка создания заявки' }, { status: 500 })
  }
}
