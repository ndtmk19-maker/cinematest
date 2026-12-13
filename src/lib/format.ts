import type { Lang } from '../data/types'

const loc = (l: Lang) => (l === 'ar' ? 'ar-DZ' : l === 'en' ? 'en-GB' : 'fr-DZ')

export const dzd = (n: number, l: Lang = 'fr') =>
  l === 'ar' ? `${n.toLocaleString('ar-DZ')} د.ج` : `${n.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} DA`

export const dayName = (iso: string, l: Lang, style: 'long' | 'short' = 'long') =>
  new Date(iso + 'T12:00:00').toLocaleDateString(loc(l), { weekday: style })
export const dayNum = (iso: string) => new Date(iso + 'T12:00:00').getDate()
export const monthName = (iso: string, l: Lang) => new Date(iso + 'T12:00:00').toLocaleDateString(loc(l), { month: 'long' })
export const fullDate = (iso: string, l: Lang) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(loc(l), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** Algerian programs write times as 21H35. */
export const hhmm = (t: string) => t.replace(':', 'H')
export const runtime = (m?: number) => (m ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : '—')
export const ytThumb = (id: string, q: 'max' | 'hq' = 'max') => `https://i.ytimg.com/vi/${id}/${q === 'max' ? 'maxresdefault' : 'hqdefault'}.jpg`
