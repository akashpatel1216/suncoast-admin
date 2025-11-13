import { createServiceRoleClient } from '@/lib/supabaseServer'
import { BookedSlot, Customer, UpcomingAppointment } from '@/lib/supabase'

export interface AppointmentRecord {
  id: string
  payment_done: boolean
  service_name: string | null
  ori_code: string | null
  location: string
  notes: string | null
  created_at: string
  booked_slot: BookedSlot
  customer: Customer
}

export type AppointmentView = 'upcoming' | 'past'

function mapRecord(raw: UpcomingAppointment): AppointmentRecord {
  return {
    id: raw.id,
    payment_done: raw.payment_done,
    service_name: raw.service_name,
    ori_code: raw.ori_code,
    location: raw.location,
    notes: raw.notes,
    created_at: raw.created_at,
    booked_slot: raw.booked_slots,
    customer: raw.customers,
  }
}

export async function getAppointments(view: AppointmentView) {
  const supabase = createServiceRoleClient()
  const nowISO = new Date().toISOString()

  let query = supabase
    .from('upcoming_appointments')
    .select(
      `id, payment_done, service_name, ori_code, location, notes, created_at,
       booked_slots:booked_slot_id (id, start_at, end_at, ori_code, location, status, created_at),
       customers:customer_id (id, first_name, last_name, email, phone, created_at)`
    )

  if (view === 'upcoming') {
    query = query
      .gte('booked_slots.start_at', nowISO)
      .order('start_at', { ascending: true, referencedTable: 'booked_slots' })
  } else {
    query = query
      .lt('booked_slots.start_at', nowISO)
      .order('start_at', { ascending: false, referencedTable: 'booked_slots' })
  }

  const result = await query

  if (result.error) {
    throw new Error(result.error.message)
  }

  const items: AppointmentRecord[] = []

  if (result.data) {
    for (const item of result.data) {
      if (item.booked_slots && item.customers) {
        items.push(mapRecord(item as unknown as UpcomingAppointment))
      }
    }
  }

  return items
}

export function toCsv(rows: AppointmentRecord[]) {
  const header = [
    'Appointment ID',
    'Payment Done',
    'Customer Name',
    'Customer Email',
    'Customer Phone',
    'Service Name',
    'ORI Code',
    'Location',
    'Start Time',
    'End Time',
    'Status',
    'Notes',
  ]

  const lines: string[] = []
  lines.push(header.join(','))

  for (const row of rows) {
    const nameParts: string[] = []
    if (row.customer.first_name) {
      nameParts.push(row.customer.first_name)
    }
    if (row.customer.last_name) {
      nameParts.push(row.customer.last_name)
    }

    const startTime = new Date(row.booked_slot.start_at).toISOString()
    const endTime = new Date(row.booked_slot.end_at).toISOString()

    const values = [
      row.id,
      row.payment_done ? 'Yes' : 'No',
      nameParts.join(' ').trim(),
      row.customer.email,
      row.customer.phone || '',
      row.service_name || '',
      row.ori_code || '',
      row.location,
      startTime,
      endTime,
      row.booked_slot.status,
      row.notes ? row.notes.replace(/\n/g, ' ') : '',
    ]

    const escaped = values.map((value) => {
      const needsQuotes = value.indexOf(',') >= 0 || value.indexOf('"') >= 0
      const sanitized = value.replace(/"/g, '""')
      if (needsQuotes) {
        return '"' + sanitized + '"'
      }
      return sanitized
    })

    lines.push(escaped.join(','))
  }

  return lines.join('\n')
}
