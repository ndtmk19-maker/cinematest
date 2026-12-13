import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import ProgramList from '../components/ProgramList'
import TrailerTheater from '../components/TrailerTheater'
import { Btn, Kicker, Link, Poster, Reveal, SourceTag, SplitTitle } from '../components/ui'
import { CINEMA, PROGRAM_META, SRC } from '../data/seed'
import type { Movie } from '../data/types'
import { dayName, dayNum, hhmm, monthName } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { go } from '../lib/router'
import { useDB } from '../lib/store'
import { preloadPosters, setStageMovie, stage } from '../three/stage'

const Auditorium = lazy(() => import('../three/Auditorium'))

const FEATURED = ['hunger-games', 'godzilla-minus-zero', 'wildwood', 'wild-horse-nine', 'clayface', 'hope']

function Hero() {
  const { t, lang } = useI18n()
  const movies = useDB((d) => d.movies)
  const featured = useMemo(() => FEATURED.map((id) => movies.find((m) => m.id === id)!).filter(Boolean), [movies])
  const wrap = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(0)
  const [idx, setIdx] = useState(0)
  const [trailer, setTrailer] = useState<Movie | null>(null)
  const shows = useDB((d) => d.showtimes)
  const nextShows = useMemo(() => shows.filter((s) => s.published && s.date === PROGRAM_META.from).slice(0, 16), [shows])

  useEffect(() => {
    preloadPosters(featured.map((m) => m.poster))
  }, [featured])

  useEffect(() => {
    setStageMovie(null)
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (s) => {
        stage.progress = s.progress
        stage.curtain = Math.min(1, s.progress / 0.28)
        stage.lights = 1 - Math.min(1, s.progress / 0.45)
        setP(s.progress)
      },
    })
    const mm = (e: PointerEvent) => {
      stage.mouse.x = (e.clientX / innerWidth) * 2 - 1
      stage.mouse.y = -((e.clientY / innerHeight) * 2 - 1)
    }
    addEventListener('pointermove', mm)
    return () => {
      st.kill()
      removeEventListener('pointermove', mm)
      stage.progress = 0
    }
  }, [])

  // Once the curtain is open, the screen cycles through what is actually on at TMV this week.
  // Once the curtain is fully open, the screen starts showing this week's posters.
  const open = p > 0.4
  useEffect(() => {
    if (!open) return setStageMovie(null)
    setStageMovie(featured[idx % featured.length])
    const id = setInterval(() => setIdx((i) => i + 1), 4200)
    return () => clearInterval(id)
  }, [open, idx, featured])
  const current = featured[idx % featured.length]


  return (
    <section ref={wrap} className="relative h-[420vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <Suspense fallback={<div className="absolute inset-0 bg-black" />}>
          <Auditorium mode="scroll" className="!absolute inset-0" />
        </Suspense>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_40%,transparent,rgba(0,0,0,.7))]" />

        {/* Act 1 — title */}
        <div className="absolute inset-x-0 bottom-[16vh] px-5 transition-all duration-700 md:px-10" style={{ opacity: p < 0.18 ? 1 : 0, transform: `translateY(${p * -200}px)` }}>
          <Kicker className="mb-5 text-bone/70">{t('hero_kicker')}</Kicker>
          <h1 className="max-w-[11ch] font-display text-[12vw] font-black uppercase leading-[0.88] tracking-[-0.03em] md:text-[7vw]" style={{ fontVariationSettings: "'wdth' 92" }}>
            <SplitTitle text={lang === 'ar' ? 'السينما تبدأ هنا' : lang === 'en' ? 'Cinema starts here' : 'Le cinéma commence ici'} delay={0.2} />
          </h1>
          <div className="mt-8 flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.3em] text-bone/60">
            <span className="block h-10 w-px animate-pulse bg-bone/50" /> {t('scroll')} — le rideau s’ouvre
          </div>
        </div>

        {/* Act 3 — the screen is showing this week's films */}
        <div className="absolute inset-x-0 bottom-0 px-5 pb-16 md:px-10 md:pb-24" style={{ opacity: p > 0.5 ? 1 : 0, transform: `translateY(${p > 0.5 ? 0 : 40}px)`, transition: 'all .7s', pointerEvents: p > 0.5 ? 'auto' : 'none' }}>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Kicker className="text-bone/70">{t('now_showing')} · TMV Garden City</Kicker>
              <div key={current?.id} className="mt-2 line-clamp-2 font-display text-[8.5vw] font-black uppercase leading-[0.9] tracking-tight md:line-clamp-none md:text-7xl md:leading-[0.85]" style={{ fontVariationSettings: "'wdth' 80", animation: 'titleIn .35s ease-out both' }}>
                {current?.title}
              </div>
              <style>{`@keyframes titleIn { from { opacity: 0.25; transform: translateY(10px) } to { opacity: 1; transform: none } }`}</style>
            </div>
            <div className="flex gap-3">
              {current?.trailer && (
                <Btn variant="ghost" className="whitespace-nowrap max-md:px-4 max-md:py-2.5 max-md:text-[11px]" onClick={() => setTrailer(current)}>
                  ▶ {t('trailer')}
                </Btn>
              )}
              <Btn className="whitespace-nowrap max-md:px-4 max-md:py-2.5 max-md:text-[11px]" onClick={() => go(`/film/${current.id}`)}>{t('showtimes')}</Btn>
            </div>
          </div>
        </div>

        {/* marquee of today's real showtimes */}
        <div className="absolute inset-x-0 bottom-0 overflow-hidden border-t border-marquee/20 bg-black/60 py-2.5 backdrop-blur">
          <div className="marquee flex w-max gap-10 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em]">
            {[0, 1].map((k) => (
              <div key={k} className="flex gap-10">
                <span className="text-magenta">{dayName(PROGRAM_META.from, lang)} {dayNum(PROGRAM_META.from)} {monthName(PROGRAM_META.from, lang)}</span>
                {nextShows.map((s) => (
                  <span key={s.id + k}>
                    <span className="text-marquee">{hhmm(s.time)}</span> {movies.find((m) => m.id === s.movieId)?.title}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="absolute end-5 top-20 md:end-10">
          <SourceTag label="Reconstruction 3D illustrative" tone="illustration" />
        </div>
      </div>
      {trailer && <TrailerTheater movie={trailer} onClose={() => setTrailer(null)} />}
    </section>
  )
}

/** Pinned horizontal film strip: scroll down, the reel advances sideways (frame by frame). */
function FilmStrip() {
  const { t } = useI18n()
  const movies = useDB((d) => d.movies.filter((m) => m.status === 'now' && m.verified))
  const sec = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const dist = () => track.current!.scrollWidth - innerWidth + 80
      gsap.to(track.current, {
        x: () => (document.documentElement.dir === 'rtl' ? dist() : -dist()),
        ease: 'none',
        scrollTrigger: { trigger: sec.current, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true },
      })
    }, sec)
    return () => ctx.revert()
  }, [movies.length])
  return (
    <section ref={sec} className="relative flex h-screen flex-col justify-center overflow-hidden bg-ink">
      <div className="mb-8 flex items-end justify-between px-5 md:px-10">
        <h2 className="font-display text-6xl font-black uppercase leading-[0.85] tracking-tight md:text-8xl" style={{ fontVariationSettings: "'wdth' 75" }}>
          {t('now_showing')}
        </h2>
        <Link to="/films" className="hidden font-mono text-[11px] uppercase tracking-[0.25em] text-bone/60 hover:text-white md:block">
          Tous les films →
        </Link>
      </div>
      <div className="relative">
        <div className="sprockets mx-0 mb-3" />
        <div ref={track} className="flex w-max gap-4 px-5 md:px-10">
          {movies.map((m, i) => (
            <Link key={m.id} to={`/film/${m.id}`} className="group relative block w-[62vw] shrink-0 sm:w-[34vw] lg:w-[21vw]">
              <div className="mb-2 flex justify-between font-mono text-[10px] text-bone/40">
                <span>{String(i + 1).padStart(2, '0')}A</span>
                <span>KODAK 5219 · TMV</span>
              </div>
              <div className="overflow-hidden rounded-sm transition duration-700 group-hover:-translate-y-2">
                <Poster m={m} eager />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-bone/60">
                <span>{m.genres.join(' / ')}</span>
                <span className="font-mono text-marquee opacity-0 transition group-hover:opacity-100">{t('book')} →</span>
              </div>
            </Link>
          ))}
          <Link to="/programme" className="flex w-[62vw] shrink-0 flex-col items-start justify-center border-s border-white/10 ps-10 sm:w-[30vw] lg:w-[20vw]">
            <span className="font-serif text-5xl italic">+ {useDB((d) => d.movies.filter((m) => m.status === 'now').length) - movies.length} autres titres</span>
            <span className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-marquee">Programme complet →</span>
          </Link>
        </div>
        <div className="sprockets mt-3" />
      </div>
    </section>
  )
}

