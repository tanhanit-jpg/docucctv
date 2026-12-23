'use client'
import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { Copy, MessageCircle, Phone } from 'lucide-react'
import { BUYBACK } from '@/data/buyback'
import { COMPANY, ZALO, tel } from '@/data/company'
import { copyText, makeCode, validPhone } from '@/lib/format'
import { useShop } from '@/store/ShopProvider'
import { Chips, Img, useDraft } from './ui'

export function BuybackBanner() {
  return (
    <section className="mt-10 bg-cam text-white">
      <div className="grid items-stretch md:grid-cols-[1.15fr_1fr]">
        <div className="px-4 py-8 md:py-12 md:pr-10 md:pl-[max(16px,calc((100vw-72rem)/2+16px))]">
          <h2 className="text-[26px] font-extrabold leading-tight md:text-4xl">Thu mua thanh lý tận nơi, giá cao</h2>
          <p className="mt-3 max-w-[46ch] leading-relaxed">Camera, đầu ghi, thiết bị mạng, máy tính, máy in và trọn gói dự án tại TP.HCM và vùng lân cận.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/thu-mua" className="nut min-h-12 bg-white text-navy hover:bg-navy hover:text-white">Gửi danh sách báo giá</Link>
            <a href={tel(COMPANY.hotline)} className="nut so min-h-12 border-2 border-white text-white hover:bg-white hover:text-navy"><Phone size={18} />{COMPANY.hotline}</a>
          </div>
        </div>
        <div className="relative min-h-48"><Img src="/images/dau-ghi-va-camera.webp" alt="Đầu ghi, camera và switch mạng cũ" className="absolute inset-0 size-full object-cover" /></div>
      </div>
    </section>
  )
}

const WORKING = ['Còn chạy tốt', 'Chạy một phần', 'Hỏng hoặc không rõ'] as const
const INIT = { cat: BUYBACK[0].name as string, list: '', state: WORKING[0] as string, area: '', name: '', phone: '', pickup: false }

