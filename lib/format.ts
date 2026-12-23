import type { Product } from './types'

export const vnd = (n: number) => Math.round(n).toLocaleString('vi-VN') + 'đ'
export const dots = (raw: string | number) => {
  const d = String(raw).replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  return d.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
export const digits = (s: string) => Number(String(s).replace(/\D/g, '') || 0)
/** Bỏ dấu tiếng Việt, viết thường */
export const plain = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
/** Chỉ giữ chữ và số để gõ "ds2cd1023" vẫn ra "DS-2CD1023G0E-I" */
export const squash = (s: string) => plain(s).replace(/[^a-z0-9]/g, '')
export const slugify = (s: string) => plain(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
export const isSoldOut = (p: Product) => p.sold || p.stock <= 0
/** Ảnh nằm trong /images là ảnh mẫu, không phải ảnh máy đang bán */
export const isStockPhoto = (src?: string) => !src || src.startsWith('/images/')
export const validPhone = (s: string) => /^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(s.replace(/[\s.\-]/g, ''))
/** Về dạng 0xxxxxxxxx */
export const cleanPhone = (s: string) => s.replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0')
export const makeCode = (prefix: string) => {
  const d = new Date()
  const two = (n: number) => String(n).padStart(2, '0')
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let r = ''
  for (let i = 0; i < 4; i++) r += a[Math.floor(Math.random() * a.length)]
  return `${prefix}${two(d.getFullYear() % 100)}${two(d.getMonth() + 1)}${two(d.getDate())}-${r}`
}
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const host = document.querySelector('dialog[open]') || document.body
    const t = document.createElement('textarea')
    t.value = text
    t.style.cssText = 'position:fixed;opacity:0;top:0'
    host.appendChild(t)
    t.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    t.remove()
    return ok
  }
}
export const asset = (src: string) =>
  src.startsWith('/images/') ? (process.env.NEXT_PUBLIC_ASSET_BASE ?? '') + src : src
