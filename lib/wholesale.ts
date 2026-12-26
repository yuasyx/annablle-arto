// Настройки оптового магазина POD PLATIEM: разделы, режим продаж и расчёт цен.
// Этот файл используется и на сайте (корзина), и на сервере (/api/orders),
// поэтому цена заявки всегда считается по одним правилам.

// ─── Разделы сайта ────────────────────────────────────────────────────────
// key совпадает с колонкой categories.section в Supabase.
export type SectionKey = 'trusiki' | 'odezhda' | 'tapki'

// hidden: раздел не виден покупателям (товары и категории остаются в админке)
// inStock: на карточках раздела стоит пометка «В наличии»; без неё о наличии ничего не пишем
type Section = { key: SectionKey; label: string; href: string; tagline: string; hidden?: boolean; inStock?: boolean }
export const ALL_SECTIONS: Section[] = [
  { key: 'trusiki', label: 'Трусики', href: '/trusiki', tagline: 'женские трусики оптом', inStock: true },
  { key: 'odezhda', label: 'Майки, домашняя одежда', href: '/odezhda', tagline: 'майки, футболки, боди, пижамы оптом' },
  { key: 'tapki', label: 'Тапки', href: '/tapki', tagline: 'домашние тапочки оптом', hidden: true },
]
export const SECTIONS = ALL_SECTIONS.filter(s => !s.hidden)
export const SECTION_KEYS = SECTIONS.map(s => s.key)
export const sectionByKey = (k: string | null | undefined) => SECTIONS.find(s => s.key === k) || null
export const showInStock = (p: { categories?: unknown }) => !!sectionByKey((p.categories as { section?: string } | undefined)?.section)?.inStock

// ─── Режим продаж ─────────────────────────────────────────────────────────
// 'wholesale' — только опт (сейчас): розничная цена скрыта, есть минимальный заказ.
// 'both'      — опт и розница: показываются все ступени, минимального заказа нет.
// 'retail'    — только розница.
export type SalesMode = 'wholesale' | 'both' | 'retail'
export const SALES_MODE: SalesMode = 'wholesale'

// Минимальный заказ одной модели (штук, размеры можно смешивать).
// У товара можно задать свой минимум в админке (колонка products.min_qty).
export const DEFAULT_MIN_QTY = 10

// Ступени цен. Ступень действует, когда в заявке набрано столько штук ОДНОЙ модели
// (все размеры и цвета этой модели вместе).
export const TIER_STEPS = [
  { key: 'retail', min: 1, label: 'Розница', field: 'price' },
  { key: 'opt10', min: 10, label: 'от 10 шт', field: 'price_10' },
  { key: 'opt20', min: 20, label: 'от 20 шт', field: 'price_20' },
] as const

// ─── Контакты для заявок ──────────────────────────────────────────────────
export const MANAGER_WHATSAPP = '77054857133' // номер без +, как в ссылке wa.me
export const MANAGER_WHATSAPP_PRETTY = '+7 705 485 71 33'
export const whatsappLink = (text?: string) =>
  `https://wa.me/${MANAGER_WHATSAPP}${text ? `?text=${encodeURIComponent(text)}` : ''}`

// ─── Расчёт цен ───────────────────────────────────────────────────────────
export type PricedProduct = {
  price: number
  price_10?: number | null
  price_20?: number | null
  min_qty?: number | null
}

export type Tier = { key: string; min: number; label: string; price: number }

const valid = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0

/** Ступени цен товара, которые видит покупатель в текущем режиме. */
export function productTiers(p: PricedProduct): Tier[] {
  const all: Tier[] = []
  const retail = valid(p.price) ? p.price : null
  // Оптовая цена «от 10» по умолчанию равна розничной, если её не заполнили.
  const opt10 = valid(p.price_10) ? p.price_10 : retail
  const opt20 = valid(p.price_20) ? p.price_20 : null
  if (retail != null) all.push({ key: 'retail', min: 1, label: TIER_STEPS[0].label, price: retail })
  if (opt10 != null) all.push({ key: 'opt10', min: 10, label: TIER_STEPS[1].label, price: opt10 })
  if (opt20 != null) all.push({ key: 'opt20', min: 20, label: TIER_STEPS[2].label, price: opt20 })

  if (SALES_MODE === 'retail') return all.filter(t => t.key === 'retail')
  if (SALES_MODE === 'wholesale') {
    const min = minQty(p)
    const opt = all.filter(t => t.key !== 'retail')
    if (opt.length === 0) return []
    // Первая ступень начинается с минимального заказа и берёт лучшую цену, доступную при нём
    const reached = opt.filter(t => t.min <= min)
    const start = reached.length ? reached[reached.length - 1] : opt[0]
    const rest = opt.filter(t => t.min > Math.max(min, start.min))
    return [{ ...start, min: Math.max(min, start.min), label: `от ${Math.max(min, start.min)} шт` }, ...rest]
  }
  return all
}

/** Минимальный заказ одной модели. */
export function minQty(p: PricedProduct): number {
  if (SALES_MODE !== 'wholesale') return 1
  return valid(p.min_qty) ? Math.round(p.min_qty) : DEFAULT_MIN_QTY
}

/** Цена за штуку при заданном количестве одной модели. */
export function unitPrice(p: PricedProduct, qty: number): number {
  const tiers = productTiers(p)
  if (tiers.length === 0) return 0
  let price = tiers[0].price
  for (const t of tiers) if (qty >= t.min) price = t.price
  return price
}

/** Самая низкая цена товара — для подписи «от … ₸» в каталоге. */
export function fromPrice(p: PricedProduct): number {
  const tiers = productTiers(p)
  return tiers.length ? Math.min(...tiers.map(t => t.price)) : 0
}

// ─── Расчёт заявки ────────────────────────────────────────────────────────
export type LineInput<P extends PricedProduct & { id: string }> = { product: P; size: string; color: string | null; qty: number }

export type PricedLine<P extends PricedProduct & { id: string }> = LineInput<P> & {
  unit: number      // цена за штуку с учётом ступени
  total: number     // unit * qty
  modelQty: number  // сколько штук этой модели в заявке всего
  minQty: number
  belowMin: boolean // модели набрано меньше минимума
}

export function priceLines<P extends PricedProduct & { id: string }>(items: LineInput<P>[]) {
  const perModel = new Map<string, number>()
  for (const i of items) perModel.set(i.product.id, (perModel.get(i.product.id) || 0) + i.qty)
  const lines: PricedLine<P>[] = items.map(i => {
    const modelQty = perModel.get(i.product.id) || 0
    const unit = unitPrice(i.product, modelQty)
    const min = minQty(i.product)
    return { ...i, unit, total: unit * i.qty, modelQty, minQty: min, belowMin: modelQty < min }
  })
  const total = lines.reduce((s, l) => s + l.total, 0)
  const pieces = lines.reduce((s, l) => s + l.qty, 0)
  return { lines, total, pieces, hasBelowMin: lines.some(l => l.belowMin) }
}

// Размер для товаров без размерной сетки
export const ONE_SIZE = 'Единый'
