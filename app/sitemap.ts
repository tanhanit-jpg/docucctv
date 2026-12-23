import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/data/company'
import { POSTS } from '@/data/posts'
import { isStockPhoto } from '@/lib/format'
import { getProducts } from '@/lib/server-products'
export const revalidate = 3600
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const real = (await getProducts()).filter((p) => !isStockPhoto(p.images[0]))
  return ['', '/thu-mua', '/bai-viet', ...real.map((p) => '/san-pham/' + p.id), ...POSTS.map((p) => '/bai-viet/' + p.slug)].map((u) => ({ url: SITE_URL + u }))
}
