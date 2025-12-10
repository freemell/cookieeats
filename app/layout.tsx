import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'You better eat!!!',
  description: 'I hope She sees this and eats something',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

