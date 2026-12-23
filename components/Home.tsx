'use client'
import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { HOME_FAQ } from '@/data/buyback'
import { COMPANY } from '@/data/company'
import { POSTS } from '@/data/posts'
import { PostCard } from './Blog'
import { BuybackBanner } from './Buyback'
import { Catalog } from './Catalog'
import { Img } from './ui'

const PICKS = [0, 6, 11, 17].map((i) => POSTS[i])

export function Home() {
  return (
    <>
      <section className="overflow-hidden bg-navy text-white">
        <div className="grid grid-cols-[1.55fr_1fr] items-stretch md:grid-cols-2">
          <div className="py-5 pl-4 pr-3 md:py-14 md:pr-10 md:pl-[max(16px,calc((100vw-72rem)/2+16px))]">
            <h1 className="text-[23px] font-extrabold leading-[1.15] md:text-[46px] md:leading-[1.08]">Đồ CCTV cũ đã test, giá cho thợ</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#c6d1e0] md:mt-4 md:text-lg">Chọn máy, đặt giữ qua Zalo, nhận tại Phú Thọ Hòa.</p>
            <p className="mt-6 hidden items-start gap-2 text-[15px] text-[#c6d1e0] md:flex"><MapPin size={18} className="mt-0.5 shrink-0" />{COMPANY.address}</p>
          </div>
          <div className="relative min-h-32"><Img src="/images/dau-ghi-nvr-poe.webp" alt="Đầu ghi PoE 8 cổng nối với camera IP" eager className="absolute inset-0 size-full object-cover object-[35%_50%]" /></div>
        </div>
      </section>
      <Catalog />
      <BuybackBanner />
      <section className="khung pt-10">
        <div className="mb-3 flex items-baseline justify-between gap-3"><h2 className="text-xl font-bold md:text-2xl">Kinh nghiệm mua bán</h2><Link href="/bai-viet" className="flex min-h-11 items-center whitespace-nowrap font-semibold text-xanh-dam underline underline-offset-4">Xem 20 bài</Link></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{PICKS.map((p) => <PostCard key={p.slug} p={p} />)}</div>
      </section>
      <section className="khung max-w-3xl pt-10">
        <h2 className="mb-2 text-xl font-bold md:text-2xl">Khách hay hỏi</h2>
        <div className="divide-y divide-vien border-y border-vien">{HOME_FAQ.map(([q, a]) => <details key={q} className="group py-1"><summary className="flex min-h-12 list-none items-center justify-between gap-3 font-semibold">{q}<span aria-hidden className="text-2xl font-normal text-xanh-dam transition-transform group-open:rotate-45">+</span></summary><p className="pb-4 leading-relaxed text-[#334155]">{a}</p></details>)}</div>
      </section>
    </>
  )
}
