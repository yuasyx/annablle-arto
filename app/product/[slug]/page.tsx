export const revalidate = 0  // всегда свежие данные: правки из админки видны сразу
import { supabase } from '@/lib/supabase'
import Header from '@/components/store/Header'
import Footer from '@/components/store/Footer'
import OptProductDetail from '@/components/store/OptProductDetail'
import { notFound } from 'next/navigation'
import { PRODUCT_SELECT, isStoreProduct, loadProducts } from '@/lib/storefront'

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const { data: product } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('slug', params.slug)
    .order('sort_order', { referencedTable: 'product_colors', ascending: true })
    .single()

  // Старый ассортимент (бельё) и скрытые товары на сайте не открываются
  if (!product || product.is_hidden || !isStoreProduct(product)) notFound()

  const section = (product.categories as any)?.section
  const related = (await loadProducts({ section, limit: 7 })).filter(p => p.id !== product.id).slice(0, 6)

  return (
    <main>
      <Header section={section} />
      <OptProductDetail product={product} related={related} />
      <Footer />
    </main>
  )
}
