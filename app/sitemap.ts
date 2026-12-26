import type { MetadataRoute } from 'next'
import { loadProducts } from '@/lib/storefront'
import { SECTIONS } from '@/lib/wholesale'

const BASE = 'https://podplatiem.com'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ['', ...SECTIONS.map(s => s.href), '/contacts', '/delivery', '/offer', '/privacy', '/returns']
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = staticPages.map((p) => ({
    url: BASE + p,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: p === '' ? 1 : SECTIONS.some(s => s.href === p) ? 0.9 : 0.5,
  }))

  let productEntries: MetadataRoute.Sitemap = []
  try {
    const products = await loadProducts()
    productEntries = products.map((p: any) => ({
      url: BASE + '/product/' + p.slug,
      lastModified: p.created_at ? new Date(p.created_at) : now,
      changeFrequency: 'weekly',
      priority: 0.6,
    }))
  } catch (e) {
    productEntries = []
  }

  return [...staticEntries, ...productEntries]
}
