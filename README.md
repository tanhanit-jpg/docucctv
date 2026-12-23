# VB Chợ Đồ Cũ CCTV

Web chợ đồ CCTV và IT cũ của Vương Bách. Next.js + Tailwind + Supabase, ưu tiên điện thoại.

## Chạy thử trên máy
```
npm install
npm run dev
```
Chưa cấu hình gì thì web chạy chế độ Demo: 10 máy mẫu, lưu trong trình duyệt, PIN `123456`.

## Dùng thật
Dự án Supabase `vb-cho-do-cu` (Singapore) đã tạo sẵn: bảng, phân quyền, kho ảnh. Địa chỉ và khóa công khai nằm trong `.env.production`.
1. **Tạo tài khoản quản trị**: Supabase > Authentication > Users > Add user. Email `vuongbachjsc@gmail.com`, mật khẩu là mã PIN của bạn, bật Auto Confirm.
2. **Chặn người lạ đăng ký**: Authentication > phần đăng nhập/nhà cung cấp, tắt cho phép đăng ký mới.
3. **Đưa lên web**: nối kho GitHub với Vercel hoặc Netlify rồi deploy. Đặt `NEXT_PUBLIC_SITE_URL` khi có tên miền riêng.
4. **Đăng hàng**: giữ logo 2 giây hoặc bấm ổ khóa ở chân trang, nhập PIN, bấm "+ Đăng sản phẩm".

Dựng lại ở dự án Supabase khác: chạy `supabase/schema.sql` một lần rồi đổi `.env.production`.

PIN khi dùng thật là mật khẩu do Supabase kiểm tra. **Đừng dùng 123456**, nên từ 8 ký tự trở lên.
Không bao giờ đưa khóa `service_role` / `sb_secret_` lên web.

## Cần biết
- Đơn giữ hàng, yêu cầu thu mua và đăng ký báo hàng được lưu vào bảng `requests`. Xem ở biểu tượng hộp thư khi đã đăng nhập quản trị; bấm "Chốt đơn, trừ kho" thì tồn kho tự giảm.
- Bảng `requests` chứa tên và số điện thoại khách, chỉ quản trị đọc được. Nên xóa yêu cầu cũ khi không cần nữa.
- Máy có ảnh mẫu được gắn nhãn "Ảnh minh họa" và không cho Google lập chỉ mục. Đăng ảnh máy thật thì nhãn đổi thành "Ảnh thật".
- Ảnh mẫu lấy từ Wikimedia Commons, bắt buộc ghi tên tác giả ở trang `/nguon-anh`. Giữ trang này nếu còn dùng ảnh.
- Sửa thông tin công ty: `data/company.ts`. Bài viết: `data/posts.ts`. Danh mục, hãng, bảo hành: `data/taxonomy.ts`.

## Cấu trúc
```
app/         Trang, SEO, sitemap
components/  Giao diện
store/       State chung: sản phẩm, giỏ, admin, bộ lọc
lib/         Supabase, nén ảnh, định dạng, đơn hàng, JSON-LD
data/        Công ty, máy mẫu, 20 bài viết
supabase/    schema.sql chạy 1 lần
preview/     Đóng gói bản xem thử tĩnh: npm run preview:build
```
