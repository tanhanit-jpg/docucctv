'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowLeft, BellRing, Check, CirclePlay, Share2, ChevronLeft, ChevronRight, MessageCircle, Minus, Pencil, Phone, ShieldCheck, X } from 'lucide-react'
import { COMPANY, SITE_URL, ZALO, tel } from '@/data/company'
import { copyText, isSoldOut, isStockPhoto, vnd } from '@/lib/format'
import { productText } from '@/lib/orders'
import type { Product } from '@/lib/types'
import { useShop } from '@/store/ShopProvider'
import { ProductCard } from './ProductCard'
import { Img } from './ui'

const RESULT = {
  dat: { t: 'Đạt', i: Check, c: 'bg-xanh-nhat text-xanh-dam' },
  loi: { t: 'Có lỗi', i: X, c: 'bg-[#fee2e2] text-[#b91c1c]' },
  khong: { t: 'Không áp dụng', i: Minus, c: 'bg-[#e8eef5] text-mo' },
}

function Gallery({ p }: { p: Product }) {
  const [tab, setTab] = useState<'day' | 'night'>('day')
  const [n, setN] = useState(0)
  const rail = useRef<HTMLDivElement>(null)
  const imgs = tab === 'day' ? (p.images.length ? p.images : ['']) : p.nightImages
  const go = (i: number) => rail.current?.children[Math.max(0, Math.min(imgs.length - 1, i))]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  const swap = (t: 'day' | 'night') => { setTab(t); setN(0); rail.current?.scrollTo({ left: 0 }) }
  const arrow = 'absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy shadow'
  return (
    <div className="min-w-0">
      <div className="mb-2 grid grid-cols-2 rounded-lg bg-[#e8eef5] p-1" role="group" aria-label="Loại ảnh">
        <button type="button" className="min-h-11 rounded-md text-sm font-semibold aria-pressed:bg-white aria-pressed:shadow-sm" aria-pressed={tab === 'day'} onClick={() => swap('day')}>Ảnh máy ({p.images.length})</button>
        <button type="button" className="min-h-11 rounded-md text-sm font-semibold aria-pressed:bg-white aria-pressed:shadow-sm" aria-pressed={tab === 'night'} onClick={() => swap('night')}>Test hồng ngoại ({p.nightImages.length})</button>
      </div>
      {imgs.length ? (
        <>
          <div className="relative">
            <div ref={rail} tabIndex={0} role="group" aria-label="Ảnh sản phẩm, vuốt ngang để xem"
              onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(n + 1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(n - 1) } }}
              onScroll={(e) => setN(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
              className="cuon snap-x snap-mandatory gap-0 rounded-xl border border-vien bg-white">
              {imgs.map((s, i) => <div key={s + i} className="relative aspect-[4/3] w-full min-w-0 shrink-0 snap-center"><Img src={s} alt={`${p.name}, ảnh ${i + 1}`} eager={i === 0} className="absolute inset-0 size-full object-contain" /></div>)}
            </div>
            {isStockPhoto(imgs[n]) ? <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-white/95 px-2 py-1 text-xs">Ảnh minh họa, không phải ảnh máy đang bán</span>
              : <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-xanh-dam px-2 py-1 text-xs font-semibold text-white">Ảnh thật</span>}
            {n > 0 && <button type="button" className={`${arrow} left-2`} onClick={() => go(n - 1)} aria-label="Ảnh trước"><ChevronLeft /></button>}
            {n < imgs.length - 1 && <button type="button" className={`${arrow} right-2`} onClick={() => go(n + 1)} aria-label="Ảnh sau"><ChevronRight /></button>}
          </div>
          {imgs.length > 1 && <div className="cuon mt-2">{imgs.map((s, i) => <button key={s + i} type="button" onClick={() => go(i)} aria-label={`Xem ảnh ${i + 1}`} className={`relative h-14 w-[74px] shrink-0 overflow-hidden rounded-md border-2 ${i === n ? 'border-xanh' : 'border-transparent'}`}><Img src={s} alt="" className="absolute inset-0 size-full object-cover" /></button>)}</div>}
        </>
      ) : (
        <div className="grid aspect-[4/3] place-items-center rounded-xl border border-vien bg-white p-6 text-center text-sm text-mo">Máy này chưa có ảnh test ban đêm.<br />Nhắn Zalo để được gửi ảnh hoặc video test.</div>
      )}
    </div>
  )
}

export function ProductDetail({ id }: { id: string }) {
  const { products, ready, addToCart, say, isAdmin, open } = useShop()
  const p = products.find((x) => x.id === id)
  if (!p) return (
    <div className="khung py-20 text-center">
      <p className="text-lg font-semibold">{ready ? 'Máy này không còn trên chợ' : 'Đang tải…'}</p>
      {ready && <Link href="/" className="nut-xanh mt-5">Xem máy khác</Link>}
    </div>
  )
  const out = isSoldOut(p)
  const url = isStockPhoto(p.images[0]) ? undefined : `${SITE_URL}/san-pham/${p.id}`
  const copy = async () => say((await copyText(productText(p, url))) ? 'Đã copy thông tin máy, dán vào Zalo để gửi' : 'Trình duyệt chặn copy, hãy gửi mã ' + p.model)
  const share = async () => {
    const link = `${location.origin}/san-pham/${p.id}`
    const text = `${p.name} ${p.model}, mới ${p.grade}%, giá ${vnd(p.price)}. Bảo hành: ${p.warranty}`
    if (navigator.share) { try { await navigator.share({ title: p.name, text, url: link }); return } catch (e) { if ((e as Error).name === 'AbortError') return } }
    say((await copyText(text + '\n' + link)) ? 'Đã copy tin và link, dán vào Zalo hoặc Facebook' : 'Trình duyệt chặn copy')
  }
  const related = products.filter((x) => x.id !== p.id && !isSoldOut(x)).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 4)
  return (
    <>
      <div className="khung pt-2"><Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-xanh-dam"><ArrowLeft size={18} />Tất cả máy</Link></div>
      <article className="khung grid gap-6 md:grid-cols-2 md:gap-10">
        <Gallery p={p} />
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2 text-[13px] font-semibold">
            <span className="rounded-md bg-cam px-2.5 py-1 text-white">Mới {p.grade}%</span>
            {p.conditions.map((c) => <span key={c} className="rounded-md bg-cam-nhat px-2.5 py-1 text-[#9a3412]">{c}</span>)}
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight md:text-3xl">{p.name}</h1>
          <p className="so mt-1 font-medium text-mo [overflow-wrap:anywhere]">{p.brand !== 'Khác' && p.brand + ' · '}{p.model}</p>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-4"><strong className="so text-3xl font-bold">{vnd(p.price)}</strong><span className={out ? 'font-bold text-cam' : 'text-mo'}>{out ? 'ĐÃ BÁN' : `Còn ${p.stock} máy`}</span></div>
          <p className="mt-3 flex items-center gap-2 font-semibold"><ShieldCheck size={20} className="shrink-0 text-xanh-dam" />{p.warranty === 'Không bảo hành' ? p.warranty : 'Bảo hành ' + p.warranty}</p>
          {p.note && <p className="mt-3 leading-relaxed">{p.note}</p>}
          <div className="mt-5 grid gap-2.5">
            <a href={ZALO} target="_blank" rel="noopener" onClick={copy} className="nut-xanh min-h-14 text-base"><MessageCircle size={22} />Chat Zalo hỏi hàng</a>
            <a href={tel(COMPANY.hotline)} className="nut-navy so min-h-14 text-base"><Phone size={20} />Gọi giữ hàng ngay {COMPANY.hotline}</a>
            <div className="grid grid-cols-2 gap-2.5">
              {out ? <button type="button" className="nut-cam px-2" onClick={() => open({ notify: p })}><BellRing size={17} />Báo khi có hàng</button>
                : <button type="button" className="nut-vien px-2" onClick={() => addToCart(p)}>+ Thêm vào giỏ</button>}
              <button type="button" className="nut-vien px-2" onClick={share}><Share2 size={17} />Chia sẻ</button>
            </div>
            {isAdmin && <button type="button" className="nut-cam" onClick={() => open({ edit: p })}><Pencil size={17} />Sửa máy này</button>}
          </div>
          {p.videoUrl && <a href={p.videoUrl} target="_blank" rel="noopener" className="nut-vien mt-2.5 w-full"><CirclePlay size={19} />Xem video test máy này</a>}
          <p className="mt-2 text-[13px] text-mo">Bấm Chat Zalo sẽ copy sẵn mã và giá máy, bạn chỉ cần dán vào khung chat.</p>
        </div>
        <section>
          <h2 className="mb-2 text-lg font-bold">Biên bản test nhanh</h2>
          {p.tests.length ? (
            <ul className="divide-y divide-vien rounded-xl border border-vien bg-white">
              {p.tests.map((t) => { const r = RESULT[t.result]; return (
                <li key={t.label} className="flex min-h-13 items-center justify-between gap-3 px-4 py-2.5"><span><b className="font-semibold">{t.label}</b>{t.note && <span className="block text-sm text-mo">{t.note}</span>}</span>
                  <span className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-sm font-semibold ${r.c}`}><r.i size={15} />{r.t}</span></li>) })}
            </ul>) : <p className="text-mo">Chưa ghi biên bản test cho máy này.</p>}
        </section>
        <section>
          <h2 className="mb-2 text-lg font-bold">Thông số kỹ thuật</h2>
          <table className="w-full overflow-hidden rounded-xl border border-vien bg-white text-[15px]"><tbody>
            {[...p.specs, ...(p.compat.length ? [['Tương thích', p.compat.join(', ')] as [string, string]] : [])].map(([k, v], i) => (
              <tr key={k + i} className="border-b border-vien last:border-0"><th scope="row" className="w-[42%] px-4 py-2.5 text-left align-top font-medium text-mo">{k}</th><td className="px-4 py-2.5 align-top">{v}</td></tr>))}
          </tbody></table>
        </section>
      </article>
      {related.length > 0 && <section className="khung mt-12"><h2 className="mb-3 text-xl font-bold">Máy khác đang còn</h2><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>}
    </>
  )
}
