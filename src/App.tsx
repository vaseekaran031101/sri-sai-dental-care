import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Badge } from '@astryxdesign/core/Badge'
import { Card } from '@astryxdesign/core/Card'
import { DateInput } from '@astryxdesign/core/DateInput'
import { Heading } from '@astryxdesign/core/Heading'
import { Icon } from '@astryxdesign/core/Icon'
import { Link } from '@astryxdesign/core/Link'
import { List } from '@astryxdesign/core/List'
import { ListItem } from '@astryxdesign/core/List'
import { Layout, LayoutContent, LayoutHeader } from '@astryxdesign/core/Layout'
import { Section } from '@astryxdesign/core/Section'
import { Selector } from '@astryxdesign/core/Selector'
import { Table } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { HStack } from '@astryxdesign/core/HStack'
import { VStack } from '@astryxdesign/core/VStack'
import { rtlStyles } from '@astryxdesign/core/utils'
import { ArrowRightIcon } from '@heroicons/react/20/solid'
import {
  CheckBadgeIcon,
  FaceSmileIcon,
  HeartIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  SunIcon,
} from '@heroicons/react/20/solid'
import {
  ChatBubbleOvalLeftIcon,
  CreditCardIcon as CreditCardOutlineIcon,
  PhoneIcon as PhoneOutlineIcon,
  UserGroupIcon as UserGroupOutlineIcon,
} from '@heroicons/react/24/outline'
import { Tooth3D } from './Tooth3D.tsx'
import type { ComponentType, SVGProps } from 'react'
import {
  addAppointment,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  isSharedStoreEnabled,
  loadAppointments,
  loadServices,
  loadSettings,
  saveServices,
  saveSettings,
  setAppointmentStatus,
} from './lib/store.ts'
import type {
  Appointment,
  AppointmentStatus,
  ClinicSettings,
} from './lib/store.ts'

type ISODate =
  `${number}${number}${number}${number}-${number}${number}-${number}${number}`

const CLINIC_NAME = 'SRI SAI DENTAL CARE'
const CLINIC_TAMIL = 'ஶ்ரீ சாய் டெண்ட்டா கேர்'
const CLINIC_TAGLINE = 'smile, it let’s your teeth breathe'
const CLINIC_ADDRESS =
  '2nd St, Krishnapuram Colony Main Rd, Indira Nagar, Viswanathapuram, Krishnapuram Colony, Madurai, Tamil Nadu 625014'
const CLINIC_PHONE_DISPLAY = '090437 51070'
const CLINIC_PHONE_TEL = 'tel:+919043751070'
const WHATSAPP_URL =
  'https://wa.me/919043751070?text=Hello%20SRI%20SAI%20DENTAL%20CARE%2C%20I%20would%20like%20to%20book%20an%20appointment.'
const MAPS_URL =
  'https://www.google.com/maps/place/SRI+SAI+DENTAL+CARE/@9.94966,78.1287529,17z/data=!4m15!1m8!3m7!1s0x3b00c5e68fa9fbe5:0xaa35cd30bea47942!2sSRI+SAI+DENTAL+CARE!8m2!3d9.94966!4d78.1287529!10e2!16s%2Fg%2F124sr1wxz!3m5!1s0x3b00c5e68fa9fbe5:0xaa35cd30bea47942!8m2!3d9.94966!4d78.1287529!16s%2Fg%2F124sr1wxz?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D'


type ServiceCard = {
  title: string
  body: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}

const SERVICE_CARDS: ServiceCard[] = [
  {
    title: 'General Checkup & Cleaning',
    body: 'A thorough check and a gentle clean — a clear, honest picture of your oral health.',
    icon: ShieldCheckIcon,
  },
  {
    title: 'Root Canal',
    body: 'Precise, careful relief for a tooth in pain.',
    icon: HeartIcon,
  },
  {
    title: 'Braces & Aligners',
    body: 'Teeth guided into place with precision, at your pace.',
    icon: FaceSmileIcon,
  },
  {
    title: 'Dental Implants',
    body: 'A lasting, natural-feeling replacement for a missing tooth.',
    icon: CheckBadgeIcon,
  },
  {
    title: 'Kids Dentistry',
    body: 'First visits made easy — so children grow up unafraid of the dentist.',
    icon: SunIcon,
  },
  {
    title: 'Smile Makeover / Whitening',
    body: 'Whitening and cosmetic care, crafted around your smile.',
    icon: SparklesIcon,
  },
]

const WHY_US = [
  {
    title: 'Precise, always',
    body: 'Every step planned and explained before it begins — no guesswork, no rush.',
    icon: HeartIcon,
  },
  {
    title: 'Spotless and safe',
    body: 'Sterilised instruments and a spotless chair, for every patient, every visit.',
    icon: CheckBadgeIcon,
  },
  {
    title: 'Honest, always',
    body: 'Your plan and its cost, agreed together before anything begins — no surprises.',
    icon: StarIcon,
  },
]

const STEPS = [
  {
    title: '1. Book a time that suits you',
    body: 'Choose a treatment and a day that works for you.',
  },
  {
    title: '2. A precise check-up',
    body: 'A careful look — an X-ray only when it is truly needed.',
  },
  {
    title: '3. Care, and a friendly follow-up',
    body: 'Treatment, gently, with after-care and a check-in afterwards.',
  },
]

const OFFERINGS_LINE =
  'Also available — Cosmetic dentistry · Emergency services · Pediatric care · Sedation dentistry'
const AMENITIES_LINE =
  'Step-free access · Cards accepted · Children welcome'

/**
 * Draft FAQs — first draft for the clinic to review. Vasee will supply
 * the clinic's own answers later. Every answer here uses only verified
 * facts (address, phone, hours, services) or stays general and honest:
 * no prices, no doctor name, no treatment promises.
 */
