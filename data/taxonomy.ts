export const CATEGORIES = ['Camera IP', 'Camera Analog', 'Đầu ghi NVR/DVR', 'Ổ cứng', 'Switch PoE', 'Phụ kiện'] as const
export const BRANDS = ['Hikvision', 'Dahua', 'KBVISION', 'Imou', 'Ezviz', 'Khác'] as const
export const CONDITIONS = ['Hàng lướt 99%', 'Đẹp 95%', 'Thanh lý dự án', 'Giá thợ'] as const
export const COMPAT = ['TVI', 'CVI', 'AHD', 'IP ONVIF', '12V', 'PoE'] as const
export const WARRANTIES = ['1 đổi 1 trong 7 ngày', '1 đổi 1 trong 30 ngày', '1 đổi 1 trong 3 tháng', '1 đổi 1 trong 6 tháng', 'Không bảo hành'] as const
export const TEST_ITEMS = ['Mắt kính', 'Hồng ngoại', 'Cổng LAN/PoE'] as const
export const PRICE_RANGES = [
  { id: 'lt300', label: 'Dưới 300.000đ', min: 0, max: 299_999 },
  { id: '300-700', label: '300.000đ – 700.000đ', min: 300_000, max: 700_000 },
  { id: '700-1500', label: '700.000đ – 1.500.000đ', min: 700_001, max: 1_500_000 },
  { id: 'gt1500', label: 'Trên 1.500.000đ', min: 1_500_001, max: Infinity },
]
