import type { Metadata } from 'next'
import { BuybackPage } from '@/components/Buyback'
export const metadata: Metadata = {
  title: 'Thu mua thanh lý camera, máy tính, thiết bị mạng cũ tận nơi TP.HCM',
  description: 'Vương Bách thu mua camera, đầu ghi, switch, máy tính, laptop, máy in cũ và thanh lý trọn gói dự án tại TP.HCM. Gửi danh sách qua Zalo 0935 824 586.',
  alternates: { canonical: '/thu-mua' },
}
export default function Page() { return <BuybackPage /> }
