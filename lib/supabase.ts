export interface Customer {
  id: string
  first_name: string | null
  last_name: string | null
  email: string
  phone: string | null
  created_at: string
}

export interface BookedSlot {
  id: string
  start_at: string
  end_at: string
  ori_code: string | null
  location: string
  status: string
  created_at: string
}

export interface UpcomingAppointment {
  id: string
  booked_slot_id: string
  customer_id: string
  service_name: string | null
  ori_code: string | null
  location: string
  payment_done: boolean
  notes: string | null
  created_at: string
  booked_slots: BookedSlot
  customers: Customer
}
