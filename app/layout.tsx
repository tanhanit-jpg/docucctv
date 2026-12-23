import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/be-vietnam-pro/800.css'
import './globals.css'
import { Shell } from '@/components/Shell'
import { JsonLd } from '@/components/ui'
import { COMPANY, SITE_URL } from '@/data/company'
import { getProducts } from '@/lib/server-products'
import { localBusiness } from '@/lib/seo'
import { envConfig } from '@/lib/supabase'

export const revalidate = 60
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Camera, đầu ghi CCTV cũ TP.HCM | VB Chợ Đồ Cũ CCTV', template: '%s | Vương Bách CCTV' },
  description: 'Mua bán camera, đầu ghi, switch PoE, ổ cứng CCTV cũ đã test tại Phú Thọ Hòa, TP.HCM. Đặt giữ hàng qua Zalo 0935 824 586, không thanh toán trực tuyến.',
  // Chưa nối Supabase = còn dữ liệu mẫu, không cho Google lập chỉ mục
  ...(!envConfig() && { robots: { index: false } }),
  openGraph: { type: 'website', locale: 'vi_VN', siteName: COMPANY.app, images: ['/images/dau-ghi-nvr-poe.webp'] },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0F172A' }

export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi"><body>
      <JsonLd data={localBusiness()} />
      <Shell initial={await getProducts()}>{children}</Shell>
    </body></html>
  )
}
