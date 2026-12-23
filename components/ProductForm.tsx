'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Camera, CircleCheck, Copy, ImagePlus, LoaderCircle, Star, X } from 'lucide-react'
import { SITE_URL } from '@/data/company'
import { BRANDS, CATEGORIES, COMPAT, CONDITIONS, WARRANTIES } from '@/data/taxonomy'
import { autoName, findModel, fullPrice, guess, suggestModels, testItems, type Known } from '@/lib/autofill'
import { asset, copyText, digits, dots, slugify, vnd } from '@/lib/format'
import { compressImage } from '@/lib/image'
import type { Product, TestResult } from '@/lib/types'
import { useShop, type DraftImage } from '@/store/ShopProvider'
import { Chips, Sheet } from './ui'

const DRAFT = 'vb_draft_product'
const LAST_BH = 'vb_last_warranty'
const get = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const put = (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} }

const blank = (): Product => ({
  id: '', name: '', model: '', brand: '', category: '', conditions: ['Đẹp 95%'], grade: 95, price: 0, stock: 1, sold: false,
  compat: [], summary: '', specs: [], tests: [], tested: false, warranty: get(LAST_BH) || WARRANTIES[1], note: '', images: [], nightImages: [], createdAt: '',
})
const specText = (s: Product['specs']) => s.map(([k, v]) => `${k}: ${v}`).join('\n')
const parseSpecs = (t: string): Product['specs'] => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(':'); return i < 0 ? ['Khác', l] : [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
const flip = (a: string[], v: string) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v])
const allPass = (category: string) => testItems(category).map((label) => ({ label, result: 'dat' as TestResult }))

type SetImgs = (f: (o: DraftImage[]) => DraftImage[]) => void
function Photos({ label, items, set, onBusy, big }: { label: string; items: DraftImage[]; set: SetImgs; onBusy: (d: number) => void; big?: boolean }) {
  const { say } = useShop()
  const add = async (files: FileList | null) => {
    const arr = files ? Array.from(files) : []
    if (!arr.length) return
    onBusy(1)
    for (const f of arr) {
      try { const blob = await compressImage(f); set((o) => [...o, { url: URL.createObjectURL(blob), blob }]) } catch (e) { say((e as Error).message) }
    }
    onBusy(-1)
  }
  const b = `flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#94a3b8] text-[15px] font-semibold focus-within:outline-3 focus-within:outline-xanh ${big && !items.length ? 'min-h-24' : 'min-h-13'}`
  return (
    <fieldset>
      <legend className="nhan">{label}</legend>
      {items.length > 0 && <div className="cuon mb-2">
        {items.map((d, i) => (
          <span key={d.url} className="relative size-24 shrink-0 overflow-hidden rounded-lg border border-vien">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(d.url)} alt={`Ảnh ${i + 1}`} className="size-full object-cover" />
            <button type="button" aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => set((o) => o.filter((x) => x !== d))} className="absolute right-0 top-0 grid size-10 place-items-center rounded-bl-lg bg-navy/85 text-white"><X size={17} /></button>
            {i === 0 ? <span className="absolute inset-x-0 bottom-0 bg-xanh-dam py-0.5 text-center text-[11px] font-semibold text-white">Ảnh bìa</span>
              : <button type="button" aria-label={`Đặt ảnh ${i + 1} làm bìa`} onClick={() => set((o) => [d, ...o.filter((x) => x !== d)])} className="absolute bottom-0 left-0 grid size-10 place-items-center rounded-tr-lg bg-white/90"><Star size={16} /></button>}
          </span>))}
      </div>}
      <div className="grid grid-cols-2 gap-2">
        <label className={b}><Camera size={22} />Chụp ảnh<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = '' }} /></label>
        <label className={b}><ImagePlus size={22} />Chọn ảnh<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = '' }} /></label>
      </div>
    </fieldset>
  )
}

