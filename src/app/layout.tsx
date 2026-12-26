import type { Metadata } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import './globals.css'

const barlowCondensed = localFont({
  variable: '--font-barlow',
  display: 'swap',
  src: [
    { path: '../../public/fonts/barlow_regular.ttf', weight: '400', style: 'normal' },
    { path: '../../public/fonts/barlow_medium.ttf', weight: '500', style: 'normal' },
    { path: '../../public/fonts/barlow_medium_italic.ttf', weight: '500', style: 'italic' },
    { path: '../../public/fonts/barlow_semibold.ttf', weight: '600', style: 'normal' },
    { path: '../../public/fonts/barlow_semibold_italic.ttf', weight: '600', style: 'italic' },
    { path: '../../public/fonts/barlow_bold.ttf', weight: '700', style: 'normal' },
  ],
})

export const metadata: Metadata = {
  title: {
    default: 'GesKitInfo · DTI / ISPTEC',
    template: '%s · GesKitInfo',
  },
  description: 'Painel administrativo para gerenciar o aplicativo GesKitInfo',
  icons: {
    icon: '/favicon.png',
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-PT" className={barlowCondensed.variable}>
      <body>
        {children}
      </body>
    </html>
  )
}
