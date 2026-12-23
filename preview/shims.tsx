// Thay next/link và next/navigation bằng định tuyến theo #hash cho bản xem thử
import { useSyncExternalStore, type AnchorHTMLAttributes } from 'react'
const toHash = (p: string) => '#' + (p === '/' ? 'home' : p.slice(1).replace(/\//g, '--'))
const now = () => { const h = location.hash.slice(1); return !h || h === 'home' ? '/' : '/' + h.replace('--', '/') }
const subs = new Set<() => void>()
const pos: Record<string, number> = {}
let cur = now(), pushed = false
history.scrollRestoration = 'manual'
addEventListener('scroll', () => { pos[cur] = scrollY }, { passive: true })
addEventListener('hashchange', () => {
  const back = pos[now()] ?? 0
  const y = pushed ? 0 : back
  cur = now(); pushed = false
  subs.forEach((f) => f())
  requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)))
})
const go = (p: string) => { if (p === cur) scrollTo({ top: 0, behavior: 'smooth' }); else { pushed = true; location.hash = toHash(p) } }
export const usePathname = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, now)
export const useRouter = () => ({ push: go })
export default function Link({ href, onClick, ...r }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...r} href={toHash(href)} onClick={(e) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey) return; e.preventDefault(); go(href) }} />
}
