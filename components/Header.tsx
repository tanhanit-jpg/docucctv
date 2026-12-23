'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useRef } from 'react'
import { Inbox, Search, ShoppingCart, X } from 'lucide-react'
import { COMPANY } from '@/data/company'
import { useShop } from '@/store/ShopProvider'

const NAV = [['/', 'Mua hàng'], ['/thu-mua', 'Thu mua thanh lý'], ['/bai-viet', 'Bài viết']] as const

export function Logo() {
  const { open, isAdmin } = useShop()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const held = useRef(false)
  const stop = () => clearTimeout(timer.current)
  const start = () => { held.current = false; stop(); timer.current = setTimeout(() => { held.current = true; open(isAdmin ? 'settings' : 'pin') }, 2000) }
  return (
    <Link href="/" className="flex select-none items-center gap-2.5 [-webkit-touch-callout:none]" draggable={false} aria-label={COMPANY.app + ', trang chủ'}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()} onClick={(e) => { if (held.current) { e.preventDefault(); held.current = false } }}>
      <span className="grid size-10 place-items-center rounded-lg bg-xanh-dam text-lg font-extrabold tracking-tighter text-white">VB</span>
      <span className="leading-tight"><b className="block text-[15px] font-bold text-white">Chợ Đồ Cũ CCTV</b><span className="block text-xs text-[#b8c4d6]">Vương Bách</span></span>
    </Link>
  )
}

export function Header() {
  const { filters, setFilters, cartCount, open, isAdmin, newCount } = useShop()
  const path = usePathname()
  const router = useRouter()
  return (
    <>
      <header className="sticky top-0 z-30 bg-navy">
        <div className="khung flex flex-wrap items-center gap-x-4 gap-y-2 py-2 md:flex-nowrap">
          <Logo />
          <nav className="ml-auto hidden md:order-3 md:ml-0 md:flex" aria-label="Chính">
            {NAV.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? 'page' : undefined} className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-[15px] font-medium text-[#d5deea] hover:text-white aria-[current]:text-white aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8">{t}</Link>)}
          </nav>
          {isAdmin && <button type="button" onClick={() => open('inbox')} className="relative -mr-3 ml-auto grid size-11 place-items-center rounded-lg text-white hover:bg-navy-2 md:order-4 md:ml-0" aria-label={`Đơn và yêu cầu, ${newCount} mới`}>
            <Inbox size={24} />
            {newCount > 0 && <span className="so absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-cam px-1 text-xs font-bold text-white">{newCount}</span>}
          </button>}
          <button type="button" onClick={() => open('cart')} className={`relative grid size-11 place-items-center rounded-lg text-white hover:bg-navy-2 md:order-4 md:ml-0 ${isAdmin ? '' : 'ml-auto'}`} aria-label={`Giỏ giữ hàng, ${cartCount} máy`}>
            <ShoppingCart size={24} />
            {cartCount > 0 && <span className="so absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-cam px-1 text-xs font-bold text-white">{cartCount}</span>}
          </button>
          <form role="search" className="relative w-full md:order-2 md:flex-1" onSubmit={(e) => { e.preventDefault(); if (path !== '/') router.push('/'); (document.activeElement as HTMLElement | null)?.blur(); setTimeout(() => document.getElementById('hang')?.scrollIntoView(), 60) }}>
            <Search size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mo" />
            <input id="tim" type="search" enterKeyHint="search" autoComplete="off" autoCapitalize="characters" value={filters.q} onChange={(e) => setFilters({ q: e.target.value })}
              placeholder="Tìm mã, VD: DS-2CD1023G0E-I" aria-label="Tìm theo mã model hoặc tên máy" className="h-11 w-full rounded-lg bg-white pl-10 pr-11 text-base text-navy placeholder:text-mo [&::-webkit-search-cancel-button]:hidden" />
            {filters.q && <button type="button" onClick={() => setFilters({ q: '' })} aria-label="Xóa từ khóa" className="absolute right-0 top-0 grid size-11 place-items-center text-mo"><X size={18} /></button>}
          </form>
        </div>
      </header>
      <nav className="bg-navy md:hidden" aria-label="Chính">
        <div className="grid grid-cols-3 px-2">
          {NAV.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? 'page' : undefined} className="flex min-h-11 items-center justify-center whitespace-nowrap border-b-[3px] border-transparent text-sm font-medium text-[#b8c4d6] aria-[current]:border-[#38bdf8] aria-[current]:text-white">{t}</Link>)}
        </div>
      </nav>
    </>
  )
}
