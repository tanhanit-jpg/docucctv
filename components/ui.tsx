'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { asset } from '@/lib/format'
import { useShop } from '@/store/ShopProvider'

/** Ảnh có dự phòng: lỗi tải thì hiện khung thay thế, không vỡ giao diện */
export function Img({ src, alt, className = '', eager }: { src?: string; alt: string; className?: string; eager?: boolean }) {
  const [bad, setBad] = useState(!src)
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => { setBad(!src || !!(ref.current?.complete && ref.current.naturalWidth === 0)) }, [src])
  if (bad)
    return (
      <span role="img" aria-label={alt} className={`flex items-center justify-center bg-[#e8eef5] text-[#64748b] ${className}`}>
        <svg viewBox="0 0 64 48" className="w-1/3 max-w-24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
          <path d="M8 12h34l10 8-8 12H8z" /><circle cx="40" cy="21" r="4" /><path d="M18 32v8h-8" />
        </svg>
      </span>
    )
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={asset(src!)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBad(true)} className={className} />
}

export function Sheet({ open, onClose, title, children, foot, small }: { open: boolean; onClose: () => void; title: string; children: ReactNode; foot?: ReactNode; small?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) { d.showModal(); document.body.style.overflow = 'hidden' }
    if (!open && d.open) d.close()
    return () => { document.body.style.overflow = '' }
  }, [open])
  if (!open) return null
  return (
    <dialog ref={ref} className={`tam ${small ? 'nho' : ''}`} aria-label={title}
      onCancel={(e) => { if (e.target === ref.current) { e.preventDefault(); onClose() } }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="flex shrink-0 items-center justify-between border-b border-vien py-2 pl-4 pr-2">
        <h2 className="text-lg font-bold">{title}</h2>
        <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-lg hover:bg-nen" aria-label="Đóng"><X size={22} /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">{children}</div>
      {foot && <div className="shrink-0 border-t border-vien bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))]">{foot}</div>}
    </dialog>
  )
}

export function Toast() {
  const { toast } = useShop()
  const [show, setShow] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!toast) return
    setShow(true)
    const el = ref.current
    // popover đưa thông báo lên trên cả hộp thoại đang mở
    try { el?.hidePopover() } catch {}
    try { el?.showPopover() } catch {}
    const t = setTimeout(() => { setShow(false); try { el?.hidePopover() } catch {} }, 3200)
    return () => clearTimeout(t)
  }, [toast])
  return (
    <div ref={ref} popover="manual" role="status" aria-live="polite"
      className={`fixed inset-x-4 bottom-auto top-3 mx-auto w-fit max-w-[92vw] rounded-lg border border-[#64748b] bg-navy px-4 py-3 text-center text-[15px] font-medium text-white shadow-lg ${show ? '' : 'invisible'}`}>
      {toast?.text}
    </div>
  )
}

export const Chips = ({ options, value, onPick, multi }: { options: readonly string[]; value: string | string[]; onPick: (v: string) => void; multi?: boolean }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((o) => {
      const on = Array.isArray(value) ? value.includes(o) : value === o
      return <button key={o} type="button" className="chip" aria-pressed={on} onClick={() => onPick(o)}>{multi && on ? '✓ ' : ''}{o}</button>
    })}
  </div>
)
/** Nhớ nội dung form đang điền dở khi tải lại trang */
export function useDraft<T extends object>(key: string, init: T) {
  const [v, set] = useState<T>(init)
  useEffect(() => { try { const s = sessionStorage.getItem(key); if (s) set({ ...init, ...JSON.parse(s) }) } catch {} }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  const update = (p: Partial<T>) => set((o) => { const n = { ...o, ...p }; try { sessionStorage.setItem(key, JSON.stringify(n)) } catch {} return n })
  return [v, update] as const
}
export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
)