const FAQS: { question: string; answer: string }[] = [
  {
    question: 'Do I need an appointment, or can I walk in?',
    answer:
      'Booking ahead is the best way to be seen on time — use the booking form on this page, call 090437 51070, or message the clinic on WhatsApp. Your booking is a request; the clinic will confirm your time with you. If you are in pain, please call the clinic directly.',
  },
  {
    question: 'What treatments do you offer?',
    answer:
      'General Checkup & Cleaning, Root Canal, Braces & Aligners, Dental Implants, Kids Dentistry, and Smile Makeover / Whitening. Cosmetic dentistry, emergency services, pediatric care and sedation dentistry are also listed for the clinic. The clinic will confirm whether a treatment suits you after a check-up.',
  },
  {
    question: 'Where is the clinic located?',
    answer:
      '2nd St, Krishnapuram Colony Main Rd, Indira Nagar, Viswanathapuram, Krishnapuram Colony, Madurai, Tamil Nadu 625014. Use the "Open in Google Maps" link in the Visit us section for directions.',
  },
  {
    question: 'What are your timings?',
    answer:
      'Monday to Saturday: 9:30 AM – 9 PM. Sunday: 10 AM – 2:30 PM. Timings come from Google Maps; please check with the clinic on public holidays.',
  },
  {
    question: 'How do I book an appointment?',
    answer:
      'Fill in the booking form on this page with your name, phone number, treatment and date, then confirm with the clinic on WhatsApp or by calling 090437 51070. The clinic will confirm your time with you.',
  },
  {
    question: 'Is the clinic good for children?',
    answer:
      'Yes — the clinic offers Kids Dentistry and is listed as good for kids. First visits are kept gentle, so children can get comfortable with the dentist.',
  },
  {
    question: 'Do you accept card payments?',
    answer:
      'Yes — credit cards and debit cards are listed as accepted payment methods for the clinic. Please confirm with the clinic if you plan to pay another way.',
  },
  {
    question: 'What should I bring to my first visit?',
    answer:
      'Bring any medicines you take, and any earlier dental records or X-rays you already have, if you can. If you are unsure, just bring yourself — the clinic will guide you at the visit.',
  },
]

/**
 * Admin password gate — demo password only. The check compares the
 * SHA-256 hash of what is typed against the stored hash, so the
 * password itself is never printed on the page. This is client-side
 * only: it keeps casual visitors out of the admin page, but it is NOT
 * real security. The clinic must change the password (and move admin
 * behind a real login) before using this for real patient records.
 * Three wrong tries lock the form for 30 seconds.
 */
const ADMIN_PASSWORD_HASH =
  'fa3d7e57e785ebebb8668bb9b9ef4a5f2d859fdfcf5bec7a9320cebaabca47d5'
const ADMIN_MAX_TRIES = 3
const ADMIN_LOCK_SECONDS = 30

async function sha256Hex(text: string): Promise<string> {
  const bytes = await window.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text),
  )
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Scroll reveal: a section fades and rises into view once, using
 * Astryx motion tokens for duration and easing. Visitors who ask for
 * reduced motion see everything at once, with no movement.
 */
function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode
  delay?: number
}) {
  const ref = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (el === null) {
      return
    }
    if (prefersReducedMotion()) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <VStack
      ref={ref}
      gap={0}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(1.5rem)',
        transition: `opacity var(--duration-medium) var(--ease-entrance) ${delay}ms, transform var(--duration-medium) var(--ease-entrance) ${delay}ms`,
      }}
    >
      {children}
    </VStack>
  )
}

/** Counts a number up to its target once started; reduced motion jumps straight there. */
function useCountUp(target: number, decimals: number, start: boolean): string {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!start) {
      return
    }
    if (prefersReducedMotion()) {
      setValue(target)
      return
    }
    let raf = 0
    const startedAt = performance.now()
    const duration = 1400
    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(target * eased)
      if (progress < 1) {
        raf = requestAnimationFrame(tick)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [start, target])

  return value.toFixed(decimals)
}

/** A card that lifts — deeper shadow on hover — for interactive depth. */
function HoverCard({
  title,
  body,
  icon,
}: {
  title: string
  body: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <Card
      width={320}
      padding={4}
      elevation={hovered ? 'high' : 'low'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <VStack gap={2}>
        <Icon icon={icon} size="lg" color="accent" />
        <Heading weight="bold" level={3}>{title}</Heading>
        <Text weight="normal">{body}</Text>
      </VStack>
    </Card>
  )
}

function statusBadgeVariant(
  status: AppointmentStatus,
): 'info' | 'success' | 'error' {
  if (status === 'Done') {
    return 'success'
  }
  if (status === 'Cancelled') {
    return 'error'
  }
  return 'info'
}

const TOOTH_PATH =
  'M24 10c-5.5 0-9.5 3.2-9.5 8.2 0 2.1.8 3.7 1.6 5.3.7 1.4 1.1 2.9 1.6 4.3.3 1 1.7 1.1 2.2.1.5-1.1 1-2.7 1.6-3.8.4-.8 1.6-.8 2 0 .6 1.1 1.1 2.7 1.6 3.8.5 1 1.9.9 2.2-.1.5-1.4.9-2.9 1.6-4.3.8-1.6 1.6-3.2 1.6-5.3C33.5 13.2 29.5 10 24 10Z'
/**
 * Logo mark, exactly as approved: a lighter sage-green disc, a
 * white tooth, and a thin gold ring. No leaf, no spark, no navy,
 * no hotlinked image — an original mark recreated from the
 * clinic's own logo as described from Google Maps.
 */
const LOGO_SAGE = '#6f9e7e'

function LogoMark() {
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 48 48"
      fill="none"
      aria-label="SRI SAI DENTAL CARE logo"
      role="img"
    >
      <circle cx="24" cy="24" r="23" fill={LOGO_SAGE} />
      <circle
        cx="24"
        cy="24"
        r="22.2"
        fill="none"
        stroke="var(--color-warning)"
        strokeWidth="1.6"
      />
      <path d={TOOTH_PATH} fill="#ffffff" />
    </svg>
  )
}

