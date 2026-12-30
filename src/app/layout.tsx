import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import NavBar from '@/components/NavBar'
import Providers from '@/components/Providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'Campus Booking',
  description: 'Reserve seats for campus events',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <Providers>
          <NavBar />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
