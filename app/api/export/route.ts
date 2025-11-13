import { NextRequest } from 'next/server'
import { getAppointments, AppointmentView, toCsv } from '@/lib/appointments'

function parseView(value: string | null): AppointmentView {
  if (value === 'past') {
    return 'past'
  }
  return 'upcoming'
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl
  const view = parseView(url.searchParams.get('view'))

  const records = await getAppointments(view)
  const csv = toCsv(records)

  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="appointments-${view}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