/**
 * Wheelchair-accessible icon for the trust row, drawn in the same
 * outline style as the neighbouring Heroicons (Heroicons has no
 * wheelchair glyph). Stroke follows the current text colour.
 */
function WheelchairIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="13" cy="3.6" r="1.9" fill="currentColor" stroke="none" />
      <path d="M13 6.6v5.2h5l2.2 4.7" />
      <path d="M13 9.4h3.8" />
      <path d="M15.4 14.6a5.6 5.6 0 1 0 3.4 7.2" />
    </svg>
  )
}

function LogoLockup() {
  return (
    <svg
      width="320"
      height="80"
      viewBox="0 0 320 80"
      fill="none"
      aria-label="SRI SAI DENTAL CARE — smile, it let's your teeth breathe"
      role="img"
    >
      <circle cx="40" cy="40" r="36" fill={LOGO_SAGE} />
      <circle
        cx="40"
        cy="40"
        r="34.8"
        fill="none"
        stroke="var(--color-warning)"
        strokeWidth="2"
      />
      <g transform="translate(4, 11) scale(1.5)">
        <path d={TOOTH_PATH} fill="#ffffff" />
      </g>
      <text
        x="92"
        y="38"
        fontSize="27"
        fontWeight="700"
        fontFamily="var(--font-family-heading)"
        fill="var(--color-accent)"
      >
        SRI SAI
      </text>
      <text
        x="92"
        y="64"
        fontSize="19"
        letterSpacing="3"
        fontFamily="var(--font-family-heading)"
        fill="var(--color-accent)"
      >
        DENTAL CARE
      </text>
    </svg>
  )
}

