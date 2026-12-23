export type TestResult = 'dat' | 'loi' | 'khong'
export interface Product {
  id: string
  name: string
  model: string
  brand: string
  category: string
  conditions: string[]
  /** % độ mới, 0–100 */
  grade: number
  price: number
  stock: number
  sold: boolean
  compat: string[]
  summary: string
  specs: [string, string][]
  tests: { label: string; result: TestResult; note?: string }[]
  tested: boolean
  warranty: string
  note: string
  images: string[]
  nightImages: string[]
  /** Link video test: YouTube, TikTok, Facebook, Drive… */
  videoUrl?: string
  createdAt: string
}
export interface OrderLine { id: string; name: string; model: string; price: number; qty: number }
export interface Order {
  code: string
  at: string
  customer: string
  phone: string
  note: string
  lines: OrderLine[]
  total: number
}
export type RequestKind = 'don' | 'thu_mua' | 'bao_hang'
export interface ShopRequest {
  id: string; code: string; kind: RequestKind; customer: string; phone: string; note: string
  lines: OrderLine[]; total: number; status: 'moi' | 'xong' | 'huy'; at: string
}
export interface Post {
  slug: string
  title: string
  cat: string
  img: string
  desc: string
  body: [string, ...(string | string[])[]][]
  faq: [string, string][]
}
