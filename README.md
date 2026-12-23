# VB Chợ Đồ Cũ CCTV

Web chợ đồ CCTV và IT cũ của Vương Bách. Next.js + Tailwind + Supabase, ưu tiên điện thoại.

## Chạy thử trên máy
```
npm install
npm run dev
```
Chưa cấu hình gì thì web chạy chế độ Demo: 10 máy mẫu, lưu trong trình duyệt, PIN `123456`.

## Dùng thật: 4 bước
1. **Supabase**: tạo dự án tại supabase.com, mở SQL Editor, dán toàn bộ `supabase/schema.sql`, bấm Run.
2. **Tài khoản quản trị**: Authentication > Users > Add user. Email `vuongbachjsc@gmail.com`, mật khẩu là mã PIN mới, bật Auto Confirm. Vào phần cài đặt đăng nhập của Authentication, tắt cho phép người lạ đăng ký.
3. **Đưa lên web** (Vercel hoặc Netlify): nhập dự án này và đặt biến môi trường theo `.env.example`. Xong mọi khách đều thấy chung một kho.
4. **Đăng hàng**: giữ logo 2 giây hoặc bấm ổ khóa ở chân trang, nhập PIN, bấm "+ Đăng sản phẩm".

PIN khi dùng thật là mật khẩu do Supabase kiểm tra. **Đừng dùng 123456**, nên từ 8 ký tự trở lên.
Không bao giờ đưa khóa `service_role` / `sb_secret_` lên web.

## Cần biết
- Đơn giữ hàng lưu trên máy của khách. Shop chỉ nhận được khi khách dán đơn vào Zalo. Tồn kho do quản trị trừ tay sau khi chốt.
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
