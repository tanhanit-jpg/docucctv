import { CREDITS } from '@/data/credits'
export const Credits = () => (
  <section className="khung max-w-3xl pt-8">
    <h1 className="text-2xl font-bold md:text-3xl">Nguồn ảnh minh họa</h1>
    <p className="mt-2 leading-relaxed text-[#334155]">Ảnh dưới đây lấy từ Wikimedia Commons, đã cắt khung. Đây không phải ảnh máy đang bán tại Vương Bách.</p>
    <ul className="mt-5 divide-y divide-vien border-y border-vien text-[15px]">{CREDITS.map(([f, t, a, l]) => <li key={f} className="py-2.5 [overflow-wrap:anywhere]"><a className="font-medium text-xanh-dam underline underline-offset-4" target="_blank" rel="noopener" href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(t.replace(/ /g, '_'))}>{t}</a><span className="block text-mo">{a}, {l}</span></li>)}</ul>
  </section>
)