function App() {
  const [view, setView] = useState<'site' | 'admin'>('site')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [service, setService] = useState<string | null>(null)
  const [date, setDate] = useState<ISODate | undefined>(undefined)
  const [message, setMessage] = useState('')
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [settings, setSettings] =
    useState<ClinicSettings>(DEFAULT_SETTINGS)
  const [services, setServices] = useState<string[]>(DEFAULT_SERVICES)
  const [dataLoaded, setDataLoaded] = useState(false)
  const [dataError, setDataError] = useState('')
  const [weekdayHours, setWeekdayHours] = useState(settings.weekdayHours)
  const [sundayHours, setSundayHours] = useState(settings.sundayHours)
  const [newService, setNewService] = useState('')
  const [adminMessage, setAdminMessage] = useState('')
  // Admin password gate (see ADMIN_PASSWORD_HASH above).
  const [adminAuthed, setAdminAuthed] = useState(false)
  const [adminPassword, setAdminPassword] = useState('')
  const [adminTries, setAdminTries] = useState(0)
  const [adminLockedUntil, setAdminLockedUntil] = useState(0)
  const [adminLockLeft, setAdminLockLeft] = useState(0)
  // Admin list: search + status filter.
  const [adminSearch, setAdminSearch] = useState('')
  const [adminStatusFilter, setAdminStatusFilter] = useState<string | null>(
    null,
  )
  // Test-appointment form (admin only, for checking the flow).
  const [testName, setTestName] = useState('')
  const [testPhone, setTestPhone] = useState('')
  const [testService, setTestService] = useState<string | null>(null)
  const [testDate, setTestDate] = useState<ISODate | undefined>(undefined)

  // Load bookings + clinic details from the shared store when set up,
  // otherwise from this browser (demo mode). Runs once on page load.
  useEffect(() => {
    let cancelled = false
    Promise.all([loadAppointments(), loadSettings(), loadServices()])
      .then(([loadedAppointments, loadedSettings, loadedServices]) => {
        if (cancelled) {
          return
        }
        setAppointments(loadedAppointments)
        setSettings(loadedSettings)
        setServices(loadedServices)
        setWeekdayHours(loadedSettings.weekdayHours)
        setSundayHours(loadedSettings.sundayHours)
        setDataLoaded(true)
      })
      .catch(() => {
        if (!cancelled) {
          setDataError(
            'Could not load bookings — please refresh the page and try again.',
          )
          setDataLoaded(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Lock countdown: ticks once a second while the admin form is locked.
  useEffect(() => {
    if (adminLockedUntil === 0) {
      return
    }
    const tick = () => {
      const left = Math.max(
        0,
        Math.ceil((adminLockedUntil - Date.now()) / 1000),
      )
      setAdminLockLeft(left)
      if (left === 0) {
        setAdminLockedUntil(0)
        setAdminTries(0)
      }
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [adminLockedUntil])

  // Derived from state (updated by the lock countdown), so render stays pure.
  const adminLocked = adminLockedUntil !== 0 && adminLockLeft > 0

  const tryAdminLogin = async () => {
    if (adminLocked) {
      return
    }
    const hash = await sha256Hex(adminPassword)
    if (hash === ADMIN_PASSWORD_HASH) {
      setAdminAuthed(true)
      setAdminPassword('')
      setAdminTries(0)
      setAdminMessage('')
    } else {
      const tries = adminTries + 1
      setAdminTries(tries)
      setAdminPassword('')
      if (tries >= ADMIN_MAX_TRIES) {
        setAdminLockedUntil(Date.now() + ADMIN_LOCK_SECONDS * 1000)
        setAdminLockLeft(ADMIN_LOCK_SECONDS)
        setAdminMessage(
          `Too many wrong tries — locked for ${ADMIN_LOCK_SECONDS} seconds.`,
        )
      } else {
        setAdminMessage(
          `Wrong password — ${ADMIN_MAX_TRIES - tries} ${tries === ADMIN_MAX_TRIES - 1 ? 'try' : 'tries'} left.`,
        )
      }
    }
  }

  // Animated counters: start shortly after the page loads (the hero is
  // above the fold, so the numbers are in view).
  const [countersStarted, setCountersStarted] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setCountersStarted(true), 400)
    return () => window.clearTimeout(timer)
  }, [])
  const ratingCount = useCountUp(4.8, 1, countersStarted)
  const reviewsCount = useCountUp(41, 0, countersStarted)
  const treatmentsCount = useCountUp(6, 0, countersStarted)

  const saveAppointment = async (
    appt: Omit<Appointment, 'id' | 'createdAt'>,
  ): Promise<Appointment> => {
    const created = await addAppointment(appt)
    setAppointments((prev) => [created, ...prev])
    return created
  }

  const setStatus = async (id: string, status: AppointmentStatus) => {
    await setAppointmentStatus(id, status)
    setAppointments((prev) =>
      prev.map((appt) => (appt.id === id ? { ...appt, status } : appt)),
    )
  }

  const requestedCount = appointments.filter(
    (appt) => appt.status === 'Requested',
  ).length
  const doneCount = appointments.filter(
    (appt) => appt.status === 'Done',
  ).length
  const cancelledCount = appointments.filter(
    (appt) => appt.status === 'Cancelled',
  ).length

  // Admin list, filtered by the search box and the status filter.
  const filteredAppointments = appointments.filter((appt) => {
    const query = adminSearch.trim().toLowerCase()
    const matchesQuery =
      query === '' ||
      appt.name.toLowerCase().includes(query) ||
      appt.phone.toLowerCase().includes(query) ||
      appt.service.toLowerCase().includes(query) ||
      appt.date.includes(query)
    const matchesStatus =
      adminStatusFilter === null || appt.status === adminStatusFilter
    return matchesQuery && matchesStatus
  })

  return (
    <Layout
      contentWidth="85.5rem"
      header={
        /* Distinct white header bar with a divider, exactly like the
           approved design — sticky so the one action stays in reach. */
        <LayoutHeader
          hasDivider
          padding={0}
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: '#ffffff',
          }}
        >
          <HStack
            justify="between"
            vAlign="center"
            gap={3}
            wrap="wrap"
            style={{ paddingBlock: '0.85rem', paddingInline: '1.5rem' }}
          >
            <HStack gap={2} vAlign="center">
              <LogoMark />
              <VStack gap={0}>
                <Heading weight="bold" level={3}>{CLINIC_NAME}</Heading>
                <Text weight="normal" type="supporting">{CLINIC_TAMIL} · Madurai</Text>
              </VStack>
            </HStack>
            <HStack gap={2} wrap="wrap" vAlign="center">
              {view === 'site' ? (
                <>
                  <Button label="Services" variant="ghost" href="#services" />
                  <Button label="Why us" variant="ghost" href="#why" />
                  <Button label="Visit us" variant="ghost" href="#visit" />
                  <Button label="FAQ" variant="ghost" href="#faq" />
                  <Button
                    label="WhatsApp"
                    variant="primary"
                    href={WHATSAPP_URL}
                    icon={
                      <Icon
                        icon={ChatBubbleOvalLeftIcon}
                        size="sm"
                        color="inherit"
                      />
                    }
                    style={{
                      backgroundColor: '#20b25c',
                      borderColor: 'transparent',
                      color: '#ffffff',
                    }}
                  />
                  <Button
                    label="Book Appointment"
                    variant="primary"
                    href="#book"
                  />
                  <Button
                    label="Admin"
                    variant="ghost"
                    onClick={() => setView('admin')}
                  />
                </>
              ) : (
                <Button
                  label="Back to site"
                  variant="primary"
                  onClick={() => setView('site')}
                />
              )}
            </HStack>
          </HStack>
        </LayoutHeader>
      }
      content={
        <LayoutContent role="main" padding={4}>
          <VStack gap={10}>

            {view === 'admin' ? (
              !adminAuthed ? (
                <VStack gap={4}>
                  <VStack gap={2}>
                    <Heading weight="bold" level={1} type="display-2">
                      Clinic admin
                    </Heading>
                    <Text weight="normal" type="large">
                      This page is for the clinic only. Enter the admin
                      password to see appointments and clinic details.
                    </Text>
                  </VStack>
                  <Card padding={4}>
                    <VStack gap={3}>
                      <TextInput
                        label="Admin password"
                        value={adminPassword}
                        onChange={setAdminPassword}
                        placeholder="Enter the admin password"
                      />
                      <Button
                        label={
                          adminLocked
                            ? `Locked — try again in ${adminLockLeft}s`
                            : 'Open admin'
                        }
                        variant="primary"
                        isDisabled={adminLocked}
                        onClick={() => {
                          void tryAdminLogin()
                        }}
                      />
                      {adminMessage !== '' ? (
                        <Text weight="normal">{adminMessage}</Text>
                      ) : null}
                      <Text weight="normal" type="supporting">
                        Three wrong tries lock this form for 30 seconds.
                        The clinic must change the demo password before
                        using this page for real patient records.
                      </Text>
                    </VStack>
                  </Card>
                </VStack>
              ) : (
              <VStack gap={4}>
                <VStack gap={2}>
                  <Heading weight="bold" level={1} type="display-2">
                    Clinic admin
                  </Heading>
                  <Text weight="normal" type="large">
                    Appointments requested through this site, and the clinic
                    details shown on the site.
                  </Text>
                  <Text weight="normal" type="supporting">
                    {isSharedStoreEnabled
                      ? 'Shared bookings are on — every booking made on this site appears here, on any device.'
                      : 'Demo mode — bookings are saved in this browser only. Connect the free Supabase store (see the README) so bookings from patients’ phones appear here too.'}
                    {' '}Nothing is sent by email. Do not use this for real
                    patient records until the clinic changes the demo
                    password.
                  </Text>
                  <HStack gap={2}>
                    <Button
                      label="Log out of admin"
                      variant="ghost"
                      onClick={() => {
                        setAdminAuthed(false)
                        setView('site')
                      }}
                    />
                  </HStack>
                </VStack>

                <Card padding={4}>
                  <VStack gap={2}>
                    <Heading weight="bold" level={2}>Appointments</Heading>
                    <Text weight="normal">
                      {appointments.length} total · {requestedCount} requested
                      · {doneCount} done · {cancelledCount} cancelled
                    </Text>
                    {!dataLoaded ? (
                      <Text weight="normal" type="supporting">
                        Loading appointments…
                      </Text>
                    ) : null}
                    {dataError !== '' ? <Text weight="normal">{dataError}</Text> : null}
                    <HStack gap={2} wrap="wrap">
                      <TextInput
                        label="Search appointments"
                        value={adminSearch}
                        onChange={setAdminSearch}
                        placeholder="Name, phone, treatment or date"
                      />
                      <Selector
                        label="Show"
                        options={['Requested', 'Done', 'Cancelled']}
                        value={adminStatusFilter}
                        onChange={setAdminStatusFilter}
                        hasClear
                        placeholder="All statuses"
                      />
                    </HStack>
                    <Table
                      data={filteredAppointments}
                      idKey="id"
                      hasHover
                      columns={[
                        { key: 'name', header: 'Name' },
                        { key: 'phone', header: 'Phone' },
                        { key: 'service', header: 'Service' },
                        { key: 'date', header: 'Date' },
                        {
                          key: 'status',
                          header: 'Status',
                          renderCell: (appt: Appointment) => (
                            <Badge
                              label={appt.status}
                              variant={statusBadgeVariant(appt.status)}
                            />
                          ),
                        },
                        {
                          key: 'actions',
                          header: 'Actions',
                          renderCell: (appt: Appointment) => (
                            <HStack gap={2}>
                              <Button
                                label="Done"
                                variant="secondary"
                                isDisabled={appt.status !== 'Requested'}
                                onClick={() => {
                                  void setStatus(appt.id, 'Done')
                                }}
                              />
                              <Button
                                label="Cancel"
                                variant="ghost"
                                isDisabled={appt.status !== 'Requested'}
                                onClick={() => {
                                  void setStatus(appt.id, 'Cancelled')
                                }}
                              />
                              <Button
                                label="Reopen"
                                variant="ghost"
                                isDisabled={appt.status === 'Requested'}
                                onClick={() => {
                                  void setStatus(appt.id, 'Requested')
                                }}
                              />
                            </HStack>
                          ),
                        },
                      ]}
                    />
                    {appointments.length === 0 ? (
                      <Text weight="normal" type="supporting">
                        No appointments yet. Requests from the booking form on
                        this site will appear here.
                      </Text>
                    ) : filteredAppointments.length === 0 ? (
                      <Text weight="normal" type="supporting">
                        No appointments match this search.
                      </Text>
                    ) : null}
                  </VStack>
                </Card>

                <Card padding={4}>
                  <VStack gap={3}>
                    <Heading weight="bold" level={2}>
                      Add a test appointment
                    </Heading>
                    <Text weight="normal" type="supporting">
                      Use this to check that bookings work — a test booking
                      added here appears in the list above, just like one
                      from the booking form.
                    </Text>
                    <TextInput
                      label="Name"
                      value={testName}
                      onChange={setTestName}
                      placeholder="Test patient name"
                    />
                    <TextInput
                      label="Phone number"
                      value={testPhone}
                      onChange={setTestPhone}
                      placeholder="Test phone number"
                    />
                    <Selector
                      label="Treatment"
                      options={services}
                      value={testService}
                      onChange={setTestService}
                      hasClear
                      placeholder="Choose a service"
                    />
                    <DateInput
                      label="Date"
                      value={testDate}
                      onChange={setTestDate}
                      placeholder="Select a date"
                    />
                    <Button
                      label="Add test appointment"
                      variant="secondary"
                      onClick={() => {
                        if (
                          testName.trim() === '' ||
                          testPhone.trim() === ''
                        ) {
                          setAdminMessage(
                            'Add a name and phone number for the test booking first.',
                          )
                        } else if (testService === null) {
                          setAdminMessage(
                            'Choose a treatment for the test booking first.',
                          )
                        } else if (testDate === undefined) {
                          setAdminMessage(
                            'Choose a date for the test booking first.',
                          )
                        } else {
                          void saveAppointment({
                            name: testName.trim(),
                            phone: testPhone.trim(),
                            service: testService,
                            date: testDate,
                            status: 'Requested',
                          })
                            .then(() => {
                              setTestName('')
                              setTestPhone('')
                              setTestService(null)
                              setTestDate(undefined)
                              setAdminMessage('Test appointment added.')
                            })
                            .catch(() => {
                              setAdminMessage(
                                'Could not save the test booking — please try again.',
                              )
                            })
                        }
                      }}
                    />
                  </VStack>
                </Card>

                <Card padding={4}>
                  <VStack gap={3}>
                    <Heading weight="bold" level={2}>Clinic timings</Heading>
                    <Text weight="normal" type="supporting">
                      These hours are shown on the site. They come from
                      Google Maps — Monday to Saturday 9:30 AM–9 PM, Sunday
                      10 AM–2:30 PM. Change them here if the clinic confirms
                      different hours.
                    </Text>
                    <TextInput
                      label="Monday to Saturday"
                      value={weekdayHours}
                      onChange={setWeekdayHours}
                    />
                    <TextInput
                      label="Sunday"
                      value={sundayHours}
                      onChange={setSundayHours}
                    />
                    <Button
                      label="Save timings"
                      variant="primary"
                      onClick={() => {
                        const next = {
                          weekdayHours,
                          sundayHours,
                        }
                        void saveSettings(next)
                          .then(() => {
                            setSettings(next)
                            setAdminMessage('Timings saved.')
                          })
                          .catch(() => {
                            setAdminMessage(
                              'Could not save timings — please try again.',
                            )
                          })
                      }}
                    />
                  </VStack>
                </Card>

                <Card padding={4}>
                  <VStack gap={3}>
                    <Heading weight="bold" level={2}>Services</Heading>
                    <Text weight="normal" type="supporting">
                      These services appear in the booking form. Add or remove
                      a service here; the form updates straight away.
                    </Text>
                    <List hasDividers>
                      {services.map((serviceName) => (
                        <ListItem
                          key={serviceName}
                          label={serviceName}
                          endContent={
                            <Button
                              label="Remove"
                              variant="ghost"
                              onClick={() => {
                                const next = services.filter(
                                  (item) => item !== serviceName,
                                )
                                void saveServices(next)
                                  .then(() => {
                                    setServices(next)
                                    setAdminMessage('Service removed.')
                                  })
                                  .catch(() => {
                                    setAdminMessage(
                                      'Could not remove the service — please try again.',
                                    )
                                  })
                              }}
                            />
                          }
                        />
                      ))}
                    </List>
                    <HStack gap={2} vAlign="end">
                      <TextInput
                        label="Add a service"
                        value={newService}
                        onChange={setNewService}
                        placeholder="Service name"
                      />
                      <Button
                        label="Add service"
                        variant="secondary"
                        onClick={() => {
                          const trimmed = newService.trim()
                          if (trimmed === '' || services.includes(trimmed)) {
                            setAdminMessage('Enter a new service name first.')
                            return
                          }
                          const next = [...services, trimmed]
                          void saveServices(next)
                            .then(() => {
                              setServices(next)
                              setNewService('')
                              setAdminMessage('Service added.')
                            })
                            .catch(() => {
                              setAdminMessage(
                                'Could not add the service — please try again.',
                              )
                            })
                        }}
                      />
                    </HStack>
                    {adminMessage !== '' ? <Text weight="normal">{adminMessage}</Text> : null}
                  </VStack>
                </Card>
              </VStack>
              )
            ) : (
              <>
                {/* Hero — exactly Vasee's approved final design: light
                    pale-mint ground, two columns. Left: Tamil eyebrow,
                    deep-green serif headline, sub, italic gold tagline,
                    stars row, both buttons, trust row. Right: the large
                    glossy white 3D tooth in its thin gold oval ring. */}
                <Reveal>
                  <HStack
                    gap={5}
                    wrap="wrap"
                    vAlign="center"
                    style={{ paddingBlockStart: '1.75rem' }}
                  >
                    <VStack
                      gap={3}
                      style={{ flex: '1 1 26rem', minWidth: 0 }}
                    >
                      <Text weight="normal" color="accent">
                        {CLINIC_TAMIL} · Madurai
                      </Text>
                      <Heading
                        level={1}
                        type="display-1"
                        color="accent"
                        textWrap="balance"
                        style={{
                          fontSize: 'clamp(2.55rem, 5vw, 4.15rem)',
                          lineHeight: 1.08,
                          fontWeight: 600,
                          letterSpacing: '-0.01em',
                        }}
                      >
                        Flawless smiles, crafted with care.
                      </Heading>
                      <Text weight="normal" type="large" color="secondary">
                        The finest dentistry in Madurai — precise, gentle,
                        and made around you.
                      </Text>
                      <Text
                        weight="normal"
                        type="large"
                        style={{
                          fontFamily: 'var(--font-family-heading)',
                          fontStyle: 'italic',
                          color: '#b08a3e',
                          fontSize: '1.4rem',
                        }}
                      >
                        {CLINIC_TAGLINE}
                      </Text>
                      <HStack gap={2} vAlign="center" wrap="wrap">
                        <HStack gap={0} vAlign="center">
                          {[0, 1, 2, 3, 4].map((star) => (
                            <Icon
                              key={star}
                              icon={StarIcon}
                              size="md"
                              color="warning"
                            />
                          ))}
                        </HStack>
                        <Text weight="normal">
                          <strong>4.8</strong> · 41 reviews on Google Maps
                        </Text>
                      </HStack>
                      <HStack gap={3} wrap="wrap" vAlign="center">
                        <Button
                          label="Book an appointment"
                          variant="primary"
                          size="lg"
                          href="#book"
                          endContent={
                            <Icon
                              icon={ArrowRightIcon}
                              size="sm"
                              color="inherit"
                              xstyle={rtlStyles.mirror}
                            />
                          }
                        />
                        <Button
                          label={CLINIC_PHONE_DISPLAY}
                          variant="secondary"
                          size="lg"
                          href={CLINIC_PHONE_TEL}
                          icon={
                            <Icon
                              icon={PhoneOutlineIcon}
                              size="sm"
                              color="inherit"
                            />
                          }
                          style={{
                            backgroundColor: '#ffffff',
                            border: '1.5px solid #8fb09a',
                            color: '#1d4633',
                          }}
                        />
                      </HStack>
                      <HStack gap={4} wrap="wrap" vAlign="center">
                        <HStack
                          gap={1}
                          vAlign="center"
                          style={{ color: 'var(--color-accent)' }}
                        >
                          <WheelchairIcon />
                          <Text weight="normal" type="supporting">
                            Wheelchair accessible
                          </Text>
                        </HStack>
                        <HStack gap={1} vAlign="center">
                          <Icon
                            icon={CreditCardOutlineIcon}
                            size="md"
                            color="accent"
                          />
                          <Text weight="normal" type="supporting">
                            Cards accepted
                          </Text>
                        </HStack>
                        <HStack gap={1} vAlign="center">
                          <Icon
                            icon={UserGroupOutlineIcon}
                            size="md"
                            color="accent"
                          />
                          <Text weight="normal" type="supporting">
                            Good for kids
                          </Text>
                        </HStack>
                      </HStack>
                    </VStack>
                    <VStack
                      gap={1}
                      hAlign="center"
                      style={{ flex: '1 1 20rem', minWidth: 0 }}
                    >
                      <Tooth3D />
                      <Text weight="normal" type="supporting" justify="center">
                        Drag the tooth to turn it
                      </Text>
                    </VStack>
                  </HStack>
                </Reveal>

                {/* Proof counters, kept from the approved build, as a
                    quiet light strip under the hero. */}
                <Reveal delay={120}>
                  <Section variant="muted" padding={6}>
                    <HStack gap={6} justify="center" wrap="wrap">
                      <VStack gap={0} hAlign="center">
                        <Heading weight="bold" level={2} type="display-2" color="accent">
                          {ratingCount}
                        </Heading>
                        <Text weight="normal" type="supporting" justify="center">
                          Google rating
                        </Text>
                      </VStack>
                      <VStack gap={0} hAlign="center">
                        <Heading weight="bold" level={2} type="display-2" color="accent">
                          {reviewsCount}
                        </Heading>
                        <Text weight="normal" type="supporting" justify="center">
                          Patient reviews
                        </Text>
                      </VStack>
                      <VStack gap={0} hAlign="center">
                        <Heading weight="bold" level={2} type="display-2" color="accent">
                          {treatmentsCount}+
                        </Heading>
                        <Text weight="normal" type="supporting" justify="center">
                          Treatments
                        </Text>
                      </VStack>
                    </HStack>
                  </Section>
                </Reveal>

                {/* What do they do? — visual, icon-led, one line each. */}
                <Reveal>
                  <VStack gap={2} id="services">
                    <Text weight="normal" type="supporting">
                      TREATMENTS
                    </Text>
                    <Heading weight="bold" level={2} type="display-3">
                      Expert care, every treatment.
                    </Heading>
                    <Text weight="normal" type="supporting">
                      Six treatments, delivered with precision — each one
                      explained in plain words, so you always know what
                      comes next.
                    </Text>
                    <HStack gap={3} wrap="wrap">
                      {SERVICE_CARDS.map((serviceCard) => (
                        <HoverCard
                          key={serviceCard.title}
                          title={serviceCard.title}
                          body={serviceCard.body}
                          icon={serviceCard.icon}
                        />
                      ))}
                    </HStack>
                    <Text weight="normal" type="supporting">{OFFERINGS_LINE}</Text>
                    <Text weight="normal" type="supporting">{AMENITIES_LINE}</Text>
                  </VStack>
                </Reveal>

                {/* Can I trust them? — a light mint band for contrast:
                    three short reassurances, nothing more. No dark band. */}
                <Reveal>
                    <Section variant="muted" padding={6}>
                      <VStack gap={3} id="why">
                        <Text weight="normal" type="supporting">
                          WHY SRI SAI
                        </Text>
                        <Heading weight="bold" level={2} type="display-3">
                          The finest care, without compromise.
                        </Heading>
                        <HStack gap={3} wrap="wrap">
                          {WHY_US.map((point) => (
                            <Card
                              key={point.title}
                              width={320}
                              padding={4}
                              elevation="low"
                            >
                              <VStack gap={2}>
                                <Icon
                                  icon={point.icon}
                                  size="lg"
                                  color="accent"
                                />
                                <Heading weight="bold" level={3}>{point.title}</Heading>
                                <Text weight="normal">{point.body}</Text>
                              </VStack>
                            </Card>
                          ))}
                        </HStack>
                      </VStack>
                    </Section>
                </Reveal>

                {/* How a visit works — three quiet steps. */}
                <Reveal>
                  <VStack gap={2}>
                    <Text weight="normal" type="supporting">
                      YOUR VISIT
                    </Text>
                    <Heading weight="bold" level={2} type="display-3">
                      Your visit, in three simple steps
                    </Heading>
                    <HStack gap={3} wrap="wrap">
                      {STEPS.map((step) => (
                        <Card key={step.title} width={320} padding={4}>
                          <VStack gap={2}>
                            <Heading weight="bold" level={3}>{step.title}</Heading>
                            <Text weight="normal">{step.body}</Text>
                          </VStack>
                        </Card>
                      ))}
                    </HStack>
                  </VStack>
                </Reveal>

                {/* Visit us — one compact card, everything needed. */}
                <Reveal>
                  <Card padding={4} id="visit">
                    <VStack gap={2}>
                      <Text weight="normal" type="supporting">
                        FIND US
                      </Text>
                      <Heading weight="bold" level={2} type="display-3">
                        Visit us in Madurai
                      </Heading>
                      <Text weight="normal">{CLINIC_ADDRESS}</Text>
                      <HStack gap={3} wrap="wrap">
                        <Button
                          label={`Call ${CLINIC_PHONE_DISPLAY}`}
                          variant="secondary"
                          href={CLINIC_PHONE_TEL}
                        />
                        <Button
                          label="WhatsApp the clinic"
                          variant="secondary"
                          href={WHATSAPP_URL}
                          icon={
                            <Icon
                              icon={ChatBubbleOvalLeftIcon}
                              size="sm"
                              color="inherit"
                            />
                          }
                        />
                      </HStack>
                      <Text weight="normal" type="supporting">
                        WhatsApp opens a chat to the clinic phone from
                        Google Maps — WhatsApp on that number is not
                        confirmed yet, so please do check with the clinic.
                      </Text>
                      <Text weight="normal">
                        Monday to Saturday: {settings.weekdayHours} · Sunday:{' '}
                        {settings.sundayHours}
                      </Text>
                      <Link href={MAPS_URL} isExternalLink>
                        Open in Google Maps
                      </Link>
                    </VStack>
                  </Card>
                </Reveal>

                {/* How do I book? — one obvious form, reassurance beside it. */}
                <Reveal>
                  <Card padding={4} id="book">
                    <VStack gap={3}>
                      <Text weight="normal" type="supporting">
                        BOOKING
                      </Text>
                      <Heading weight="bold" level={2} type="display-3">
                        Book your appointment.
                      </Heading>
                      <Text weight="normal" type="supporting">
                        {isSharedStoreEnabled
                          ? 'Your request is saved for the clinic, and it will appear on the clinic’s admin page. The clinic will confirm your time with you.'
                          : 'Demo mode — your request is saved in this browser only, so the clinic sees it only on this device. Please also message the clinic on WhatsApp, so they can confirm your time with you.'}
                      </Text>
                      <TextInput
                        label="Your name"
                        value={name}
                        onChange={setName}
                        placeholder="Your full name"
                      />
                      <TextInput
                        label="Phone number"
                        value={phone}
                        onChange={setPhone}
                        placeholder="Your phone number, so we can reach you"
                      />
                      <Selector
                        label="Choose your treatment"
                        options={services}
                        value={service}
                        onChange={setService}
                        hasClear
                        placeholder="Choose a service"
                      />
                      <DateInput
                        label="Choose your date"
                        value={date}
                        onChange={setDate}
                        placeholder="Select a date"
                      />
                      <Button
                        label="Book your appointment"
                        variant="primary"
                        onClick={() => {
                          if (name.trim() === '' || phone.trim() === '') {
                            setMessage(
                              'Please add your name and phone number first, so the clinic can reach you.',
                            )
                          } else if (service === null) {
                            setMessage(
                              'Please choose your treatment first.',
                            )
                          } else if (date === undefined) {
                            setMessage(
                              'Please choose your date first.',
                            )
                          } else {
                            const appointment = {
                              name: name.trim(),
                              phone: phone.trim(),
                              service,
                              date,
                              status: 'Requested' as AppointmentStatus,
                            }
                            void saveAppointment(appointment)
                              .then(() => {
                                setMessage(
                                  isSharedStoreEnabled
                                    ? `Thank you, ${name.trim()} — your request for ${service} on ${date} is saved for the clinic. They will confirm your time with you.`
                                    : `Thank you, ${name.trim()} — your request for ${service} on ${date} is noted here in this browser. Message the clinic on WhatsApp and we will confirm your time together.`,
                                )
                                setName('')
                                setPhone('')
                                setService(null)
                                setDate(undefined)
                              })
                              .catch(() => {
                                setMessage(
                                  'Sorry — your booking could not be saved. Please try again, or call the clinic on 090437 51070.',
                                )
                              })
                          }
                        }}
                      />
                      {message !== '' ? <Text weight="normal">{message}</Text> : null}
                      <HStack gap={2}>
                        <Button
                          label="Confirm on WhatsApp"
                          variant="secondary"
                          href={WHATSAPP_URL}
                        />
                      </HStack>
                    </VStack>
                  </Card>
                </Reveal>

                {/* Frequently asked questions — first draft for the
                    clinic to review. Vasee will supply the clinic's own
                    answers later. */}
                <Reveal>
                  <VStack gap={2} id="faq">
                    <Text weight="normal" type="supporting">
                      QUESTIONS
                    </Text>
                    <Heading weight="bold" level={2} type="display-3">
                      Frequently asked questions.
                    </Heading>
                    <Text weight="normal" type="supporting">
                      Draft FAQs — written from the clinic&apos;s public
                      details so the page feels complete. The clinic should
                      review and replace these answers with its own.
                    </Text>
                    <VStack gap={3}>
                      {FAQS.map((faq) => (
                        <Card key={faq.question} padding={4}>
                          <VStack gap={2}>
                            <Heading weight="bold" level={3}>
                              {faq.question}
                            </Heading>
                            <Text weight="normal">{faq.answer}</Text>
                          </VStack>
                        </Card>
                      ))}
                    </VStack>
                  </VStack>
                </Reveal>

                <VStack gap={1} paddingBlock={4}>
                  <LogoLockup />
                  <Text weight="normal">{CLINIC_TAMIL} · Madurai</Text>
                  <Text weight="normal" type="supporting">
                    {CLINIC_ADDRESS} · {CLINIC_PHONE_DISPLAY}. Details from
                    Google Maps, checked 2026-12-15.
                  </Text>
                  <HStack gap={2} wrap="wrap">
                    <Link href="#terms">Terms of Use</Link>
                    <Link href="#privacy">Privacy Policy</Link>
                  </HStack>
                  <VStack gap={2} paddingBlock={4}>
                    <Heading weight="bold" level={3} id="terms">
                      Terms of Use
                    </Heading>
                    <Text weight="normal" type="supporting">
                      This website is for information only. A booking made
                      here is a request, not a confirmed appointment — the
                      clinic confirms your time with you. Clinic details,
                      timings and services may change; please check with the
                      clinic directly. This is a draft for the clinic to
                      review before the site goes live.
                    </Text>
                    <Heading weight="bold" level={3} id="privacy">
                      Privacy Policy
                    </Heading>
                    <Text weight="normal" type="supporting">
                      {isSharedStoreEnabled
                        ? 'Bookings you make here are saved in the clinic’s shared booking store, so the clinic can see and manage them from its admin page. Only the name, phone number, treatment and date you type are saved — nothing else.'
                        : 'In this preview, anything you type in the booking form stays in your own browser only — nothing is sent to a server or by email. When the live site is ready, the clinic should confirm how booking details are stored and used, and update this policy to match.'}
                      {' '}Please do not share sensitive medical details
                      through this form.
                    </Text>
                    <Heading weight="bold" level={3}>
                      A note on dental care
                    </Heading>
                    <Text weight="normal" type="supporting">
                      The information on this site is general and is not
                      medical advice. Only a dentist who has examined you in
                      person can diagnose a problem or recommend treatment.
                      If you have severe pain, swelling, bleeding or an
                      injury, please contact the clinic or seek urgent care
                      straight away.
                    </Text>
                  </VStack>
                </VStack>
              </>
            )}
          </VStack>
        </LayoutContent>
      }
    />
  )
}

export default App
