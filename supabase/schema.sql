-- VB CHỢ ĐỒ CŨ CCTV – chạy 1 lần trong Supabase > SQL Editor (chạy lại cũng không mất dữ liệu)
-- Nếu email quản trị khác vuongbachjsc@gmail.com, sửa ở mục 2 trước khi chạy.

-- 1. Bảng sản phẩm
create table if not exists public.products (
  id           text primary key,
  name         text not null check (length(name) between 1 and 200),
  model        text not null default '',
  brand        text not null default 'Khác',
  category     text not null,
  conditions   text[] not null default '{}',
  grade        int not null default 95 check (grade between 0 and 100),
  price        bigint not null default 0 check (price >= 0),
  stock        int not null default 1 check (stock >= 0),
  sold         boolean not null default false,
  compat       text[] not null default '{}',
  summary      text not null default '',
  specs        jsonb not null default '[]',
  tests        jsonb not null default '[]',
  tested       boolean not null default false,
  warranty     text not null default '',
  note         text not null default '',
  images       text[] not null default '{}',
  night_images text[] not null default '{}',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists products_created_idx on public.products (created_at desc);

create or replace function public.vb_touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.vb_touch();

-- 2. Danh sách quản trị (không ai đọc/sửa được từ web)
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;
insert into public.admins (email) values ('vuongbachjsc@gmail.com') on conflict do nothing;

-- Đặt ở schema riêng để không lộ ra API công khai
create schema if not exists vb_private;
grant usage on schema vb_private to authenticated;
create or replace function vb_private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
$$;
revoke all on function vb_private.is_admin() from public;
grant execute on function vb_private.is_admin() to authenticated;

-- 3. RLS: ai cũng xem được, chỉ quản trị mới thêm/sửa/xóa
alter table public.products enable row level security;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
drop policy if exists "vb xem san pham" on public.products;
drop policy if exists "vb them san pham" on public.products;
drop policy if exists "vb sua san pham" on public.products;
drop policy if exists "vb xoa san pham" on public.products;
create policy "vb xem san pham"  on public.products for select using (true);
create policy "vb them san pham" on public.products for insert to authenticated with check ((select vb_private.is_admin()));
create policy "vb sua san pham"  on public.products for update to authenticated using ((select vb_private.is_admin())) with check ((select vb_private.is_admin()));
create policy "vb xoa san pham"  on public.products for delete to authenticated using ((select vb_private.is_admin()));

-- 4. Bucket ảnh: công khai để xem, tối đa 5MB, chỉ nhận ảnh
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "vb xem anh" on storage.objects;
drop policy if exists "vb tai anh" on storage.objects;
drop policy if exists "vb sua anh" on storage.objects;
drop policy if exists "vb xoa anh" on storage.objects;
-- Bucket công khai nên ai cũng mở được ảnh qua link; policy này chỉ để quản trị liệt kê và dọn ảnh
create policy "vb xem anh" on storage.objects for select to authenticated using (bucket_id = 'product-images' and (select vb_private.is_admin()));
create policy "vb tai anh" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and (select vb_private.is_admin()));
create policy "vb sua anh" on storage.objects for update to authenticated using (bucket_id = 'product-images' and (select vb_private.is_admin()));
create policy "vb xoa anh" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and (select vb_private.is_admin()));

-- 5. Cập nhật tức thời: máy A bấm "Đã bán", máy B thấy ngay
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'products') then
    alter publication supabase_realtime add table public.products;
  end if;
end $$;
