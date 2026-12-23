'use client'
import { useMemo, useState } from 'react'
import { ChevronDown, LayoutGrid, List, SearchX, SlidersHorizontal } from 'lucide-react'
import { BRANDS, CATEGORIES, COMPAT, CONDITIONS, PRICE_RANGES } from '@/data/taxonomy'
import { isSoldOut, isStockPhoto, plain, squash } from '@/lib/format'
import type { Product } from '@/lib/types'
import { NO_FILTERS, useShop, type Filters } from '@/store/ShopProvider'
import { ProductCard } from './ProductCard'
import { Chips, Sheet } from './ui'

export function filterProducts(products: Product[], f: Filters) {
  const words = plain(f.q).split(/\s+/).filter(Boolean)
  const code = squash(f.q)
  const range = PRICE_RANGES.find((r) => r.id === f.price)
  const out = products.filter((p) => {
    if (f.category && p.category !== f.category) return false
    if (f.brand && p.brand !== f.brand) return false
    if (f.condition && !p.conditions.includes(f.condition)) return false
    if (range && (p.price < range.min || p.price > range.max)) return false
    if (!f.compat.every((c) => p.compat.includes(c))) return false
    if (!words.length) return true
    if (code && squash(p.model).includes(code)) return true
    const hay = plain([p.name, p.model, p.brand, p.category, p.summary].join(' '))
    return words.every((w) => hay.includes(w))
  })
  // Máy đã bán luôn xuống cuối
  return out.sort((a, b) =>
    Number(isSoldOut(a)) - Number(isSoldOut(b)) ||
    (f.sort === 'asc' ? a.price - b.price : f.sort === 'desc' ? b.price - a.price : b.createdAt.localeCompare(a.createdAt)))
}

