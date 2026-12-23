import Link from 'next/link'
export default function NotFound() {
  return <div className="khung py-20 text-center"><h1 className="text-2xl font-bold">Trang này không còn</h1><p className="mt-2 text-mo">Máy có thể đã bán và được gỡ xuống.</p><Link href="/" className="nut-xanh mt-5">Xem hàng đang bán</Link></div>
}
