import type { Metadata } from "next"
import "./globals.css"
import NavBar from "@/components/NavBar"

export const metadata: Metadata = {
  title: "ielts-adhd 🧠",
  description: "ADHD-friendly IELTS learning companion",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col pb-20" style={{ background: '#0a0a14' }}>
        <main className="mx-auto w-full max-w-lg flex-1 px-4 py-6">
          {children}
        </main>
        <NavBar />
      </body>
    </html>
  )
}
