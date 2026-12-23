'use client'
import { useEffect, useState, type FormEvent } from 'react'
import { Camera, LoaderCircle, Star, X } from 'lucide-react'
import { BRANDS, CATEGORIES, COMPAT, CONDITIONS, TEST_ITEMS, WARRANTIES } from '@/data/taxonomy'
import { asset, digits, dots, slugify } from '@/lib/format'
import { compressImage } from '@/lib/image'
import type { Product, TestResult } from '@/lib/types'
import { useShop, type DraftImage } from '@/store/ShopProvider'
import { Chips, Sheet } from './ui'

const blank = (): Product => ({
  id: '', name: '', model: '', brand: 'Hikvision', category: 'Camera IP', conditions: ['Đẹp 95%'], grade: 95, price: 0, stock: 1, sold: false,
  compat: [], summary: '', specs: [], tests: TEST_ITEMS.map((label) => ({ label, result: 'dat' as TestResult })), tested: true,
  warranty: WARRANTIES[1], note: '', images: [], nightImages: [], createdAt: '',
})
const specText = (s: Product['specs']) => s.map(([k, v]) => `${k}: ${v}`).join('\n')
const parseSpecs = (t: string): Product['specs'] => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(':'); return i < 0 ? ['Khác', l] : [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
const flip = (a: string[], v: string) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v])

function Photos({ label, hint, items, set, onBusy }: { label: string; hint: string; items: DraftImage[]; set: (f: (o: DraftImage[]) => DraftImage[]) => void; onBusy: (d: number) => void }) {
  const { say } = useShop()
  const add = async (files: FileList | null) => {
    if (!files?.length) return
    const arr = Array.from(files)
    onBusy(1)
    for (const f of arr) {
      try { const blob = await compressImage(f); set((o) => [...o, { url: URL.createObjectURL(blob), blob }]) } catch (e) { say((e as Error).message) }
    }
    onBusy(-1)
  }
  return (
    <fieldset>
      <legend className="nhan">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {items.map((d, i) => (
          <span key={d.url} className="relative size-24 overflow-hidden rounded-lg border border-vien">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(d.url)} alt={`Ảnh ${i + 1}`} className="size-full object-cover" />
            <button type="button" aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => set((o) => o.filter((x) => x !== d))} className="absolute right-0 top-0 grid size-9 place-items-center rounded-bl-lg bg-navy/85 text-white"><X size={16} /></button>
            {i === 0 ? <span className="absolute inset-x-0 bottom-0 bg-xanh-dam py-0.5 text-center text-[11px] font-semibold text-white">Ảnh bìa</span>
              : <button type="button" aria-label={`Đặt ảnh ${i + 1} làm bìa`} onClick={() => set((o) => [d, ...o.filter((x) => x !== d)])} className="absolute bottom-0 left-0 grid size-9 place-items-center rounded-tr-lg bg-white/90"><Star size={15} /></button>}
          </span>))}
        <label className="grid size-24 cursor-pointer place-items-center rounded-lg border-2 border-dashed border-[#94a3b8] text-center text-xs font-medium text-mo focus-within:outline-3 focus-within:outline-xanh">
          <span><Camera className="mx-auto mb-1" size={22} />Chọn / chụp</span>
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = '' }} />
        </label>
      </div>
      <p className="mt-1.5 text-[13px] text-mo">{hint}</p>
    </fieldset>
  )
}

