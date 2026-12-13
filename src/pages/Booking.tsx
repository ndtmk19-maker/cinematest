import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Btn, DemoBanner, Field, inputCls, Kicker, SourceTag } from '../components/ui'
import type { Hall, Showtime } from '../data/types'
import { dayName, dayNum, dzd, fullDate, hhmm, monthName, runtime } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { go } from '../lib/router'
import { createBooking, rowLetter, takenSeats, useDB, useSession } from '../lib/store'
import { tick } from '../lib/audio'
import { setStageMovie, stage } from '../three/stage'

const Auditorium = lazy(() => import('../three/Auditorium'))
const HOLD_SECONDS = 8 * 60
const MAX_SEATS = 10

function ShowtimePicker() {
  const { lang } = useI18n()
  const movies = useDB((d) => d.movies.filter((m) => m.status !== 'event'))
  const shows = useDB((d) => d.showtimes.filter((s) => s.published))
  const [movieId, setMovieId] = useState('')
  const [date, setDate] = useState('')
  const mShows = shows.filter((s) => s.movieId === movieId)
  const dates = [...new Set(mShows.map((s) => s.date))].sort()
  return (
    <div className="mx-auto max-w-5xl px-5 pt-32">
      <Kicker>Réservation · étape 1</Kicker>
      <h1 className="mt-3 font-serif text-6xl italic">Choisissez votre séance</h1>
      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3">
        <div>
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">1 · Film</div>
          <div className="max-h-[60vh] space-y-1 overflow-y-auto pe-2" data-lenis-prevent>
            {movies.filter((m) => shows.some((s) => s.movieId === m.id)).map((m) => (
              <button key={m.id} onClick={() => (setMovieId(m.id), setDate(''))} className={`block w-full rounded-lg px-3 py-2 text-start text-sm transition ${movieId === m.id ? 'bg-white text-ink' : 'hover:bg-white/5'}`}>
                {m.title}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">2 · Date</div>
          {dates.map((d) => (
            <button key={d} onClick={() => setDate(d)} className={`mb-1 block w-full rounded-lg px-3 py-2 text-start text-sm transition ${date === d ? 'bg-white text-ink' : 'hover:bg-white/5'}`}>
              {dayName(d, lang)} {dayNum(d)} {monthName(d, lang)}
            </button>
          ))}
        </div>
        <div>
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">3 · Séance & salle</div>
          <div className="flex flex-wrap gap-2">
            {mShows.filter((s) => s.date === date).map((s) => (
              <button key={s.id} onClick={() => go(`/reserver/${s.id}`)} className="rounded-md border border-marquee/40 px-3 py-2 text-start hover:bg-marquee hover:text-ink">
                <span className="block font-display text-xl font-black text-current">{hhmm(s.time)}</span>
                <span className="font-mono text-[9px] uppercase opacity-60">{s.hallId.replace('salle-', 'Salle ')} · {s.version === 'NC' ? 'v. n.c.' : s.version}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function SeatMap({ hall, taken, selected, toggle }: { hall: Hall; taken: Set<string>; selected: string[]; toggle: (id: string) => void }) {
  return (
    // Mobile: seat size derived from the viewport so the whole hall fits; md+ keeps the fixed desktop sizes.
    <div className="overflow-x-auto pb-4 no-scrollbar" style={{ ['--seat' as string]: `min(24px, calc((100vw - 76px) / ${hall.cols + hall.aisles.length * 0.6 + 1}))` }}>
      <div className="mx-auto w-max">
        {/* curved screen */}
        <div className="relative mx-auto mb-10 h-10 w-[90%]">
          <div className="absolute inset-x-0 top-0 h-8 rounded-[50%/100%_100%_0_0] border-t-2 border-white/70 shadow-[0_-12px_40px_rgba(220,214,255,.35)]" />
          <div className="absolute inset-x-0 top-4 text-center font-mono text-[9px] uppercase tracking-[0.3em] text-ash md:text-[10px] md:tracking-[0.5em]">Écran · laser 2K</div>
        </div>
        <div className="space-y-1 md:space-y-1.5">
          {Array.from({ length: hall.rows }, (_, r) => {
            const L = rowLetter(r)
            const premium = hall.premiumRows.includes(r)
            return (
              <div key={r} className="flex items-center gap-[2px] md:gap-1.5">
                <span className="w-3 text-center font-mono text-[9px] text-ash md:w-5 md:text-[10px]">{L}</span>
                {Array.from({ length: hall.cols }, (_, c) => {
                  const id = L + (c + 1)
                  const isT = taken.has(id)
                  const isS = selected.includes(id)
                  const acc = hall.accessible.includes(id)
                  return (
                    <span key={id} className="flex">
                      <button
                        disabled={isT}
                        onClick={() => toggle(id)}
                        onMouseEnter={() => (stage.hover = { row: r, col: c + 1 })}
                        onMouseLeave={() => (stage.hover = null)}
                        aria-label={`Siège ${id}${isT ? ' occupé' : ''}`}
                        title={`${id}${premium ? ' · rang central' : ''}${acc ? ' · PMR' : ''}`}
                        className={`relative h-[calc(var(--seat)*1.15)] w-[var(--seat)] rounded-t-[40%] rounded-b-[3px] text-[7px] font-bold transition md:h-8 md:w-7 md:rounded-t-[9px] md:text-[8px] ${
                          isS ? 'scale-110 bg-magenta text-white shadow-[0_0_16px_#ff2e74]' : isT ? 'cursor-not-allowed bg-white/[0.07] text-transparent' : acc ? 'bg-sky-500/70 text-white hover:bg-sky-400' : premium ? 'bg-[#b5122e] text-transparent hover:bg-white hover:text-ink' : 'bg-[#7a0d22] text-transparent hover:bg-white hover:text-ink'
                        }`}
                      >
                        {acc && !isS ? '♿' : c + 1}
                      </button>
                      {hall.aisles.includes(c + 1) && <span className="w-[calc(var(--seat)*0.6)] md:w-5" />}
                    </span>
                  )
                })}
                <span className="w-3 text-center font-mono text-[9px] text-ash md:w-5 md:text-[10px]">{L}</span>
              </div>
            )
          })}
        </div>
      </div>
        <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.15em] text-ash">
          {[
            ['bg-[#7a0d22]', 'Libre'],
            ['bg-[#b5122e]', 'Rangs centraux'],
            ['bg-magenta', 'Votre sélection'],
            ['bg-white/10', 'Occupé'],
            ['bg-sky-500/70', 'Accès PMR'],
          ].map(([c, l]) => (
            <span key={l} className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-sm ${c}`} />
              {l}
            </span>
          ))}
        </div>
    </div>
  )
}

function Flow({ st }: { st: Showtime }) {
  const { lang, tx } = useI18n()
  const m = useDB((d) => d.movies.find((x) => x.id === st.movieId))!
  const hall = useDB((d) => d.halls.find((h) => h.id === st.hallId))!
  const categories = useDB((d) => d.categories)
  const snacks = useDB((d) => d.snacks.filter((s) => s.available))
  const bookingsVersion = useDB((d) => d.bookings.length)
  const siblings = useDB((d) => d.showtimes.filter((s) => s.movieId === st.movieId && s.date === st.date && s.published))
  const user = useSession()

  const [step, setStep] = useState(1)
  const [seats, setSeats] = useState<string[]>([])
  const [view, setView] = useState<'2d' | '3d'>('2d')
  const [hold, setHold] = useState<number | null>(null)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [snackQty, setSnackQty] = useState<Record<string, number>>({})
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: '' })
  const [pay, setPay] = useState<'cib' | 'edahabia' | 'counter'>('counter')
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')

  const taken = useMemo(() => takenSeats(st), [st, bookingsVersion])

  useEffect(() => {
    setStageMovie(m)
    stage.curtain = 1
    stage.lights = 0.35
    return () => {
      stage.seat = null
      stage.hover = null
    }
  }, [m])

  // Temporary hold: seats are kept for 8 minutes once picked (server-side lock when the backend is connected).
  useEffect(() => {
    if (!seats.length) return setHold(null)
    if (hold === null) setHold(HOLD_SECONDS)
  }, [seats.length])
  useEffect(() => {
    if (hold === null) return
    if (hold <= 0) {
      setSeats([])
      setStep(1)
      setError('Le délai de réservation a expiré, vos places ont été libérées.')
      return
    }
    const id = setTimeout(() => setHold((h) => (h ?? 1) - 1), 1000)
    return () => clearTimeout(id)
  }, [hold])

  useEffect(() => {
    // default: all seats at the first category
    setQty((q) => {
      const total = Object.values(q).reduce((a, b) => a + b, 0)
      if (total === seats.length) return q
      return { [categories[0].id]: seats.length }
    })
    const last = seats[seats.length - 1]
    stage.seat = last ? { row: last.charCodeAt(0) - 65, col: Number(last.slice(1)) } : null
  }, [seats])

  const toggle = (id: string) => {
    if (taken.has(id)) return
    tick()
    setError('')
    setSeats((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= MAX_SEATS ? s : [...s, id]))
  }

  const ticketsTotal = categories.reduce((a, c) => a + (qty[c.id] ?? 0) * c.price, 0)
  const snacksTotal = snacks.reduce((a, s) => a + (snackQty[s.id] ?? 0) * s.price, 0)
  const total = ticketsTotal + snacksTotal
  const qtyOk = Object.values(qty).reduce((a, b) => a + b, 0) === seats.length
  const phoneOk = /^0[5-7]\d{8}$|^0[2-4]\d{7,8}$/.test(form.phone.replace(/\s/g, ''))
  const emailOk = /^\S+@\S+\.\S+$/.test(form.email)

  const confirm = () => {
    const res = createBooking({
      showtimeId: st.id,
      seats,
      tickets: Object.entries(qty).filter(([, n]) => n > 0).map(([categoryId, n]) => ({ categoryId, qty: n })),
      snacks: Object.entries(snackQty).filter(([, n]) => n > 0).map(([snackId, n]) => ({ snackId, qty: n })),
      total,
      customer: { ...form, phone: form.phone.replace(/\s/g, '') },
      userId: user?.id,
      payment: pay,
    })
    if ('error' in res) {
      setError(res.error)
      setStep(1)
      return
    }
    go(`/billet/${res.ref}?reveal=1`)
  }

  const mmss = hold !== null ? `${Math.floor(hold / 60)}:${String(hold % 60).padStart(2, '0')}` : ''
  const steps = ['Places', 'Billets & confiserie', 'Coordonnées & paiement']

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-40 pt-24 md:px-10 lg:pb-10">
      {/* header strip */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <Kicker>Réservation · TMV Garden City</Kicker>
          <h1 className="mt-2 font-display text-4xl font-black uppercase leading-none tracking-tight md:text-6xl" style={{ fontVariationSettings: "'wdth' 75" }}>
            {m.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-bone/70">
            <span className="capitalize">{fullDate(st.date, lang)}</span>
            <span className="font-display text-xl font-black text-marquee">{hhmm(st.time)}</span>
            <span>{hall.name}</span>
            <span>{st.version === 'NC' ? 'Version n.c.' : st.version}</span>
            <span>{runtime(m.runtime)}</span>
          </div>
          {siblings.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {siblings.map((s) => (
                <button key={s.id} onClick={() => go(`/reserver/${s.id}`)} className={`rounded border px-2.5 py-1 font-mono text-[11px] ${s.id === st.id ? 'border-marquee bg-marquee text-ink' : 'border-white/15 hover:border-white/50'}`}>
                  {hhmm(s.time)} · {s.hallId.replace('salle-', 'S')}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-6 max-md:w-full max-md:justify-between">
          <ol className="flex gap-4">
            {steps.map((s, i) => (
              <li key={s} className={`font-mono text-[10px] uppercase tracking-[0.18em] ${step === i + 1 ? 'text-white' : step > i + 1 ? 'text-marquee max-md:hidden' : 'text-white/30 max-md:hidden'}`}>
                {i + 1}. {s}
              </li>
            ))}
          </ol>
          {hold !== null && (
            <div className="rounded-full border border-magenta/50 px-3 py-1.5 font-mono text-xs text-magenta" title="Places bloquées temporairement">
              ⏱ {mmss}
            </div>
          )}
        </div>
      </div>

      {error && <div className="mt-4 rounded-lg border border-magenta/50 bg-magenta/10 px-4 py-3 text-sm">{error}</div>}

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          {step === 1 && (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-full border border-white/15 p-1">
                  {(['2d', '3d'] as const).map((v) => (
                    <button key={v} onClick={() => setView(v)} className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.15em] ${view === v ? 'bg-white text-ink' : 'text-bone/60'}`}>
                      {v === '2d' ? 'Plan de salle' : 'Salle en 3D'}
                    </button>
                  ))}
                </div>
                <SourceTag label={hall.illustrative ? 'Plan & vue illustratifs — dimensions non relevées' : 'Plan officiel'} tone="illustration" />
              </div>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_1fr]">
                <div className={view === '3d' ? 'hidden xl:block' : ''}>
                  <SeatMap hall={hall} taken={taken} selected={seats} toggle={toggle} />
                </div>
                <div className={`relative overflow-hidden rounded-xl border border-white/10 ${view === '2d' ? 'hidden xl:block' : ''}`}>
                  <div className="aspect-[4/3] w-full xl:aspect-auto xl:h-full xl:min-h-[420px]">
                    <Suspense fallback={<div className="h-full w-full bg-black" />}>
                      <Auditorium mode="seat" hall={hall} taken={taken} selected={seats} onPick={toggle} className="!absolute inset-0" />
                    </Suspense>
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-3 font-mono text-[10px] uppercase tracking-[0.18em]">
                    <span className="rounded bg-black/60 px-2 py-1">{seats.length ? `Vue depuis ${seats[seats.length - 1]}` : 'Survolez un siège pour voir l’écran depuis sa place'}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-12">
              <div>
                <h2 className="font-serif text-4xl italic">Vos billets</h2>
                <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
                  {categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between py-4">
                      <div>
                        <div className="font-semibold">{tx(c.label)}</div>
                        <div className="font-mono text-xs text-marquee">{dzd(c.price, lang)}</div>
                      </div>
                      <Qty value={qty[c.id] ?? 0} onChange={(n) => setQty({ ...qty, [c.id]: Math.max(0, n) })} />
                    </div>
                  ))}
                </div>
                {!qtyOk && <p className="mt-2 text-xs text-magenta">Le nombre de billets doit correspondre aux {seats.length} places choisies.</p>}
                <p className="mt-2 text-xs text-ash">Seul le tarif unique de 900 DA est publié par TMV. D’autres catégories (enfant, étudiant…) peuvent être ajoutées depuis l’administration.</p>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-4xl italic">Confiserie</h2>
                  <SourceTag label="Carte & prix de démonstration" tone="demo" />
                </div>
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {snacks.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-xl border border-white/10 p-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-crimson to-violet font-display text-lg font-black">{s.kind === 'popcorn' ? 'P' : s.kind === 'drink' ? 'B' : s.kind === 'combo' ? 'C' : 'S'}</span>
                        <div>
                          <div className="text-sm font-semibold">{tx(s.name)}</div>
                          <div className="font-mono text-xs text-bone/60">{dzd(s.price, lang)}</div>
                        </div>
                      </div>
                      <Qty value={snackQty[s.id] ?? 0} onChange={(n) => setSnackQty({ ...snackQty, [s.id]: Math.max(0, n) })} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="max-w-2xl space-y-8">
              <h2 className="font-serif text-4xl italic">Vos coordonnées</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Nom complet">
                  <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </Field>
                <Field label="Téléphone (Algérie)">
                  <input className={inputCls} placeholder="05 55 12 34 56" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </Field>
                <Field label="E-mail (réception du billet)">
                  <input className={inputCls} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </Field>
              </div>
              {form.phone && !phoneOk && <p className="text-xs text-magenta">Format attendu : 05/06/07 suivi de 8 chiffres, ou un fixe (023…).</p>}
              <div>
                <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Mode de paiement</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(
                    [
                      ['counter', 'Réserver, payer au guichet', 'Retrait au comptoir TMV'],
                      ['cib', 'Carte CIB', 'Passerelle SATIM — à connecter'],
                      ['edahabia', 'Carte Edahabia', 'Algérie Poste via SATIM — à connecter'],
                    ] as const
                  ).map(([k, l, d]) => (
                    <button key={k} onClick={() => setPay(k)} className={`rounded-xl border p-4 text-start transition ${pay === k ? 'border-magenta bg-magenta/10' : 'border-white/15 hover:border-white/40'}`}>
                      <div className="text-sm font-semibold">{l}</div>
                      <div className="mt-1 text-[11px] text-ash">{d}</div>
                    </button>
                  ))}
                </div>
              </div>
              <DemoBanner />
              <label className="flex items-start gap-3 text-sm text-bone/80">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 accent-magenta" />
                Je comprends qu’il s’agit d’une réservation de démonstration, sans paiement ni place réellement réservée.
              </label>
            </div>
          )}
        </div>

        {/* summary */}
        <aside className="h-max rounded-2xl border border-white/10 bg-white/[0.02] p-6 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:rounded-b-none max-lg:rounded-t-2xl max-lg:border-x-0 max-lg:border-b-0 max-lg:bg-ink/95 max-lg:px-5 max-lg:py-4 max-lg:backdrop-blur-md lg:sticky lg:top-24">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash max-lg:hidden">Récapitulatif</div>
          <div className="mt-4 text-sm max-lg:mt-0 max-lg:text-xs">
            <div className="flex justify-between py-1.5">
              <span className="text-bone/60">Places</span>
              <span className="text-end font-mono">{seats.length ? seats.join(' · ') : '—'}</span>
            </div>
            {categories.map((c) => (qty[c.id] ?? 0) > 0 && (
              <div key={c.id} className="flex justify-between py-1.5">
                <span className="text-bone/60">{qty[c.id]} × {tx(c.label)}</span>
                <span className="font-mono">{dzd(qty[c.id] * c.price, lang)}</span>
              </div>
            ))}
            {snacks.map((s) => (snackQty[s.id] ?? 0) > 0 && (
              <div key={s.id} className="flex justify-between py-1.5">
                <span className="text-bone/60">{snackQty[s.id]} × {tx(s.name)}</span>
                <span className="font-mono">{dzd(snackQty[s.id] * s.price, lang)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-4 max-lg:mt-1 max-lg:border-t-0 max-lg:pt-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Total</span>
            <span className="font-display text-4xl font-black text-marquee max-lg:text-2xl">{dzd(total, lang)}</span>
          </div>
          <div className="mt-6 flex gap-2 max-lg:mt-3">
            {step > 1 && (
              <Btn variant="ghost" onClick={() => setStep(step - 1)}>
                ←
              </Btn>
            )}
            {step < 3 ? (
              <Btn className="flex-1" disabled={!seats.length || (step === 2 && !qtyOk)} onClick={() => setStep(step + 1)}>
                Continuer
              </Btn>
            ) : (
              <Btn className="flex-1" disabled={!form.name || !emailOk || !phoneOk || !agree} onClick={confirm}>
                {pay === 'counter' ? 'Confirmer (démo)' : 'Payer (démo)'}
              </Btn>
            )}
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-ash max-lg:hidden">Maximum {MAX_SEATS} places par réservation. Places bloquées 8 minutes.</p>
        </aside>
      </div>
    </div>
  )
}

function Qty({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <button onClick={() => onChange(value - 1)} className="h-8 w-8 rounded-full border border-white/20 hover:bg-white hover:text-ink" aria-label="Moins">
        −
      </button>
      <span className="w-5 text-center font-mono">{value}</span>
      <button onClick={() => onChange(value + 1)} className="h-8 w-8 rounded-full border border-white/20 hover:bg-white hover:text-ink" aria-label="Plus">
        +
      </button>
    </div>
  )
}

export default function Booking({ showtimeId }: { showtimeId?: string }) {
  const st = useDB((d) => d.showtimes.find((s) => s.id === showtimeId && s.published))
  if (!showtimeId) return <ShowtimePicker />
  if (!st) return <div className="flex min-h-screen items-center justify-center font-serif text-3xl italic">Cette séance n’est plus disponible.</div>
  return <Flow key={st.id} st={st} />
}
