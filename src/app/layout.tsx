import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SagombaOne Studio — AI Music Production',
  description: 'Africa-first AI music production studio.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
