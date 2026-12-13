import { useMemo, useState } from 'react'
import { Btn, DemoBanner, Field, inputCls, Kicker, Link, Poster, Wordmark } from '../components/ui'
import { runtime } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { go } from '../lib/router'
import { login, logout, register, update, useDB, useSession } from '../lib/store'
import { TicketCard } from './Ticket'

function Auth() {
  const { t } = useI18n()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    if (mode === 'login') {
      if (!login(f.email, f.password)) setErr('Identifiants incorrects.')
    } else {
      if (f.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(f.email) || f.password.length < 6) return setErr('Nom, e-mail valide et mot de passe de 6 caractères minimum requis.')
      const e2 = register(f.name.trim(), f.email.trim(), f.password)
      if (e2) setErr(e2)
    }
  }
  return (
    <div className="mx-auto grid grid-cols-1 min-h-screen max-w-[1400px] items-center gap-16 px-5 pt-24 md:grid-cols-2 md:px-10">
      <div className="relative aspect-[3/4] max-w-md overflow-hidden rounded-[22px] bg-[#3b0716] p-10 shadow-[0_40px_120px_rgba(224,18,60,.25)]">
        <div className="streaks absolute inset-0 opacity-50 mix-blend-screen" />
        <div className="relative flex h-full flex-col items-center justify-between text-center text-[#f3d9a4]">
          <div className="font-mono text-[10px] uppercase tracking-[0.4em]">République du Cinéma · Garden City</div>
          <div>
            <div className="mx-auto mb-6 flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#f3d9a4]/70">
              <Wordmark className="text-4xl" sub={false} />
            </div>
            <div className="font-serif text-5xl italic">Passeport</div>
            <div className="mt-1 font-mono text-xs uppercase tracking-[0.35em]">Cinéma · سينما · Cinema</div>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.3em]">TMV Cinemas</div>
        </div>
      </div>
      <form onSubmit={submit} className="max-w-md space-y-5">
        <Kicker>{t('nav_account')} TMV</Kicker>
        <h1 className="font-serif text-5xl italic">{mode === 'login' ? 'Bon retour en salle.' : 'Votre carnet de cinéma commence ici.'}</h1>
        <p className="text-sm text-bone/60">Billets collectionnables, historique, listes, critiques et récap annuel de vos séances à TMV.</p>
        {mode === 'register' && (
          <Field label="Nom">
            <input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </Field>
        )}
        <Field label="E-mail">
          <input className={inputCls} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </Field>
        <Field label="Mot de passe">
          <input className={inputCls} type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        </Field>
        {err && <p className="text-sm text-magenta">{err}</p>}
        <div className="flex items-center gap-4">
          <Btn type="submit">{mode === 'login' ? t('login') : t('register')}</Btn>
          <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-sm text-bone/60 underline underline-offset-4 hover:text-white">
            {mode === 'login' ? 'Créer un passeport' : 'J’ai déjà un compte'}
          </button>
        </div>
        <DemoBanner />
        <p className="font-mono text-[10px] leading-relaxed text-ash">Comptes de démonstration : admin@tmv.demo / tmv2026 (direction) · staff@tmv.demo / tmv2026 (contrôle). Les comptes sont stockés dans ce navigateur uniquement.</p>
      </form>
    </div>
  )
}

