import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductDetail } from '@/components/ProductDetail'
import { JsonLd } from '@/components/ui'
import { isStockPhoto, vnd } from '@/lib/format'
import { productLd } from '@/lib/seo'
import { getProducts } from '@/lib/server-products'
import { envConfig } from '@/lib/supabase'

type P = { params: Promise<{ id: string }> }
const find = async (params: P['params']) => { const { id } = await params; return { id, p: (await getProducts()).find((x) => x.id === id) } }

export async function generateStaticParams() { return (await getProducts()).map((p) => ({ id: p.id })) }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id, p } = await find(params)
  if (!p) return { title: 'Chi tiết máy', robots: { index: false } }
  return {
    title: `${p.name} ${p.model} cũ, ${vnd(p.price)}`,
    description: `${p.name} ${p.model} đã qua sử dụng, mới ${p.grade}%. ${p.summary}. Bảo hành ${p.warranty}. Vương Bách CCTV, TP.HCM.`,
    alternates: { canonical: `/san-pham/${id}` },
    openGraph: { images: p.images.slice(0, 1) },
    // Máy mẫu dùng ảnh minh họa: không cho Google lập chỉ mục để tránh quảng cáo hàng không có thật
    ...(isStockPhoto(p.images[0]) && { robots: { index: false } }),
  }
}
export default async function Page({ params }: P) {
  const { id, p } = await find(params)
  if (!p && envConfig()) notFound()
  return <>{p && <JsonLd data={productLd(p)} />}<ProductDetail id={id} /></>
}
