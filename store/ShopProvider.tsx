'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { ADMIN_EMAIL } from '@/data/company'
import { SAMPLE_PRODUCTS } from '@/data/products'
import { cleanPhone, isSoldOut, makeCode } from '@/lib/format'
import { blobToDataUrl } from '@/lib/image'
import { envConfig, fetchProducts, makeClient, removeImages, requestFromRow, toRow, uploadImage, type SbConfig } from '@/lib/supabase'
import type { Order, OrderLine, Product, RequestKind, ShopRequest } from '@/lib/types'

/* ---------- localStorage an toàn ---------- */
const K = { cart: 'vb_cart', orders: 'vb_orders', demo: 'vb_demo_products', admin: 'vb_admin', pin: 'vb_pin', view: 'vb_view', sb: 'vb_supabase', req: 'vb_demo_requests' }
const load = <T,>(k: string, d: T): T => {
  try { const v = localStorage.getItem(k); return v === null ? d : (JSON.parse(v) as T) } catch { return d }
}
const save = (k: string, v: unknown): boolean => {
  try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false }
}

/* ---------- Bộ lọc ---------- */
export interface Filters { q: string; category: string; brand: string; condition: string; price: string; compat: string[]; sort: string }
export const NO_FILTERS: Filters = { q: '', category: '', brand: '', condition: '', price: '', compat: [], sort: 'new' }

export interface CartLine { product: Product; qty: number }
export type Panel = null | 'cart' | 'pin' | 'settings' | 'inbox' | 'filters' | { notify: Product } | { edit: Product | null; from?: Product }
/** Ảnh trong form: URL đã có, hoặc ảnh mới nén chưa tải lên */
export type DraftImage = { url: string; blob?: Blob }

interface Shop {
  ready: boolean; products: Product[]; mode: 'demo' | 'supabase'; syncError: string
  filters: Filters; setFilters: (f: Partial<Filters>) => void
  view: 'grid' | 'list'; setView: (v: 'grid' | 'list') => void
  cart: CartLine[]; cartCount: number; cartTotal: number
  addToCart: (p: Product) => void; setQty: (id: string, qty: number) => void
  orders: Order[]; placeOrder: (c: { customer: string; phone: string; note: string }) => Order | null
  isAdmin: boolean; login: (pin: string) => Promise<string>; logout: () => void; changePin: (pin: string) => Promise<string>
  setStock: (id: string, stock: number) => void; toggleSold: (id: string) => void
  saveProduct: (p: Product, images: DraftImage[], night: DraftImage[]) => Promise<void>
  deleteProduct: (id: string) => Promise<void>
  sbConfig: SbConfig | null; sbFromEnv: boolean; connect: (c: SbConfig) => Promise<string>; disconnect: () => void; seedSamples: () => Promise<string>
  refresh: () => Promise<void>
  /** 'ok': shop đã nhận trên hệ thống. 'demo': chỉ lưu trên máy này. 'loi': gửi không được, khách cần dán Zalo */
  sendRequest: (r: { code: string; kind: RequestKind; customer: string; phone: string; note: string; lines: OrderLine[] }) => Promise<'ok' | 'demo' | 'loi'>
  requests: ShopRequest[]; newCount: number; reloadRequests: () => void
  setRequestStatus: (id: string, status: ShopRequest['status']) => Promise<void>; deleteRequest: (id: string) => Promise<void>; closeOrder: (r: ShopRequest) => Promise<void>
  panel: Panel; open: (p: Panel) => void
  toast: { id: number; text: string } | null; say: (t: string) => void
}
const Ctx = createContext<Shop | null>(null)
export const useShop = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useShop phải nằm trong ShopProvider')
  return c
}
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))
const FULL = 'Bộ nhớ trình duyệt đã đầy. Hãy bớt ảnh hoặc nối Supabase để lưu không giới hạn.'

