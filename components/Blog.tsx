'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, MessageCircle, Phone, Search } from 'lucide-react'
import { COMPANY, ZALO, tel } from '@/data/company'
import { POST_CATS, POSTS } from '@/data/posts'
import { plain } from '@/lib/format'
import type { Post } from '@/lib/types'
import { Img } from './ui'

export const PostCard = ({ p }: { p: Post }) => (
  <article className="flex gap-3 rounded-xl border border-vien bg-white p-3 sm:flex-col sm:p-0 sm:pb-4">
    <Link href={`/bai-viet/${p.slug}`} tabIndex={-1} aria-hidden className="relative size-24 shrink-0 overflow-hidden rounded-lg sm:aspect-[16/9] sm:size-auto sm:rounded-b-none sm:rounded-t-xl"><Img src={p.img} alt="" className="absolute inset-0 size-full object-cover" /></Link>
    <div className="min-w-0 sm:px-4"><p className="text-[13px] font-medium text-xanh-dam">{p.cat}</p><h3 className="mt-0.5 font-semibold leading-snug"><Link href={`/bai-viet/${p.slug}`} className="hover:text-xanh-dam">{p.title}</Link></h3><p className="mt-1.5 line-clamp-2 hidden text-sm leading-relaxed text-mo sm:block">{p.desc}</p></div>
  </article>
)

export function BlogIndex() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const words = plain(q).split(/\s+/).filter(Boolean)
  const list = POSTS.filter((p) => (!cat || p.cat === cat) && words.every((w) => plain(p.title + ' ' + p.desc + ' ' + p.cat + ' ' + p.body.flat(2).join(' ')).includes(w)))
  return (
    <section className="khung pt-6">
      <h1 className="text-2xl font-bold md:text-4xl">Kinh nghiệm mua bán đồ CCTV và IT cũ</h1>
      <div className="relative mt-4 max-w-xl"><Search size={19} className="absolute left-3 top-1/2 -translate-y-1/2 text-mo" /><input id="tim-bai" type="search" className="o-nhap pl-10" placeholder="Tìm bài: ổ cứng, PoE, laptop…" aria-label="Tìm bài viết" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="cuon -mx-4 px-4 py-3" role="group" aria-label="Chuyên mục"><button type="button" className="chip" aria-pressed={!cat} onClick={() => setCat('')}>Tất cả ({POSTS.length})</button>{POST_CATS.map((c) => <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(cat === c ? '' : c)}>{c}</button>)}</div>
      {list.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">{list.map((p) => <PostCard key={p.slug} p={p} />)}</div>
        : <p className="rounded-xl border border-vien bg-white py-10 text-center text-mo">Không có bài nào khớp "{q}".</p>}
    </section>
  )
}

export function PostView({ slug }: { slug: string }) {
  const p = POSTS.find((x) => x.slug === slug)
  if (!p) return <div className="khung py-20 text-center"><p className="font-semibold">Không tìm thấy bài viết</p><Link href="/bai-viet" className="nut-xanh mt-4">Xem tất cả bài</Link></div>
  const more = POSTS.filter((x) => x.slug !== slug && x.cat === p.cat).slice(0, 3)
  return (
    <>
      <article className="khung max-w-3xl pt-2">
        <Link href="/bai-viet" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-xanh-dam"><ArrowLeft size={18} />Tất cả bài viết</Link>
        <p className="mt-2 text-sm font-medium text-mo">{p.cat}</p>
        <h1 className="mt-1 text-[28px] font-bold leading-tight md:text-4xl">{p.title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-[#334155]">{p.desc}</p>
        <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-xl"><Img src={p.img} alt={p.title} eager className="absolute inset-0 size-full object-cover" /></div>
        <div className="mt-6 text-[17px] leading-[1.75]">
          {p.body.map(([h, ...blocks]) => (
            <section key={h} className="mt-8"><h2 className="text-xl font-bold leading-snug md:text-2xl">{h}</h2>
              {blocks.map((b, i) => Array.isArray(b) ? <ul key={i} className="mt-3 list-disc space-y-2 pl-5 marker:text-xanh">{b.map((x) => <li key={x}>{x}</li>)}</ul> : <p key={i} className="mt-3">{b}</p>)}
            </section>))}
          <section className="mt-8 border-t border-vien pt-6"><h2 className="text-xl font-bold">Câu hỏi thường gặp</h2>{p.faq.map(([q, a]) => <div key={q} className="mt-3"><h3 className="font-semibold">{q}</h3><p className="mt-1">{a}</p></div>)}</section>
        </div>
        <div className="mt-8 rounded-xl bg-navy p-5 text-white"><p className="text-lg font-bold">Cần mua hoặc bán thiết bị cũ?</p><p className="mt-1 text-[#c6d1e0]">Ghé {COMPANY.address}, hoặc liên hệ ngay:</p>
          <div className="mt-4 flex flex-wrap gap-2.5"><a href={ZALO} target="_blank" rel="noopener" className="nut-xanh hover:bg-navy-2"><MessageCircle size={18} />Chat Zalo</a><a href={tel(COMPANY.hotline)} className="nut so border border-white"><Phone size={17} />{COMPANY.hotline}</a></div></div>
      </article>
      {more.length > 0 && <section className="khung mt-10"><h2 className="mb-3 text-xl font-bold">Cùng chuyên mục</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <PostCard key={x.slug} p={x} />)}</div></section>}
    </>
  )
}
