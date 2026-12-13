import { useMemo, useState } from 'react'
import { inputCls, Kicker, Link, Poster } from '../components/ui'
import { runtime } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { useDB, useSession } from '../lib/store'

export default function Films() {
  const { t } = useI18n()
  const movies = useDB((d) => d.movies)
  const shows = useDB((d) => d.showtimes)
  const user = useSession()
  const [tab, setTab] = useState<'now' | 'soon' | 'event'>('now')
  const [genre, setGenre] = useState('Tous')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'shows' | 'az' | 'runtime' | 'release'>('shows')
  const genres = ['Tous', ...new Set(movies.flatMap((m) => m.genres).filter((g) => !g.includes('confirmer')))]
  const count = (id: string) => shows.filter((s) => s.movieId === id && s.published).length

  const list = useMemo(() => {
    let l = movies.filter((m) => m.status === tab && (genre === 'Tous' || m.genres.includes(genre)) && (!q || (m.title + ' ' + (m.originalTitle ?? '') + ' ' + (m.director ?? '') + ' ' + (m.cast ?? []).join(' ')).toLowerCase().includes(q.toLowerCase())))
    l = [...l].sort((a, b) => (sort === 'az' ? a.title.localeCompare(b.title) : sort === 'runtime' ? (a.runtime ?? 999) - (b.runtime ?? 999) : sort === 'release' ? (b.release ?? '').localeCompare(a.release ?? '') : count(b.id) - count(a.id) || Number(b.verified) - Number(a.verified)))
    return l
  }, [movies, tab, genre, q, sort, shows])

  // Recommendations: genres of the user's favourites/watchlist, else the most programmed films.
  const recos = useMemo(() => {
    const liked = movies.filter((m) => user?.favorites.includes(m.id) || user?.watchlist.includes(m.id))
    const g = new Set(liked.flatMap((m) => m.genres))
    return movies.filter((m) => m.status === 'now' && m.verified && !liked.includes(m) && (g.size ? m.genres.some((x) => g.has(x)) : true)).slice(0, 4)
  }, [movies, user])

  return (
    <div className="mx-auto max-w-[1600px] px-5 pt-32 md:px-10">
      <Kicker>{t('nav_films')}</Kicker>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-wrap gap-x-8 gap-y-2 max-md:-mx-5 max-md:flex-nowrap max-md:gap-x-5 max-md:overflow-x-auto max-md:px-5 max-md:no-scrollbar">
          {(
            [
              ['now', t('now_showing')],
              ['soon', 'Prochainement'],
              ['event', 'Séances spéciales'],
            ] as const
          ).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`shrink-0 font-display text-[2.6rem] font-black uppercase leading-none tracking-tight transition md:text-7xl md:leading-normal ${tab === k ? 'text-white' : 'text-white/15 hover:text-white/40'}`} style={{ fontVariationSettings: "'wdth' 72" }}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3 border-y border-white/10 py-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search') + ' (titre, réalisateur, acteur)'} className={inputCls + ' !w-80 max-md:!w-full'} />
        <div className="flex flex-wrap gap-1.5 max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:flex-nowrap max-md:overflow-x-auto max-md:px-5 max-md:no-scrollbar">
          {genres.map((g) => (
            <button key={g} onClick={() => setGenre(g)} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition ${genre === g ? 'border-white bg-white text-ink' : 'border-white/15 text-bone/70 hover:border-white/40'}`}>
              {g}
            </button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value as never)} className={inputCls + ' ms-auto !w-auto max-md:ms-0'}>
          <option value="shows">Les plus programmés</option>
          <option value="az">A → Z</option>
          <option value="runtime">Durée</option>
          <option value="release">Date de sortie</option>
        </select>
      </div>

      {list.length === 0 ? (
        <div className="py-24 text-center">
          <div className="font-serif text-3xl italic">{tab === 'soon' ? 'Aucune sortie à venir n’a encore été annoncée officiellement par TMV.' : 'Aucun film ne correspond.'}</div>
          {tab === 'soon' && <p className="mt-3 text-sm text-ash">Les prochaines sorties seront ajoutées par l’équipe TMV depuis l’administration dès leur annonce.</p>}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {list.map((m) => (
            <Link key={m.id} to={`/film/${m.id}`} className="group block">
              <div className="overflow-hidden rounded-sm ring-1 ring-white/5 transition duration-500 group-hover:ring-white/30">
                <Poster m={m} size="sm" />
              </div>
              <div className="mt-3 flex items-start justify-between gap-2 max-sm:flex-col max-sm:gap-1.5">
                <div>
                  <div className="font-semibold leading-tight">{m.title}</div>
                  <div className="mt-1 text-xs text-ash">
                    {m.genres.join(' / ')} · {runtime(m.runtime)}
                  </div>
                </div>
                {count(m.id) > 0 && <span className="shrink-0 rounded bg-marquee/15 px-1.5 py-0.5 font-mono text-[10px] text-marquee">{count(m.id)} séances</span>}
              </div>
              {!m.verified && <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] text-magenta/80">{t('unverified')}</div>}
            </Link>
          ))}
        </div>
      )}

      <section className="mt-32">
        <Kicker>{user ? 'Pour vous, d’après votre passeport' : 'Recommandations TMV'}</Kicker>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          {recos.map((m) => (
            <Link key={m.id} to={`/film/${m.id}`} className="group flex items-center gap-4 rounded-lg border border-white/10 p-3 transition hover:border-white/30">
              <Poster m={m} size="sm" className="w-16 shrink-0 rounded-sm" still />
              <div>
                <div className="font-semibold">{m.title}</div>
                <div className="text-xs text-ash">{m.director}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
