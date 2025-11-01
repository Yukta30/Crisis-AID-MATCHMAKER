import './globals.css'
import type { ReactNode } from 'react'
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en"><body className="bg-gray-50">
      <div className="max-w-6xl mx-auto p-6 md:p-8">
        <div className="text-lg font-semibold mb-6">Crisis Aid Coordination Agent</div>
        {children}
      </div>
    </body></html>
  )
}
