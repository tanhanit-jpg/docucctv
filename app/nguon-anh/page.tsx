import type { Metadata } from 'next'
import { Credits } from '@/components/Credits'
export const metadata: Metadata = { title: 'Nguồn ảnh minh họa', robots: { index: false } }
export default function Page() { return <Credits /> }
