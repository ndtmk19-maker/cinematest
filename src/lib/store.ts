import { useSyncExternalStore } from 'react'
import { EVENTS, HALLS, MOVIES, SHOWTIMES, SNACKS, TICKET_CATEGORIES } from '../data/seed'
import type { Booking, CinemaEvent, Hall, ImportDraft, Movie, Review, Showtime, Snack, TicketCategory, User } from '../data/types'

/**
 * Demonstration data layer. Every read/write goes through this module so it can be swapped for a real
 * HTTP API (TMV booking backend, SATIM payments, TMDB proxy) without touching the UI.
 * Data persists in localStorage and is clearly marked as demo data throughout the interface.
 */
export type DB = {
  version: number
  movies: Movie[]
  showtimes: Showtime[]
  halls: Hall[]
  categories: TicketCategory[]
  snacks: Snack[]
  events: CinemaEvent[]
  bookings: Booking[]
  users: User[]
  reviews: Review[]
  drafts: ImportDraft[]
  polls: Record<string, { yes: number; no: number }>
  sessionUserId?: string
}

const KEY = 'tmv-db'
const VERSION = 4

const seed = (): DB => ({
  version: VERSION,
  movies: MOVIES,
  showtimes: SHOWTIMES,
  halls: HALLS,
  categories: TICKET_CATEGORIES,
  snacks: SNACKS,
  events: EVENTS,
  bookings: [],
  users: [
    { id: 'u-admin', name: 'Direction TMV (démo)', email: 'admin@tmv.demo', password: 'tmv2026', role: 'admin', createdAt: '2026-12-01', watchlist: [], favorites: [], notifications: [] },
    { id: 'u-staff', name: 'Contrôle accès (démo)', email: 'staff@tmv.demo', password: 'tmv2026', role: 'staff', createdAt: '2026-12-01', watchlist: [], favorites: [], notifications: [] },
  ],
  reviews: [],
  drafts: [],
  polls: { 'bataille-alger-60': { yes: 0, no: 0 } },
})

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const db = JSON.parse(raw) as DB
      if (db.version === VERSION) return db
    }
  } catch {}
  return seed()
}

let db: DB = typeof window === 'undefined' ? seed() : load()
const subs = new Set<() => void>()

export function getDB() {
  return db
}
export function update(fn: (d: DB) => DB | void) {
  const draft = structuredClone(db)
  db = (fn(draft) as DB) ?? draft
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {}
  subs.forEach((s) => s())
}
export function resetDB() {
  db = seed()
  localStorage.removeItem(KEY)
  subs.forEach((s) => s())
}

export function useDB<T>(sel: (d: DB) => T): T {
  // Subscribe to the immutable snapshot (stable reference), derive in render.
  const snap = useSyncExternalStore(subscribe, getDB)
  return sel(snap)
}
function subscribe(cb: () => void) {
  subs.add(cb)
  return () => void subs.delete(cb)
}

export const useSession = () => useDB((d) => d.users.find((u) => u.id === d.sessionUserId))

/* ---------- helpers ---------- */
export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8).toUpperCase()
export const movieById = (id: string) => db.movies.find((m) => m.id === id)
export const hallById = (id: string) => db.halls.find((h) => h.id === id)!

export const rowLetter = (i: number) => String.fromCharCode(65 + i)

/** Deterministic pseudo-occupancy so empty demo halls still feel real — flagged as simulated in the UI. */
function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
export function simulatedTaken(st: Showtime, hall: Hall) {
  const out = new Set<string>()
  const rnd = (n: number) => (hash(st.id + n) % 1000) / 1000
  const density = 0.12 + rnd(0) * 0.25
  for (let r = 0; r < hall.rows; r++)
    for (let c = 1; c <= hall.cols; c++) {
      const id = rowLetter(r) + c
      const centre = 1 - Math.abs(c - hall.cols / 2) / hall.cols
      if (rnd(r * 100 + c) < density * (0.6 + centre)) out.add(id)
    }
  return out
}

export function takenSeats(st: Showtime, extra?: string[]) {
  const hall = hallById(st.hallId)
  const t = simulatedTaken(st, hall)
  db.bookings.filter((b) => b.showtimeId === st.id && b.status !== 'cancelled').forEach((b) => b.seats.forEach((s) => t.add(s)))
  extra?.forEach((s) => t.add(s))
  return t
}

export function createBooking(b: Omit<Booking, 'ref' | 'status' | 'demo' | 'createdAt'>): Booking | { error: string } {
  const st = db.showtimes.find((s) => s.id === b.showtimeId)
  if (!st) return { error: 'Séance introuvable' }
  const taken = takenSeats(st)
  const clash = b.seats.find((s) => taken.has(s))
  if (clash) return { error: `Le siège ${clash} vient d’être réservé.` }
  const booking: Booking = { ...b, ref: 'TMV-' + uid(), status: 'confirmed', demo: true, createdAt: new Date().toISOString() }
  update((d) => {
    d.bookings.push(booking)
    const u = d.users.find((x) => x.id === b.userId)
    u?.notifications.unshift({ id: uid(), text: `Réservation ${booking.ref} confirmée (démo).`, at: booking.createdAt, read: false })
  })
  return booking
}

export function login(email: string, password: string) {
  const u = db.users.find((x) => x.email.toLowerCase() === email.toLowerCase().trim() && x.password === password)
  if (!u) return false
  update((d) => void (d.sessionUserId = u.id))
  return true
}
export function register(name: string, email: string, password: string) {
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return 'Cet e-mail est déjà utilisé.'
  const u: User = { id: uid('u-'), name, email, password, role: 'customer', createdAt: new Date().toISOString(), watchlist: [], favorites: [], notifications: [{ id: uid(), text: 'Bienvenue dans votre Passeport TMV.', at: new Date().toISOString(), read: false }] }
  update((d) => {
    d.users.push(u)
    d.sessionUserId = u.id
  })
  return null
}
export const logout = () => update((d) => void (d.sessionUserId = undefined))

export function toggleList(kind: 'watchlist' | 'favorites', movieId: string) {
  update((d) => {
    const u = d.users.find((x) => x.id === d.sessionUserId)
    if (!u) return
    u[kind] = u[kind].includes(movieId) ? u[kind].filter((m) => m !== movieId) : [...u[kind], movieId]
  })
}
