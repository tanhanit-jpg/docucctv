import type { Metadata } from 'next'
import { Home } from '@/components/Home'
import { JsonLd } from '@/components/ui'
import { HOME_FAQ } from '@/data/buyback'
import { faqLd } from '@/lib/seo'

export const metadata: Metadata = { alternates: { canonical: '/' } }
export default function Page() { return <><JsonLd data={faqLd(HOME_FAQ)} /><Home /></> }