export function ProductForm() {
  const s = useShop()
  const panel = s.panel
  const editing = panel && typeof panel === 'object' ? panel : null
  const [p, setP] = useState<Product>(blank)
  const [price, setPrice] = useState('')
  const [specs, setSpecs] = useState('')
  const [imgs, setImgs] = useState<DraftImage[]>([])
  const [night, setNight] = useState<DraftImage[]>([])
  const [working, setWorking] = useState(0)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!editing) return
    const b = editing.edit ?? blank()
    const base = blank().tests
    setP({ ...b, tests: b.tests.length ? b.tests : base })
    setPrice(b.price ? dots(b.price) : ''); setSpecs(specText(b.specs))
    setImgs(b.images.map((url) => ({ url }))); setNight(b.nightImages.map((url) => ({ url }))); setErr('')
  }, [editing])
  const up = (c: Partial<Product>) => setP((o) => ({ ...o, ...c }))
  const isNew = !editing?.edit
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const fail = (m: string, id: string) => { setErr(m); document.getElementById(id)?.focus() }
    if (!p.name.trim()) return fail('Nhập tên máy', 'sp-ten')
    if (!p.model.trim()) return fail('Nhập mã model', 'sp-model')
    if (!digits(price)) return fail('Nhập giá bán', 'sp-gia')
    setErr(''); setSaving(true)
    try {
      const id = p.id || `${slugify(p.name + ' ' + p.model)}-${Date.now().toString(36).slice(-5)}`
      // Tồn kho sửa trên thẻ trong lúc mở form thì lấy theo form, vì admin vừa nhìn thấy số này
      const sold = p.stock === 0 ? true : isNew ? false : p.sold && p.stock === editing?.edit?.stock
      await s.saveProduct({ ...p, id, name: p.name.trim(), model: p.model.trim(), price: digits(price), specs: parseSpecs(specs), sold, createdAt: p.createdAt || new Date().toISOString() }, imgs, night)
      s.open(null); s.say(isNew ? 'Đã đăng máy mới' : 'Đã lưu thay đổi')
    } catch (x) { setErr((x as Error).message) } finally { setSaving(false) }
  }
  return (
    <Sheet open={!!editing} onClose={() => !saving && s.open(null)} title={isNew ? 'Đăng sản phẩm' : 'Sửa sản phẩm'}
      foot={<div>{err && <p role="alert" className="mb-2 text-sm text-[#b91c1c]">{err}</p>}<button form="sp" className="nut-cam min-h-12 w-full" disabled={saving || working > 0}>{(saving || working > 0) && <LoaderCircle size={18} className="animate-spin" />}{working ? 'Đang nén ảnh…' : saving ? 'Đang lưu…' : isNew ? 'Đăng bán' : 'Lưu thay đổi'}</button></div>}>
      <form id="sp" noValidate onSubmit={submit} className="grid gap-6">
        <Photos label="Ảnh máy" hint="Chọn nhiều ảnh một lúc. Ảnh tự nén còn ngang tối đa 1000px." items={imgs} set={setImgs} onBusy={(d) => setWorking((n) => n + d)} />
        <div><label className="nhan" htmlFor="sp-ten">Tên máy</label><input id="sp-ten" className="o-nhap" placeholder="Camera IP thân Hikvision 2MP" value={p.name} onChange={(e) => up({ name: e.target.value })} /></div>
        <div><label className="nhan" htmlFor="sp-model">Mã model</label><input id="sp-model" className="o-nhap so font-semibold uppercase placeholder:normal-case" autoCapitalize="characters" autoCorrect="off" placeholder="DS-2CD1023G0E-I" value={p.model} onChange={(e) => up({ model: e.target.value.toUpperCase() })} /></div>
        <div className="grid grid-cols-[1.6fr_1fr] gap-3">
          <div><label className="nhan" htmlFor="sp-gia">Giá bán (đ)</label><input id="sp-gia" className="o-nhap so font-semibold" inputMode="numeric" placeholder="390.000" value={price} onChange={(e) => setPrice(dots(e.target.value))} /></div>
          <div><label className="nhan" htmlFor="sp-kho">Tồn kho</label><input id="sp-kho" className="o-nhap so" inputMode="numeric" value={p.stock} onChange={(e) => up({ stock: Math.min(9999, digits(e.target.value)) })} /></div>
        </div>
        <fieldset><legend className="nhan">Danh mục</legend><Chips options={CATEGORIES} value={p.category} onPick={(category) => up({ category })} /></fieldset>
        <fieldset><legend className="nhan">Hãng</legend><Chips options={BRANDS} value={p.brand} onPick={(brand) => up({ brand })} /></fieldset>
        <fieldset><legend className="nhan">Tình trạng</legend><Chips multi options={CONDITIONS} value={p.conditions} onPick={(c) => { const conditions = flip(p.conditions, c); const g = conditions.includes(c) ? c.match(/(\d+)%/)?.[1] : null; up({ conditions, ...(g && { grade: Number(g) }) }) }} /></fieldset>
        <div><label className="nhan" htmlFor="sp-moi">Độ mới: <span className="so text-cam">{p.grade}%</span></label><input id="sp-moi" type="range" min={50} max={100} value={p.grade} onChange={(e) => up({ grade: Number(e.target.value) })} className="h-11 w-full accent-cam" /></div>
        <fieldset><legend className="nhan">Bảo hành</legend><Chips options={WARRANTIES} value={p.warranty} onPick={(warranty) => up({ warranty })} /></fieldset>
        <div><label className="nhan" htmlFor="sp-note">Ghi chú tình trạng</label><textarea id="sp-note" rows={3} className="o-nhap" placeholder="Vỏ trầy nhẹ, đã reset, kèm nguồn…" value={p.note} onChange={(e) => up({ note: e.target.value })} /></div>
        <fieldset><legend className="nhan">Tương thích</legend><Chips multi options={COMPAT} value={p.compat} onPick={(c) => up({ compat: flip(p.compat, c) })} /></fieldset>
        <fieldset>
          <legend className="nhan">Biên bản test</legend>
          <label className="mb-1 flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-xanh-dam" checked={p.tested} onChange={(e) => up({ tested: e.target.checked })} />Gắn nhãn "Đã test kỹ"</label>
          <div className="grid gap-2">{p.tests.map((t, i) => (
            <div key={t.label} className="flex items-center justify-between gap-2"><label htmlFor={'t' + i} className="text-[15px]">{t.label}</label>
              <select id={'t' + i} className="h-11 rounded-lg border border-[#94a3b8] bg-white px-2" value={t.result} onChange={(e) => up({ tests: p.tests.map((x, j) => (j === i ? { ...x, result: e.target.value as TestResult } : x)) })}><option value="dat">Đạt</option><option value="loi">Có lỗi</option><option value="khong">Không áp dụng</option></select></div>))}</div>
        </fieldset>
        <Photos label="Ảnh test hồng ngoại / ban đêm" hint="Không bắt buộc." items={night} set={setNight} onBusy={(d) => setWorking((n) => n + d)} />
        <div><label className="nhan" htmlFor="sp-tt">Thông số tóm tắt</label><input id="sp-tt" className="o-nhap" placeholder="2MP, H.265+, hồng ngoại 30m, PoE" value={p.summary} onChange={(e) => up({ summary: e.target.value })} /></div>
        <div><label className="nhan" htmlFor="sp-specs">Bảng thông số</label><textarea id="sp-specs" rows={4} className="o-nhap" placeholder={'Độ phân giải: 2MP\nHồng ngoại: 30m'} value={specs} onChange={(e) => setSpecs(e.target.value)} /><p className="mt-1 text-[13px] text-mo">Mỗi dòng một mục, dạng "Tên: giá trị".</p></div>
      </form>
    </Sheet>
  )
}
