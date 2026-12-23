import { createRoot } from 'react-dom/client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { Shell } from '@/components/Shell'
import { Home } from '@/components/Home'
import { ProductDetail } from '@/components/ProductDetail'
import { BuybackPage } from '@/components/Buyback'
import { BlogIndex, PostView } from '@/components/Blog'
import { Credits } from '@/components/Credits'
import { JsonLd } from '@/components/ui'
import { SAMPLE_PRODUCTS } from '@/data/products'
import { HOME_FAQ } from '@/data/buyback'
import { POSTS } from '@/data/posts'
import { articleLd, faqLd, localBusiness, productLd } from '@/lib/seo'
import { useShop } from '@/store/ShopProvider'

function Routes() {
  const path = usePathname()
  const { products } = useShop()
  const [, a, b] = path.split('/')
  const p = a === 'san-pham' ? products.find((x) => x.id === b) : undefined
  const post = a === 'bai-viet' && b ? POSTS.find((x) => x.slug === b) : undefined
  useEffect(() => { document.title = p ? `${p.name} ${p.model}` : post ? post.title : 'VB Chợ Đồ Cũ CCTV' }, [p, post])
  if (a === 'san-pham') return <>{p && <JsonLd data={productLd(p)} />}<ProductDetail key={b} id={b} /></>
  if (a === 'thu-mua') return <BuybackPage />
  if (a === 'bai-viet') return post ? <><JsonLd data={articleLd(post)} /><JsonLd data={faqLd(post.faq)} /><PostView slug={b} /></> : <BlogIndex />
  if (a === 'nguon-anh') return <Credits />
  return <><JsonLd data={faqLd(HOME_FAQ)} /><Home /></>
}
createRoot(document.getElementById('root')!).render(<><JsonLd data={localBusiness()} /><Shell initial={SAMPLE_PRODUCTS}><Routes /></Shell></>)
