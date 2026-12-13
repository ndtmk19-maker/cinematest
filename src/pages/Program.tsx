import { useMemo, useState } from 'react'
import ProgramList from '../components/ProgramList'
import { inputCls, Kicker, SourceTag } from '../components/ui'
import { PROGRAM_META, SRC } from '../data/seed'
import type { Version } from '../data/types'
import { dayName, dayNum, fullDate, monthName } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { useDB } from '../lib/store'

const SLOTS = [
  ['all', 'Toute la journée', '00:00', '23:59'],
  ['matin', 'Matinée (avant 13h)', '00:00', '12:59'],
  ['apres', 'Après-midi', '13:00', '18:59'],
  ['soir', 'Soirée (19h+)', '19:00', '23:59'],
] as const

export default function Program() {
  const { t, lang } = useI18n()
  const shows = useDB((d) => d.showtimes.filter((s) => s.published))
  const movies = useDB((d) => d.movies)
  const days = [...new Set(shows.map((s) => s.date))].sort()
  const [day, setDay] = useState(days[0] ?? '')
  const [version, setVersion] = useState<'all' | Version>('all')
  const [slot, setSlot] = useState<(typeof SLOTS)[number][0]>('all')
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const [, , a, b] = SLOTS.find((s) => s[0] === slot)!
    return shows.filter(
      (s) =>
        s.date === day &&
        (version === 'all' || s.version === version) &&
        s.time >= a &&
        s.time <= b &&
        (!q || movies.find((m) => m.id === s.movieId)?.title.toLowerCase().includes(q.toLowerCase())),
    )
  }, [shows, day, version, slot, q, movies])

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-32 md:px-10">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <Kicker>{t('nav_program')} · TMV Garden City</Kicker>
          <h1 className="mt-4 font-display text-[13vw] font-black uppercase leading-[0.85] tracking-[-0.04em] md:text-[9vw] md:leading-[0.8]" style={{ fontVariationSettings: "'wdth' 72" }}>
            {day ? (
              <>
                {dayName(day, lang)} <span className="text-marquee">{dayNum(day)}</span> {monthName(day, lang)}
              </>
            ) : (
              'Programme'
            )}
          </h1>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <div className="font-display text-6xl font-black text-marquee">
            {PROGRAM_META.price}
            <span className="text-2xl">DA</span>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">{t('price_single')} · toutes séances</div>
          <SourceTag href={SRC.fb} label="Retranscrit des affiches officielles" />
        </div>
      </div>

      {!days.length ? (
        <div className="mt-20 rounded-2xl border border-white/10 p-10 text-center">
          <div className="font-serif text-3xl italic">Le programme de la semaine n’est pas encore publié.</div>
          <p className="mt-3 text-sm text-bone/60">Consultez les publications officielles de TMV en attendant.</p>
        </div>
      ) : (
        <>
          <div className="sticky top-16 z-20 -mx-5 mt-12 border-y border-white/10 bg-ink/85 px-5 py-4 backdrop-blur-md max-md:static max-md:mt-8 md:-mx-10 md:px-10">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex gap-1.5 max-md:w-full max-md:overflow-x-auto max-md:no-scrollbar">
                {days.map((d) => (
                  <button key={d} onClick={() => setDay(d)} className={`rounded-lg border px-3.5 py-2 text-start transition ${d === day ? 'border-marquee bg-marquee text-ink' : 'border-white/15 hover:border-white/40'}`}>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.18em] opacity-70">{dayName(d, lang, 'short')}</span>
                    <span className="block font-display text-xl font-black leading-none">{dayNum(d)}</span>
                  </button>
                ))}
              </div>
              <select value={version} onChange={(e) => setVersion(e.target.value as never)} className={inputCls + ' !w-auto max-md:!w-[calc(50%-6px)]'}>
                <option value="all">Toutes versions</option>
                <option value="VOSTFR">VOSTFR — sous-titres français</option>
                <option value="VOSTAR">VOSTAR — sous-titres arabes</option>
                <option value="NC">Version non précisée</option>
              </select>
              <select value={slot} onChange={(e) => setSlot(e.target.value as never)} className={inputCls + ' !w-auto max-md:!w-[calc(50%-6px)]'}>
                {SLOTS.map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} className={inputCls + ' !w-56 max-md:!w-full'} />
              <span className="ms-auto font-mono text-[10px] uppercase tracking-[0.2em] text-ash">{filtered.length} séances</span>
            </div>
          </div>
          <div className="mt-10">
            <div className="mb-4 font-serif text-xl italic text-bone/60">{fullDate(day, lang)}</div>
            <ProgramList shows={filtered} movies={movies} />
          </div>
          <p className="mt-8 max-w-2xl text-xs leading-relaxed text-ash">
            Les versions « VOSTFR » et « VOSTAR » sont indiquées telles que publiées par TMV ; les séances sans mention sont marquées « version n.c. ». L’attribution des salles n’étant pas publiée, elle est indicative dans cette démonstration. En cas de différence, les affiches officielles de TMV font foi.
          </p>
        </>
      )}
    </div>
  )
}
