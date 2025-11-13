'use client'

import { useMemo, useState } from 'react'
import { AppointmentRecord } from '@/lib/appointments'
import { DetailDrawer } from '@/components/appointments/DetailDrawer'

interface AppointmentsTableProps {
  appointments: AppointmentRecord[]
}

function formatDateRange(startISO: string, endISO: string) {
  const startDate = new Date(startISO)
  const endDate = new Date(endISO)
  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  return {
    date: dateFormatter.format(startDate),
    startTime: timeFormatter.format(startDate),
    endTime: timeFormatter.format(endDate),
  }
}

export function AppointmentsTable(props: AppointmentsTableProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const rows = useMemo(() => {
    return props.appointments.map((item) => {
      const formatted = formatDateRange(item.booked_slot.start_at, item.booked_slot.end_at)
      const nameParts: string[] = []
      if (item.customer.first_name) {
        nameParts.push(item.customer.first_name)
      }
      if (item.customer.last_name) {
        nameParts.push(item.customer.last_name)
      }
      const fullName = nameParts.join(' ').trim()

      return {
        id: item.id,
        payment_done: item.payment_done,
        service_name: item.service_name || '—',
        ori_code: item.ori_code || '—',
        location: item.location,
        date: formatted.date,
        startTime: formatted.startTime,
        endTime: formatted.endTime,
        status: item.booked_slot.status,
        customerName: fullName.length > 0 ? fullName : 'Unnamed customer',
        customerEmail: item.customer.email,
        customerPhone: item.customer.phone || '—',
      }
    })
  }, [props.appointments])

  const selectedAppointment = useMemo(() => {
    if (!selectedId) {
      return null
    }
    for (const item of props.appointments) {
      if (item.id === selectedId) {
        return item
      }
    }
    return null
  }, [selectedId, props.appointments])

  return (
    <div className="relative">
      <div className="overflow-hidden rounded-3xl border border-slate-800">
        <div className="overflow-x-auto">
          <table className="min-w-full table-fixed divide-y divide-slate-800">
            <thead className="bg-slate-900/80">
              <tr>
                <HeaderCell>Payment</HeaderCell>
                <HeaderCell>Customer</HeaderCell>
                <HeaderCell>Service &amp; ORI</HeaderCell>
                <HeaderCell>Location</HeaderCell>
                <HeaderCell>Date</HeaderCell>
                <HeaderCell>Time</HeaderCell>
                <HeaderCell>Status</HeaderCell>
              </tr>
            </thead>
            <tbody className="bg-slate-900/50">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="group cursor-pointer transition hover:bg-slate-800/70"
                  onClick={() => setSelectedId(row.id)}
                >
                  <BodyCell>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${row.payment_done ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}
                    >
                      {row.payment_done ? 'Paid' : 'Unpaid'}
                    </span>
                  </BodyCell>
                  <BodyCell>
                    <p className="text-sm font-medium text-white">{row.customerName}</p>
                    <p className="text-xs text-slate-400 break-words">{row.customerEmail}</p>
                    <p className="text-xs text-slate-500 break-words">{row.customerPhone}</p>
                  </BodyCell>
                  <BodyCell>
                    <p className="text-sm text-white break-words">{row.service_name}</p>
                    <p className="text-xs text-slate-400 break-words">{row.ori_code}</p>
                  </BodyCell>
                  <BodyCell>
                    <p className="text-sm text-white break-words">{row.location}</p>
                  </BodyCell>
                  <BodyCell>
                    <p className="text-sm text-white">{row.date}</p>
                  </BodyCell>
                  <BodyCell>
                    <p className="text-sm text-white">{row.startTime}</p>
                    <p className="text-xs text-slate-400">{row.endTime}</p>
                  </BodyCell>
                  <BodyCell>
                    <span className="inline-flex rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200">
                      {row.status}
                    </span>
                  </BodyCell>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="border-t border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
            No appointments found for the selected filters.
          </div>
        )}
      </div>

      <DetailDrawer appointment={selectedAppointment} onClose={() => setSelectedId(null)} />
    </div>
  )
}

interface HeaderCellProps {
  children: React.ReactNode
}

function HeaderCell(props: HeaderCellProps) {
  return (
    <th scope="col" className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
      {props.children}
    </th>
  )
}

interface BodyCellProps {
  children: React.ReactNode
}

function BodyCell(props: BodyCellProps) {
  return <td className="px-4 py-5 align-top text-sm text-slate-300 break-words">{props.children}</td>
}