function Week() {
  const { t, lang } = useI18n()
  const shows = useDB((d) => d.showtimes.filter((s) => s.published))
  const movies = useDB((d) => d.movies)
  const days = [...new Set(shows.map((s) => s.date))].sort()
  const [day, setDay] = useState(days[0])
  useEffect(() => {
    preloadPosters(PROGRAM_META.images)
  }, [])
  // The official poster published by TMV for the selected day only.
  const poster = PROGRAM_META.images.find((img) => day && img.includes(`-${dayNum(day)}-`))
  return (
    <section className="mx-auto max-w-[1600px] px-5 py-32 md:px-10">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <div>
          <Kicker>{t('this_week')}</Kicker>
          <h2 className="mt-3 font-serif text-6xl leading-[0.95] md:text-7xl">
            Le programme, <em>tel que TMV l’a publié.</em>
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-bone/60">{PROGRAM_META.label}. Tarif unique {PROGRAM_META.price} DA. Retranscrit depuis les affiches officielles « TMV Garden City ».</p>
        </div>
        <SourceTag href={SRC.fb} label="Programme officiel · Facebook TMV" />
      </div>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div>
          <div className="mb-8 flex gap-2 overflow-x-auto no-scrollbar">
            {days.map((d) => (
              <button key={d} onClick={() => setDay(d)} className={`shrink-0 rounded-xl border px-5 py-3 text-start transition ${d === day ? 'border-marquee bg-marquee text-ink' : 'border-white/15 hover:border-white/40'}`}>
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">{dayName(d, lang)}</span>
                <span className="block font-display text-3xl font-black leading-none">{dayNum(d)}</span>
              </button>
            ))}
          </div>
          {/* Mobile: the day's official poster folds open between the day picker and the list. */}
          {poster && (
            <details className="group mb-6 overflow-hidden rounded-xl border border-marquee/30 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center gap-3 p-2.5">
                <img src={poster} alt="" className="h-14 w-11 rounded object-cover" />
                <span className="flex-1 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/70">Affiche officielle · {dayName(day, lang)} {dayNum(day)}</span>
                <span className="pe-2 font-mono text-lg text-marquee transition group-open:rotate-45">+</span>
              </summary>
              <img key={poster} src={poster} alt={`Programme officiel TMV — ${day}`} decoding="async" className="w-full" />
            </details>
          )}
          <ProgramList shows={shows.filter((s) => s.date === day)} movies={movies} />
        </div>
        <div className="max-lg:hidden lg:sticky lg:top-24 lg:self-start">
          {poster ? (
            <a href={poster} target="_blank" rel="noreferrer" className="group block">
              <div className="overflow-hidden rounded-xl border border-marquee/40 shadow-[0_30px_100px_rgba(123,44,255,.25)]">
                <img key={poster} src={poster} alt={`Programme officiel TMV — ${day}`} decoding="async" className="w-full transition duration-300 group-hover:scale-[1.02]" />
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
                <span>
                  Affiche officielle · {dayName(day, lang)} {dayNum(day)}
                </span>
                <span className="text-bone/60 group-hover:text-white">Agrandir ↗</span>
              </div>
            </a>
          ) : (
            <div className="rounded-xl border border-white/10 p-8 text-center font-serif text-xl italic text-bone/50">Aucune affiche officielle pour ce jour.</div>
          )}
        </div>
      </div>
    </section>
  )
}

