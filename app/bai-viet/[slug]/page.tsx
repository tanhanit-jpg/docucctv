import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PostView } from '@/components/Blog'
import { JsonLd } from '@/components/ui'
import { POSTS } from '@/data/posts'
import { articleLd, faqLd } from '@/lib/seo'

type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }))
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params
  const p = POSTS.find((x) => x.slug === slug)
  if (!p) return {}
  return { title: p.title, description: p.desc, alternates: { canonical: `/bai-viet/${slug}` }, openGraph: { type: 'article', title: p.title, description: p.desc, images: [p.img] } }
}
export default async function Page({ params }: P) {
  const { slug } = await params
  const p = POSTS.find((x) => x.slug === slug)
  if (!p) notFound()
  return <><JsonLd data={articleLd(p)} /><JsonLd data={faqLd(p.faq)} /><PostView slug={slug} /></>
}