export function ProductForm() {
  const s = useShop()
  const panel = s.panel
  const editing = panel && typeof panel === 'object' && 'edit' in panel ? panel : null
  const isNew = !editing?.edit
  const [p, setP] = useState<Product>(blank)
  const [price, setPrice] = useState('')
  const [specs, setSpecs] = useState('')
  const [imgs, setImgs] = useState<DraftImage[]>([])
  const [night, setNight] = useState<DraftImage[]>([])
  const [working, setWorking] = useState(0)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [filled, setFilled] = useState<Known | null>(null)
  const [done, setDone] = useState<Product | null>(null)
  /** Ô nào người đăng đã tự sửa thì không tự điền đè lên */
  const touched = useRef(new Set<string>())

  useEffect(() => {
    if (!editing) return
    touched.current = new Set(); setErr(''); setFilled(null); setDone(null); setNight([]); setImgs([])
    const e = editing.edit
    if (e) {
      setP({ ...e, tests: e.tests.length ? e.tests : testItems(e.category).map((label) => ({ label, result: 'khong' as TestResult })) }); setPrice(e.price ? dots(e.price) : ''); setSpecs(specText(e.specs))
      setImgs(e.images.map((url) => ({ url }))); setNight(e.nightImages.map((url) => ({ url })))
      return
    }
    const c = editing.from
    if (c) {
      // Máy khác cùng mẫu: giữ thông số và giá, còn ảnh, tồn kho, ghi chú, kết quả test phải làm lại
      setP({ ...c, id: '', stock: 1, sold: false, tested: false, tests: [], note: '', videoUrl: '', images: [], nightImages: [], createdAt: '' })
      setPrice(dots(c.price)); setSpecs(specText(c.specs))
      for (const k of ['name', 'brand', 'category', 'compat', 'summary', 'specs', 'warranty', 'price']) touched.current.add(k)
      return
    }
    setP(blank()); setPrice(''); setSpecs('')
    try {
      const d = JSON.parse(get(DRAFT) || 'null')
      if (d?.p?.model || d?.p?.name) { setP({ ...blank(), ...d.p }); setPrice(d.price || ''); setSpecs(d.specs || ''); touched.current = new Set(d.touched || []); s.say('Đã mở lại bài đang viết dở') }
    } catch {}
  }, [editing]) // eslint-disable-line react-hooks/exhaustive-deps

  const writing = !!editing && isNew && !editing.from && !done
  useEffect(() => {
    if (writing && (p.model || p.name)) put(DRAFT, JSON.stringify({ p, price, specs, touched: [...touched.current] }))
  }, [writing, p, price, specs])

  const up = (c: Partial<Product>) => { Object.keys(c).forEach((k) => touched.current.add(k)); setP((o) => ({ ...o, ...c })) }

  const applyModel = (raw: string) => {
    const model = raw.toUpperCase()
    if (!isNew) return setP((o) => ({ ...o, model }))
    const free = (k: string) => !touched.current.has(k)
    const k = findModel(s.products, model)
    setFilled(k ?? null)
    const g = k ?? guess(model)
    setP((o) => {
      const n = { ...o, model }
      if (free('brand')) n.brand = g.brand ?? ''
      if (free('category')) n.category = g.category ?? ''
      if (free('name')) n.name = k ? k.name : n.category ? autoName(n.category, n.brand) : ''
      if (free('compat')) n.compat = k?.compat ?? []
      if (free('summary')) n.summary = k?.summary ?? ''
      if (n.tested) n.tests = allPass(n.category)
      return n
    })
    if (free('specs')) setSpecs(k ? specText(k.specs) : '')
  }
  const setKind = (c: Partial<Pick<Product, 'brand' | 'category'>>) => {
    up(c)
    setP((o) => ({ ...o, ...(!touched.current.has('name') && o.category && { name: autoName(o.category, o.brand) }), ...(isNew && o.tested && { tests: allPass(o.category) }) }))
  }
  const needKind = isNew && !!p.model && (!p.category || !p.brand)
  const similar = isNew ? suggestModels(s.products, p.model) : []

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const fail = (m: string, id: string) => { setErr(m); const el = document.getElementById(id); el?.scrollIntoView({ block: 'center' }); el?.focus() }
    const money = fullPrice(digits(price))
    if (!p.model.trim()) return fail('Nhập mã model', 'sp-model')
    if (!money) return fail('Nhập giá bán', 'sp-gia')
    if (p.videoUrl && !/^https:\/\/\S+\.\S+/.test(p.videoUrl)) return fail('Link video phải bắt đầu bằng https://', 'sp-video')
    if (!p.category) return fail('Chọn danh mục cho máy này', 'sp-loai')
    setErr(''); setSaving(true); setPrice(dots(money))
    try {
      const brand = p.brand || 'Khác'
      const name = p.name.trim() || autoName(p.category, brand)
      const sold = p.stock === 0 ? true : isNew ? false : p.sold && p.stock === editing?.edit?.stock
      const row: Product = {
        ...p, brand, name, model: p.model.trim(), price: money, specs: parseSpecs(specs), sold,
        id: p.id || `${slugify(name + ' ' + p.model)}-${Date.now().toString(36).slice(-5)}`, createdAt: p.createdAt || new Date().toISOString(),
        tests: p.tests.filter((t) => p.tested || t.result !== 'khong'),
      }
      await s.saveProduct(row, imgs, night)
      if (isNew) { put(DRAFT, null); put(LAST_BH, row.warranty); setDone(row) } else { s.open(null); s.say('Đã lưu thay đổi') }
    } catch (x) { setErr((x as Error).message) } finally { setSaving(false) }
  }
  const share = async (x: Product) => {
    const url = `${SITE_URL}/san-pham/${x.id}`
    const text = `${x.name} ${x.model}\nMới ${x.grade}%, giá ${vnd(x.price)}\nBảo hành: ${x.warranty}\n${url}`
    s.say((await copyText(text)) ? 'Đã copy, dán vào Zalo hoặc Facebook' : 'Trình duyệt chặn copy')
  }

  if (done) return (
    <Sheet open={!!editing} onClose={() => s.open(null)} title="Đã đăng bán">
      <p className="flex items-center gap-2 text-lg font-bold"><CircleCheck className="shrink-0 text-xanh-dam" />{done.name}</p>
      <p className="so mt-1 text-mo">{done.model} · {vnd(done.price)} · {done.stock} máy</p>
      <div className="mt-5 grid gap-2.5">
        <button type="button" className="nut-cam min-h-13" onClick={() => s.open({ edit: null })}>Đăng máy khác</button>
        <button type="button" className="nut-vien min-h-13" onClick={() => s.open({ edit: null, from: done })}>Đăng thêm máy cùng mẫu</button>
        <button type="button" className="nut-vien min-h-13" onClick={() => share(done)}><Copy size={17} />Copy tin rao kèm link</button>
        <button type="button" className="nut min-h-13 text-mo" onClick={() => s.open(null)}>Xong</button>
      </div>
    </Sheet>
  )
  return (
    <Sheet open={!!editing} onClose={() => !saving && s.open(null)} title={isNew ? 'Đăng sản phẩm' : 'Sửa sản phẩm'}
      foot={<div>{err && <p role="alert" className="mb-2 text-sm font-medium text-[#b91c1c]">{err}</p>}<button form="sp" className="nut-cam min-h-14 w-full text-base" disabled={saving || working > 0}>{(saving || working > 0) && <LoaderCircle size={18} className="animate-spin" />}{working ? 'Đang nén ảnh…' : saving ? 'Đang lưu…' : isNew ? 'Đăng bán' : 'Lưu thay đổi'}</button></div>}>
      <form id="sp" noValidate onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <Photos big label="Ảnh máy" items={imgs} set={setImgs} onBusy={(d) => setWorking((n) => n + d)} />
        <div>
          <label className="nhan" htmlFor="sp-model">Mã model</label>
          <input id="sp-model" className="o-nhap so min-h-13 text-lg font-semibold uppercase placeholder:font-normal placeholder:normal-case" autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="next" placeholder="Gõ mã trên tem, VD DS-2CD1023" value={p.model} onChange={(e) => applyModel(e.target.value)} />
          {similar.length > 0 && <div className="cuon mt-2" role="group" aria-label="Gợi ý mã">{similar.map((k) => <button key={k.model} type="button" className="chip so border-xanh text-xanh-dam" onClick={() => applyModel(k.model)}>{k.model}</button>)}</div>}
          {filled && <p className="mt-2 rounded-lg bg-xanh-nhat px-3 py-2 text-sm">Đã điền sẵn tên và thông số: <b>{filled.name}</b></p>}
        </div>
        {(needKind || (isNew && touched.current.has('category') && !filled)) && (
          <div id="sp-loai" tabIndex={-1} className="grid gap-4 rounded-xl bg-cam-nhat p-3">
            <fieldset><legend className="nhan">Loại máy</legend><Chips options={CATEGORIES} value={p.category} onPick={(category) => setKind({ category })} /></fieldset>
            <fieldset><legend className="nhan">Hãng</legend><Chips options={BRANDS} value={p.brand} onPick={(brand) => setKind({ brand })} /></fieldset>
          </div>)}
        <div className="grid grid-cols-[1.5fr_1fr] gap-3">
          <div>
            <label className="nhan" htmlFor="sp-gia">Giá bán</label>
            <input id="sp-gia" className="o-nhap so min-h-13 text-lg font-semibold" inputMode="numeric" enterKeyHint="done" placeholder="390" value={price} onChange={(e) => { touched.current.add('price'); setPrice(dots(e.target.value)) }} onBlur={() => setPrice((v) => (digits(v) ? dots(fullPrice(digits(v))) : v))} aria-describedby="sp-gia-h" />
          </div>
          <div>
            <span className="nhan" id="sp-kho-l">Số lượng</span>
            <div className="flex min-h-13 items-center rounded-lg border border-[#94a3b8] bg-white" role="group" aria-labelledby="sp-kho-l">
              <button type="button" className="grid size-12 shrink-0 place-items-center text-xl" aria-label="Bớt số lượng" onClick={() => up({ stock: Math.max(0, p.stock - 1) })}>−</button>
              <input id="sp-kho" aria-label="Số lượng" className="so w-full min-w-0 text-center text-lg font-semibold" inputMode="numeric" value={p.stock} onChange={(e) => up({ stock: Math.min(9999, digits(e.target.value)) })} />
              <button type="button" className="grid size-12 shrink-0 place-items-center text-xl" aria-label="Thêm số lượng" onClick={() => up({ stock: Math.min(9999, p.stock + 1) })}>+</button>
            </div>
          </div>
          <p id="sp-gia-h" className="col-span-2 -mt-1.5 text-[13px] text-mo">{digits(price) > 0 && digits(price) < 10_000 ? <>Hiểu là <b className="text-navy">{vnd(fullPrice(digits(price)))}</b></> : 'Gõ tắt được: 390 là 390.000đ'}
            {isNew && filled?.price && !digits(price) ? <button type="button" className="ml-2 min-h-11 font-semibold text-xanh-dam underline underline-offset-4" onClick={() => setPrice(dots(filled.price!))}>Lấy giá máy trước {vnd(filled.price)}</button> : null}</p>
        </div>
        <fieldset><legend className="nhan">Tình trạng</legend><Chips multi options={CONDITIONS} value={p.conditions} onPick={(c) => { const conditions = flip(p.conditions, c); const g = conditions.includes(c) ? c.match(/(\d+)%/)?.[1] : null; up({ conditions: g ? conditions.filter((x) => x === c || !/%/.test(x)) : conditions, ...(g && { grade: Number(g) }) }) }} /></fieldset>
        {isNew && <label className="flex min-h-13 items-center gap-3 rounded-lg border border-vien px-3">
          <input id="sp-test" type="checkbox" className="size-6 shrink-0 accent-xanh-dam" checked={p.tested} onChange={(e) => setP((o) => ({ ...o, tested: e.target.checked, tests: e.target.checked ? allPass(o.category) : [] }))} />
          <span className="text-[15px] font-semibold">Tôi đã test, máy đạt hết<span className="block text-[13px] font-normal text-mo">{testItems(p.category).join(', ')}</span></span></label>}
        <details className="group rounded-xl border border-vien" open={!isNew}>
          <summary className="flex min-h-13 list-none items-center justify-between gap-3 px-3 font-semibold"><span>Thêm chi tiết<span className="block text-[13px] font-normal text-mo">{p.warranty === 'Không bảo hành' ? p.warranty : 'BH ' + p.warranty} · mới {p.grade}%</span></span><span aria-hidden className="text-2xl font-normal text-xanh-dam group-open:rotate-45">+</span></summary>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 border-t border-vien p-3">
            <div><label className="nhan" htmlFor="sp-ten">Tên máy</label><input id="sp-ten" className="o-nhap" placeholder="Tự đặt theo loại và hãng" value={p.name} onChange={(e) => up({ name: e.target.value })} /></div>
            <fieldset><legend className="nhan">Bảo hành</legend><Chips options={WARRANTIES} value={p.warranty} onPick={(warranty) => up({ warranty })} /></fieldset>
            <div><label className="nhan" htmlFor="sp-moi">Độ mới: <span className="so text-cam">{p.grade}%</span></label><input id="sp-moi" type="range" min={50} max={100} value={p.grade} onChange={(e) => up({ grade: Number(e.target.value) })} className="h-11 w-full accent-cam" /></div>
            <div><label className="nhan" htmlFor="sp-note">Ghi chú tình trạng</label><textarea id="sp-note" rows={3} className="o-nhap" placeholder="Vỏ trầy nhẹ, đã reset, kèm nguồn…" value={p.note} onChange={(e) => up({ note: e.target.value })} />
              <div className="cuon mt-2">{['Vỏ trầy nhẹ', 'Đã reset mật khẩu', 'Kèm nguồn', 'Không kèm nguồn', 'Còn hộp'].map((t) => <button key={t} type="button" className="chip" onClick={() => up({ note: p.note.includes(t) ? p.note : (p.note.trim() ? p.note.trim().replace(/[.,]?$/, ', ') : '') + t })}>+ {t}</button>)}</div></div>
            {!isNew && <><fieldset><legend className="nhan">Danh mục</legend><Chips options={CATEGORIES} value={p.category} onPick={(category) => up({ category })} /></fieldset>
              <fieldset><legend className="nhan">Hãng</legend><Chips options={BRANDS} value={p.brand} onPick={(brand) => up({ brand })} /></fieldset></>}
            {isNew && !needKind && !(touched.current.has('category') && !filled) && p.category && <p className="text-sm">Loại: <b>{p.category}</b>, hãng <b>{p.brand}</b> <button type="button" className="min-h-11 font-semibold text-xanh-dam underline underline-offset-4" onClick={() => { setFilled(null); up({ category: p.category }) }}>Đổi</button></p>}
            <fieldset><legend className="nhan">Tương thích</legend><Chips multi options={COMPAT} value={p.compat} onPick={(c) => up({ compat: flip(p.compat, c) })} /></fieldset>
            {p.tests.length > 0 && <fieldset><legend className="nhan">Biên bản test</legend>
              {!isNew && <label className="mb-1 flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-xanh-dam" checked={p.tested} onChange={(e) => up({ tested: e.target.checked })} />Gắn nhãn "Đã test kỹ"</label>}
              <div className="grid gap-2">{p.tests.map((t, i) => (
                <div key={t.label} className="flex items-center justify-between gap-2"><label htmlFor={'t' + i} className="text-[15px]">{t.label}</label>
                  <select id={'t' + i} className="h-11 rounded-lg border border-[#94a3b8] bg-white px-2" value={t.result} onChange={(e) => up({ tests: p.tests.map((x, j) => (j === i ? { ...x, result: e.target.value as TestResult } : x)) })}><option value="dat">Đạt</option><option value="loi">Có lỗi</option><option value="khong">Không áp dụng</option></select></div>))}</div></fieldset>}
            <Photos label="Ảnh test hồng ngoại / ban đêm" items={night} set={setNight} onBusy={(d) => setWorking((n) => n + d)} />
            <div><label className="nhan" htmlFor="sp-video">Link video test</label><input id="sp-video" type="url" inputMode="url" className="o-nhap" autoCapitalize="none" placeholder="https:// YouTube, TikTok, Facebook" value={p.videoUrl ?? ''} onChange={(e) => up({ videoUrl: e.target.value.trim() })} /></div>
            <div><label className="nhan" htmlFor="sp-tt">Thông số tóm tắt</label><input id="sp-tt" className="o-nhap" placeholder="2MP, H.265+, hồng ngoại 30m, PoE" value={p.summary} onChange={(e) => up({ summary: e.target.value })} /></div>
            <div><label className="nhan" htmlFor="sp-specs">Bảng thông số</label><textarea id="sp-specs" rows={4} className="o-nhap" placeholder={'Độ phân giải: 2MP\nHồng ngoại: 30m'} value={specs} onChange={(e) => { touched.current.add('specs'); setSpecs(e.target.value) }} /><p className="mt-1 text-[13px] text-mo">Mỗi dòng một mục, dạng "Tên: giá trị".</p></div>
          </div>
        </details>
      </form>
    </Sheet>
  )
}
