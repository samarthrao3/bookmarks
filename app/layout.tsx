import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Bookmark Manager',
  description: 'Save and organize your favorite links',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
