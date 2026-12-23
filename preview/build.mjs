// Đóng gói bản xem thử tĩnh từ cùng mã nguồn: npm run preview:build
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const root = resolve(import.meta.dirname, '..'), out = resolve(root, 'preview/dist')
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true })
const shim = resolve(root, 'preview/shims.tsx')
await build({
  entryPoints: [resolve(root, 'preview/main.tsx')], bundle: true, minify: true, format: 'iife', target: 'es2020', jsx: 'automatic', outfile: out + '/app.js',
  alias: { '@': root, 'next/link': shim, 'next/navigation': shim },
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_ASSET_BASE': '"."', 'process.env.NEXT_PUBLIC_SITE_URL': '""', 'process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL': '""', 'process.env.NEXT_PUBLIC_ADMIN_EMAIL': '""', 'process.env.NEXT_PUBLIC_SUPABASE_URL': '""', 'process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY': '""' },
})
execFileSync(resolve(root, 'node_modules/.bin/tailwindcss'), ['-i', 'app/globals.css', '-o', out + '/app.css', '--minify'], { cwd: root, stdio: 'inherit' })
cpSync(resolve(root, 'public/images'), out + '/images', { recursive: true })
writeFileSync(out + '/index.html', `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>VB Chợ Đồ Cũ CCTV</title>
<meta name="claude:search" content="Ứng dụng web chợ đồ cũ CCTV của Vương Bách: xem, lọc và đặt giữ camera, đầu ghi, switch PoE, ổ cứng cũ qua Zalo; chuyên mục thu mua thanh lý, 20 bài viết và chế độ quản trị kho. Second-hand CCTV shop, marketplace, catalog. Nền sáng, xanh navy, nhãn cam.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0F172A">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="app.css"></head>
<body><div id="root"><p style="padding:24px">Đang tải cửa hàng…</p></div><script src="app.js"></script></body></html>`)
console.log('Xong: preview/dist')
