'use client'
import { useState, type FormEvent } from 'react'
import { CircleCheck, Copy, MessageCircle, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { ZALO } from '@/data/company'
import { copyText, validPhone, vnd } from '@/lib/format'
import { orderText } from '@/lib/orders'
import type { Order } from '@/lib/types'
import { useShop } from '@/store/ShopProvider'
import { Img, Sheet, useDraft } from './ui'

export function CartSheet() {
  const s = useShop()
  const [tab, setTab] = useState<'cart' | 'orders'>('cart')
  const [done, setDone] = useState<Order | null>(null)
  const [sent, setSent] = useState<'cho' | 'ok' | 'demo' | 'loi'>('cho')
  const [f, setF] = useDraft('vb_draft_order', { customer: '', phone: '', note: '' })
  const [err, setErr] = useState<{ customer?: string; phone?: string }>({})
  const close = () => { s.open(null); setDone(null); setTab('cart') }
  const copy = async (o: Order) => s.say((await copyText(orderText(o))) ? `Đã copy đơn ${o.code}` : 'Trình duyệt chặn copy, hãy bôi đen nội dung đơn để copy')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const x: typeof err = {}
    if (!f.customer.trim()) x.customer = 'Nhập họ tên hoặc tên thợ'
    if (!validPhone(f.phone)) x.phone = 'Số Zalo cần 10 số, VD 0935 824 586'
    setErr(x)
    const bad = x.customer ? 'gh-ten' : x.phone ? 'gh-sdt' : ''
    if (bad) return document.getElementById(bad)?.focus()
    const o = s.placeOrder({ customer: f.customer.trim(), phone: f.phone.trim(), note: f.note.trim() })
    if (!o) return
    setF({ note: '' })
    setDone(o); setSent('cho')
    copy(o) // copy trước khi chờ mạng, vì iPhone chỉ cho copy ngay lúc bấm
    s.sendRequest({ code: o.code, kind: 'don', customer: o.customer, phone: o.phone, note: o.note, lines: o.lines }).then(setSent)
  }
  const View = ({ o }: { o: Order }) => (
    <>
      <pre className="so max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-vien bg-nen p-3 font-sans text-sm leading-relaxed">{orderText(o)}</pre>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <button type="button" className="nut-vien px-2" onClick={() => copy(o)}><Copy size={17} />Copy đơn</button>
        <a href={ZALO} target="_blank" rel="noopener" onClick={() => copy(o)} className="nut-xanh px-2"><MessageCircle size={18} />Gửi Zalo</a>
      </div>
    </>
  )
  return (
    <Sheet open={s.panel === 'cart'} onClose={close} title={done ? 'Đã tạo đơn giữ hàng' : 'Giỏ giữ hàng'}
      foot={!done && tab === 'cart' && s.cart.length > 0 ? (
        <div className="flex items-center justify-between gap-3">
          <div><span className="block text-[13px] text-mo">Tạm tính</span><strong className="so text-xl">{vnd(s.cartTotal)}</strong></div>
          <button form="don" className="nut-cam min-h-12 flex-1">Tạo đơn giữ hàng</button>
        </div>) : undefined}>
      {done ? (
        <div>
          <p className="mb-3 flex items-center gap-2 text-lg font-bold"><CircleCheck className="text-xanh-dam" />Mã đơn {done.code}</p>
          <p className="mb-3" role="status">{sent === 'cho' ? 'Đang gửi đơn tới shop…' : sent === 'ok' ? <>Shop đã nhận đơn và sẽ liên hệ số <b className="so">{done.phone}</b> để xác nhận. Cần gấp thì bấm <b>Gửi Zalo</b>.</> : <>Còn một bước: bấm <b>Gửi Zalo</b> rồi dán đơn vào khung chat. {sent === 'loi' ? 'Đơn chưa tới được shop qua mạng.' : 'Shop chỉ nhận được đơn sau khi bạn gửi.'}</>}</p>
          <View o={done} />
          <button type="button" className="nut-vien mt-2.5 w-full" onClick={close}>Tiếp tục xem hàng</button>
        </div>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 rounded-lg bg-[#e8eef5] p-1">
            <button type="button" aria-pressed={tab === 'cart'} onClick={() => setTab('cart')} className="min-h-11 rounded-md text-sm font-semibold aria-pressed:bg-white aria-pressed:shadow-sm">Giỏ hàng ({s.cartCount})</button>
            <button type="button" aria-pressed={tab === 'orders'} onClick={() => setTab('orders')} className="min-h-11 rounded-md text-sm font-semibold aria-pressed:bg-white aria-pressed:shadow-sm">Đơn đã tạo ({s.orders.length})</button>
          </div>
          {tab === 'orders' ? (
            s.orders.length ? <div className="grid gap-2">{s.orders.map((o) => (
              <details key={o.code} className="rounded-xl border border-vien p-3"><summary className="flex min-h-11 items-center justify-between gap-2"><span><b className="so">{o.code}</b><span className="block text-[13px] text-mo">{new Date(o.at).toLocaleString('vi-VN')}</span></span><b className="so">{vnd(o.total)}</b></summary><div className="pt-3"><View o={o} /></div></details>))}</div>
              : <p className="py-10 text-center text-mo">Chưa có đơn nào. Đơn được lưu trên máy này.</p>
          ) : s.cart.length ? (
            <>
              <ul className="divide-y divide-vien">
                {s.cart.map(({ product: p, qty }) => (
                  <li key={p.id} className="flex gap-3 py-3">
                    <span className="relative size-20 shrink-0 overflow-hidden rounded-lg"><Img src={p.images[0]} alt="" className="absolute inset-0 size-full object-cover" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold leading-snug">{p.name}</p><p className="so text-sm text-mo [overflow-wrap:anywhere]">{p.model}</p>
                      <div className="mt-1.5 flex items-center justify-between gap-1">
                        <div className="flex items-center rounded-lg border border-vien">
                          <button type="button" className="grid size-11 place-items-center" onClick={() => s.setQty(p.id, qty - 1)} aria-label={`Bớt 1 ${p.model}`}><Minus size={17} /></button>
                          <b className="so w-7 text-center">{qty}</b>
                          <button type="button" className="grid size-11 place-items-center disabled:opacity-30" disabled={qty >= p.stock} onClick={() => s.setQty(p.id, qty + 1)} aria-label={`Thêm 1 ${p.model}`}><Plus size={17} /></button>
                        </div>
                        <b className="so ml-auto">{vnd(p.price * qty)}</b>
                        <button type="button" className="grid size-11 place-items-center text-mo hover:text-[#b91c1c]" onClick={() => s.setQty(p.id, 0)} aria-label={`Xóa ${p.model} khỏi giỏ`}><Trash2 size={18} /></button>
                      </div>
                      {qty >= p.stock && <p className="text-[13px] text-cam">Đã lấy hết {p.stock} máy còn lại</p>}
                    </div>
                  </li>))}
              </ul>
              <form id="don" noValidate onSubmit={submit} className="mt-3 grid gap-4 border-t border-vien pt-4">
                <div><label className="nhan" htmlFor="gh-ten">Họ tên / Tên thợ</label><input id="gh-ten" className="o-nhap" autoComplete="name" value={f.customer} onChange={(e) => setF({ customer: e.target.value })} aria-invalid={!!err.customer} aria-describedby="e1" /><p id="e1" className="text-sm text-[#b91c1c]">{err.customer}</p></div>
                <div><label className="nhan" htmlFor="gh-sdt">Số điện thoại Zalo</label><input id="gh-sdt" type="tel" inputMode="tel" autoComplete="tel" className="o-nhap" value={f.phone} onChange={(e) => setF({ phone: e.target.value })} aria-invalid={!!err.phone} aria-describedby="e2" /><p id="e2" className="text-sm text-[#b91c1c]">{err.phone}</p></div>
                <div><label className="nhan" htmlFor="gh-note">Ghi chú giao nhận</label><textarea id="gh-note" rows={2} className="o-nhap" placeholder="Ghé lấy chiều nay, hoặc gửi chành xe…" value={f.note} onChange={(e) => setF({ note: e.target.value })} /></div>
                <p className="text-[13px] text-mo">Không thanh toán trực tuyến. Shop dùng tên và số của bạn để xác nhận đơn này.</p>
              </form>
            </>
          ) : (
            <div className="py-10 text-center"><ShoppingCart size={34} className="mx-auto text-mo" /><p className="mt-3 font-semibold">Giỏ đang trống</p><p className="mt-1 text-sm text-mo">Bấm "+ Thêm vào giỏ" ở máy bạn muốn giữ.</p><button type="button" className="nut-xanh mt-4" onClick={close}>Xem hàng</button></div>
          )}
        </>
      )}
    </Sheet>
  )
}
