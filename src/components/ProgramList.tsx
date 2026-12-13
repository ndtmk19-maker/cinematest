import type { Movie, Showtime } from '../data/types'
import { hhmm, runtime } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { go } from '../lib/router'
import { Link } from './ui'

/** Mirrors TMV's own weekly-program layout: title on the left, marquee-yellow times on a rule. */
export default function ProgramList({ shows, movies }: { shows: Showtime[]; movies: Movie[] }) {
  const { t } = useI18n()
  const groups = new Map<string, Showtime[]>()
  shows.forEach((s) => groups.set(s.movieId, [...(groups.get(s.movieId) ?? []), s]))
  const ordered = [...groups.entries()].sort((a, b) => a[1][0].time.localeCompare(b[1][0].time))
  if (!ordered.length) return <div className="py-16 text-center font-serif text-2xl italic text-bone/50">Aucune séance ne correspond à ces filtres.</div>
  return (
    <div className="divide-y divide-marquee/25 border-y border-marquee/25">
      {ordered.map(([id, list]) => {
        const m = movies.find((x) => x.id === id)!
        return (
          <div key={id} className="group grid grid-cols-1 items-center gap-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-10">
            <Link to={`/film/${id}`} className="flex min-w-0 items-baseline gap-4">
              <span className="h-2 w-2 shrink-0 translate-y-[-4px] rounded-full transition group-hover:scale-150" style={{ background: m.palette.accent }} />
              <span className="min-w-0 break-words">
                <span className="font-display text-2xl font-black uppercase leading-none tracking-tight transition group-hover:text-white md:text-3xl" style={{ fontVariationSettings: "'wdth' 78" }}>
                  {m.title}
                </span>
                <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
                  {[m.genres.join(' / '), runtime(m.runtime), m.verified ? null : t('unverified')].filter(Boolean).join('  ·  ')}
                </span>
              </span>
            </Link>
            <div className="flex flex-wrap gap-2 ps-6 md:ps-0">
              {list.map((s) => (
                <button key={s.id} onClick={() => go(`/reserver/${s.id}`)} className="group/t relative rounded-md border border-marquee/30 px-3.5 py-2 text-start transition hover:border-marquee hover:bg-marquee hover:text-ink">
                  <span className="block font-display text-xl font-black leading-none tracking-tight text-marquee group-hover/t:text-ink" style={{ fontVariationSettings: "'wdth' 110" }}>
                    {hhmm(s.time)}
                  </span>
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.18em] text-bone/50 group-hover/t:text-ink/70">{s.version === 'NC' ? 'version n.c.' : s.version}</span>
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
