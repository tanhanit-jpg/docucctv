import { COMPANY } from '@/data/company'
import { vnd } from './format'
import type { Order, Product } from './types'

export const orderText = (o: Order) =>
  [
    `🛒 ĐƠN GIỮ HÀNG ${o.code}`,
    `${COMPANY.app} – ${COMPANY.short}`,
    '━━━━━━━━━━━━━━',
    `👤 ${o.customer}`,
    `📱 Zalo: ${o.phone}`,
    '━━━━━━━━━━━━━━',
    ...o.lines.map((l, i) => `${i + 1}. ${l.name}\n    Mã: ${l.model}\n    ${l.qty} x ${vnd(l.price)} = ${vnd(l.qty * l.price)}`),
    '━━━━━━━━━━━━━━',
    `💰 Tạm tính: ${vnd(o.total)}`,
    ...(o.note ? [`📝 Giao nhận: ${o.note}`] : []),
    `🕒 ${new Date(o.at).toLocaleString('vi-VN')}`,
    'Nhờ shop xác nhận còn hàng và giữ giúp em.',
  ].join('\n')

export const productText = (p: Product, url?: string) =>
  [
    'Shop ơi, máy này còn không ạ?',
    `📷 ${p.name}`,
    `Mã: ${p.model}`,
    `Độ mới: ${p.grade}% | Giá: ${vnd(p.price)}`,
    `Bảo hành: ${p.warranty}`,
    ...(url ? [url] : []),
  ].join('\n')
