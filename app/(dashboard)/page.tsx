import { Suspense } from 'react'
import { getAppointments, AppointmentRecord, AppointmentView } from '@/lib/appointments'
import { AppointmentsTable } from '@/components/appointments/AppointmentsTable'
import { ExportButton } from '@/components/appointments/ExportButton'
import Link from 'next/link'

interface PageProps {
  searchParams: Record<string, string | string[] | undefined>
}

function getViewParam(value: string | string[] | undefined): AppointmentView {
  if (value === 'past') {
    return 'past'
  }
  if (Array.isArray(value) && value[0] === 'past') {
    return 'past'
  }
  return 'upcoming'
}

export default async function DashboardPage(props: PageProps) {
  const view = getViewParam(props.searchParams.view)
  const appointments = await getAppointments(view)
  const summary = calculateSummary(appointments)

  return (
    <div className="space-y-10">
      <section className="grid gap-6 sm:grid-cols-3">
        <SummaryCard title="Total" value={summary.total} accent="bg-indigo-500" description="Appointments shown" />
        <SummaryCard title="Paid" value={summary.paid} accent="bg-emerald-500" description="Payment completed" />
        <SummaryCard title="Awaiting" value={summary.unpaid} accent="bg-amber-500" description="Payment pending" />
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-slate-950/30">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">{view === 'upcoming' ? 'Upcoming Appointments' : 'Past Appointments'}</h2>
            <p className="text-sm text-slate-400">
              {view === 'upcoming'
                ? 'Showing appointments with start times in the future.'
                : 'Showing appointments that have already taken place.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ToggleLink href="/?view=upcoming" active={view === 'upcoming'}>
              Upcoming
            </ToggleLink>
            <ToggleLink href="/?view=past" active={view === 'past'}>
              Past
            </ToggleLink>
            <ExportButton view={view} />
          </div>
        </div>

        <div className="mt-8">
          <Suspense fallback={<div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">Loading appointments...</div>}>
            <AppointmentsTable appointments={appointments} />
          </Suspense>
        </div>
      </section>
    </div>
  )
}

function calculateSummary(rows: AppointmentRecord[]) {
  let total = 0
  let paid = 0
  let unpaid = 0

  for (const row of rows) {
    total += 1
    if (row.payment_done) {
      paid += 1
    } else {
      unpaid += 1
    }
  }

  return { total, paid, unpaid }
}

interface SummaryCardProps {
  title: string
  value: number
  accent: string
  description: string
}

function SummaryCard(props: SummaryCardProps) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40">
      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl text-white ${props.accent}`}>
        {props.title.charAt(0)}
      </div>
      <p className="mt-4 text-sm uppercase tracking-[0.25em] text-slate-500">{props.title}</p>
      <p className="mt-2 text-4xl font-semibold text-white">{props.value}</p>
      <p className="mt-3 text-sm text-slate-400">{props.description}</p>
    </div>
  )
}

interface ToggleLinkProps {
  href: string
  active: boolean
  children: React.ReactNode
}

function ToggleLink(props: ToggleLinkProps) {
  return (
    <Link
      href={props.href}
      className={`rounded-full px-4 py-2 text-sm font-semibold uppercase tracking-wide transition ${
        props.active
          ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
          : 'border border-slate-700 bg-slate-900/60 text-slate-300 hover:bg-slate-800'
      }`}
    >
      {props.children}
    </Link>
  )
}
