'use client'
import Link from 'next/link'
import { BadgeCheck, CopyPlus, Minus, Pencil, Plus, Trash2 } from 'lucide-react'
import { isSoldOut, isStockPhoto, vnd } from '@/lib/format'
import type { Product } from '@/lib/types'
import { useShop } from '@/store/ShopProvider'
import { Img } from './ui'

export function ProductCard({ p, list, onDelete }: { p: Product; list?: boolean; onDelete?: (p: Product) => void }) {
  const { addToCart, isAdmin, open } = useShop()
  const out = isSoldOut(p)
  const href = `/san-pham/${p.id}`
  return (
    <article className={`flex overflow-hidden rounded-xl border border-vien bg-white ${list ? 'flex-row' : 'flex-col'}`}>
      <Link href={href} tabIndex={-1} aria-hidden className={`relative block shrink-0 ${list ? 'w-[34%] max-w-52 self-stretch' : 'aspect-[4/3]'}`}>
        <Img src={p.images[0]} alt={p.name} className={`absolute inset-0 size-full object-cover ${out ? 'opacity-40 grayscale' : ''}`} />
        <span className="so absolute left-2 top-2 rounded-md bg-cam px-2 py-1 text-[13px] font-bold leading-none text-white">Mới {p.grade}%</span>
        {out && <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-navy py-1.5 text-center text-sm font-bold text-white">ĐÃ BÁN</span>}
        {!list && isStockPhoto(p.images[0]) && <span className="absolute bottom-1.5 right-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[11px] leading-tight text-navy">Ảnh minh họa</span>}
      </Link>
      <div className={`flex min-w-0 flex-1 flex-col p-3 ${out ? 'text-mo' : ''}`}>
        {p.tested && <p className="mb-1 flex items-center gap-1 text-[13px] font-semibold text-xanh-dam"><BadgeCheck size={16} className="shrink-0" />Đã test kỹ</p>}
        <h3 className="text-[15px] font-semibold leading-snug"><Link href={href} className="hover:text-xanh-dam">{p.name}</Link></h3>
        <p className="so mt-0.5 text-sm font-medium text-mo [overflow-wrap:anywhere]">{p.model}</p>
        <p className={`mt-1.5 text-sm leading-snug text-mo ${list ? 'line-clamp-2' : 'line-clamp-2'}`}>{p.summary}</p>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-2">
          <strong className="so text-lg font-bold">{vnd(p.price)}</strong>
          <span className="so text-[13px] text-mo">{out ? 'Hết hàng' : `Còn ${p.stock}`}</span>
        </div>
        <div className="mt-2 grid">
          {out ? <button type="button" onClick={() => open({ notify: p })} className="nut-vien whitespace-nowrap px-2 text-sm">Báo khi có hàng</button>
            : <button type="button" onClick={() => addToCart(p)} className="nut-xanh whitespace-nowrap px-2 text-sm">+ Thêm vào giỏ</button>}
        </div>
        {isAdmin && onDelete && <AdminRow p={p} onDelete={onDelete} />}
      </div>
    </article>
  )
}

function AdminRow({ p, onDelete }: { p: Product; onDelete: (p: Product) => void }) {
  const { setStock, toggleSold, open } = useShop()
  const out = isSoldOut(p)
  const b = 'grid size-11 place-items-center rounded-lg border border-vien bg-white text-navy hover:border-cam disabled:opacity-40'
  return (
    <div className="-mx-3 -mb-3 mt-3 grid gap-2 bg-cam-nhat p-3 text-navy">
      <div className="flex items-center justify-between gap-1">
        <button type="button" className={b} onClick={() => setStock(p.id, p.stock - 1)} disabled={p.stock <= 0} aria-label={`Giảm tồn kho ${p.model}`}><Minus size={18} /></button>
        <span className="so text-center text-sm">Kho <b className="block text-lg leading-none">{p.stock}</b></span>
        <button type="button" className={b} onClick={() => setStock(p.id, p.stock + 1)} aria-label={`Tăng tồn kho ${p.model}`}><Plus size={18} /></button>
      </div>
      <button type="button" role="switch" aria-checked={!out} aria-label={`${p.model}: còn hàng`} onClick={() => toggleSold(p.id)} className="flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold">
        <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${out ? 'bg-[#64748b]' : 'bg-xanh-dam'}`}><span className={`absolute top-0.5 size-5 rounded-full bg-white transition-[left] ${out ? 'left-0.5' : 'left-[22px]'}`} /></span>
        {out ? 'Đã bán' : 'Còn hàng'}
      </button>
      <button type="button" className="nut-vien px-1 text-sm" onClick={() => open({ edit: null, from: p })}><CopyPlus size={16} />Nhân bản</button>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="nut-vien px-1 text-sm" onClick={() => open({ edit: p })}><Pencil size={16} />Sửa</button>
        <button type="button" className="nut-vien px-1 text-sm text-[#b91c1c]" onClick={() => onDelete(p)}><Trash2 size={16} />Xóa</button>
      </div>
    </div>
  )
}
