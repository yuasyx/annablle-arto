// Загрузка витрины для страниц разделов (серверная часть).
// На сайте показываются только категории разделов «Трусики» и «Тапки» —
// старый ассортимент белья в базе остаётся, но на витрину не попадает.
import { supabase, Product, Category } from './supabase'
import { SECTION_KEYS, SectionKey } from './wholesale'

export const PRODUCT_SELECT = '*, categories(*), product_variants(*), product_colors(*)'

export async function loadStoreCategories(): Promise<Category[]> {
  const { data } = await supabase
    .from('categories')
    .select('*')
    .in('section', SECTION_KEYS)
    .order('name')
  return (data || []) as Category[]
}

/** Товары раздела (или всех разделов, если section не задан). Фото не обязательны. */
export async function loadProducts(opts: { section?: SectionKey; categoryId?: string; limit?: number } = {}): Promise<Product[]> {
  const cats = await loadStoreCategories()
  const ids = cats
    .filter(c => !opts.section || c.section === opts.section)
    .filter(c => !opts.categoryId || c.id === opts.categoryId)
    .map(c => c.id)
  if (ids.length === 0) return []
  let q = supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .in('category_id', ids)
    .eq('in_stock', true)
    .eq('is_hidden', false)
    .order('name', { ascending: true })
    .order('sort_order', { referencedTable: 'product_colors', ascending: true }) as any
  if (opts.limit) q = q.limit(opts.limit)
  const { data } = await q
  return (data || []) as Product[]
}

/** Принадлежит ли товар одному из разделов сайта. */
export function isStoreProduct(p: Product | null | undefined): boolean {
  const section = (p?.categories as Category | undefined)?.section
  return !!section && (SECTION_KEYS as string[]).includes(section)
}
