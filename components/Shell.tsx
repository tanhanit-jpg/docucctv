'use client'
import type { ReactNode } from 'react'
import type { Product } from '@/lib/types'
import { ShopProvider } from '@/store/ShopProvider'
import { PinSheet, SettingsSheet } from './AdminPanels'
import { CartSheet } from './CartSheet'
import { InboxSheet, NotifySheet } from './Requests'
import { BottomBar, Footer } from './Footer'
import { Header } from './Header'
import { ProductForm } from './ProductForm'
import { Toast } from './ui'

export const Shell = ({ initial, children }: { initial: Product[]; children: ReactNode }) => (
  <ShopProvider initial={initial}>
    <Header />
    <main>{children}</main>
    <Footer />
    <BottomBar />
    <CartSheet /><NotifySheet /><InboxSheet /><PinSheet /><SettingsSheet /><ProductForm /><Toast />
  </ShopProvider>
)
