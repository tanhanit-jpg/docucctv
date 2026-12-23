import { SAMPLE_PRODUCTS } from '@/data/products'
import { squash } from './format'
import type { Product } from './types'

export type Known = Pick<Product, 'name' | 'model' | 'brand' | 'category' | 'compat' | 'summary' | 'specs' | 'warranty'> & { price?: number }

/** Máy đã đăng được ưu tiên hơn thư viện model có sẵn. Chỉ gợi ý giá từ máy đã đăng. */
function known(products: Product[]): Known[] {
  const seen = new Set<string>()
  const out: Known[] = []
  for (const [list, mine] of [[products, true], [SAMPLE_PRODUCTS, false]] as const)
    for (const p of list) {
      const k = squash(p.model)
      if (!k || seen.has(k)) continue
      seen.add(k)
      out.push({ name: p.name, model: p.model, brand: p.brand, category: p.category, compat: p.compat, summary: p.summary, specs: p.specs, warranty: p.warranty, ...(mine && { price: p.price }) })
    }
  return out
}
export const findModel = (products: Product[], model: string) => {
  const q = squash(model)
  return q ? known(products).find((k) => squash(k.model) === q) : undefined
}
export const suggestModels = (products: Product[], typed: string, max = 4) => {
  const q = squash(typed)
  return q.length < 2 ? [] : known(products).filter((k) => squash(k.model).includes(q) && squash(k.model) !== q).slice(0, max)
}

/** Đoán hãng và danh mục từ đầu mã. Không chắc thì để trống cho người đăng chọn. */
const RULES: [RegExp, string | null, string | null][] = [
  [/^DS-?2CD/, 'Hikvision', 'Camera IP'],
  [/^DS-?2CE/, 'Hikvision', 'Camera Analog'],
  [/^(I?DS)-?(7|8|9)\d/, 'Hikvision', 'Đầu ghi NVR/DVR'],
  [/^DS-?3E/, 'Hikvision', 'Switch PoE'],
  [/^(DH-?)?HAC-/, 'Dahua', 'Camera Analog'],
  [/^(DHI?-?)?(XVR|NVR|HCVR)/, 'Dahua', 'Đầu ghi NVR/DVR'],
  [/^(DH-?)?(IPC-H|SD\d)/, 'Dahua', 'Camera IP'],
  [/^(DH-?)?PFS/, 'Dahua', 'Switch PoE'],
  [/^IPC-[A-GK-Z]/, 'Imou', 'Camera IP'],
  [/^CS-/, 'Ezviz', 'Camera IP'],
  [/^WD\d+(PUR|EJR)/, 'Khác', 'Ổ cứng'],
  [/^ST\d+VX/, 'Khác', 'Ổ cứng'],
  [/^KX-/, 'KBVISION', null],
  [/^DS-/, 'Hikvision', null],
  [/^DHI?-/, 'Dahua', null],
]
export const guess = (model: string) => {
  const m = model.trim().toUpperCase()
  const r = RULES.find(([re]) => re.test(m))
  return { brand: r?.[1] ?? null, category: r?.[2] ?? null }
}
const TYPE: Record<string, string> = { 'Camera IP': 'Camera IP', 'Camera Analog': 'Camera Analog', 'Đầu ghi NVR/DVR': 'Đầu ghi', 'Ổ cứng': 'Ổ cứng camera', 'Switch PoE': 'Switch PoE', 'Phụ kiện': 'Phụ kiện' }
export const autoName = (category: string, brand: string) => [TYPE[category] ?? category, brand === 'Khác' ? '' : brand].filter(Boolean).join(' ')

const TESTS: Record<string, string[]> = {
  'Camera IP': ['Mắt kính', 'Hồng ngoại', 'Cổng LAN/PoE'],
  'Camera Analog': ['Mắt kính', 'Hồng ngoại', 'Tín hiệu hình'],
  'Đầu ghi NVR/DVR': ['Nguồn', 'Đủ kênh', 'Khe ổ cứng'],
  'Ổ cứng': ['SMART', 'Ghi/đọc toàn ổ'],
  'Switch PoE': ['Nguồn', 'Cổng mạng', 'Tải PoE'],
}
export const testItems = (category: string) => TESTS[category] ?? ['Hoạt động']

/** Gõ 390 hiểu là 390.000đ, 1690 là 1.690.000đ */
export const fullPrice = (n: number) => (n > 0 && n < 10_000 ? n * 1000 : n)
