import { useEffect, useMemo, useState } from 'react'
import TrailerTheater from '../components/TrailerTheater'
import { Btn, inputCls, Kicker, Link, Poster, Reveal, SourceTag } from '../components/ui'
import type { Mood } from '../data/types'
import { dayName, dayNum, hhmm, monthName, runtime, ytThumb } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { go } from '../lib/router'
import { toggleList, uid, update, useDB, useSession } from '../lib/store'

/** Each genre gets its own "grade": image treatment, overlay and title typography. */
const GRADE: Record<Mood, { img: string; overlay?: string; title: string; titleStyle: React.CSSProperties }> = {
  horror: { img: 'saturate(0.7) contrast(1.25) brightness(0.8)', overlay: 'flicker', title: 'font-serif italic normal-case', titleStyle: {} },
  thriller: { img: 'grayscale(1) contrast(1.3) brightness(0.85)', title: 'font-display font-black uppercase', titleStyle: { fontVariationSettings: "'wdth' 62", letterSpacing: '0.04em' } },
  scifi: { img: 'saturate(0.6) hue-rotate(-12deg) contrast(1.15)', overlay: 'scan', title: 'font-display font-black uppercase', titleStyle: { fontVariationSettings: "'wdth' 125", letterSpacing: '-0.02em' } },
  family: { img: 'saturate(1.15) brightness(0.95)', title: 'font-display font-black', titleStyle: { fontVariationSettings: "'wdth' 110" } },
  comedy: { img: 'saturate(1.1) brightness(1)', title: 'font-serif italic normal-case', titleStyle: {} },
  epic: { img: 'sepia(0.25) saturate(1.2) contrast(1.15)', title: 'font-display font-black uppercase', titleStyle: { fontVariationSettings: "'wdth' 125", letterSpacing: '0.02em' } },
  drama: { img: 'sepia(0.35) contrast(1.1) brightness(0.9)', title: 'font-serif normal-case', titleStyle: {} },
  music: { img: 'saturate(1.2) contrast(1.2)', title: 'font-display font-black uppercase', titleStyle: { fontVariationSettings: "'wdth' 70" } },
}

function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} className={`text-lg leading-none ${n <= value ? 'text-marquee' : 'text-white/20'} ${onChange ? 'hover:scale-125' : ''} transition`} aria-label={`${n} étoiles`}>
          ★
        </button>
      ))}
    </span>
  )
}

