import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartItem, Product } from './supabase'
import { priceLines } from './wholesale'

// Корзина-заявка. Цена позиции не хранится: она считается по ступеням опта
// (lib/wholesale.ts) от общего количества штук одной модели.
type CartStore = {
  items: CartItem[]
  addItem: (product: Product, size: string, color: string | null, qty?: number) => void
  removeItem: (productId: string, size: string, color?: string | null) => void
  updateQty: (productId: string, size: string, qty: number, color?: string | null) => void
  clearCart: () => void
  totalItems: () => number
  totalPrice: () => number
}

const same = (i: CartItem, id: string, size: string, color?: string | null) =>
  i.product.id === id && i.size === size && (color === undefined || (i.color || null) === (color || null))

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, size, color, qty = 1) => {
        if (qty <= 0) return
        const items = get().items
        const existing = items.find(i => same(i, product.id, size, color))
        if (existing) {
          set({ items: items.map(i => (same(i, product.id, size, color) ? { ...i, product, qty: i.qty + qty } : i)) })
        } else {
          set({ items: [...items, { product, size, color, qty }] })
        }
      },

      removeItem: (productId, size, color) => {
        set({ items: get().items.filter(i => !same(i, productId, size, color)) })
      },

      updateQty: (productId, size, qty, color) => {
        if (qty <= 0) {
          get().removeItem(productId, size, color)
          return
        }
        set({ items: get().items.map(i => (same(i, productId, size, color) ? { ...i, qty } : i)) })
      },

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),

      totalPrice: () => priceLines(get().items).total,
    }),
    {
      // Новое имя: старые корзины с бельём не переезжают в оптовую заявку
      name: 'podplatiem-opt-cart',
    }
  )
)
