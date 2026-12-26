'use client'
import { useMemo, useState } from 'react'
import { Product } from '@/lib/supabase'
import { fromPrice } from '@/lib/wholesale'
import { plural, splitName } from '@/lib/utils'
import { useT } from '@/lib/i18n/client'
import OptProductGrid from './OptProductGrid'

type Sort = 'default' | 'new' | 'cheap' | 'expensive'

// Каталог раздела: фильтр по типу и цвету, количество моделей, сортировка.
export default function CatalogView({ products, sectionLabel }: { products: Product[]; sectionLabel: string }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<string | null>(null)
  const [color, setColor] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('default')

  const types = useMemo(() => {
    const n = new Map<string, number>()
    for (const p of products) { const k = splitName(p.name).title; n.set(k, (n.get(k) || 0) + 1) }
    // Тип полезен, только когда модели действительно группируются по названию
    return n.size > 1 && n.size < products.length ? Array.from(n).sort((a, b) => b[1] - a[1]) : []
  }, [products])

  const colors = useMemo(() => {
    const m = new Map<string, { hex: string; n: number }>()
    for (const p of products) for (const c of p.product_colors || []) {
      const was = m.get(c.name)
      m.set(c.name, { hex: was?.hex || c.hex, n: (was?.n || 0) + 1 })
    }
    return m.size > 1 ? Array.from(m).sort((a, b) => b[1].n - a[1].n) : []
  }, [products])

  const hasPrices = products.some(p => fromPrice(p) > 0)

  const shown = useMemo(() => {
    const list = products.filter(p =>
      (!type || splitName(p.name).title === type) &&
      (!color || (p.product_colors || []).some(c => c.name === color)))
    // Модели без цены всегда в конце списка
    const price = (p: Product, empty: number) => fromPrice(p) || empty
    if (sort === 'new') list.sort((a, b) => Number(b.is_new) - Number(a.is_new) || b.created_at.localeCompare(a.created_at))
    if (sort === 'cheap') list.sort((a, b) => price(a, 1e12) - price(b, 1e12))
    if (sort === 'expensive') list.sort((a, b) => price(b, 0) - price(a, 0))
    return list
  }, [products, type, color, sort])

  if (products.length === 0) return <OptProductGrid products={products} sectionLabel={sectionLabel} />

  const active = Number(!!type) + Number(!!color)
  return (
    <>
      <div className="toolbar">
        {types.length + colors.length > 0
          ? <button type="button" className="filter-btn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{t('Фильтр')}{active ? ` (${active})` : ''} {open ? '−' : '+'}</button>
          : <span />}
        <span className="toolbar-count" aria-live="polite">{t(plural(shown.length, '{n} модель', '{n} модели', '{n} моделей'), { n: shown.length })}</span>
        <label className="toolbar-sort">
          <span>{t('Сортировка')}</span>
          <select value={sort} onChange={e => setSort(e.target.value as Sort)}>
            <option value="default">{t('По умолчанию')}</option>
            <option value="new">{t('Сначала новинки')}</option>
            {hasPrices && <option value="cheap">{t('Сначала дешевле')}</option>}
            {hasPrices && <option value="expensive">{t('Сначала дороже')}</option>}
          </select>
        </label>
      </div>

      {open && (
        <div className="filters">
          {types.length > 0 && (
            <div>
              <h3>{t('Модель')}</h3>
              <div className="opt-chips">
                {types.map(([name]) => <button key={name} type="button" aria-pressed={type === name} onClick={() => setType(type === name ? null : name)} className={`opt-chip ${type === name ? 'on' : ''}`}>{name}</button>)}
              </div>
            </div>
          )}
          {colors.length > 0 && (
            <div>
              <h3>{t('Цвет')}</h3>
              <div className="opt-chips">
                {colors.map(([name, c]) => <button key={name} type="button" aria-pressed={color === name} onClick={() => setColor(color === name ? null : name)} className={`opt-chip ${color === name ? 'on' : ''}`}><span className="dot" style={{ background: c.hex }} />{name}</button>)}
              </div>
            </div>
          )}
          {active > 0 && <button type="button" className="text-link" style={{ justifySelf: 'start' }} onClick={() => { setType(null); setColor(null) }}>{t('Сбросить')}</button>}
        </div>
      )}

      {shown.length > 0
        ? <OptProductGrid products={shown} sectionLabel={sectionLabel} preferColor={color} />
        : <p style={{ textAlign: 'center', padding: '60px 0', color: 'var(--ink-soft)' }}>{t('Ничего не найдено')}. {t('Попробуйте изменить фильтры')}.</p>}
    </>
  )
}