export default function Film({ id }: { id: string }) {
  const { t, tx, lang } = useI18n()
  const m = useDB((d) => d.movies.find((x) => x.id === id))
  const allShows = useDB((d) => d.showtimes)
  const movies = useDB((d) => d.movies)
  const allReviews = useDB((d) => d.reviews)
  const user = useSession()
  const [trailer, setTrailer] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [rating, setRating] = useState(4)
  const [text, setText] = useState('')
  const [imgOk, setImgOk] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 120)
    return () => clearTimeout(t)
  }, [])

  const shows = useMemo(() => allShows.filter((s) => s.movieId === id && s.published).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), [allShows, id])
  const reviews = allReviews.filter((r) => r.movieId === id && r.status === 'visible')
  const related = useMemo(() => (m ? movies.filter((x) => x.id !== m.id && x.verified && x.genres.some((g) => m.genres.includes(g))).slice(0, 4) : []), [movies, m])
  if (!m) return <div className="flex min-h-screen items-center justify-center font-serif text-3xl italic">Ce film n’est pas (ou plus) à l’affiche.</div>

  const g = GRADE[m.mood]
  const byDate = shows.reduce<Record<string, typeof shows>>((a, s) => ((a[s.date] ??= []).push(s), a), {})
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0

  const submitReview = () => {
    if (!user || !text.trim()) return
    update((d) => void d.reviews.unshift({ id: uid('r-'), movieId: m.id, userId: user.id, userName: user.name, rating, text: text.trim().slice(0, 800), at: new Date().toISOString(), status: 'visible' }))
    setText('')
  }

  return (
    <div style={{ background: m.palette.bg }} className="min-h-screen">
      {/* HERO — the frame opens from a 2.39:1 scope letterbox to full height */}
      <section className="relative h-[100svh] overflow-hidden">
        <div className="absolute inset-0 transition-[clip-path] duration-[1600ms] ease-[cubic-bezier(.7,0,.15,1)]" style={{ clipPath: revealed ? 'inset(0 0 0 0)' : 'inset(29% 0 29% 0)' }}>
          {m.trailer && imgOk ? (
            <img src={ytThumb(m.trailer)} onError={() => setImgOk(false)} alt="" className="h-full w-full scale-105 object-cover" style={{ filter: g.img, animation: 'kenburns 24s ease-out both' }} />
          ) : (
            <div className="streaks h-full w-full opacity-60" />
          )}
          <style>{`@keyframes kenburns { from { transform: scale(1.18) } to { transform: scale(1.04) } }`}</style>
        </div>
        {g.overlay === 'flicker' && <div className="flicker pointer-events-none absolute inset-0" style={{ boxShadow: `inset 0 0 25vw ${m.palette.accent}55` }} />}
        {g.overlay === 'scan' && <div className="pointer-events-none absolute inset-0 opacity-25" style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.6) 0 1px, transparent 1px 3px)' }} />}
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${m.palette.bg}aa 0%, transparent 30%, transparent 45%, ${m.palette.bg} 96%)` }} />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1600px] px-5 pb-10 md:px-10 md:pb-14">
          <div className="flex flex-wrap gap-2" style={{ opacity: revealed ? 1 : 0, transition: 'opacity 1s 1s' }}>
            {m.genres.map((x) => (
              <span key={x} className="rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]" style={{ borderColor: m.palette.accent + '66', color: m.palette.glow }}>
                {x}
              </span>
            ))}
            {!m.verified && <SourceTag label={t('unverified')} tone="demo" />}
          </div>
          <h1 className={`mt-5 max-w-[16ch] text-[11vw] leading-[0.86] md:text-[8.5vw] md:leading-[0.82] ${g.title}`} style={{ ...g.titleStyle, color: '#fff', textShadow: `0 0 80px ${m.palette.accent}66`, opacity: revealed ? 1 : 0, transform: revealed ? 'none' : 'translateY(40px)', filter: revealed ? 'none' : 'blur(16px)', transition: 'all 1.4s cubic-bezier(.2,.8,.1,1) .7s' }}>
            {m.title}
          </h1>
          {m.originalTitle && m.originalTitle !== m.title && <div className="mt-3 font-serif text-xl italic text-white/60">{m.originalTitle}</div>}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Btn onClick={() => document.getElementById('seances')?.scrollIntoView({ behavior: 'smooth' })} className="!text-ink max-sm:w-full" variant="marquee">
              {t('book_now')}
            </Btn>
            {m.trailer && (
              <Btn variant="ghost" className="whitespace-nowrap max-sm:flex-1 max-sm:px-4 max-sm:text-[11px]" onClick={() => setTrailer(true)}>
                ▶ {t('trailer')}<span className="max-sm:hidden"> · mode salle</span>
              </Btn>
            )}
            {user && (
              <>
                <button onClick={() => toggleList('watchlist', m.id)} className={`rounded-full border px-4 py-3 text-xs uppercase tracking-[0.14em] ${user.watchlist.includes(m.id) ? 'border-white bg-white text-ink' : 'border-white/25'}`}>
                  {user.watchlist.includes(m.id) ? '✓ ' : '+ '}
                  {t('watchlist')}
                </button>
                <button onClick={() => toggleList('favorites', m.id)} className={`rounded-full border px-4 py-3 text-xs ${user.favorites.includes(m.id) ? 'border-magenta bg-magenta' : 'border-white/25'}`} aria-label="Favori">
                  ♥
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* SYNOPSIS + CREDITS */}
      <section className="mx-auto grid grid-cols-1 max-w-[1600px] gap-16 px-5 py-24 md:grid-cols-[1.4fr_1fr] md:px-10">
        <Reveal>
          <Kicker>Synopsis</Kicker>
          <p className="mt-6 font-serif text-3xl leading-[1.25] text-white/90 md:text-[2.6rem]">{tx(m.synopsis) || 'Synopsis en attente — ce titre a été relevé sur le programme officiel de TMV ; ses informations seront complétées après vérification par l’équipe.'}</p>
        </Reveal>
        <Reveal delay={0.15} className="self-end">
          {m.poster && <img src={m.poster} alt={`Affiche officielle — ${m.title}`} className="mb-8 w-48 rounded-sm shadow-[0_30px_80px_rgba(0,0,0,.6)] md:w-60" />}
          <dl className="divide-y divide-white/10 border-y border-white/10 text-sm">
            {[
              [t('director'), m.director],
              [t('cast'), m.cast?.join(', ')],
              [t('duration'), runtime(m.runtime)],
              [t('release'), m.release ? new Date(m.release).toLocaleDateString(lang === 'ar' ? 'ar-DZ' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : undefined],
              ['Pays', m.country],
              [t('age'), m.age ?? 'Voir affiche TMV'],
              ['Note du public TMV', reviews.length ? `${avg.toFixed(1)} / 5 (${reviews.length})` : '—'],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">{k}</dt>
                <dd className="text-white/85">{v || '—'}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            {m.sources.map((s) => (
              <SourceTag key={s} href={s} label={s.includes('wikipedia') ? 'Métadonnées · Wikipédia' : s.includes('allocine') ? 'Fiche · AlloCiné' : s.includes('themoviedb') ? 'TMDB' : 'Source officielle TMV'} tone="external" />
            ))}
            {m.poster && <SourceTag href="https://www.allocine.fr" label="Affiche officielle · AlloCiné" tone="external" />}
          </div>
        </Reveal>
      </section>

      {/* SHOWTIMES */}
      <section id="seances" className="mx-auto max-w-[1600px] scroll-mt-24 px-5 md:px-10">
        <div className="rounded-2xl border p-6 md:p-10" style={{ borderColor: m.palette.accent + '33', background: `linear-gradient(135deg, ${m.palette.accent}10, transparent 60%)` }}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-black uppercase tracking-tight md:text-6xl" style={{ fontVariationSettings: "'wdth' 75" }}>
              {t('showtimes')}
            </h2>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-marquee">900 DA · tarif unique</div>
          </div>
          {shows.length === 0 ? (
            <p className="mt-8 text-bone/60">{t('no_shows')}</p>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {Object.entries(byDate).map(([date, list]) => (
                <div key={date}>
                  <div className="mb-3 flex items-baseline gap-2 border-b border-white/10 pb-2">
                    <span className="font-display text-4xl font-black">{dayNum(date)}</span>
                    <span className="font-serif text-lg italic text-white/70">
                      {dayName(date, lang)} · {monthName(date, lang)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {list.map((s) => (
                      <button key={s.id} onClick={() => go(`/reserver/${s.id}`)} className="rounded-md border border-white/15 px-3 py-2 text-start transition hover:border-marquee hover:bg-marquee hover:text-ink">
                        <span className="block font-display text-lg font-black leading-none">{hhmm(s.time)}</span>
                        <span className="mt-1 block font-mono text-[9px] uppercase opacity-60">{s.version === 'NC' ? 'version n.c.' : s.version}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* GALLERY — frames from the official trailer */}
      {m.trailer && (
        <section className="mx-auto max-w-[1600px] px-5 pt-24 md:px-10">
          <div className="mb-6 flex items-center justify-between">
            <Kicker>Galerie · images de la bande-annonce officielle</Kicker>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {['hq1', 'hq2', 'hq3', 'hqdefault'].map((f, i) => (
              <button key={f} onClick={() => setTrailer(true)} className={`group overflow-hidden rounded-sm ${i === 0 ? 'md:col-span-2 md:row-span-2' : ''}`}>
                <img src={`https://i.ytimg.com/vi/${m.trailer}/${f}.jpg`} alt={`${m.title} — image ${i + 1}`} className="aspect-video h-full w-full scale-[1.34] object-cover transition duration-700 group-hover:scale-[1.42]" style={{ filter: g.img }} />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* REVIEWS */}
      <section className="mx-auto grid grid-cols-1 max-w-[1600px] gap-12 px-5 pt-24 md:grid-cols-[1fr_1.4fr] md:px-10">
        <div>
          <Kicker>{t('reviews')}</Kicker>
          <div className="mt-4 font-display text-7xl font-black">{reviews.length ? avg.toFixed(1) : '—'}</div>
          <Stars value={Math.round(avg)} />
          {user ? (
            <div className="mt-8 space-y-3">
              <Stars value={rating} onChange={setRating} />
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Votre critique, sans divulgâcher…" className={inputCls} />
              <Btn onClick={submitReview} disabled={!text.trim()}>
                Publier
              </Btn>
              <p className="text-[11px] text-ash">Les critiques sont modérées par l’équipe TMV.</p>
            </div>
          ) : (
            <p className="mt-8 text-sm text-bone/60">
              <Link to="/compte" className="underline decoration-magenta underline-offset-4">
                Connectez-vous à votre passeport
              </Link>{' '}
              pour noter et critiquer ce film.
            </p>
          )}
        </div>
        <div className="space-y-4">
          {reviews.length === 0 && <div className="font-serif text-2xl italic text-white/40">Soyez le premier spectateur à partager votre avis.</div>}
          {reviews.map((r) => (
            <div key={r.id} className="border-b border-white/10 pb-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{r.userName}</span>
                <Stars value={r.rating} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-bone/80">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-24 md:px-10">
          <Kicker>{t('related')}</Kicker>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((r) => (
              <Link key={r.id} to={`/film/${r.id}`} className="group block overflow-hidden rounded-sm">
                <Poster m={r} size="sm" />
              </Link>
            ))}
          </div>
        </section>
      )}
      {trailer && <TrailerTheater movie={m} onClose={() => setTrailer(false)} />}
    </div>
  )
}
