import { ReactNode } from 'react'
import Link from 'next/link'

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout(props: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-3 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-lg font-semibold">
              SL
            </span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">Suncoast</p>
              <h1 className="text-lg font-semibold text-white">Admin Booking Viewer</h1>
            </div>
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Internal use only</p>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">{props.children}</main>
    </div>
  )
}
