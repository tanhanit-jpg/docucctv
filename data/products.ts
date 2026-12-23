import type { Product, TestResult } from '@/lib/types'

/**
 * DỮ LIỆU MẪU. Model và thông số theo tài liệu của hãng; giá, tồn kho, độ mới,
 * kết quả test và bảo hành là số minh họa. Ảnh là ảnh kho mở (xem data/credits.ts).
 */
const t = (lens: TestResult, ir: TestResult, lan: TestResult) => [
  { label: 'Mắt kính', result: lens },
  { label: 'Hồng ngoại', result: ir },
  { label: 'Cổng LAN/PoE', result: lan },
]
const day = (n: number) => `2026-12-${String(n).padStart(2, '0')}T03:00:00.000Z`
const im = (...n: string[]) => n.map((x) => `/images/${x}.webp`)

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'hikvision-ds-2cd1023g0e-i', name: 'Camera IP thân Hikvision 2MP', model: 'DS-2CD1023G0E-I', brand: 'Hikvision', category: 'Camera IP',
    conditions: ['Đẹp 95%', 'Thanh lý dự án'], grade: 95, price: 390000, stock: 12, sold: false, compat: ['IP ONVIF', '12V', 'PoE'],
    summary: '2MP, H.265+, hồng ngoại 30m, IP67, nguồn 12V hoặc PoE',
    specs: [['Độ phân giải', '1920 × 1080 (2MP)'], ['Chuẩn nén', 'H.265+ / H.265 / H.264'], ['Ống kính', '2.8mm hoặc 4mm'], ['Hồng ngoại', '30m'], ['Nguồn', '12V DC hoặc PoE 802.3af'], ['Chống nước', 'IP67']],
    tests: t('dat', 'dat', 'dat'), tested: true, warranty: '1 đổi 1 trong 3 tháng', note: 'Hàng tháo văn phòng. Vỏ trầy nhẹ ở chân đế, đã reset về mặc định.',
    images: im('camera-than', 'camera-cong-lan', 'bo-dung-cu-mang'), nightImages: im('camera-dome-hong-ngoai'), createdAt: day(21),
  },
  {
    id: 'dahua-ipc-hdw1230t1-s5', name: 'Camera IP dome Dahua 2MP', model: 'DH-IPC-HDW1230T1-S5', brand: 'Dahua', category: 'Camera IP',
    conditions: ['Hàng lướt 99%'], grade: 99, price: 450000, stock: 6, sold: false, compat: ['IP ONVIF', '12V', 'PoE'],
    summary: '2MP, H.265+, hồng ngoại 30m, dome gọn cho trần trong nhà',
    specs: [['Độ phân giải', '1920 × 1080 @ 25/30fps'], ['Cảm biến', '1/2.8" CMOS'], ['Chuẩn nén', 'H.265+ / H.265 / H.264'], ['Hồng ngoại', '30m'], ['Nguồn', '12V DC hoặc PoE']],
    tests: t('dat', 'dat', 'dat'), tested: true, warranty: '1 đổi 1 trong 3 tháng', note: 'Hàng lắp thử rồi đổi mẫu, còn đủ ốc và tem hãng.',
    images: im('camera-dome', 'camera-cong-lan'), nightImages: im('camera-dome-hong-ngoai'), createdAt: day(20),
  },
  {
    id: 'hikvision-ds-7608ni-k2-8p', name: 'Đầu ghi IP Hikvision 8 kênh, 8 cổng PoE', model: 'DS-7608NI-K2/8P', brand: 'Hikvision', category: 'Đầu ghi NVR/DVR',
    conditions: ['Thanh lý dự án', 'Giá thợ'], grade: 92, price: 1690000, stock: 3, sold: false, compat: ['IP ONVIF', 'PoE'],
    summary: 'NVR 8 kênh, 8 cổng PoE sẵn, 2 khe ổ cứng, xuất HDMI/VGA',
    specs: [['Số kênh', '8 kênh IP'], ['Cổng PoE', '8 cổng tích hợp'], ['Khe ổ cứng', '2 SATA'], ['Xuất hình', 'HDMI + VGA'], ['Ổ cứng kèm máy', 'Không, mua thêm nếu cần']],
    tests: [{ label: 'Quạt và nguồn', result: 'dat' }, { label: 'Khe ổ cứng', result: 'dat' }, { label: 'Cổng LAN/PoE', result: 'dat', note: 'Test đủ 8 cổng' }], tested: true, warranty: '1 đổi 1 trong 3 tháng',
    note: 'Đã xóa mật khẩu và gỡ khỏi tài khoản Hik-Connect cũ.', images: im('dau-ghi-nvr-poe', 'dau-ghi-va-camera', 'tu-dau-ghi'), nightImages: [], createdAt: day(19),
  },
  {
    id: 'kbvision-kx-a2012s4', name: 'Camera dome KBVISION 2MP HDCVI', model: 'KX-A2012S4', brand: 'KBVISION', category: 'Camera Analog',
    conditions: ['Đẹp 95%', 'Giá thợ'], grade: 95, price: 180000, stock: 20, sold: false, compat: ['CVI', '12V'],
    summary: '1080p, ống kính 3.6mm góc 88°, dome cho cửa hàng và hành lang',
    specs: [['Độ phân giải', '1080p @ 30fps'], ['Cảm biến', '1/2.7" CMOS 2MP'], ['Ống kính', '3.6mm, góc nhìn 88°'], ['Tín hiệu', 'HDCVI'], ['Nguồn', '12V DC']],
    tests: t('dat', 'dat', 'khong'), tested: true, warranty: '1 đổi 1 trong 30 ngày', note: 'Tháo từ chuỗi cửa hàng, vỏ hơi ngả màu.',
    images: im('camera-dome-hong-ngoai', 'linh-kien-camera'), nightImages: im('camera-dome-hong-ngoai'), createdAt: day(18),
  },
  {
    id: 'wd-purple-wd40purx', name: 'Ổ cứng camera WD Purple 4TB', model: 'WD40PURX', brand: 'Khác', category: 'Ổ cứng',
    conditions: ['Đẹp 95%'], grade: 93, price: 1150000, stock: 5, sold: false, compat: [],
    summary: '4TB SATA 3.5", dòng chuyên ghi hình 24/7, cache 64MB',
    specs: [['Dung lượng', '4TB'], ['Giao tiếp', 'SATA 3.5"'], ['Bộ nhớ đệm', '64MB'], ['Dòng ổ', 'WD Purple, ghi hình liên tục']],
    tests: [{ label: 'SMART', result: 'dat', note: 'Không có sector lỗi' }, { label: 'Ghi/đọc toàn ổ', result: 'dat' }, { label: 'Tiếng cơ', result: 'dat' }], tested: true, warranty: '1 đổi 1 trong 30 ngày',
    note: 'Gửi ảnh chụp SMART từng ổ qua Zalo trước khi chốt.', images: im('o-cung-wd-purple-4tb'), nightImages: [], createdAt: day(17),
  },
  {
    id: 'hikvision-ds-3e0109p-e-m', name: 'Switch PoE Hikvision 8 cổng', model: 'DS-3E0109P-E/M', brand: 'Hikvision', category: 'Switch PoE',
    conditions: ['Thanh lý dự án', 'Giá thợ'], grade: 90, price: 620000, stock: 7, sold: false, compat: ['PoE'],
    summary: '8 cổng PoE 100M + 1 uplink, tổng công suất PoE 58W',
    specs: [['Cổng PoE', '8 × 10/100Mbps'], ['Uplink', '1 × 10/100Mbps'], ['Chuẩn PoE', '802.3af/at'], ['Tổng công suất PoE', '58W'], ['Chế độ kéo xa', 'Tối đa 250m']],
    tests: [{ label: 'Nguồn', result: 'dat' }, { label: 'Tải PoE', result: 'dat' }, { label: 'Cổng LAN/PoE', result: 'dat', note: 'Test đủ 8 cổng' }], tested: true, warranty: '1 đổi 1 trong 3 tháng',
    note: 'Kèm nguồn theo máy.', images: im('switch-poe-8-cong', 'tu-rack'), nightImages: [], createdAt: day(16),
  },
  {
    id: 'imou-cruiser-ipc-s22fp', name: 'Camera WiFi ngoài trời Imou Cruiser', model: 'IPC-S22FP', brand: 'Imou', category: 'Camera IP',
    conditions: ['Hàng lướt 99%'], grade: 98, price: 690000, stock: 2, sold: false, compat: ['IP ONVIF', '12V'],
    summary: '2MP xoay 2 chiều, đàm thoại, có còi, chống nước IP66',
    specs: [['Độ phân giải', '1920 × 1080 (2MP)'], ['Ống kính', '3.6mm'], ['Ban đêm', 'Tối đa 30m'], ['Kết nối', 'WiFi 2.4GHz hoặc LAN'], ['Nguồn', '12V 1A'], ['Chống nước', 'IP66']],
    tests: t('dat', 'dat', 'dat'), tested: true, warranty: '1 đổi 1 trong 30 ngày', note: 'Còn hộp, đủ nguồn. Đã gỡ khỏi tài khoản Imou Life cũ.',
    images: im('camera-xoay-wifi', 'phong-giam-sat'), nightImages: im('camera-dome-hong-ngoai'), createdAt: day(15),
  },
  {
    id: 'ezviz-c3n', name: 'Camera WiFi ngoài trời Ezviz C3N', model: 'CS-C3N-A0-3H2WFRL', brand: 'Ezviz', category: 'Camera IP',
    conditions: ['Đẹp 95%'], grade: 94, price: 480000, stock: 4, sold: false, compat: ['12V'],
    summary: '1080p, quay đêm có màu, H.265, hai ăng-ten, IP67',
    specs: [['Độ phân giải', '1080p'], ['Chuẩn nén', 'H.265'], ['Kết nối', 'WiFi 2.4GHz, 2 ăng-ten'], ['Thẻ nhớ', 'MicroSD tối đa 256GB'], ['Chống nước', 'IP67']],
    tests: t('dat', 'dat', 'dat'), tested: true, warranty: '1 đổi 1 trong 30 ngày', note: 'Ăng-ten trái có vết xước nhỏ, bắt sóng bình thường.',
    images: im('camera-than-den', 'camera-cong-lan'), nightImages: im('camera-dome-hong-ngoai'), createdAt: day(14),
  },
  {
    id: 'dahua-xvr5108hs-i3', name: 'Đầu ghi 5 trong 1 Dahua 8 kênh', model: 'DH-XVR5108HS-I3', brand: 'Dahua', category: 'Đầu ghi NVR/DVR',
    conditions: ['Đẹp 95%'], grade: 95, price: 990000, stock: 0, sold: true, compat: ['TVI', 'CVI', 'AHD', 'IP ONVIF'],
    summary: 'Nhận CVI/TVI/AHD/Analog/IP, 1 ổ cứng tối đa 10TB, HDMI + VGA',
    specs: [['Số kênh', '8 analog, thêm 4 IP'], ['Tín hiệu', 'CVI / TVI / AHD / CVBS / IP'], ['Chuẩn nén', 'H.265+ / H.265'], ['Ổ cứng', '1 SATA, tối đa 10TB'], ['Xuất hình', 'HDMI + VGA']],
    tests: [{ label: 'Đủ 8 kênh', result: 'dat' }, { label: 'Khe ổ cứng', result: 'dat' }, { label: 'Cổng LAN/PoE', result: 'dat', note: 'LAN 100M, không có PoE' }], tested: true, warranty: '1 đổi 1 trong 3 tháng',
    note: 'Lô này đã bán hết, nhắn Zalo để được báo khi có lô mới.', images: im('he-thong-dvr', 'tu-dau-ghi'), nightImages: [], createdAt: day(12),
  },
  {
    id: 'bo-kim-mang-ns-468', name: 'Bộ kìm bấm mạng kèm máy test cáp', model: 'NS-468', brand: 'Khác', category: 'Phụ kiện',
    conditions: ['Giá thợ'], grade: 90, price: 160000, stock: 8, sold: false, compat: [],
    summary: 'Kìm bấm, dao nhấn, kìm tuốt và máy test RJ45/RJ11 trong túi',
    specs: [['Máy test', 'NS-468, RJ45 + RJ11'], ['Trong túi', 'Kìm bấm, dao nhấn phiến, kìm tuốt dây'], ['Pin máy test', '9V, không kèm']],
    tests: [{ label: 'Máy test đủ 8 dây', result: 'dat' }, { label: 'Lưỡi kìm', result: 'dat' }], tested: true, warranty: '1 đổi 1 trong 7 ngày',
    note: 'Bộ dụng cụ dư sau dự án.', images: im('bo-dung-cu-mang'), nightImages: [], createdAt: day(10),
  },
]
