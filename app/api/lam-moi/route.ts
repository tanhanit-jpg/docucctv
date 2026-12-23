import { revalidatePath } from 'next/cache'
import { ADMIN_EMAIL } from '@/data/company'
import { envConfig, makeClient } from '@/lib/supabase'

/** Quản trị vừa đổi hàng: dựng lại trang ngay. Chỉ nhận phiên đăng nhập quản trị hợp lệ. */
export async function POST(req: Request) {
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '')
  const c = envConfig()
  if (!token || !c) return new Response(null, { status: 401 })
  const { data } = await makeClient(c).auth.getUser(token)
  if (data.user?.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) return new Response(null, { status: 403 })
  revalidatePath('/', 'layout')
  return Response.json({ ok: true })
}
