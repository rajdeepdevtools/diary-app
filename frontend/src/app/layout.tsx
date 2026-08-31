// cspell:ignore Anupriya
import './globals.css'
import { Inter, Poppins, Roboto_Mono } from 'next/font/google'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const poppins = Poppins({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-poppins',
  display: 'swap',
})

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
  display: 'swap',
})

export const metadata = {
  title: 'Anupriya Dairy ERP',
  description: 'Dairy Management & CRM Software',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} ${robotoMono.variable}`}>
      <body className="antialiased font-sans text-zinc-900 dark:text-zinc-50 bg-zinc-50 dark:bg-zinc-950">
        {children}
      </body>
    </html>
  )
}
