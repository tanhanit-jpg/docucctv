'use client'
import { useState, type FormEvent } from 'react'
import { CircleCheck, MessageCircle, Phone, Trash2 } from 'lucide-react'
import { COMPANY, tel } from '@/data/company'
import { cleanPhone, makeCode, validPhone, vnd } from '@/lib/format'
import type { ShopRequest } from '@/lib/types'
import { useShop } from '@/store/ShopProvider'
import { Sheet } from './ui'

/** Khách để lại số khi máy đã hết */
export function NotifySheet() {
  const s = useShop()
  const p = s.panel && typeof s.panel === 'object' && 'notify' in s.panel ? s.panel.notify : null
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState('')
  const [state, setState] = useState<'' | 'gui' | 'xong'>('')
  const close = () => { s.open(null); setState(''); setErr('') }
  const go = async (e: FormEvent) => {
    e.preventDefault()
    if (!p) return
    if (!name.trim()) return setErr('Nhập tên của bạn')
    if (!validPhone(phone)) return setErr('Số Zalo cần 10 số, VD 0935 824 586')
    setErr(''); setState('gui')
    const r = await s.sendRequest({ code: makeCode('BH'), kind: 'bao_hang', customer: name.trim(), phone, note: '', lines: [{ id: p.id, name: p.name, model: p.model, price: p.price, qty: 1 }] })
    if (r === 'loi') { setState(''); setErr(`Chưa gửi được. Bạn nhắn Zalo ${COMPANY.hotline} giúp nhé.`) } else setState('xong')
  }
  return (
    <Sheet small open={!!p} onClose={close} title="Báo tôi khi có hàng">
      {state === 'xong' ? <div><p className="flex items-center gap-2 font-bold"><CircleCheck className="text-xanh-dam" />Đã ghi nhận</p><p className="mt-2">Khi có {p?.model}, Vương Bách sẽ nhắn số {phone}.</p><button type="button" className="nut-xanh mt-4 w-full" onClick={close}>Xong</button></div> : (
        <form noValidate onSubmit={go} className="grid gap-4">
          <p>{p?.name} <b className="so">{p?.model}</b></p>
          <div><label className="nhan" htmlFor="bh-ten">Tên của bạn</label><input id="bh-ten" className="o-nhap" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="nhan" htmlFor="bh-sdt">Số Zalo</label><input id="bh-sdt" type="tel" className="o-nhap" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          {err && <p role="alert" className="text-sm text-[#b91c1c]">{err}</p>}
          <button className="nut-cam min-h-12" disabled={state === 'gui'}>{state === 'gui' ? 'Đang gửi…' : 'Báo cho tôi'}</button>
          <p className="text-[13px] text-mo">Shop chỉ dùng số này để báo khi có hàng.</p>
        </form>)}
    </Sheet>
  )
}

const KIND = { don: 'Đơn giữ hàng', thu_mua: 'Yêu cầu thu mua', bao_hang: 'Chờ báo hàng về' }
const STATUS = { moi: 'Mới', xong: 'Đã xử lý', huy: 'Đã hủy' }

