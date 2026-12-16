/**
 * Shared booking store — Supabase when configured, localStorage fallback.
 *
 * Why this file exists: bookings used to save only in the visitor's own
 * browser (localStorage), so a booking made on a patient's phone never
 * reached the clinic's admin page on another device. With a free
 * Supabase project configured (VITE_SUPABASE_URL +
 * VITE_SUPABASE_ANON_KEY), bookings and clinic settings live in shared
 * Supabase tables, so every booking appears in the admin page on any
 * device. Without those keys the site still works fully — it just falls
 * back to the old per-browser storage, exactly as before.
 *
 * Tables (see supabase/schema.sql):
 *   appointments    — one row per booking request
 *   clinic_settings — a single row (id = 1) holding timings + services
 */

import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

export type AppointmentStatus = 'Requested' | 'Done' | 'Cancelled'

export type Appointment = {
  id: string
  name: string
  phone: string
  service: string
  date: string
  status: AppointmentStatus
  createdAt: string
}

export type ClinicSettings = {
  weekdayHours: string
  sundayHours: string
}

export const DEFAULT_SERVICES = [
  'General Checkup & Cleaning',
  'Root Canal',
  'Braces & Aligners',
  'Dental Implants',
  'Kids Dentistry',
  'Smile Makeover / Whitening',
]

export const DEFAULT_SETTINGS: ClinicSettings = {
  weekdayHours: '9:30 AM – 9 PM',
  sundayHours: '10 AM – 2:30 PM',
}

const APPOINTMENTS_KEY = 'sri-sai-dental-appointments-v1'
const SETTINGS_KEY = 'sri-sai-dental-settings-v1'
const SERVICES_KEY = 'sri-sai-dental-services-v1'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env
  .VITE_SUPABASE_ANON_KEY as string | undefined

/** True when the shared (Supabase) store is configured. */
export const isSharedStoreEnabled =
  typeof supabaseUrl === 'string' &&
  supabaseUrl.length > 0 &&
  typeof supabaseAnonKey === 'string' &&
  supabaseAnonKey.length > 0

let client: SupabaseClient | null = null

function getClient(): SupabaseClient | null {
  if (!isSharedStoreEnabled) {
    return null
  }
  if (client === null) {
    client = createClient(supabaseUrl as string, supabaseAnonKey as string)
  }
  return client
}

/* ------------------------- localStorage fallback ------------------------- */

function loadLocalAppointments(): Appointment[] {
  try {
    const raw = window.localStorage.getItem(APPOINTMENTS_KEY)
    if (raw === null) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Appointment[]) : []
  } catch {
    return []
  }
}

function saveLocalAppointments(next: Appointment[]): void {
  window.localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(next))
}

function loadLocalSettings(): ClinicSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY)
    if (raw === null) {
      return DEFAULT_SETTINGS
    }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed === 'object' && parsed !== null) {
      const settings = parsed as Partial<ClinicSettings>
      return {
        weekdayHours: settings.weekdayHours ?? DEFAULT_SETTINGS.weekdayHours,
        sundayHours: settings.sundayHours ?? DEFAULT_SETTINGS.sundayHours,
      }
    }
    return DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

function loadLocalServices(): string[] {
  try {
    const raw = window.localStorage.getItem(SERVICES_KEY)
    if (raw === null) {
      return DEFAULT_SERVICES
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as string[])
      : DEFAULT_SERVICES
  } catch {
    return DEFAULT_SERVICES
  }
}

/* ------------------------------ appointments ----------------------------- */

type AppointmentRow = {
  id: string
  name: string
  phone: string
  service: string
  date: string
  status: string
  created_at: string
}

function rowToAppointment(row: AppointmentRow): Appointment {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    service: row.service,
    date: row.date,
    status:
      row.status === 'Done' || row.status === 'Cancelled'
        ? row.status
        : 'Requested',
    createdAt: row.created_at,
  }
}

export async function loadAppointments(): Promise<Appointment[]> {
  const db = getClient()
  if (db === null) {
    return loadLocalAppointments()
  }
  const { data, error } = await db
    .from('appointments')
    .select('*')
    .order('created_at', { ascending: false })
  if (error !== null || data === null) {
    // Shared store unreachable — fall back so the site keeps working.
    return loadLocalAppointments()
  }
  return (data as AppointmentRow[]).map(rowToAppointment)
}

export async function addAppointment(
  appt: Omit<Appointment, 'id' | 'createdAt'>,
): Promise<Appointment> {
  const db = getClient()
  if (db === null) {
    const created: Appointment = {
      ...appt,
      id: `${Date.now()}-${appt.name.trim()}`,
      createdAt: new Date().toISOString(),
    }
    saveLocalAppointments([created, ...loadLocalAppointments()])
    return created
  }
  const { data, error } = await db
    .from('appointments')
    .insert({
      name: appt.name,
      phone: appt.phone,
      service: appt.service,
      date: appt.date,
      status: appt.status,
    })
    .select()
    .single()
  if (error !== null || data === null) {
    throw new Error('Could not save the booking. Please try again.')
  }
  return rowToAppointment(data as AppointmentRow)
}

export async function setAppointmentStatus(
  id: string,
  status: AppointmentStatus,
): Promise<void> {
  const db = getClient()
  if (db === null) {
    saveLocalAppointments(
      loadLocalAppointments().map((appt) =>
        appt.id === id ? { ...appt, status } : appt,
      ),
    )
    return
  }
  const { error } = await db
    .from('appointments')
    .update({ status })
    .eq('id', id)
  if (error !== null) {
    throw new Error('Could not update the booking. Please try again.')
  }
}

/* --------------------------- settings + services -------------------------- */

type SettingsRow = {
  id: number
  weekday_hours: string
  sunday_hours: string
  services: string[]
}

export async function loadSettings(): Promise<ClinicSettings> {
  const db = getClient()
  if (db === null) {
    return loadLocalSettings()
  }
  const { data, error } = await db
    .from('clinic_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()
  if (error !== null || data === null) {
    return loadLocalSettings()
  }
  const row = data as SettingsRow
  return {
    weekdayHours: row.weekday_hours ?? DEFAULT_SETTINGS.weekdayHours,
    sundayHours: row.sunday_hours ?? DEFAULT_SETTINGS.sundayHours,
  }
}

export async function saveSettings(next: ClinicSettings): Promise<void> {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  const db = getClient()
  if (db === null) {
    return
  }
  const { error } = await db.from('clinic_settings').upsert({
    id: 1,
    weekday_hours: next.weekdayHours,
    sunday_hours: next.sundayHours,
  })
  if (error !== null) {
    throw new Error('Could not save timings. Please try again.')
  }
}

export async function loadServices(): Promise<string[]> {
  const db = getClient()
  if (db === null) {
    return loadLocalServices()
  }
  const { data, error } = await db
    .from('clinic_settings')
    .select('services')
    .eq('id', 1)
    .maybeSingle()
  if (error !== null || data === null) {
    return loadLocalServices()
  }
  const services = (data as { services: string[] | null }).services
  return Array.isArray(services) && services.length > 0
    ? services
    : DEFAULT_SERVICES
}

export async function saveServices(next: string[]): Promise<void> {
  window.localStorage.setItem(SERVICES_KEY, JSON.stringify(next))
  const db = getClient()
  if (db === null) {
    return
  }
  const { error } = await db.from('clinic_settings').upsert({
    id: 1,
    services: next,
  })
  if (error !== null) {
    throw new Error('Could not save services. Please try again.')
  }
}