function EventsTeaser() {
  const { tx } = useI18n()
  const events = useDB((d) => d.events)
  const [ninho, algiers] = [events.find((e) => e.id === 'ninho-avant-premiere'), events.find((e) => e.id === 'bataille-alger-60')]
  return (
    <section className="relative overflow-hidden py-24">
      <div className="mx-auto grid grid-cols-1 max-w-[1600px] gap-6 px-5 md:grid-cols-[1.3fr_1fr] md:px-10">
        {ninho && (
          <Link to={`/evenement/${ninho.id}`} className="group relative block min-h-[70vh] overflow-hidden rounded-sm">
            <img src={ninho.image} alt="Entrée de TMV Cinemas Garden City lors de la projection du documentaire Ninho" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-[2s] group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
            <div className="absolute start-5 top-5"><SourceTag label="Photo officielle TMV" /></div>
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
              <Kicker className="text-[#29d17a]">Projection spéciale · en présence du réalisateur</Kicker>
              <div className="mt-3 font-display text-5xl font-black uppercase leading-[0.85] tracking-tight md:text-7xl" style={{ fontVariationSettings: "'wdth' 78" }}>
                Ninho<br />Le prix à payer
              </div>
              <p className="mt-4 max-w-lg text-sm text-bone/75">{tx(ninho.body).slice(0, 190)}…</p>
            </div>
          </Link>
        )}
        {algiers && (
          <Link to={`/evenement/${algiers.id}`} className="group relative block min-h-[70vh] overflow-hidden rounded-sm bg-[#f3efe2] text-[#1d4f9c]">
            <img src={algiers.image} alt="Affiche des 60 ans de La Bataille d’Alger" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top mix-blend-multiply transition duration-[2s] group-hover:scale-105" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#f3efe2] via-[#f3efe2]/90 to-transparent p-6 pt-24 md:p-10">
              <Kicker className="text-[#1d4f9c]/70">Sondage TMV · 1966 – 2026</Kicker>
              <div className="mt-2 font-serif text-4xl italic leading-none md:text-5xl">Voulez-vous revoir La Bataille d’Alger sur grand écran ?</div>
              <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em]">Votez →</div>
            </div>
          </Link>
        )}
      </div>
    </section>
  )
}