function Item({ r }: { r: ShopRequest }) {
  const s = useShop()
  const [busy, setBusy] = useState(false)
  const [ask, setAsk] = useState(false)
  const run = async (fn: () => Promise<void>, ok: string) => { setBusy(true); try { await fn(); s.say(ok) } catch (e) { s.say((e as Error).message) } finally { setBusy(false) } }
  return (
    <li className="rounded-xl border border-vien p-3">
      <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[13px] font-semibold text-xanh-dam">{KIND[r.kind]}</p><p className="font-bold [overflow-wrap:anywhere]">{r.customer}</p></div>
        <div className="shrink-0 text-right text-[13px] text-mo"><span className="so block">{r.code}</span>{new Date(r.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</div></div>
      {r.lines.length > 0 && <ul className="mt-2 space-y-1 text-[15px]">{r.lines.map((l) => { const p = s.products.find((x) => x.id === l.id); return <li key={l.id} className="flex justify-between gap-2"><span className="min-w-0"><b className="so">{l.qty} ×</b> {l.name} <span className="so text-mo">{l.model}</span>{r.kind === 'don' && r.status === 'moi' && (!p || p.stock < l.qty) && <span className="block text-[13px] font-semibold text-cam">Kho chỉ còn {p?.stock ?? 0}</span>}</span>{r.kind === 'don' && <span className="so shrink-0">{vnd(l.price * l.qty)}</span>}</li> })}</ul>}
      {r.kind === 'don' && <p className="so mt-1 text-right font-bold">{vnd(r.total)}</p>}
      {r.note && <p className="mt-2 whitespace-pre-wrap rounded-lg bg-nen p-2.5 text-[15px] [overflow-wrap:anywhere]">{r.note}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a href={tel(r.phone)} className="nut-vien so px-1 text-sm"><Phone size={16} />{r.phone}</a>
        <a href={'https://zalo.me/' + cleanPhone(r.phone)} target="_blank" rel="noopener" className="nut-vien px-1 text-sm"><MessageCircle size={16} />Zalo khách</a>
      </div>
      {r.status === 'moi' ? <div className="mt-2 grid grid-cols-[1.7fr_1fr] gap-2">
        {r.kind === 'don' ? <button type="button" disabled={busy} className="nut-xanh px-1 text-sm" onClick={() => run(() => s.closeOrder(r), 'Đã chốt đơn và trừ kho')}>Chốt đơn, trừ kho</button>
          : <button type="button" disabled={busy} className="nut-xanh px-1 text-sm" onClick={() => run(() => s.setRequestStatus(r.id, 'xong'), 'Đã đánh dấu xong')}>Đã liên hệ</button>}
        <button type="button" disabled={busy} className="nut-vien px-1 text-sm" onClick={() => run(() => s.setRequestStatus(r.id, 'huy'), 'Đã hủy')}>Hủy</button>
      </div> : <div className="mt-2 flex min-h-11 items-center justify-between gap-2 text-sm"><span className="font-semibold text-mo">{STATUS[r.status]}</span>
        {ask ? <span className="flex gap-2"><button type="button" className="nut-vien px-3 text-sm" onClick={() => setAsk(false)}>Giữ lại</button><button type="button" disabled={busy} className="nut bg-[#b91c1c] px-3 text-sm text-white" onClick={() => run(() => s.deleteRequest(r.id), 'Đã xóa')}>Xóa hẳn</button></span>
          : <button type="button" className="grid size-11 place-items-center text-mo" aria-label={'Xóa ' + r.code} onClick={() => setAsk(true)}><Trash2 size={18} /></button>}</div>}
    </li>
  )
}

export function InboxSheet() {
  const s = useShop()
  const [tab, setTab] = useState<'moi' | 'cu'>('moi')
  const list = s.requests.filter((r) => (tab === 'moi') === (r.status === 'moi'))
  return (
    <Sheet open={s.panel === 'inbox' && s.isAdmin} onClose={() => s.open(null)} title="Đơn và yêu cầu">
      <div className="mb-4 grid grid-cols-2 rounded-lg bg-[#e8eef5] p-1">
        {([['moi', `Mới (${s.newCount})`], ['cu', 'Đã xử lý']] as const).map(([k, t]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className="min-h-11 rounded-md text-sm font-semibold aria-pressed:bg-white aria-pressed:shadow-sm">{t}</button>)}
      </div>
      {list.length ? <ul className="grid gap-3">{list.map((r) => <Item key={r.id} r={r} />)}</ul> : <p className="py-12 text-center text-mo">{tab === 'moi' ? 'Chưa có đơn hay yêu cầu mới.' : 'Chưa xử lý yêu cầu nào.'}</p>}
    </Sheet>
  )
}