const Pick = ({ label, value, options, onChange }: { label: string; value: string; options: { id: string; label: string }[]; onChange: (v: string) => void }) => (
  <span className="relative shrink-0">
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}
      className={`h-11 max-w-52 appearance-none rounded-full border pl-4 pr-9 text-sm font-medium ${value ? 'border-navy bg-navy text-white' : 'border-vien bg-white text-navy'}`}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
    </select>
    <ChevronDown size={16} className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${value ? 'text-white' : 'text-mo'}`} />
  </span>
)
const opts = (a: readonly string[]) => a.map((x) => ({ id: x, label: x }))

export function Catalog() {
  const s = useShop()
  const { products, filters: f, setFilters, view, setView } = s
  const [del, setDel] = useState<Product | null>(null)
  const [busy, setBusy] = useState(false)
  const shown = useMemo(() => filterProducts(products, f), [products, f])
  const dirty = !!(f.q || f.category || f.brand || f.condition || f.price || f.compat.length)
  const extra = [f.brand, f.condition, f.price].filter(Boolean).length + f.compat.length
  const samples = products.some((p) => isStockPhoto(p.images[0]))
  const remove = async () => {
    if (!del) return
    setBusy(true)
    try { await s.deleteProduct(del.id); s.say(`Đã xóa ${del.model}`); setDel(null) } catch (e) { s.say((e as Error).message) } finally { setBusy(false) }
  }
  return (
    <section id="hang" aria-label="Hàng đang bán" className="khung pt-4">
      <div className="cuon -mx-4 px-4 pb-2" role="group" aria-label="Danh mục">
        <button type="button" className="chip" aria-pressed={!f.category} onClick={() => setFilters({ category: '' })}>Tất cả</button>
        {CATEGORIES.map((c) => <button key={c} type="button" className="chip" aria-pressed={f.category === c} onClick={() => setFilters({ category: f.category === c ? '' : c })}>{c}</button>)}
      </div>
      <div className="hidden md:block">
      <div className="cuon -mx-4 px-4 pb-2">
        <Pick label="Hãng" value={f.brand} options={opts(BRANDS)} onChange={(brand) => setFilters({ brand })} />
        <Pick label="Tình trạng" value={f.condition} options={opts(CONDITIONS)} onChange={(condition) => setFilters({ condition })} />
        <Pick label="Khoảng giá" value={f.price} options={PRICE_RANGES} onChange={(price) => setFilters({ price })} />
      </div>
      <div className="cuon -mx-4 items-center px-4 pb-3" role="group" aria-label="Chuẩn tương thích">
        <span className="shrink-0 text-sm text-mo">Lọc cho thợ:</span>
        {COMPAT.map((c) => {
          const on = f.compat.includes(c)
          return <button key={c} type="button" className="chip px-3" aria-pressed={on} onClick={() => setFilters({ compat: on ? f.compat.filter((x) => x !== c) : [...f.compat, c] })}>{c}</button>
        })}
      </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-vien py-2">
        <button type="button" onClick={() => s.open('filters')} className={`chip gap-2 px-3 md:hidden ${extra ? 'border-navy bg-navy text-white' : ''}`}><SlidersHorizontal size={17} />Bộ lọc{extra ? ` (${extra})` : ''}</button>
        <p className="so text-sm max-md:hidden" aria-live="polite"><b>{shown.length}</b> mẫu
          {dirty && <button type="button" className="ml-2 min-h-11 font-semibold text-xanh-dam underline underline-offset-4" onClick={() => setFilters({ ...NO_FILTERS, sort: f.sort })}>Bỏ lọc</button>}
        </p>
        <div className="flex items-center gap-2">
          <span className="relative">
            <select aria-label="Sắp xếp" value={f.sort} onChange={(e) => setFilters({ sort: e.target.value })} className="h-11 appearance-none bg-transparent pl-1 pr-6 text-sm font-medium">
              <option value="new">Mới đăng</option><option value="asc">Giá thấp trước</option><option value="desc">Giá cao trước</option>
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-mo" />
          </span>
          <div className="flex overflow-hidden rounded-lg border border-vien bg-white" role="group" aria-label="Kiểu xem">
            <button type="button" className="grid size-11 place-items-center aria-pressed:bg-navy aria-pressed:text-white" aria-pressed={view === 'grid'} onClick={() => setView('grid')} aria-label="Xem dạng lưới"><LayoutGrid size={18} /></button>
            <button type="button" className="grid size-11 place-items-center aria-pressed:bg-navy aria-pressed:text-white" aria-pressed={view === 'list'} onClick={() => setView('list')} aria-label="Xem dạng danh sách"><List size={20} /></button>
          </div>
        </div>
      </div>
      <p className="so pb-2 text-sm md:hidden" aria-live="polite"><b>{shown.length}</b> mẫu{dirty && <button type="button" className="ml-2 min-h-11 font-semibold text-xanh-dam underline underline-offset-4" onClick={() => setFilters({ ...NO_FILTERS, sort: f.sort })}>Bỏ lọc</button>}</p>
      {s.syncError && <p role="alert" className="mb-3 rounded-lg bg-cam-nhat p-3 text-sm">{s.syncError} <button className="font-semibold underline" onClick={() => s.refresh()}>Thử lại</button></p>}
      {samples && <p className="mb-3 text-[13px] text-mo">Máy có nhãn "Ảnh minh họa" là dữ liệu mẫu: giá, tồn kho và kết quả test chưa phải số thật.</p>}
      {shown.length ? (
        <div className={view === 'grid' ? 'grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4' : 'grid gap-3 lg:grid-cols-2'}>
          {shown.map((p) => <ProductCard key={p.id} p={p} list={view === 'list'} onDelete={setDel} />)}
        </div>
      ) : !s.ready && !products.length ? (
        <p role="status" className="rounded-xl border border-vien bg-white px-4 py-14 text-center text-mo">Đang tải hàng…</p>
      ) : (
        <div className="rounded-xl border border-vien bg-white px-4 py-10 text-center">
          <SearchX size={32} className="mx-auto text-mo" />
          <p className="mt-3 font-semibold">{products.length ? 'Chưa có máy khớp bộ lọc' : 'Chưa có máy nào được đăng'}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-mo">Nhắn Zalo 0935 824 586 mã bạn cần, Vương Bách kiểm tra kho và báo lại.</p>
          {dirty && <button type="button" className="nut-vien mt-4" onClick={() => setFilters({ ...NO_FILTERS })}>Bỏ hết bộ lọc</button>}
        </div>
      )}
      <Sheet open={s.panel === 'filters'} onClose={() => s.open(null)} title="Bộ lọc"
        foot={<div className="grid grid-cols-[1fr_1.6fr] gap-2.5"><button type="button" className="nut-vien min-h-12" onClick={() => setFilters({ brand: '', condition: '', price: '', compat: [] })}>Xóa lọc</button><button type="button" className="nut-xanh min-h-12" onClick={() => s.open(null)}>Xem {shown.length} mẫu</button></div>}>
        <div className="grid gap-6">
          <fieldset><legend className="nhan">Tương thích</legend><Chips multi options={COMPAT} value={f.compat} onPick={(c) => setFilters({ compat: f.compat.includes(c) ? f.compat.filter((x) => x !== c) : [...f.compat, c] })} /></fieldset>
          <fieldset><legend className="nhan">Hãng</legend><Chips options={BRANDS} value={f.brand} onPick={(v) => setFilters({ brand: f.brand === v ? '' : v })} /></fieldset>
          <fieldset><legend className="nhan">Khoảng giá</legend><Chips options={PRICE_RANGES.map((r) => r.label)} value={PRICE_RANGES.find((r) => r.id === f.price)?.label ?? ''} onPick={(v) => { const id = PRICE_RANGES.find((r) => r.label === v)!.id; setFilters({ price: f.price === id ? '' : id }) }} /></fieldset>
          <fieldset><legend className="nhan">Tình trạng</legend><Chips options={CONDITIONS} value={f.condition} onPick={(v) => setFilters({ condition: f.condition === v ? '' : v })} /></fieldset>
        </div>
      </Sheet>
      <Sheet small open={!!del} onClose={() => setDel(null)} title="Xóa sản phẩm?">
        <p>Xóa <b>{del?.name}</b> ({del?.model}) khỏi cửa hàng. Không hoàn tác được. Nếu chỉ hết hàng, hãy gạt sang "Đã bán".</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" className="nut-vien" onClick={() => setDel(null)}>Giữ lại</button>
          <button type="button" className="nut bg-[#b91c1c] text-white" disabled={busy} onClick={remove}>{busy ? 'Đang xóa…' : 'Xóa luôn'}</button>
        </div>
      </Sheet>
    </section>
  )
}