export function ShopProvider({ initial, children }: { initial: Product[]; children: ReactNode }) {
  const env = useMemo(envConfig, [])
  const [ready, setReady] = useState(false)
  const [products, setProducts] = useState<Product[]>(initial)
  const [qtys, setQtys] = useState<Record<string, number>>({})
  const [orders, setOrders] = useState<Order[]>([])
  const [filters, setF] = useState<Filters>(NO_FILTERS)
  const [view, setV] = useState<'grid' | 'list'>('grid')
  const [isAdmin, setAdmin] = useState(false)
  const [sbConfig, setSb] = useState<SbConfig | null>(env)
  const [syncError, setSyncError] = useState('')
  const [requests, setRequests] = useState<ShopRequest[]>([])
  const [panel, open] = useState<Panel>(null)
  const [toast, setToast] = useState<Shop['toast']>(null)
  const client = useRef<SupabaseClient | null>(null)
  const list = useRef(products) // luôn là bản mới nhất, tránh mất thao tác khi bấm nhanh
  const fails = useRef({ n: 0, until: 0 })
  const mode: Shop['mode'] = sbConfig ? 'supabase' : 'demo'

  const say = useCallback((text: string) => setToast({ id: Date.now() + Math.random(), text }), [])
  const put = useCallback((next: Product[]) => { list.current = next; setProducts(next) }, [])

  /* ---------- Khởi động: đọc trạng thái đã lưu ---------- */
  useEffect(() => {
    setQtys(load(K.cart, {}))
    setOrders(load(K.orders, []))
    setV(load(K.view, 'grid'))
    const saved = env ?? load<SbConfig | null>(K.sb, null)
    setSb(saved)
    if (!saved) {
      put(load<Product[]>(K.demo, SAMPLE_PRODUCTS))
      setAdmin(load(K.admin, false))
      setReady(true)
    }
  }, [env, put])

  /* ---------- Supabase: tải, nghe thay đổi, theo dõi đăng nhập ---------- */
  const refresh = useCallback(async () => {
    const sb = client.current
    if (!sb) return
    try {
      const rows = await fetchProducts(sb)
      if (client.current !== sb) return
      put(rows); setSyncError(''); setReady(true)
    } catch (e) {
      setSyncError('Không tải được dữ liệu từ Supabase: ' + errText(e))
    }
  }, [put])

  useEffect(() => {
    if (!sbConfig) { client.current = null; return }
    let sb: SupabaseClient
    try { sb = makeClient(sbConfig) } catch (e) { setSyncError('Cấu hình Supabase sai: ' + errText(e)); return }
    client.current = sb
    refresh()
    const { data: auth } = sb.auth.onAuthStateChange((_e, s) => {
      const ok = s?.user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
      setAdmin(ok); save(K.admin, ok)
    })
    const ch = sb.channel('vb-products').on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => refresh()).subscribe()
    const onFocus = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onFocus)
    return () => {
      document.removeEventListener('visibilitychange', onFocus)
      auth.subscription.unsubscribe()
      sb.removeChannel(ch)
    }
  }, [sbConfig, refresh])

  /* ---------- Đồng bộ giữa các tab ---------- */
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === K.cart) setQtys(load(K.cart, {}))
      if (e.key === K.orders) setOrders(load(K.orders, []))
      if (e.key === K.demo && !client.current) put(load(K.demo, SAMPLE_PRODUCTS))
    }
    addEventListener('storage', on)
    return () => removeEventListener('storage', on)
  }, [put])

  /* ---------- Giỏ hàng luôn khớp tồn kho ---------- */
  useEffect(() => {
    if (!ready) return
    const next: Record<string, number> = {}
    const msgs: string[] = []
    for (const [id, q] of Object.entries(qtys)) {
      const p = products.find((x) => x.id === id)
      if (!p || isSoldOut(p)) { msgs.push(`${p?.model ?? 'Một máy'} đã hết hàng, đã bỏ khỏi giỏ`); continue }
      next[id] = Math.min(q, p.stock)
      if (next[id] < q) msgs.push(`${p.model} chỉ còn ${p.stock}, đã giảm số lượng trong giỏ`)
    }
    if (msgs.length) { setQtys(next); save(K.cart, next); say(msgs.join('. ')) }
  }, [products, qtys, ready, say])

  const writeCart = (n: Record<string, number>) => { setQtys(n); save(K.cart, n) }
  const cart = useMemo(
    () => Object.entries(qtys).flatMap(([id, qty]) => {
      const product = products.find((p) => p.id === id)
      return product && !isSoldOut(product) ? [{ product, qty: Math.min(qty, product.stock) }] : []
    }), [qtys, products])
  const cartCount = cart.reduce((s, l) => s + l.qty, 0)
  const cartTotal = cart.reduce((s, l) => s + l.qty * l.product.price, 0)

  const addToCart = (p: Product) => {
    const now = list.current.find((x) => x.id === p.id)
    if (!now || isSoldOut(now)) return say('Máy này vừa hết hàng')
    const q = qtys[p.id] ?? 0
    if (q >= now.stock) return say(`Chỉ còn ${now.stock} máy, giỏ đã có đủ`)
    writeCart({ ...qtys, [p.id]: q + 1 })
    say(`Đã thêm ${p.model} vào giỏ`)
  }
  const setQty = (id: string, qty: number) => {
    const p = list.current.find((x) => x.id === id)
    const n = { ...qtys }
    if (!p || qty <= 0) delete n[id]
    else n[id] = Math.min(qty, p.stock)
    writeCart(n)
  }
  const placeOrder: Shop['placeOrder'] = (c) => {
    if (!cart.length) return null
    const o: Order = {
      code: makeCode('VB'), at: new Date().toISOString(), ...c, total: cartTotal,
      lines: cart.map(({ product: p, qty }) => ({ id: p.id, name: p.name, model: p.model, price: p.price, qty })),
    }
    const n = [o, ...orders].slice(0, 50)
    setOrders(n); save(K.orders, n); writeCart({})
    return o
  }

  /* ---------- Đơn và yêu cầu của khách ---------- */
  const sendRequest: Shop['sendRequest'] = async (r) => {
    const phone = cleanPhone(r.phone)
    const sb = client.current
    if (!sb) {
      const row: ShopRequest = { ...r, phone, id: r.code, status: 'moi', at: new Date().toISOString(), total: r.lines.reduce((s, l) => s + l.price * l.qty, 0) }
      const n = [row, ...load<ShopRequest[]>(K.req, [])].slice(0, 100)
      save(K.req, n); setRequests(n)
      return 'demo'
    }
    try {
      const { error } = await sb.from('requests').insert({ code: r.code, kind: r.kind, customer: r.customer.slice(0, 100), phone, note: r.note.slice(0, 3000), lines: r.lines })
      return error ? 'loi' : 'ok'
    } catch { return 'loi' }
  }
  const reloadRequests = useCallback(async () => {
    const sb = client.current
    if (!sb) return setRequests(load(K.req, []))
    const { data, error } = await sb.from('requests').select('*').order('created_at', { ascending: false }).limit(200)
    if (!error) setRequests((data ?? []).map(requestFromRow))
  }, [])
  useEffect(() => {
    if (!isAdmin) { setRequests([]); return }
    reloadRequests()
    const sb = client.current
    if (!sb) return
    const ch = sb.channel('vb-requests').on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, (e) => {
      reloadRequests()
      if (e.eventType === 'INSERT') say('Có khách vừa gửi yêu cầu mới')
    }).subscribe()
    const onShow = () => { if (document.visibilityState === 'visible') reloadRequests() }
    document.addEventListener('visibilitychange', onShow)
    return () => { document.removeEventListener('visibilitychange', onShow); sb.removeChannel(ch) }
  }, [isAdmin, sbConfig, reloadRequests, say])
  const localRequests = (n: ShopRequest[]) => { setRequests(n); if (!client.current) save(K.req, n) }
  const setRequestStatus = async (id: string, status: ShopRequest['status']) => {
    const sb = client.current
    if (sb) {
      const { data, error } = await sb.from('requests').update({ status }).eq('id', id).select('id')
      if (error || !data?.length) throw new Error('Chưa lưu được: ' + (error?.message ?? 'hãy đăng nhập lại'))
    }
    localRequests(requests.map((r) => (r.id === id ? { ...r, status } : r)))
  }
  const deleteRequest = async (id: string) => {
    const sb = client.current
    if (sb) {
      const { data, error } = await sb.from('requests').delete().eq('id', id).select('id')
      if (error || !data?.length) throw new Error('Chưa xóa được: ' + (error?.message ?? 'hãy đăng nhập lại'))
    }
    localRequests(requests.filter((r) => r.id !== id))
  }
  /** Chốt đơn: đánh dấu xong trước rồi trừ kho, để bấm hai lần không trừ hai lần */
  const closeOrder = async (r: ShopRequest) => {
    await setRequestStatus(r.id, 'xong')
    for (const l of r.lines) {
      const p = list.current.find((x) => x.id === l.id)
      if (p) { const s = Math.max(0, p.stock - l.qty); await patch(p.id, { stock: s, sold: s === 0 }) }
    }
    freshen()
  }

  /* ---------- Admin ---------- */
  const login = async (pin: string) => {
    const f = fails.current
    if (Date.now() < f.until) return `Nhập sai nhiều lần. Thử lại sau ${Math.ceil((f.until - Date.now()) / 1000)} giây.`
    let err = ''
    if (client.current) {
      const { error } = await client.current.auth.signInWithPassword({ email: ADMIN_EMAIL, password: pin })
      if (error) err = /invalid/i.test(error.message) ? 'Mã PIN không đúng' : 'Không đăng nhập được: ' + error.message
    } else if (pin !== load(K.pin, '123456')) err = 'Mã PIN không đúng'
    if (err) { if (++f.n >= 5) { f.n = 0; f.until = Date.now() + 30_000 } return err }
    f.n = 0
    setAdmin(true); save(K.admin, true)
    return ''
  }
  const logout = () => { client.current?.auth.signOut(); setAdmin(false); save(K.admin, false); say('Đã thoát chế độ quản trị') }
  const changePin = async (pin: string) => {
    if (pin.length < 6) return 'Mã PIN cần ít nhất 6 ký tự'
    if (client.current) {
      const { error } = await client.current.auth.updateUser({ password: pin })
      return error ? 'Chưa đổi được PIN: ' + error.message : ''
    }
    return save(K.pin, pin) ? '' : FULL
  }

  /** Báo máy chủ dựng lại trang để khách mở vào thấy hàng mới ngay. Lỗi thì trang tự mới sau 1 phút. */
  const freshen = async () => {
    const sb = client.current
    if (!sb || !env) return
    try {
      const { data } = await sb.auth.getSession()
      if (data.session) await fetch('/api/lam-moi', { method: 'POST', headers: { authorization: 'Bearer ' + data.session.access_token } })
    } catch {}
  }
  /** Cập nhật giao diện ngay, lưu sau; lưu lỗi thì trả lại như cũ */
  const patch = async (id: string, change: Partial<Product>) => {
    const old = list.current.find((p) => p.id === id)
    if (!old) return
    const next = list.current.map((p) => (p.id === id ? { ...p, ...change } : p))
    put(next)
    const sb = client.current
    if (!sb) { if (!save(K.demo, next)) say(FULL); return }
    const { data, error } = await sb.from('products').update(change).eq('id', id).select('id')
    if (error || !data?.length) {
      put(list.current.map((p) => (p.id === id ? old : p)))
      say('Chưa lưu được: ' + (error?.message ?? 'phiên quản trị đã hết hạn, hãy đăng nhập lại'))
      refresh()
    }
  }
  const setStock = (id: string, stock: number) => {
    const s = Math.max(0, Math.floor(stock))
    patch(id, { stock: s, sold: s === 0 }).then(freshen)
  }
  const toggleSold = (id: string) => {
    const p = list.current.find((x) => x.id === id)
    if (!p) return
    patch(id, isSoldOut(p) ? { sold: false, stock: Math.max(1, p.stock) } : { sold: true }).then(freshen)
  }
  const saveProduct: Shop['saveProduct'] = async (p, images, night) => {
    const sb = client.current
    const old = list.current.find((x) => x.id === p.id)
    const store = async (d: DraftImage) => (!d.blob ? d.url : sb ? uploadImage(sb, p.id, d.blob) : blobToDataUrl(d.blob))
    const row: Product = { ...p, images: await Promise.all(images.map(store)), nightImages: await Promise.all(night.map(store)) }
    row.sold = row.stock === 0 ? true : row.sold
    if (sb) {
      const { data, error } = await sb.from('products').upsert(toRow(row)).select('id')
      if (error || !data?.length) throw new Error('Chưa lưu được: ' + (error?.message ?? 'hãy đăng nhập lại'))
      if (old) {
        const kept = new Set([...row.images, ...row.nightImages])
        removeImages(sb, [...old.images, ...old.nightImages].filter((u) => !kept.has(u))).catch(() => {})
      }
    }
    const next = old ? list.current.map((x) => (x.id === p.id ? row : x)) : [row, ...list.current]
    if (!sb && !save(K.demo, next)) throw new Error(FULL)
    put(next)
    freshen()
  }
  const deleteProduct = async (id: string) => {
    const old = list.current.find((x) => x.id === id)
    const sb = client.current
    if (sb) {
      const { data, error } = await sb.from('products').delete().eq('id', id).select('id')
      if (error || !data?.length) throw new Error('Chưa xóa được: ' + (error?.message ?? 'hãy đăng nhập lại'))
      if (old) removeImages(sb, [...old.images, ...old.nightImages]).catch(() => {})
    }
    const next = list.current.filter((x) => x.id !== id)
    put(next)
    if (!sb) save(K.demo, next)
    freshen()
  }

  /* ---------- Cấu hình Supabase ---------- */
  const connect = async (c: SbConfig) => {
    const cfg = { url: c.url.trim().replace(/\/+$/, ''), key: c.key.trim() }
    if (!/^https:\/\/[^\s/]+$/.test(cfg.url)) return 'SUPABASE_URL phải có dạng https://xxxx.supabase.co'
    if (cfg.key.length < 20) return 'SUPABASE_ANON_KEY chưa đúng'
    if (/^sb_secret_/.test(cfg.key) || /service_role/.test(safeJwt(cfg.key))) return 'Đây là khóa bí mật (service_role). Chỉ dùng khóa anon/publishable, khóa bí mật không được đưa lên web.'
    try { await fetchProducts(makeClient(cfg)) } catch (e) { return 'Chưa kết nối được: ' + errText(e) + '. Kiểm tra lại URL, khóa và đã chạy SQL chưa.' }
    save(K.sb, cfg); setAdmin(false); save(K.admin, false); setSb(cfg)
    return ''
  }
  const disconnect = () => {
    save(K.sb, null); client.current = null; setSb(null); setSyncError(''); setAdmin(false); save(K.admin, false)
    put(load(K.demo, SAMPLE_PRODUCTS)); setReady(true)
  }
  const seedSamples = async () => {
    const sb = client.current
    if (!sb) { put(SAMPLE_PRODUCTS); save(K.demo, null); return '' }
    const { error } = await sb.from('products').upsert(SAMPLE_PRODUCTS.map(toRow))
    if (error) return 'Chưa nạp được: ' + error.message
    await refresh()
    return ''
  }

  return (
    <Ctx.Provider value={{
      ready, products, mode, syncError, filters, setFilters: (f) => setF((o) => ({ ...o, ...f })),
      view, setView: (v) => { setV(v); save(K.view, v) },
      cart, cartCount, cartTotal, addToCart, setQty, orders, placeOrder,
      isAdmin, login, logout, changePin, setStock, toggleSold, saveProduct, deleteProduct,
      sbConfig, sbFromEnv: !!env, connect, disconnect, seedSamples, refresh,
      sendRequest, requests, newCount: requests.filter((r) => r.status === 'moi').length, reloadRequests, setRequestStatus, deleteRequest, closeOrder, panel, open, toast, say,
    }}>
      {children}
    </Ctx.Provider>
  )
}
function safeJwt(k: string) { try { return atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')) } catch { return '' } }
