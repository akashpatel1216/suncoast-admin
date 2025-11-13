'use client'

import { useMemo } from 'react'
import { AppointmentView } from '@/lib/appointments'

interface ExportButtonProps {
  view: AppointmentView
}

export function ExportButton(props: ExportButtonProps) {
  const href = useMemo(() => {
    if (props.view === 'upcoming') {
      return '/api/export?view=upcoming'
    }
    if (props.view === 'past') {
      return '/api/export?view=past'
    }
    return '/api/export'
  }, [props.view])

  return (
    <a
      href={href}
      className="inline-flex items-center gap-2 rounded-full border border-indigo-400/50 bg-indigo-500/20 px-5 py-2 text-sm font-semibold uppercase tracking-wide text-indigo-200 transition hover:bg-indigo-500/30 hover:text-white"
    >
      Export CSV
    </a>
  )
}
