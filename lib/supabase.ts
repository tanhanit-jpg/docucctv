import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Product, ShopRequest } from './types'

export interface SbConfig { url: string; key: string }
export const BUCKET = 'product-images'

export const envConfig = (): SbConfig | null => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  return url && key ? { url, key } : null
}
export const makeClient = (c: SbConfig): SupabaseClient =>
  createClient(c.url, c.key, { auth: { storageKey: 'vb_supabase_auth' } })

export const toRow = (p: Product) => ({
  id: p.id, name: p.name, model: p.model, brand: p.brand, category: p.category,
  conditions: p.conditions, grade: p.grade, price: p.price, stock: p.stock, sold: p.sold,
  compat: p.compat, summary: p.summary, specs: p.specs, tests: p.tests, tested: p.tested,
  warranty: p.warranty, note: p.note, images: p.images, night_images: p.nightImages, video_url: p.videoUrl ?? '', created_at: p.createdAt,
})
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const fromRow = (r: any): Product => ({
  id: r.id, name: r.name, model: r.model, brand: r.brand, category: r.category,
  conditions: r.conditions ?? [], grade: r.grade ?? 0, price: Number(r.price ?? 0), stock: r.stock ?? 0, sold: !!r.sold,
  compat: r.compat ?? [], summary: r.summary ?? '', specs: r.specs ?? [], tests: r.tests ?? [], tested: !!r.tested,
  warranty: r.warranty ?? '', note: r.note ?? '', images: r.images ?? [], nightImages: r.night_images ?? [], videoUrl: r.video_url ?? '', createdAt: r.created_at,
})

export async function fetchProducts(sb: SupabaseClient): Promise<Product[]> {
  const { data, error } = await sb.from('products').select('*').order('created_at', { ascending: false }).limit(1000)
  if (error) throw new Error(error.message)
  return (data ?? []).map(fromRow)
}
export async function uploadImage(sb: SupabaseClient, productId: string, blob: Blob): Promise<string> {
  const path = `${productId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
  if (error) throw new Error('Tải ảnh lên thất bại: ' + error.message)
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
/** Dọn ảnh trong bucket khi sửa/xóa máy. Lỗi ở đây không chặn thao tác chính. */
export async function removeImages(sb: SupabaseClient, urls: string[]) {
  const mark = `/${BUCKET}/`
  const paths = urls.filter((u) => u.includes(mark)).map((u) => decodeURIComponent(u.split(mark)[1].split('?')[0]))
  if (paths.length) await sb.storage.from(BUCKET).remove(paths)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const requestFromRow = (r: any): ShopRequest => ({
  id: r.id, code: r.code, kind: r.kind, customer: r.customer, phone: r.phone, note: r.note ?? '',
  lines: r.lines ?? [], total: Number(r.total ?? 0), status: r.status, at: r.created_at,
})