function ExperienceTeaser() {
  return (
    <section className="mx-auto max-w-[1600px] px-5 py-24 md:px-10">
      <div className="grid grid-cols-1 items-end gap-10 md:grid-cols-3">
        {[
          ['3', 'salles', 'aux normes internationales'],
          ['7.1', 'Dolby', 'un son qui vous entoure'],
          ['2K', 'laser', 'projection laser, image 2K'],
        ].map(([n, u, d], i) => (
          <Reveal key={n} delay={i * 0.12} className="border-t border-white/15 pt-6">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-[26vw] font-black leading-[0.8] tracking-[-0.06em] md:text-[13vw]" style={{ fontVariationSettings: "'wdth' 70" }}>
                {n}
              </span>
              <span className="font-serif text-3xl italic">{u}</span>
            </div>
            <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.25em] text-ash">{d}</div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-20 grid grid-cols-1 items-center gap-10 md:grid-cols-[1fr_1fr]">
        <blockquote className="font-serif text-3xl leading-snug text-bone/85 md:text-4xl">« {CINEMA.officialQuote.split('.')[0]}. »</blockquote>
        <div className="flex flex-col items-start gap-4">
          <SourceTag href={SRC.site} label="tmvcinemas.com" />
          <Link to="/experience" className="font-display text-2xl font-bold uppercase tracking-tight underline decoration-magenta decoration-2 underline-offset-8 hover:text-magenta">
            Visiter la salle virtuelle →
          </Link>
        </div>
      </Reveal>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <FilmStrip />
      <Week />
      <EventsTeaser />
      <ExperienceTeaser />
    </>
  )
}
