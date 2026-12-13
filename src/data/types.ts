export type Lang = 'fr' | 'ar' | 'en'
export type L10n = Partial<Record<Lang, string>> & { fr: string }
export type Version = 'VOSTFR' | 'VOSTAR' | 'NC'
export type Mood = 'epic' | 'horror' | 'family' | 'comedy' | 'thriller' | 'drama' | 'scifi' | 'music'

export type Movie = {
  id: string
  title: string
  originalTitle?: string
  status: 'now' | 'soon' | 'event'
  /** Whether the TMDB/Wikipedia enrichment was verified against the title shown on TMV's program. */
  verified: boolean
  synopsis?: L10n
  director?: string
  cast?: string[]
  genres: string[]
  runtime?: number
  release?: string
  country?: string
  age?: string
  trailer?: string
  /** Official poster (French release, via AlloCiné), stored locally in /public/posters. */
  poster?: string
  palette: { bg: string; accent: string; glow: string }
  mood: Mood
  sources: string[]
  rating?: number
}

export type Showtime = {
  id: string
  movieId: string
  date: string // YYYY-MM-DD
  time: string // HH:MM
  version: Version
  hallId: string
  published: boolean
}

export type Hall = {
  id: string
  name: string
  rows: number
  cols: number
  aisles: number[]
  premiumRows: number[]
  accessible: string[]
  illustrative: boolean
}

export type TicketCategory = { id: string; label: L10n; price: number; verified: boolean }

export type Snack = {
  id: string
  name: L10n
  kind: 'popcorn' | 'drink' | 'snack' | 'combo'
  price: number
  available: boolean
  demo: boolean
  sizes?: string[]
}

export type CinemaEvent = {
  id: string
  title: L10n
  kind: 'premiere' | 'special' | 'classic' | 'festival'
  date?: string
  status: 'past' | 'upcoming' | 'poll'
  body: L10n
  image: string
  gallery: string[]
  source: string
  trailer?: string
}

export type Booking = {
  ref: string
  showtimeId: string
  seats: string[]
  tickets: { categoryId: string; qty: number }[]
  snacks: { snackId: string; qty: number; size?: string }[]
  total: number
  customer: { name: string; email: string; phone: string }
  userId?: string
  payment: 'cib' | 'edahabia' | 'counter'
  status: 'confirmed' | 'cancelled' | 'used'
  demo: true
  createdAt: string
  usedAt?: string
}

export type User = {
  id: string
  name: string
  email: string
  password: string
  role: 'customer' | 'staff' | 'admin'
  createdAt: string
  watchlist: string[]
  favorites: string[]
  notifications: { id: string; text: string; at: string; read: boolean }[]
}

export type Review = {
  id: string
  movieId: string
  userId: string
  userName: string
  rating: number
  text: string
  at: string
  status: 'visible' | 'hidden' | 'pending'
}

export type ImportDraft = {
  id: string
  image?: string
  createdAt: string
  rows: { movieId: string; date: string; time: string; version: Version }[]
}
