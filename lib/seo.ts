import { COMPANY, SITE_URL } from '@/data/company'
import { isSoldOut } from './format'
import type { Post, Product } from './types'

const abs = (s: string) => (s.startsWith('/') ? SITE_URL + s : s)

export const localBusiness = () => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': SITE_URL + '/#business',
  name: COMPANY.name,
  url: SITE_URL,
  image: SITE_URL + '/images/dau-ghi-nvr-poe.webp',
  telephone: '+84' + COMPANY.hotline.replace(/\D/g, '').slice(1),
  email: COMPANY.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '79/30/4 Phú Thọ Hòa, Phường Phú Thọ Hòa',
    addressLocality: 'TP. Hồ Chí Minh',
    addressCountry: 'VN',
  },
  areaServed: 'TP. Hồ Chí Minh và vùng lân cận',
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '08:00',
    closes: '17:00',
  },
})
export const productLd = (p: Product) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: `${p.name} (cũ)`,
  mpn: p.model,
  sku: p.id,
  description: p.summary,
  image: p.images.map(abs),
  ...(p.brand !== 'Khác' && { brand: { '@type': 'Brand', name: p.brand } }),
  offers: {
    '@type': 'Offer',
    url: `${SITE_URL}/san-pham/${p.id}`,
    priceCurrency: 'VND',
    price: p.price,
    itemCondition: 'https://schema.org/UsedCondition',
    availability: 'https://schema.org/' + (isSoldOut(p) ? 'SoldOut' : 'InStock'),
    seller: { '@id': SITE_URL + '/#business' },
  },
})
export const faqLd = (faq: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})
export const articleLd = (p: Post) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: p.title,
  description: p.desc,
  image: abs(p.img),
  mainEntityOfPage: `${SITE_URL}/bai-viet/${p.slug}`,
  author: { '@type': 'Organization', name: COMPANY.short },
  publisher: { '@id': SITE_URL + '/#business' },
})