export default function Account() {
  const { setLang, lang } = useI18n()
  const user = useSession()
  const bookingsAll = useDB((d) => d.bookings)
  const showtimes = useDB((d) => d.showtimes)
  const movies = useDB((d) => d.movies)
  const reviewsAll = useDB((d) => d.reviews)
  const [tab, setTab] = useState<'passport' | 'tickets' | 'lists' | 'reviews' | 'settings'>('passport')
  const [name, setName] = useState(user?.name ?? '')

  const mine = useMemo(() => bookingsAll.filter((b) => b.userId === user?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [bookingsAll, user])
  const stats = useMemo(() => {
    const seen = mine.filter((b) => b.status !== 'cancelled').map((b) => {
      const st = showtimes.find((s) => s.id === b.showtimeId)!
      return { b, st, m: movies.find((m) => m.id === st?.movieId)! }
    }).filter((x) => x.m)
    const genres = new Map<string, number>()
    const directors = new Map<string, number>()
    seen.forEach(({ m }) => {
      m.genres.forEach((g) => genres.set(g, (genres.get(g) ?? 0) + 1))
      m.director && directors.set(m.director, (directors.get(m.director) ?? 0) + 1)
    })
    const top = (mp: Map<string, number>) => [...mp.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
    const minutes = seen.reduce((a, x) => a + (x.m.runtime ?? 110), 0)
    const late = seen.some((x) => x.st.time >= '21:00')
    const polyglot = new Set(seen.map((x) => x.st.version)).size >= 2
    const reviews = reviewsAll.filter((r) => r.userId === user?.id)
    return {
      seen,
      films: new Set(seen.map((x) => x.m.id)).size,
      minutes,
      genre: top(genres),
      director: top(directors),
      reviews,
      badges: [
        ['Première séance', 'Votre premier billet TMV', seen.length >= 1],
        ['Noctambule', 'Une séance à 21h ou plus tard', late],
        ['Polyglotte', 'Deux versions différentes (VOSTFR, VOSTAR…)', polyglot],
        ['Habitué·e', 'Trois réservations', seen.length >= 3],
        ['Critique', 'Une critique publiée', reviews.length >= 1],
        ['Cinéphile', '5 films différents', new Set(seen.map((x) => x.m.id)).size >= 5],
      ] as [string, string, boolean][],
    }
  }, [mine, showtimes, movies, reviewsAll, user])

  if (!user) return <Auth />

  const unread = user.notifications.filter((n) => !n.read).length
  return (
    <div className="mx-auto max-w-[1600px] px-5 pt-28 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <Kicker>Passeport TMV · n° {user.id.toUpperCase()}</Kicker>
          <h1 className="mt-2 font-serif text-6xl italic">{user.name}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['passport', 'tickets', 'lists', 'reviews', 'settings'] as const).map((k) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] transition ${tab === k ? 'bg-white text-ink' : 'text-bone/60 hover:text-white'}`}>
              {{ passport: 'Passeport', tickets: `Billets (${mine.length})`, lists: 'Listes', reviews: 'Critiques', settings: `Réglages${unread ? ` · ${unread}` : ''}` }[k]}
            </button>
          ))}
          {user.role !== 'customer' && (
            <button onClick={() => go('/admin')} className="rounded-full border border-marquee px-4 py-2 text-xs uppercase tracking-[0.14em] text-marquee">
              Administration
            </button>
          )}
          <button onClick={logout} className="px-3 text-xs text-ash hover:text-white">
            Déconnexion
          </button>
        </div>
      </div>

      {tab === 'passport' && (
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.2fr]">
          {/* annual recap card */}
          <div className="relative overflow-hidden rounded-[22px] bg-[#3b0716] p-8 text-[#f3d9a4]">
            <div className="streaks absolute inset-0 opacity-40 mix-blend-screen" />
            <div className="relative">
              <div className="font-mono text-[10px] uppercase tracking-[0.35em]">Récap 2026 · TMV Garden City</div>
              <div className="mt-8 grid grid-cols-2 gap-6">
                {[
                  [stats.seen.length, 'séances'],
                  [stats.films, 'films'],
                  [runtime(stats.minutes), 'devant l’écran'],
                  [stats.seen.reduce((a, x) => a + x.b.seats.length, 0), 'places réservées'],
                ].map(([n, l]) => (
                  <div key={String(l)}>
                    <div className="font-display text-6xl font-black leading-none text-white">{n}</div>
                    <div className="mt-1 font-serif text-lg italic">{l}</div>
                  </div>
                ))}
              </div>
              <div className="mt-8 space-y-1 text-sm">
                <div>Genre favori : <span className="text-white">{stats.genre ?? '—'}</span></div>
                <div>Réalisateur le plus vu : <span className="text-white">{stats.director ?? '—'}</span></div>
              </div>
            </div>
          </div>
          <div>
            <Kicker>Tampons & succès</Kicker>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {stats.badges.map(([n, d, ok], i) => (
                <div key={n} className={`relative flex aspect-square flex-col items-center justify-center rounded-full border-2 border-dashed p-4 text-center transition ${ok ? 'border-magenta text-white' : 'border-white/10 text-white/25'}`} style={{ transform: `rotate(${(i % 3) * 7 - 7}deg)` }}>
                  <div className="font-display text-base font-black uppercase leading-tight">{n}</div>
                  <div className="mt-1 text-[10px] leading-snug opacity-70">{d}</div>
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Kicker>Historique</Kicker>
              <div className="mt-4 space-y-2">
                {stats.seen.length === 0 && (
                  <p className="text-sm text-bone/60">
                    Pas encore de séance. <Link to="/programme" className="underline decoration-magenta underline-offset-4">Voir le programme</Link>
                  </p>
                )}
                {stats.seen.map(({ b, st, m }) => (
                  <Link key={b.ref} to={`/billet/${b.ref}`} className="flex items-center justify-between rounded-lg border border-white/10 px-4 py-3 hover:border-white/30">
                    <span>{m.title}</span>
                    <span className="font-mono text-xs text-ash">{st.date.split('-').reverse().join('/')} · {st.time}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'tickets' && (
        <div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-2">
          {mine.length === 0 && <p className="font-serif text-2xl italic text-white/50">Votre collection de billets est vide.</p>}
          {mine.map((b) => (
            <div key={b.ref}>
              <TicketCard refId={b.ref} compact />
              {b.status === 'confirmed' && (
                <button onClick={() => update((d) => void (d.bookings.find((x) => x.ref === b.ref)!.status = 'cancelled'))} className="mt-2 text-xs text-ash underline underline-offset-4 hover:text-magenta">
                  Annuler cette réservation
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'lists' && (
        <div className="mt-10 space-y-14">
          {(['watchlist', 'favorites'] as const).map((k) => (
            <div key={k}>
              <Kicker>{k === 'watchlist' ? 'À voir' : 'Favoris'}</Kicker>
              <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-6">
                {user[k].length === 0 && <p className="col-span-full text-sm text-ash">Ajoutez des films depuis leur page.</p>}
                {user[k].map((id) => {
                  const m = movies.find((x) => x.id === id)
                  return m ? (
                    <Link key={id} to={`/film/${id}`} className="block overflow-hidden rounded-sm">
                      <Poster m={m} size="sm" />
                    </Link>
                  ) : null
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="mt-10 max-w-3xl space-y-4">
          {stats.reviews.length === 0 && <p className="text-sm text-ash">Vous n’avez pas encore publié de critique.</p>}
          {stats.reviews.map((r) => (
            <div key={r.id} className="border-b border-white/10 pb-4">
              <div className="flex justify-between">
                <Link to={`/film/${r.movieId}`} className="font-semibold hover:text-magenta">{movies.find((m) => m.id === r.movieId)?.title}</Link>
                <span className="text-marquee">{'★'.repeat(r.rating)}</span>
              </div>
              <p className="mt-1 text-sm text-bone/70">{r.text}</p>
              {r.status !== 'visible' && <span className="font-mono text-[10px] uppercase text-magenta">masquée par la modération</span>}
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div className="mt-10 grid grid-cols-1 max-w-4xl gap-12 md:grid-cols-2">
          <div className="space-y-4">
            <Kicker>Profil</Kicker>
            <Field label="Nom affiché">
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Langue">
              <select className={inputCls} value={lang} onChange={(e) => setLang(e.target.value as never)}>
                <option value="fr">Français</option>
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
            </Field>
            <Btn onClick={() => update((d) => void (d.users.find((u) => u.id === user.id)!.name = name.trim() || user.name))}>Enregistrer</Btn>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <Kicker>Notifications</Kicker>
              <button className="text-xs text-ash underline" onClick={() => update((d) => d.users.find((u) => u.id === user.id)!.notifications.forEach((n) => (n.read = true)))}>
                Tout marquer comme lu
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {user.notifications.map((n) => (
                <div key={n.id} className={`rounded-lg border px-4 py-3 text-sm ${n.read ? 'border-white/10 text-bone/60' : 'border-magenta/40'}`}>
                  {n.text}
                  <div className="mt-1 font-mono text-[10px] text-ash">{new Date(n.at).toLocaleString('fr-FR')}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
