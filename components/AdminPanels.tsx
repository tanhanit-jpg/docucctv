'use client'
import { useState, type FormEvent } from 'react'
import { Copy, Database, LogOut, RefreshCw } from 'lucide-react'
import { ADMIN_EMAIL } from '@/data/company'
import { copyText } from '@/lib/format'
import { SCHEMA_SQL } from '@/lib/schema-sql'
import { useShop } from '@/store/ShopProvider'
import { Sheet } from './ui'

export function PinSheet() {
  const s = useShop()
  const [pin, setPin] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const close = () => { s.open(null); setPin(''); setErr('') }
  const go = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const m = await s.login(pin)
    setBusy(false)
    if (m) { setErr(m); setPin(''); return }
    close(); s.say('Đã bật chế độ quản trị')
  }
  return (
    <Sheet small open={s.panel === 'pin'} onClose={close} title="Đăng nhập quản trị">
      <form onSubmit={go}>
        <label className="nhan" htmlFor="pin">Mã PIN</label>
        <input id="pin" name="pin" type="password" inputMode={s.mode === 'demo' ? 'numeric' : 'text'} autoComplete="current-password" autoFocus className="o-nhap text-center text-2xl tracking-[0.4em]" value={pin} onChange={(e) => { setPin(e.target.value); setErr('') }} aria-describedby="pin-e" />
        <p id="pin-e" role="alert" className="min-h-6 pt-1 text-sm text-[#b91c1c]">{err}</p>
        <button className="nut-xanh mt-1 min-h-12 w-full" disabled={!pin || busy}>{busy ? 'Đang kiểm tra…' : 'Mở quản trị'}</button>
      </form>
    </Sheet>
  )
}

export function SettingsSheet() {
  const s = useShop()
  const [url, setUrl] = useState('')
  const [key, setKey] = useState('')
  const [pin, setPin] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState('')
  const run = async (name: string, fn: () => Promise<string>, ok: string) => { setBusy(name); setMsg(''); const e = await fn(); setBusy(''); if (e) setMsg(e); else s.say(ok) ; return !e }
  const on = s.mode === 'supabase'
  return (
    <Sheet open={s.panel === 'settings'} onClose={() => { s.open(null); setMsg('') }} title="Cài đặt quản trị">
      <div className="grid gap-7">
        {msg && <p role="alert" className="rounded-lg bg-[#fee2e2] p-3 text-sm text-[#991b1b]">{msg}</p>}
        <section>
          <h3 className="flex items-center gap-2 font-bold"><Database size={18} />{on ? 'Đang dùng Supabase' : 'Đang chạy Demo trên máy này'}</h3>
          <p className="mt-1 text-sm text-mo">{on ? 'Hàng hóa và ảnh lưu trên Supabase, mọi máy đều thấy giống nhau.' : 'Hàng bạn đăng chỉ lưu trong trình duyệt này, khách chưa thấy. Nối Supabase để dùng thật.'}</p>
          {on ? (
            <div className="mt-3 grid gap-2">
              <p className="break-all rounded-lg bg-nen p-3 text-sm">{s.sbConfig?.url}</p>
              <button type="button" className="nut-vien" onClick={() => s.refresh().then(() => s.say('Đã tải lại dữ liệu'))}><RefreshCw size={17} />Tải lại dữ liệu</button>
              {s.isAdmin && !s.products.length && <button type="button" className="nut-vien" disabled={!!busy} onClick={() => run('seed', s.seedSamples, 'Đã nạp 10 máy mẫu')}>Nạp 10 máy mẫu</button>}
              {!s.sbFromEnv && <button type="button" className="nut-vien" onClick={() => { s.disconnect(); s.say('Đã ngắt Supabase, quay về Demo') }}>Ngắt kết nối</button>}
            </div>
          ) : (
            <form className="mt-3 grid gap-3" onSubmit={(e) => { e.preventDefault(); run('sb', () => s.connect({ url, key }), 'Đã nối Supabase. Đăng nhập lại bằng PIN.') }}>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm">
                <li>Tạo dự án trên supabase.com, mở SQL Editor, dán SQL dưới đây và bấm Run.</li>
                <li>Vào Authentication → Users → Add user: email <b className="break-words">{ADMIN_EMAIL}</b>, mật khẩu là mã PIN mới, bật Auto Confirm.</li>
                <li>Dán URL và khóa anon (hoặc publishable) vào ô dưới.</li>
              </ol>
              <button type="button" className="nut-vien" onClick={async () => s.say((await copyText(SCHEMA_SQL)) ? 'Đã copy SQL' : 'Trình duyệt chặn copy, hãy mở file supabase/schema.sql')}><Copy size={17} />Copy SQL tạo bảng</button>
              <div><label className="nhan" htmlFor="sb-url">SUPABASE_URL</label><input id="sb-url" className="o-nhap" inputMode="url" autoCapitalize="none" autoCorrect="off" placeholder="https://xxxx.supabase.co" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
              <div><label className="nhan" htmlFor="sb-key">SUPABASE_ANON_KEY</label><input id="sb-key" className="o-nhap" autoCapitalize="none" autoCorrect="off" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} /></div>
              <button className="nut-xanh" disabled={!url || !key || !!busy}>{busy === 'sb' ? 'Đang kiểm tra…' : 'Kiểm tra và kết nối'}</button>
              <p className="text-[13px] text-mo">Cách này chỉ nối cho trình duyệt đang dùng. Để mọi khách đều thấy, đặt hai giá trị này trong biến môi trường khi xuất bản web.</p>
            </form>
          )}
        </section>
        <section>
          <h3 className="font-bold">Đổi mã PIN</h3>
          <form className="mt-2 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (await run('pin', () => s.changePin(pin), 'Đã đổi mã PIN')) setPin('') }}>
            <input aria-label="Mã PIN mới" type="password" autoComplete="new-password" placeholder="PIN mới, từ 6 ký tự" className="o-nhap flex-1" value={pin} onChange={(e) => setPin(e.target.value)} />
            <button className="nut-vien" disabled={!pin || !!busy}>Đổi</button>
          </form>
        </section>
        <section className="grid gap-2">
          {!on && <button type="button" className="nut-vien" onClick={() => run('seed', s.seedSamples, 'Đã khôi phục 10 máy mẫu')}>Xóa thay đổi, khôi phục 10 máy mẫu</button>}
          <button type="button" className="nut-vien text-[#b91c1c]" onClick={() => { s.logout(); s.open(null) }}><LogOut size={17} />Thoát quản trị</button>
        </section>
      </div>
    </Sheet>
  )
}