export function BuybackPage() {
  const { say, sendRequest } = useShop()
  const [f, set] = useDraft('vb_draft_buyback', INIT)
  const [err, setErr] = useState<Record<string, string>>({})
  const [out, setOut] = useState('')
  const [sent, setSent] = useState<'cho' | 'ok' | 'demo' | 'loi'>('cho')
  const pick = (name: string) => { set({ cat: name }); document.getElementById('bao-gia')?.scrollIntoView({ behavior: 'smooth' }) }
  const copy = async (t = out) => say((await copyText(t)) ? 'Đã copy, dán vào Zalo để gửi' : 'Trình duyệt chặn copy, hãy bôi đen nội dung để copy')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const x: Record<string, string> = {}
    if (!f.list.trim()) x['tm-list'] = 'Ghi ít nhất một thiết bị và số lượng'
    if (!f.name.trim()) x['tm-ten'] = 'Nhập tên để tiện liên hệ'
    if (!validPhone(f.phone)) x['tm-sdt'] = 'Số Zalo cần 10 số, VD 0935 824 586'
    setErr(x)
    const first = Object.keys(x)[0]
    if (first) return document.getElementById(first)?.focus()
    const code = makeCode('TM')
    const t = [`💰 YÊU CẦU BÁO GIÁ THU MUA ${code}`, `Nhóm: ${f.cat}`, '━━━━━━━━━━━━━━', f.list.trim(), '━━━━━━━━━━━━━━', `Tình trạng: ${f.state}`,
      ...(f.area.trim() ? [`Khu vực: ${f.area.trim()}`] : []), `Cần tháo dỡ tận nơi: ${f.pickup ? 'Có' : 'Không'}`, `Liên hệ: ${f.name.trim()} – ${f.phone.trim()}`, 'Em gửi hình thiết bị bên dưới, nhờ shop báo giá.'].join('\n')
    setOut(t); copy(t); setSent('cho')
    sendRequest({ code, kind: 'thu_mua', customer: f.name.trim(), phone: f.phone, lines: [], note: [f.cat, f.list.trim(), 'Tình trạng: ' + f.state, ...(f.area.trim() ? ['Khu vực: ' + f.area.trim()] : []), ...(f.pickup ? ['Cần tháo dỡ tận nơi'] : [])].join('\n') }).then(setSent)
    setTimeout(() => document.getElementById('kq')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }
  const E = ({ id }: { id: string }) => <p id={id + '-e'} className="text-sm text-[#b91c1c]">{err[id]}</p>
  return (
    <>
      <section className="bg-cam text-white"><div className="khung py-8 md:py-12">
        <h1 className="text-3xl font-extrabold leading-tight md:text-[44px]">Thu mua thanh lý thiết bị cũ tận nơi</h1>
        <p className="mt-3 max-w-[56ch] text-base leading-relaxed md:text-lg">Gửi danh sách và hình qua Zalo, Vương Bách báo giá rồi hẹn đến lấy tại TP.HCM và vùng lân cận.</p>
        <div className="mt-5 flex flex-wrap gap-3"><a href="#bao-gia" onClick={(e) => { e.preventDefault(); document.getElementById('bao-gia')?.scrollIntoView({ behavior: 'smooth' }) }} className="nut min-h-12 bg-white text-navy">Điền form báo giá</a><a href={tel(COMPANY.hotline)} className="nut so min-h-12 border-2 border-white"><Phone size={18} />{COMPANY.hotline}</a></div>
      </div></section>
      <section className="khung pt-8">
        <h2 className="mb-4 text-xl font-bold md:text-2xl">Vương Bách mua những gì?</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {BUYBACK.map((b, i) => (
            <li key={b.id} className={`flex overflow-hidden rounded-xl border border-vien bg-white ${i === BUYBACK.length - 1 ? 'md:col-span-2' : ''}`}>
              <div className="relative w-[32%] shrink-0"><Img src={b.img} alt="" className="absolute inset-0 size-full object-cover" /></div>
              <div className="min-w-0 p-4"><h3 className="font-bold leading-snug">{b.name}</h3><p className="mt-1 text-sm leading-relaxed text-mo">{b.items}</p><p className="mt-2 text-sm leading-relaxed">{b.tip}</p>
                <button type="button" onClick={() => pick(b.name)} className="mt-1 min-h-11 font-semibold text-xanh-dam underline underline-offset-4">Báo giá nhóm này</button></div>
            </li>))}
        </ul>
      </section>
      <section id="bao-gia" className="khung scroll-mt-32 pt-10">
        <div className="grid gap-8 rounded-xl border border-vien bg-white p-4 md:grid-cols-[1.4fr_1fr] md:p-8">
          <form noValidate onSubmit={submit} className="grid min-w-0 gap-5">
            <h2 className="text-xl font-bold md:text-2xl">Yêu cầu báo giá nhanh</h2>
            <fieldset><legend className="nhan">Nhóm thiết bị</legend><select aria-label="Nhóm thiết bị" className="o-nhap" value={f.cat} onChange={(e) => set({ cat: e.target.value })}>{BUYBACK.map((b) => <option key={b.id}>{b.name}</option>)}</select></fieldset>
            <div><label className="nhan" htmlFor="tm-list">Danh sách thiết bị và số lượng</label><textarea id="tm-list" rows={4} className="o-nhap" placeholder={'8 camera Hikvision DS-2CD1023G0E-I\n1 đầu ghi 8 kênh, còn ổ cứng 2TB'} value={f.list} onChange={(e) => set({ list: e.target.value })} aria-describedby="tm-list-e" /><E id="tm-list" /></div>
            <fieldset><legend className="nhan">Tình trạng chung</legend><Chips options={WORKING} value={f.state} onPick={(state) => set({ state })} /></fieldset>
            <div><label className="nhan" htmlFor="tm-kv">Khu vực</label><input id="tm-kv" className="o-nhap" placeholder="Quận/phường, tỉnh" value={f.area} onChange={(e) => set({ area: e.target.value })} /></div>
            <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-xanh-dam" checked={f.pickup} onChange={(e) => set({ pickup: e.target.checked })} />Cần tháo dỡ tận nơi</label>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="nhan" htmlFor="tm-ten">Tên của bạn</label><input id="tm-ten" className="o-nhap" autoComplete="name" value={f.name} onChange={(e) => set({ name: e.target.value })} aria-describedby="tm-ten-e" /><E id="tm-ten" /></div>
              <div><label className="nhan" htmlFor="tm-sdt">Số Zalo</label><input id="tm-sdt" type="tel" className="o-nhap" autoComplete="tel" value={f.phone} onChange={(e) => set({ phone: e.target.value })} aria-describedby="tm-sdt-e" /><E id="tm-sdt" /></div>
            </div>
            <button className="nut-cam min-h-12">Gửi yêu cầu báo giá</button>
            {out && <div id="kq" className="rounded-xl bg-xanh-nhat p-4"><p className="mb-2 font-semibold" role="status">{sent === 'cho' ? 'Đang gửi…' : sent === 'ok' ? 'Vương Bách đã nhận yêu cầu. Gửi thêm hình qua Zalo để được báo giá sát hơn:' : 'Bấm Gửi Zalo rồi dán nội dung này, kèm hình thiết bị:'}</p><pre className="whitespace-pre-wrap rounded-lg bg-white p-3 font-sans text-sm leading-relaxed">{out}</pre>
              <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" className="nut-vien px-2" onClick={() => copy()}><Copy size={17} />Copy</button><a href={ZALO} target="_blank" rel="noopener" onClick={() => copy()} className="nut-xanh px-2"><MessageCircle size={18} />Gửi Zalo</a></div></div>}
          </form>
          <aside className="h-fit rounded-xl bg-navy p-5 text-[#d5deea]">
            <h3 className="font-bold text-white">Giá phụ thuộc vào đâu?</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed"><li>Đời máy và khả năng bán lại</li><li>Còn mật khẩu, còn nguồn hay không</li><li>Số lượng cùng một mẫu</li><li>Công tháo dỡ và vận chuyển</li></ul>
            <p className="mt-4 text-[15px] leading-relaxed">Cần nói chuyện trực tiếp? Gọi <a className="so whitespace-nowrap font-bold text-white underline" href={tel(COMPANY.hotline)}>{COMPANY.hotline}</a>, {COMPANY.hours}.</p>
          </aside>
        </div>
      </section>
    </>
  )
}
