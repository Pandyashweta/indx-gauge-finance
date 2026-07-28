import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import InjectedScripts from '@/components/InjectedScripts'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: 'Indx — Market Learning & Prices',
  description: 'Understand the stock market and ETFs in plain English without the trading noise.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased font-sans`}>
      <head>
        <InjectedScripts position="head" />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-text">
        <InjectedScripts position="bodyStart" />
        <Header />
        <main className="flex-grow flex flex-col">{children}</main>
        <Footer />
        <InjectedScripts position="bodyEnd" />
      </body>
    </html>
  )
}
