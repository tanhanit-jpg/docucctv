import type { Metadata } from 'next'
import { BlogIndex } from '@/components/Blog'
export const metadata: Metadata = {
  title: 'Kinh nghiệm mua bán camera, máy tính, thiết bị mạng cũ',
  description: '20 bài hướng dẫn kiểm tra camera, đầu ghi, switch PoE, laptop, máy in cũ và chuẩn bị hồ sơ thanh lý cho công ty.',
  alternates: { canonical: '/bai-viet' },
}
export default function Page() { return <BlogIndex /> }
