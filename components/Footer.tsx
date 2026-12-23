'use client'
import Link from 'next/link'
import { Calculator, Lock, LockOpen, MessageCircle, Phone, Plus } from 'lucide-react'
import { COMPANY, ZALO, tel } from '@/data/company'
import { useShop } from '@/store/ShopProvider'

export function Footer() {
  const { open, isAdmin } = useShop()
  const T = ({ n }: { n: string }) => <a href={tel(n)} className="so inline-flex min-h-8 items-center whitespace-nowrap font-semibold text-white underline-offset-4 hover:underline">{n}</a>
  return (
    <footer className={`mt-12 bg-navy text-[15px] leading-relaxed text-[#c6d1e0] ${isAdmin ? 'pb-40 md:pb-24' : 'pb-24 md:pb-8'}`}>
      <div className="khung grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="mb-3 font-bold text-white">{COMPANY.name}</p>
          <p>{COMPANY.address}</p>
          <p>{COMPANY.hours}</p>
          <p className="mt-3"><a className="hover:underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></p>
          <p><a className="hover:underline" href={`https://${COMPANY.website}`} target="_blank" rel="noopener">{COMPANY.website}</a></p>
        </div>
        <dl className="grid content-start gap-3">
          <div><dt>Hotline/Zalo</dt><dd><T n={COMPANY.hotline} /></dd></div>
          <div><dt>Kỹ thuật</dt><dd className="flex flex-wrap gap-x-4">{COMPANY.tech.map((n) => <T key={n} n={n} />)}</dd></div>
        </dl>
        <dl className="grid content-start gap-3">
          <div><dt>Kế toán</dt><dd><T n={COMPANY.accounting} /></dd></div>
          <div><dt>Phản ánh dịch vụ</dt><dd><T n={COMPANY.complaint} /></dd></div>
        </dl>
      </div>
      <div className="khung flex items-center justify-between gap-4 border-t border-[#334155] pt-3 text-sm">
        <Link href="/nguon-anh" className="flex min-h-11 items-center hover:underline">Nguồn ảnh minh họa</Link>
        <button type="button" onClick={() => open(isAdmin ? 'settings' : 'pin')} aria-label={isAdmin ? 'Cài đặt quản trị' : 'Đăng nhập quản trị'} className="grid size-11 place-items-center rounded-lg text-[#94a3b8] hover:bg-navy-2 hover:text-white">
          {isAdmin ? <LockOpen size={18} /> : <Lock size={18} />}
        </button>
      </div>
    </footer>
  )
}

export function BottomBar() {
  const { isAdmin, open } = useShop()
  const c = 'flex min-h-14 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold'
  return (
    <>
      {isAdmin && (
        <button type="button" onClick={() => open({ edit: null })} className="nut-cam fixed bottom-[calc(72px+env(safe-area-inset-bottom))] right-4 z-30 min-h-12 rounded-full shadow-lg md:bottom-6 md:right-6">
          <Plus size={20} /> Đăng sản phẩm
        </button>
      )}
      <nav aria-label="Liên hệ nhanh" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-vien bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <a href={tel(COMPANY.hotline)} className={`${c} text-navy`}><Phone size={20} />Gọi ngay</a>
        <a href={ZALO} target="_blank" rel="noopener" className={`${c} text-xanh-dam`}><MessageCircle size={20} />Chat Zalo</a>
        <Link href="/thu-mua" className={`${c} bg-cam text-white`}><Calculator size={20} />Định giá thu mua</Link>
      </nav>
    </>
  )
}
