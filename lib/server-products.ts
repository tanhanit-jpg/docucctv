import { cache } from 'react'
import { SAMPLE_PRODUCTS } from '@/data/products'
import { envConfig, fetchProducts, makeClient } from './supabase'
import type { Product } from './types'

/** Lấy hàng phía máy chủ để Google đọc được. Chưa cấu hình Supabase thì dùng dữ liệu mẫu. */
export const getProducts = cache(async (): Promise<Product[]> => {
  const c = envConfig()
  if (!c) return SAMPLE_PRODUCTS
  try {
    return await fetchProducts(makeClient(c))
  } catch (e) {
    console.error('[supabase]', e)
    return []
  }
})
