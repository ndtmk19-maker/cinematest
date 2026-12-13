import { useMemo } from 'react'
import { Kicker, Link, Poster } from '../components/ui'
import { useDB } from '../lib/store'

export default function Community() {
  const movies = useDB((d) => d.movies)
  const bookings = useDB((d) => d.bookings)
  const users = useDB((d) => d.users)
  const allReviews = useDB((d) => d.reviews)
  const showtimes = useDB((d) => d.showtimes)
  const reviews = useMemo(() => allReviews.filter((r) => r.status === 'visible'), [allReviews])

  const popular = useMemo(() => {
    const score = new Map<string, number>()
    bookings.forEach((b) => {
      const st = showtimes.find((s) => s.id === b.showtimeId)
      if (st) score.set(st.movieId, (score.get(st.movieId) ?? 0) + b.seats.length * 2)
    })
    users.forEach((u) => u.watchlist.forEach((m) => score.set(m, (score.get(m) ?? 0) + 1)))
    reviews.forEach((r) => score.set(r.movieId, (score.get(r.movieId) ?? 0) + r.rating / 2))
    return movies.filter((m) => m.verified && m.status === 'now').sort((a, b) => (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0)).slice(0, 5)
  }, [movies, bookings, users, reviews, showtimes])

  const anticipated = useMemo(() => movies.filter((m) => users.some((u) => u.watchlist.includes(m.id))).slice(0, 6), [movies, users])

  return (
    <div className="mx-auto max-w-[1600px] px-5 pt-32 md:px-10">
      <Kicker>Communauté TMV</Kicker>
      <h1 className="mt-4 max-w-4xl font-serif text-6xl italic leading-[0.95] md:text-8xl">Le carnet des spectateurs de Garden City.</h1>
      <p className="mt-6 max-w-xl text-bone/60">Notes, critiques, listes « à voir » : ce que le public TMV regarde et recommande. Les contributions sont modérées par l’équipe.</p>

      <section className="mt-20">
        <Kicker>Populaires chez les spectateurs TMV</Kicker>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-5">
          {popular.map((m, i) => (
            <Link key={m.id} to={`/film/${m.id}`} className="group relative block">
              <span className="absolute -start-2 -top-6 z-10 font-display text-7xl font-black text-white/90 [text-shadow:0_4px_30px_#000]">{i + 1}</span>
              <div className="overflow-hidden rounded-sm">
                <Poster m={m} size="sm" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-24 grid grid-cols-1 gap-16 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Kicker>Dernières critiques</Kicker>
          <div className="mt-6 space-y-6">
            {reviews.length === 0 && <p className="font-serif text-2xl italic text-white/40">Aucune critique pour l’instant. Créez votre passeport et lancez la conversation.</p>}
            {reviews.slice(0, 12).map((r) => {
              const m = movies.find((x) => x.id === r.movieId)
              return (
                <div key={r.id} className="border-b border-white/10 pb-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <Link to={`/film/${r.movieId}`} className="font-display text-2xl font-black uppercase tracking-tight hover:text-magenta">
                      {m?.title}
                    </Link>
                    <span className="text-marquee">{'★'.repeat(r.rating)}</span>
                  </div>
                  <p className="mt-2 font-serif text-xl leading-snug text-white/80">« {r.text} »</p>
                  <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">{r.userName}</div>
                </div>
              )
            })}
          </div>
        </div>
        <div>
          <Kicker>Les plus attendus (listes « à voir »)</Kicker>
          <div className="mt-6 space-y-2">
            {anticipated.length === 0 && <p className="text-sm text-ash">Ajoutez des films à votre liste depuis leur page.</p>}
            {anticipated.map((m) => (
              <Link key={m.id} to={`/film/${m.id}`} className="flex items-center justify-between rounded-lg border border-white/10 px-4 py-3 hover:border-white/30">
                <span>{m.title}</span>
                <span className="font-mono text-xs text-ash">{users.filter((u) => u.watchlist.includes(m.id)).length} ♥</span>
              </Link>
            ))}
          </div>
          <div className="mt-10 rounded-2xl border border-[#1d4f9c]/50 bg-[#f3efe2] p-6 text-[#1d4f9c]">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em]">Sondage en cours</div>
            <div className="mt-2 font-serif text-3xl italic">La Bataille d’Alger, 60 ans après, sur grand écran ?</div>
            <Link to="/evenement/bataille-alger-60" className="mt-4 inline-block font-mono text-xs uppercase tracking-[0.2em] underline underline-offset-4">
              Voter →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
