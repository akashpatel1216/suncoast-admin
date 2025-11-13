'use client'

import { AppointmentRecord } from '@/lib/appointments'

interface DetailDrawerProps {
  appointment: AppointmentRecord | null
  onClose: () => void
}

function formatFullDate(value: string) {
  const date = new Date(value)
  const formatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
  return formatter.format(date)
}

export function DetailDrawer(props: DetailDrawerProps) {
  if (!props.appointment) {
    return null
  }

  const appointment = props.appointment
  const customer = appointment.customer
  const slot = appointment.booked_slot
  const nameParts: string[] = []
  if (customer.first_name) {
    nameParts.push(customer.first_name)
  }
  if (customer.last_name) {
    nameParts.push(customer.last_name)
  }
  const customerName = nameParts.join(' ').trim()

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm">
      <div className="flex w-full max-w-md flex-col overflow-y-auto border-l border-slate-800 bg-slate-900/95 p-8 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-indigo-300">Appointment</p>
            <h3 className="mt-3 text-2xl font-semibold text-white">{appointment.service_name || 'Service'}</h3>
            <p className="mt-1 text-sm text-slate-400">{appointment.id}</p>
          </div>
          <button
            type="button"
            onClick={props.onClose}
            className="rounded-full border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-200 transition hover:bg-slate-700"
          >
            Close
          </button>
        </div>

        <div className="mt-8 space-y-6 text-sm text-slate-200">
          <DetailBlock title="Customer">
            <p className="text-lg font-medium text-white">{customerName.length > 0 ? customerName : 'Unnamed customer'}</p>
            <p className="mt-1 text-slate-300">{customer.email}</p>
            <p className="text-slate-400">{customer.phone || 'No phone on file'}</p>
          </DetailBlock>

          <DetailBlock title="Schedule">
            <p className="text-slate-200">Start: {formatFullDate(slot.start_at)}</p>
            <p className="text-slate-200">End: {formatFullDate(slot.end_at)}</p>
            <p className="text-slate-400">Status: {slot.status}</p>
          </DetailBlock>

          <DetailBlock title="Location">
            <p className="text-slate-200">{appointment.location}</p>
            {slot.location !== appointment.location && (
              <p className="text-xs text-slate-500">Slot location: {slot.location}</p>
            )}
          </DetailBlock>

          <DetailBlock title="Payment">
            <p className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${appointment.payment_done ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
              {appointment.payment_done ? 'Payment received' : 'Payment pending'}
            </p>
          </DetailBlock>

          <DetailBlock title="ORI code">
            <p className="text-slate-200">{appointment.ori_code || 'Not provided'}</p>
          </DetailBlock>

          <DetailBlock title="Notes">
            <p className="whitespace-pre-line text-slate-300">
              {appointment.notes && appointment.notes.length > 0 ? appointment.notes : 'No notes recorded.'}
            </p>
          </DetailBlock>

          <DetailBlock title="Created">
            <p className="text-slate-300">{formatFullDate(appointment.created_at)}</p>
          </DetailBlock>
        </div>
      </div>
    </div>
  )
}

interface DetailBlockProps {
  title: string
  children: React.ReactNode
}

function DetailBlock(props: DetailBlockProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">{props.title}</p>
      <div className="mt-2 space-y-1 text-sm text-slate-200">{props.children}</div>
    </div>
  )
}
