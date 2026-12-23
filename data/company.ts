export const COMPANY = {
  app: 'VB Chợ Đồ Cũ CCTV',
  name: 'CÔNG TY CỔ PHẦN CÔNG NGHỆ VƯƠNG BÁCH (VƯƠNG BÁCH CCTV)',
  short: 'Vương Bách CCTV',
  address: '79/30/4 Phú Thọ Hòa, Phường Phú Thọ Hòa, TP. Hồ Chí Minh',
  hours: 'Thứ 2 – Thứ 7: 8:00 – 17:00',
  hotline: '0935 824 586',
  tech: ['0912 779 115', '0902 739 115', '0979 14 20 21'],
  accounting: '0902 737 115',
  complaint: '090 999 1386',
  email: 'vuongbachjsc@gmail.com',
  website: 'vuongbachjsc.com',
}
export const tel = (n: string) => 'tel:' + n.replace(/\D/g, '')
export const ZALO = 'https://zalo.me/' + COMPANY.hotline.replace(/\D/g, '')
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL) || 'https://vuongbachjsc.com').replace(/\/$/, '')
/** Email tài khoản quản trị trên Supabase. Mã PIN chính là mật khẩu của tài khoản này. */
export const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || COMPANY.email
