import { useEffect, useState } from 'react'
import TrailerTheater from '../components/TrailerTheater'
import { Btn, Kicker, Link, SourceTag } from '../components/ui'
import { fullDate } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { update, useDB } from '../lib/store'

function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const ms = Math.max(0, new Date(to).getTime() - now)
  const parts = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60]
  return (
    <div className="flex gap-6">
      {parts.map((n, i) => (
        <div key={i}>
          <div className="font-display text-5xl font-black tabular-nums">{String(n).padStart(2, '0')}</div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">{['jours', 'heures', 'min', 'sec'][i]}</div>
        </div>
      ))}
    </div>
  )
}

function Poll({ id }: { id: string }) {
  const poll = useDB((d) => d.polls[id])
  const [voted, setVoted] = useState(() => localStorage.getItem('tmv-poll-' + id))
  if (!poll) return null
  const total = poll.yes + poll.no
  const vote = (k: 'yes' | 'no') => {
    update((d) => void d.polls[id][k]++)
    localStorage.setItem('tmv-poll-' + id, k)
    setVoted(k)
  }
  return (
    <div className="rounded-2xl border border-white/15 p-6">
      <div className="font-mono text-[10px] tracking-[0.1em] text-ash">واش تحبّوا تشوفوا هذا الفيلم الأسطوري؟</div>
      <div className="mt-2 font-serif text-3xl italic">Voulez-vous le voir sur grand écran ?</div>
      {!voted ? (
        <div className="mt-5 flex gap-3">
          <Btn onClick={() => vote('yes')}>Oui, programmez-le</Btn>
          <Btn variant="ghost" onClick={() => vote('no')}>
            Pas pour moi
          </Btn>
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          {(['yes', 'no'] as const).map((k) => (
            <div key={k}>
              <div className="flex justify-between text-sm">
                <span>{k === 'yes' ? 'Oui' : 'Non'}</span>
                <span className="font-mono">{total ? Math.round((poll[k] / total) * 100) : 0}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-magenta transition-all duration-1000" style={{ width: `${total ? (poll[k] / total) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
          <p className="pt-2 text-xs text-ash">Votes enregistrés localement (démo) — {total} vote(s).</p>
        </div>
      )}
    </div>
  )
}

export default function Events({ id }: { id?: string }) {
  const { tx, lang } = useI18n()
  const events = useDB((d) => d.events)
  const movies = useDB((d) => d.movies)
  const [trailer, setTrailer] = useState(false)
  const ev = id ? events.find((e) => e.id === id) : undefined

  if (ev) {
    const tm = ev.trailer ? movies.find((m) => m.trailer === ev.trailer) : undefined
    return (
      <div>
        <section className="relative flex min-h-screen items-end overflow-hidden px-5 pb-16 md:px-10">
          <img src={ev.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ animation: 'kenburns 20s ease-out both' }} />
          <style>{`@keyframes kenburns { from { transform: scale(1.15) } to { transform: scale(1) } }`}</style>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
          <div className="relative max-w-4xl">
            <div className="flex flex-wrap gap-2">
              <SourceTag href={ev.source} label="Annonce officielle TMV" />
              <span className="rounded-full border border-white/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]">{ev.status === 'past' ? 'Archive' : ev.status === 'poll' ? 'Sondage' : 'À venir'}</span>
            </div>
            <h1 className="mt-5 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight md:text-8xl" style={{ fontVariationSettings: "'wdth' 75" }}>
              {tx(ev.title)}
            </h1>
            {ev.date && <div className="mt-4 font-serif text-2xl italic capitalize text-white/75">{fullDate(ev.date, lang)}</div>}
          </div>
        </section>
        <section className="mx-auto grid grid-cols-1 max-w-[1600px] gap-12 px-5 py-20 md:grid-cols-[1.4fr_1fr] md:px-10">
          <p className="font-serif text-3xl leading-snug text-white/85">{tx(ev.body)}</p>
          <div className="space-y-6">
            {ev.status === 'upcoming' && ev.date && <Countdown to={ev.date} />}
            {ev.status === 'poll' && <Poll id={ev.id} />}
            {tm && (
              <Btn variant="ghost" onClick={() => setTrailer(true)}>
                ▶ Bande-annonce
              </Btn>
            )}
          </div>
        </section>
        <section className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Kicker>Galerie</Kicker>
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            {ev.gallery.map((g) => (
              <img key={g} src={g} alt="" className="w-full rounded-sm object-cover" />
            ))}
          </div>
        </section>
        {trailer && tm && <TrailerTheater movie={tm} onClose={() => setTrailer(false)} />}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1600px] px-5 pt-32 md:px-10">
      <Kicker>Événements & séances spéciales</Kicker>
      <h1 className="mt-4 font-serif text-6xl italic md:text-8xl">Les soirées qui font date.</h1>
      <p className="mt-6 max-w-2xl text-bone/60">Avant-premières, projections en présence des équipes, classiques du cinéma algérien. Uniquement des événements annoncés sur les canaux officiels de TMV.</p>
      <div className="mt-16 space-y-4">
        {events.map((e, i) => (
          <Link key={e.id} to={`/evenement/${e.id}`} className="group grid grid-cols-1 items-center gap-6 border-t border-white/10 py-8 md:grid-cols-[80px_1fr_320px]">
            <span className="font-mono text-sm text-ash">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-marquee">
                {e.kind} · {e.status === 'past' ? 'archive' : e.status === 'poll' ? 'sondage' : 'à venir'}
                {e.date ? ' · ' + e.date.split('-').reverse().join('/') : ''}
              </div>
              <div className="mt-2 font-display text-4xl font-black uppercase leading-[0.9] tracking-tight transition group-hover:translate-x-3 md:text-6xl rtl:group-hover:-translate-x-3" style={{ fontVariationSettings: "'wdth' 75" }}>
                {tx(e.title)}
              </div>
            </div>
            <div className="overflow-hidden rounded-sm">
              <img src={e.image} alt="" className="aspect-[16/10] w-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
