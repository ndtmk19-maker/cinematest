import { useEffect, useMemo, useRef, useState } from 'react'
import { Btn, Field, inputCls, Kicker, Link } from '../components/ui'
import type { Movie, Version } from '../data/types'
import { dzd, hhmm } from '../lib/format'
import { go } from '../lib/router'
import { getDB, logout, resetDB, uid, update, useDB, useSession } from '../lib/store'
import { TicketCard } from './Ticket'

const TABS = [
  ['dashboard', 'Tableau de bord', 'admin'],
  ['programme', 'Programme', 'admin'],
  ['import', 'Import du programme', 'admin'],
  ['films', 'Films', 'admin'],
  ['reservations', 'Réservations', 'staff'],
  ['validation', 'Validation QR', 'staff'],
  ['tarifs', 'Tarifs & salles', 'admin'],
  ['confiserie', 'Confiserie', 'admin'],
  ['evenements', 'Événements', 'admin'],
  ['moderation', 'Modération', 'admin'],
  ['utilisateurs', 'Utilisateurs', 'admin'],
] as const

const th = 'px-3 py-2 text-start font-mono text-[10px] uppercase tracking-[0.15em] text-ash font-normal'
const td = 'px-3 py-2 align-middle'
const cell = 'w-full rounded border border-white/10 bg-transparent px-2 py-1 text-sm outline-none focus:border-magenta'

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">{label}</div>
      <div className="mt-2 font-display text-4xl font-black">{value}</div>
      {sub && <div className="mt-1 text-xs text-ash">{sub}</div>}
    </div>
  )
}

function Dashboard() {
  const db = useDB((d) => d)
  const live = db.bookings.filter((b) => b.status !== 'cancelled')
  const seats = live.reduce((a, b) => a + b.seats.length, 0)
  const revenue = live.reduce((a, b) => a + b.total, 0)
  const snackRev = live.reduce((a, b) => a + b.snacks.reduce((x, s) => x + s.qty * (db.snacks.find((k) => k.id === s.snackId)?.price ?? 0), 0), 0)
  const capacity = (hallId: string) => {
    const h = db.halls.find((x) => x.id === hallId)!
    return h.rows * h.cols
  }
  const perShow = db.showtimes.map((s) => ({ s, sold: live.filter((b) => b.showtimeId === s.id).reduce((a, b) => a + b.seats.length, 0) })).filter((x) => x.sold > 0).sort((a, b) => b.sold - a.sold)
  const perFilm = db.movies.map((m) => ({ m, rev: live.filter((b) => db.showtimes.find((s) => s.id === b.showtimeId)?.movieId === m.id).reduce((a, b) => a + b.total, 0) })).filter((x) => x.rev > 0).sort((a, b) => b.rev - a.rev)
  const max = Math.max(1, ...perFilm.map((x) => x.rev))
  const days = [...new Set(db.showtimes.map((s) => s.date))].sort()
  const perDay = days.map((d) => ({ d, n: live.filter((b) => db.showtimes.find((s) => s.id === b.showtimeId)?.date === d).reduce((a, b) => a + b.seats.length, 0) }))
  const maxDay = Math.max(1, ...perDay.map((x) => x.n))
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Stat label="Réservations" value={live.length} sub={`${db.bookings.length - live.length} annulée(s)`} />
        <Stat label="Places vendues" value={seats} sub={`${live.filter((b) => b.status === 'used').length} billet(s) contrôlé(s)`} />
        <Stat label="Chiffre d’affaires (démo)" value={dzd(revenue)} sub={`dont confiserie ${dzd(snackRev)}`} />
        <Stat label="Séances publiées" value={db.showtimes.filter((s) => s.published).length} sub={`${db.movies.filter((m) => m.status === 'now').length} films à l’affiche`} />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 p-5">
          <Kicker>Recettes par film</Kicker>
          <div className="mt-4 space-y-2">
            {perFilm.length === 0 && <p className="text-sm text-ash">Aucune vente pour l’instant — effectuez une réservation de démonstration.</p>}
            {perFilm.map(({ m, rev }) => (
              <div key={m.id}>
                <div className="flex justify-between text-xs">
                  <span>{m.title}</span>
                  <span className="font-mono">{dzd(rev)}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-white/5">
                  <div className="h-full rounded-full" style={{ width: `${(rev / max) * 100}%`, background: m.palette.accent }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 p-5">
          <Kicker>Fréquentation par jour (places)</Kicker>
          <div className="mt-6 flex h-40 items-end gap-4">
            {perDay.map(({ d, n }) => (
              <div key={d} className="flex flex-1 flex-col items-center gap-2">
                <span className="font-mono text-xs">{n}</span>
                <div className="w-full rounded-t bg-marquee" style={{ height: `${(n / maxDay) * 100}%`, minHeight: 2 }} />
                <span className="font-mono text-[10px] text-ash">{d.slice(5).split('-').reverse().join('/')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-white/10 p-5">
        <Kicker>Taux de remplissage — ventes en ligne uniquement</Kicker>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr><th className={th}>Séance</th><th className={th}>Film</th><th className={th}>Salle</th><th className={th}>Vendues</th><th className={th}>Remplissage</th></tr>
          </thead>
          <tbody>
            {perShow.slice(0, 10).map(({ s, sold }) => (
              <tr key={s.id} className="border-t border-white/5">
                <td className={td}>{s.date.slice(5).split('-').reverse().join('/')} {hhmm(s.time)}</td>
                <td className={td}>{db.movies.find((m) => m.id === s.movieId)?.title}</td>
                <td className={td}>{s.hallId}</td>
                <td className={td}>{sold}</td>
                <td className={td}>{((sold / capacity(s.hallId)) * 100).toFixed(1)} %</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ProgrammeTab() {
  const shows = useDB((d) => d.showtimes)
  const movies = useDB((d) => d.movies)
  const halls = useDB((d) => d.halls)
  const days = [...new Set(shows.map((s) => s.date))].sort()
  const [day, setDay] = useState(days[0] ?? '2026-12-18')
  const [nw, setNw] = useState({ movieId: movies[0]?.id ?? '', date: day, time: '20:00', version: 'NC' as Version, hallId: halls[0].id })
  const list = shows.filter((s) => s.date === day).sort((a, b) => a.time.localeCompare(b.time))
  const patch = (id: string, p: Partial<(typeof shows)[number]>) => update((d) => void Object.assign(d.showtimes.find((s) => s.id === id)!, p))
  const add = () => {
    if (!/^\d{2}:\d{2}$/.test(nw.time) || !nw.movieId) return
    update((d) => void d.showtimes.push({ ...nw, id: `${nw.date}-${nw.time.replace(':', '')}-${nw.movieId}-${uid()}`, published: false }))
    setDay(nw.date)
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {days.map((d) => (
          <button key={d} onClick={() => setDay(d)} className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${d === day ? 'border-marquee bg-marquee text-ink' : 'border-white/15'}`}>
            {d.split('-').reverse().join('/')}
          </button>
        ))}
        <div className="ms-auto flex gap-2">
          <Btn variant="ghost" onClick={() => update((d) => d.showtimes.filter((s) => s.date === day).forEach((s) => (s.published = true)))}>Publier la journée</Btn>
          <Btn variant="ghost" onClick={() => update((d) => d.showtimes.filter((s) => s.date === day).forEach((s) => (s.published = false)))}>Dépublier</Btn>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr><th className={th}>Heure</th><th className={th}>Film</th><th className={th}>Version</th><th className={th}>Salle</th><th className={th}>Statut</th><th className={th}></th></tr>
        </thead>
        <tbody>
          {list.map((s) => (
            <tr key={s.id} className="border-t border-white/5">
              <td className={td + ' w-28'}><input className={cell} value={s.time} onChange={(e) => patch(s.id, { time: e.target.value })} /></td>
              <td className={td}>
                <select className={cell} value={s.movieId} onChange={(e) => patch(s.id, { movieId: e.target.value })}>
                  {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
                </select>
              </td>
              <td className={td + ' w-32'}>
                <select className={cell} value={s.version} onChange={(e) => patch(s.id, { version: e.target.value as Version })}>
                  {['NC', 'VOSTFR', 'VOSTAR'].map((v) => <option key={v}>{v}</option>)}
                </select>
              </td>
              <td className={td + ' w-32'}>
                <select className={cell} value={s.hallId} onChange={(e) => patch(s.id, { hallId: e.target.value })}>
                  {halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </td>
              <td className={td + ' w-32'}>
                <button onClick={() => patch(s.id, { published: !s.published })} className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase ${s.published ? 'bg-green-600/30 text-green-300' : 'bg-white/10 text-ash'}`}>
                  {s.published ? 'Publiée' : 'Brouillon'}
                </button>
              </td>
              <td className={td + ' w-10'}>
                <button onClick={() => update((d) => void (d.showtimes = d.showtimes.filter((x) => x.id !== s.id)))} className="text-ash hover:text-magenta" aria-label="Supprimer">✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="rounded-xl border border-white/10 p-4">
        <Kicker>Ajouter une séance</Kicker>
        <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-6">
          <select className={inputCls + ' md:col-span-2'} value={nw.movieId} onChange={(e) => setNw({ ...nw, movieId: e.target.value })}>{movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}</select>
          <input type="date" className={inputCls} value={nw.date} onChange={(e) => setNw({ ...nw, date: e.target.value })} />
          <input className={inputCls} value={nw.time} onChange={(e) => setNw({ ...nw, time: e.target.value })} placeholder="HH:MM" />
          <select className={inputCls} value={nw.version} onChange={(e) => setNw({ ...nw, version: e.target.value as Version })}>{['NC', 'VOSTFR', 'VOSTAR'].map((v) => <option key={v}>{v}</option>)}</select>
          <Btn onClick={add}>Ajouter</Btn>
        </div>
      </div>
    </div>
  )
}

const SAMPLE = `La Fille des nuages 11H00
Hunger Games 11H00 (VOSTFR) 16H45
Godzilla Minus Zero 11H00 (VOSTFR)
Spy Eyes 13H50
Le Chat chapeauté 14H10
Violent Night 2 15H05
Mon beau-père et moi 16H25
Wildwood 16H30
Comment braquer sa banque 17H30
Scrooge 19H10 (VOSTFR)
Hope 21H35
Clayface 22H00
Wild Horse Nine 22H00`

/** Weekly-program import: image kept as reference, text parsed into draft rows, reviewed, then published. */
function ImportTab() {
  const movies = useDB((d) => d.movies)
  const [image, setImage] = useState<string>()
  const [date, setDate] = useState('2026-12-18')
  const [text, setText] = useState('')
  const [rows, setRows] = useState<{ raw: string; movieId: string; time: string; version: Version }[]>([])
  const [replace, setReplace] = useState(true)
  const [done, setDone] = useState('')

  const match = (title: string) => {
    const n = norm(title)
    return movies.find((m) => norm(m.title) === n) ?? movies.find((m) => n && (norm(m.title).includes(n) || n.includes(norm(m.title)) || (m.originalTitle && norm(m.originalTitle).includes(n))))
  }
  const parse = () => {
    const out: typeof rows = []
    text.split(/\n+/).forEach((line) => {
      const re = /(\d{1,2})\s*[hH:]\s*(\d{2})\s*(?:\(?\s*(VOSTFR|VOSTAR)\s*\)?)?/g
      const title = line.split(/\d{1,2}\s*[hH:]\s*\d{2}/)[0].replace(/[;,|\-–]+$/, '').trim()
      if (!title) return
      const m = match(title)
      let r: RegExpExecArray | null
      while ((r = re.exec(line))) out.push({ raw: title, movieId: m?.id ?? '', time: `${r[1].padStart(2, '0')}:${r[2]}`, version: (r[3] as Version) ?? 'NC' })
    })
    setRows(out)
    setDone('')
  }
  const publish = () => {
    const valid = rows.filter((r) => r.movieId && /^\d{2}:\d{2}$/.test(r.time))
    const halls = getDB().halls
    update((d) => {
      if (replace) d.showtimes = d.showtimes.filter((s) => s.date !== date)
      valid.forEach((r, i) => d.showtimes.push({ id: `${date}-${r.time.replace(':', '')}-${r.movieId}-${uid()}`, movieId: r.movieId, date, time: r.time, version: r.version, hallId: halls[i % halls.length].id, published: true }))
      d.drafts.unshift({ id: uid('imp-'), image, createdAt: new Date().toISOString(), rows: valid.map((r) => ({ ...r, date })) })
    })
    setDone(`${valid.length} séances publiées pour le ${date.split('-').reverse().join('/')}.`)
  }
  const createMovie = (title: string) => {
    const id = norm(title).replace(/ /g, '-') + '-' + uid().toLowerCase().slice(0, 3)
    update((d) => void d.movies.push({ id, title, status: 'now', verified: false, genres: ['À confirmer'], palette: { bg: '#0b0712', accent: '#ff2e74', glow: '#ffd1e0' }, mood: 'drama', sources: [] }))
    setRows((rs) => rs.map((r) => (r.raw === title ? { ...r, movieId: id } : r)))
  }

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[360px_1fr]">
      <div className="space-y-4">
        <Field label="1 · Affiche du programme (image publiée sur Instagram / Facebook)">
          <input type="file" accept="image/*,.pdf,.csv,.txt" className={inputCls} onChange={(e) => {
            const f = e.target.files?.[0]
            if (!f) return
            const r = new FileReader()
            if (f.type.startsWith('image/')) {
              r.onload = () => setImage(String(r.result))
              r.readAsDataURL(f)
            } else {
              r.onload = () => setText(String(r.result))
              r.readAsText(f)
            }
          }} />
        </Field>
        {image ? <img src={image} alt="Programme importé" className="w-full rounded-lg border border-white/10" /> : (
          <div className="grid grid-cols-4 gap-1">
            {['14', '15', '16', '17'].map((d) => <button key={d} onClick={() => setImage(`/tmv/program-${d}-dec.jpg`)} className="overflow-hidden rounded border border-white/10 hover:border-marquee"><img src={`/tmv/program-${d}-dec.jpg`} alt="" /></button>)}
            <p className="col-span-4 mt-1 text-[11px] text-ash">Ou choisissez une affiche officielle déjà collectée.</p>
          </div>
        )}
        <div className="rounded-lg border border-violet-300/30 bg-violet-300/5 p-3 text-[11px] leading-relaxed text-bone/70">
          Extraction automatique : les affiches TMV utilisent des logos de titres stylisés, peu lisibles par un OCR classique. L’architecture prévoit une extraction côté serveur (modèle de vision) produisant ce même brouillon ; dans cette démo, saisissez ou collez le texte ci-contre (un film par ligne, horaires au format 21H35, version entre parenthèses).
        </div>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto]">
          <textarea rows={8} className={inputCls + ' font-mono text-xs'} value={text} onChange={(e) => setText(e.target.value)} placeholder="Titre du film 11H00 (VOSTFR) 16H45" />
          <div className="space-y-2">
            <Field label="Date du programme"><input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
            <button onClick={() => setText(SAMPLE)} className="text-xs text-ash underline">Exemple (lundi 14/12)</button>
          </div>
          <div className="flex items-start"><Btn onClick={parse} disabled={!text.trim()}>2 · Extraire</Btn></div>
        </div>
        {rows.length > 0 && (
          <>
            <Kicker>3 · Vérifier et corriger avant publication</Kicker>
            <table className="w-full text-sm">
              <thead><tr><th className={th}>Texte lu</th><th className={th}>Film associé</th><th className={th}>Heure</th><th className={th}>Version</th><th className={th}></th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className={`border-t border-white/5 ${!r.movieId ? 'bg-magenta/10' : ''}`}>
                    <td className={td + ' text-ash'}>{r.raw}</td>
                    <td className={td}>
                      <div className="flex gap-2">
                        <select className={cell} value={r.movieId} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, movieId: e.target.value } : x)))}>
                          <option value="">— à associer —</option>
                          {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
                        </select>
                        {!r.movieId && <button onClick={() => createMovie(r.raw)} className="shrink-0 rounded border border-white/20 px-2 text-[11px]">+ créer</button>}
                      </div>
                    </td>
                    <td className={td + ' w-24'}><input className={cell} value={r.time} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))} /></td>
                    <td className={td + ' w-28'}>
                      <select className={cell} value={r.version} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, version: e.target.value as Version } : x)))}>{['NC', 'VOSTFR', 'VOSTAR'].map((v) => <option key={v}>{v}</option>)}</select>
                    </td>
                    <td className={td}><button onClick={() => setRows(rows.filter((_, j) => j !== i))} className="text-ash hover:text-magenta">✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} className="accent-magenta" /> Remplacer les séances existantes de cette date</label>
              <Btn onClick={publish} disabled={!rows.some((r) => r.movieId)}>4 · Publier sur le site</Btn>
              {done && <span className="text-sm text-green-300">{done} <Link to="/programme" className="underline">Voir</Link></span>}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function FilmsTab() {
  const movies = useDB((d) => d.movies)
  const [sel, setSel] = useState(movies[0]?.id)
  const m = movies.find((x) => x.id === sel)
  const set = (p: Partial<Movie>) => update((d) => void Object.assign(d.movies.find((x) => x.id === sel)!, p))
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
      <div className="max-h-[70vh] space-y-1 overflow-y-auto" data-lenis-prevent>
        <Btn variant="ghost" className="mb-2 w-full" onClick={() => {
          const id = 'film-' + uid().toLowerCase()
          update((d) => void d.movies.push({ id, title: 'Nouveau film', status: 'soon', verified: false, genres: [], palette: { bg: '#0b0712', accent: '#ff2e74', glow: '#ffd1e0' }, mood: 'drama', sources: [] }))
          setSel(id)
        }}>+ Nouveau film</Btn>
        {movies.map((x) => (
          <button key={x.id} onClick={() => setSel(x.id)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-sm ${sel === x.id ? 'bg-white text-ink' : 'hover:bg-white/5'}`}>
            <span className="truncate">{x.title}</span>
            {!x.verified && <span className="ms-2 h-2 w-2 shrink-0 rounded-full bg-magenta" title="À vérifier" />}
          </button>
        ))}
      </div>
      {m && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Titre (tel qu’affiché par TMV)"><input className={inputCls} value={m.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="Titre original"><input className={inputCls} value={m.originalTitle ?? ''} onChange={(e) => set({ originalTitle: e.target.value })} /></Field>
          <Field label="Statut">
            <select className={inputCls} value={m.status} onChange={(e) => set({ status: e.target.value as Movie['status'] })}>
              <option value="now">À l’affiche</option><option value="soon">Prochainement</option><option value="event">Séance spéciale</option>
            </select>
          </Field>
          <Field label="Ambiance visuelle de la page">
            <select className={inputCls} value={m.mood} onChange={(e) => set({ mood: e.target.value as Movie['mood'] })}>
              {['epic', 'horror', 'family', 'comedy', 'thriller', 'drama', 'scifi', 'music'].map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="Réalisation"><input className={inputCls} value={m.director ?? ''} onChange={(e) => set({ director: e.target.value })} /></Field>
          <Field label="Distribution (séparée par des virgules)"><input className={inputCls} value={m.cast?.join(', ') ?? ''} onChange={(e) => set({ cast: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} /></Field>
          <Field label="Genres (virgules)"><input className={inputCls} value={m.genres.join(', ')} onChange={(e) => set({ genres: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} /></Field>
          <Field label="Durée (min)"><input type="number" className={inputCls} value={m.runtime ?? ''} onChange={(e) => set({ runtime: Number(e.target.value) || undefined })} /></Field>
          <Field label="Date de sortie"><input type="date" className={inputCls} value={m.release ?? ''} onChange={(e) => set({ release: e.target.value })} /></Field>
          <Field label="Classification"><input className={inputCls} value={m.age ?? ''} placeholder="+12, +16…" onChange={(e) => set({ age: e.target.value })} /></Field>
          <Field label="ID YouTube de la bande-annonce officielle"><input className={inputCls} value={m.trailer ?? ''} onChange={(e) => set({ trailer: e.target.value })} /></Field>
          <div className="grid grid-cols-3 gap-2">
            {(['bg', 'accent', 'glow'] as const).map((k) => (
              <Field key={k} label={k}><input type="color" className="h-10 w-full rounded" value={m.palette[k]} onChange={(e) => set({ palette: { ...m.palette, [k]: e.target.value } })} /></Field>
            ))}
          </div>
          <div className="md:col-span-2">
            <Field label="Synopsis (FR)"><textarea rows={4} className={inputCls} value={m.synopsis?.fr ?? ''} onChange={(e) => set({ synopsis: { ...(m.synopsis ?? {}), fr: e.target.value } })} /></Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Synopsis (AR)"><textarea dir="rtl" rows={3} className={inputCls} value={m.synopsis?.ar ?? ''} onChange={(e) => set({ synopsis: { ...(m.synopsis ?? { fr: '' }), ar: e.target.value } })} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-magenta" checked={m.verified} onChange={(e) => set({ verified: e.target.checked })} /> Métadonnées vérifiées (affichées sans avertissement)</label>
          <div className="flex gap-2 md:justify-end">
            <Btn variant="ghost" onClick={() => go(`/film/${m.id}`)}>Voir la page</Btn>
            <Btn variant="ghost" onClick={() => confirm('Supprimer ce film et ses séances ?') && update((d) => { d.movies = d.movies.filter((x) => x.id !== m.id); d.showtimes = d.showtimes.filter((s) => s.movieId !== m.id) })}>Supprimer</Btn>
          </div>
          <p className="text-[11px] text-ash md:col-span-2">Enrichissement TMDB : un proxy serveur (clé API privée) peut pré-remplir affiche, casting et synopsis. TMDB n’est jamais utilisé pour décider de la programmation.</p>
        </div>
      )}
    </div>
  )
}

function ReservationsTab() {
  const db = useDB((d) => d)
  const [q, setQ] = useState('')
  const list = db.bookings.filter((b) => !q || (b.ref + b.customer.name + b.customer.email + b.customer.phone).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Référence, nom, e-mail, téléphone…" className={inputCls + ' max-w-md'} />
      <table className="mt-4 w-full text-sm">
        <thead><tr><th className={th}>Réf.</th><th className={th}>Client</th><th className={th}>Séance</th><th className={th}>Places</th><th className={th}>Total</th><th className={th}>Paiement</th><th className={th}>Statut</th><th className={th}></th></tr></thead>
        <tbody>
          {list.length === 0 && <tr><td className={td + ' text-ash'} colSpan={8}>Aucune réservation.</td></tr>}
          {list.map((b) => {
            const st = db.showtimes.find((s) => s.id === b.showtimeId)
            return (
              <tr key={b.ref} className="border-t border-white/5">
                <td className={td + ' font-mono text-xs'}>{b.ref}</td>
                <td className={td}>{b.customer.name}<div className="text-[11px] text-ash">{b.customer.phone}</div></td>
                <td className={td}>{db.movies.find((m) => m.id === st?.movieId)?.title}<div className="text-[11px] text-ash">{st?.date} {st?.time}</div></td>
                <td className={td + ' font-mono text-xs'}>{b.seats.join(' ')}</td>
                <td className={td}>{dzd(b.total)}</td>
                <td className={td + ' uppercase text-xs'}>{b.payment}</td>
                <td className={td}><span className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${b.status === 'confirmed' ? 'bg-green-600/30 text-green-300' : b.status === 'used' ? 'bg-sky-600/30 text-sky-300' : 'bg-white/10 text-ash'}`}>{b.status}</span></td>
                <td className={td}>{b.status === 'confirmed' && <button onClick={() => update((d) => void (d.bookings.find((x) => x.ref === b.ref)!.status = 'cancelled'))} className="text-xs text-ash underline hover:text-magenta">Annuler</button>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ValidationTab() {
  const [code, setCode] = useState('')
  const [result, setResult] = useState<{ ok: boolean; msg: string; ref?: string } | null>(null)
  const [scanning, setScanning] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const check = (raw: string) => {
    const ref = raw.includes('|') ? raw.split('|')[1] : raw.trim().toUpperCase()
    const b = getDB().bookings.find((x) => x.ref === ref)
    if (!b) return setResult({ ok: false, msg: 'Billet inconnu.' })
    if (b.status === 'cancelled') return setResult({ ok: false, msg: 'Réservation annulée.', ref })
    if (b.status === 'used') return setResult({ ok: false, msg: `Déjà utilisé le ${new Date(b.usedAt!).toLocaleString('fr-FR')}.`, ref })
    update((d) => { const x = d.bookings.find((y) => y.ref === ref)!; x.status = 'used'; x.usedAt = new Date().toISOString() })
    setResult({ ok: true, msg: `Accès autorisé — ${b.seats.length} personne(s), places ${b.seats.join(' · ')}`, ref })
  }
  useEffect(() => {
    if (!scanning) return
    const BD = (window as unknown as { BarcodeDetector?: new (o: object) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector
    if (!BD) {
      setResult({ ok: false, msg: 'Le scan caméra (BarcodeDetector) n’est pas disponible sur ce navigateur — saisissez la référence.' })
      setScanning(false)
      return
    }
    let stream: MediaStream | undefined
    let raf = 0
    const det = new BD({ formats: ['qr_code'] })
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then((s) => {
      stream = s
      video.current!.srcObject = s
      video.current!.play()
      const loop = async () => {
        const r = await det.detect(video.current!).catch(() => [])
        if (r[0]) { check(r[0].rawValue); setScanning(false); return }
        raf = requestAnimationFrame(loop)
      }
      loop()
    }).catch(() => { setResult({ ok: false, msg: 'Caméra non autorisée.' }); setScanning(false) })
    return () => { cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()) }
  }, [scanning])
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <Kicker>Contrôle d’accès en salle</Kicker>
        <div className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && check(code)} placeholder="TMV-XXXXXX ou contenu du QR" className={inputCls} />
          <Btn onClick={() => check(code)}>Valider</Btn>
        </div>
        <Btn variant="ghost" onClick={() => setScanning(!scanning)}>{scanning ? 'Arrêter la caméra' : 'Scanner un QR code'}</Btn>
        {scanning && <video ref={video} className="w-full rounded-lg border border-white/10" muted playsInline />}
        {result && <div className={`rounded-xl border p-5 text-lg ${result.ok ? 'border-green-500 bg-green-500/10 text-green-200' : 'border-magenta bg-magenta/10'}`}>{result.ok ? '✓ ' : '✕ '}{result.msg}</div>}
      </div>
      <div>{result?.ref && <TicketCard refId={result.ref} compact />}</div>
    </div>
  )
}

function TarifsTab() {
  const cats = useDB((d) => d.categories)
  const halls = useDB((d) => d.halls)
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
      <div>
        <Kicker>Catégories de billets (DZD)</Kicker>
        <table className="mt-3 w-full text-sm">
          <tbody>
            {cats.map((c) => (
              <tr key={c.id} className="border-t border-white/5">
                <td className={td}><input className={cell} value={c.label.fr} onChange={(e) => update((d) => void (d.categories.find((x) => x.id === c.id)!.label.fr = e.target.value))} /></td>
                <td className={td + ' w-32'}><input type="number" className={cell} value={c.price} onChange={(e) => update((d) => void (d.categories.find((x) => x.id === c.id)!.price = Number(e.target.value)))} /></td>
                <td className={td + ' w-24 text-[10px] uppercase text-ash'}>{c.verified ? 'officiel' : 'ajouté'}</td>
                <td className={td + ' w-8'}>{cats.length > 1 && <button onClick={() => update((d) => void (d.categories = d.categories.filter((x) => x.id !== c.id)))} className="text-ash hover:text-magenta">✕</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Btn variant="ghost" className="mt-3" onClick={() => update((d) => void d.categories.push({ id: uid('cat-'), label: { fr: 'Nouvelle catégorie' }, price: 700, verified: false }))}>+ Catégorie</Btn>
      </div>
      <div>
        <Kicker>Configuration des salles</Kicker>
        <table className="mt-3 w-full text-sm">
          <thead><tr><th className={th}>Salle</th><th className={th}>Rangs</th><th className={th}>Sièges/rang</th><th className={th}>Allées après</th><th className={th}>Capacité</th></tr></thead>
          <tbody>
            {halls.map((h) => (
              <tr key={h.id} className="border-t border-white/5">
                <td className={td}>{h.name}</td>
                <td className={td + ' w-20'}><input type="number" min={3} max={20} className={cell} value={h.rows} onChange={(e) => update((d) => void (d.halls.find((x) => x.id === h.id)!.rows = Math.min(20, Math.max(3, Number(e.target.value)))))} /></td>
                <td className={td + ' w-20'}><input type="number" min={4} max={30} className={cell} value={h.cols} onChange={(e) => update((d) => void (d.halls.find((x) => x.id === h.id)!.cols = Math.min(30, Math.max(4, Number(e.target.value)))))} /></td>
                <td className={td + ' w-28'}><input className={cell} value={h.aisles.join(',')} onChange={(e) => update((d) => void (d.halls.find((x) => x.id === h.id)!.aisles = e.target.value.split(',').map(Number).filter(Boolean)))} /></td>
                <td className={td}>{h.rows * h.cols}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[11px] text-ash">Plans illustratifs : à remplacer par les plans réels des 3 salles TMV (nombre de rangs, sièges, PMR).</p>
      </div>
    </div>
  )
}

function ConfiserieTab() {
  const snacks = useDB((d) => d.snacks)
  return (
    <div>
      <table className="w-full text-sm">
        <thead><tr><th className={th}>Produit</th><th className={th}>Type</th><th className={th}>Prix (DA)</th><th className={th}>Disponible</th><th className={th}></th></tr></thead>
        <tbody>
          {snacks.map((s) => (
            <tr key={s.id} className="border-t border-white/5">
              <td className={td}><input className={cell} value={s.name.fr} onChange={(e) => update((d) => void (d.snacks.find((x) => x.id === s.id)!.name.fr = e.target.value))} /></td>
              <td className={td + ' w-32'}>
                <select className={cell} value={s.kind} onChange={(e) => update((d) => void (d.snacks.find((x) => x.id === s.id)!.kind = e.target.value as never))}>{['popcorn', 'drink', 'snack', 'combo'].map((k) => <option key={k}>{k}</option>)}</select>
              </td>
              <td className={td + ' w-28'}><input type="number" className={cell} value={s.price} onChange={(e) => update((d) => void (d.snacks.find((x) => x.id === s.id)!.price = Number(e.target.value)))} /></td>
              <td className={td + ' w-28'}><input type="checkbox" className="accent-magenta" checked={s.available} onChange={(e) => update((d) => void (d.snacks.find((x) => x.id === s.id)!.available = e.target.checked))} /></td>
              <td className={td + ' w-8'}><button onClick={() => update((d) => void (d.snacks = d.snacks.filter((x) => x.id !== s.id)))} className="text-ash hover:text-magenta">✕</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Btn variant="ghost" className="mt-4" onClick={() => update((d) => void d.snacks.push({ id: uid('sn-'), name: { fr: 'Nouveau produit' }, kind: 'snack', price: 300, available: true, demo: false }))}>+ Produit</Btn>
    </div>
  )
}

function EvenementsTab() {
  const events = useDB((d) => d.events)
  const [f, setF] = useState({ title: '', date: '', body: '', image: '/tmv/entrance-ninho.jpg', kind: 'special' })
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
      <div className="space-y-2">
        {events.map((e) => (
          <div key={e.id} className="flex items-center justify-between rounded-lg border border-white/10 px-4 py-3 text-sm">
            <div><div>{e.title.fr}</div><div className="font-mono text-[10px] uppercase text-ash">{e.status} · {e.date ?? '—'}</div></div>
            <div className="flex gap-3">
              <select className={cell + ' !w-auto'} value={e.status} onChange={(ev) => update((d) => void (d.events.find((x) => x.id === e.id)!.status = ev.target.value as never))}>{['upcoming', 'past', 'poll'].map((s) => <option key={s}>{s}</option>)}</select>
              <button onClick={() => update((d) => void (d.events = d.events.filter((x) => x.id !== e.id)))} className="text-ash hover:text-magenta">✕</button>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <Kicker>Nouvel événement</Kicker>
        <input className={inputCls} placeholder="Titre" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input type="datetime-local" className={inputCls} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        <textarea rows={4} className={inputCls} placeholder="Texte de l’annonce" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
        <input className={inputCls} placeholder="URL de l’image" value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} />
        <Btn disabled={!f.title} onClick={() => { update((d) => void d.events.unshift({ id: uid('ev-').toLowerCase(), title: { fr: f.title }, body: { fr: f.body }, date: f.date || undefined, status: 'upcoming', kind: f.kind as never, image: f.image, gallery: [f.image], source: '' })); setF({ ...f, title: '', body: '', date: '' }) }}>Publier</Btn>
      </div>
    </div>
  )
}

function ModerationTab() {
  const reviews = useDB((d) => d.reviews)
  const movies = useDB((d) => d.movies)
  return (
    <div className="space-y-2">
      {reviews.length === 0 && <p className="text-sm text-ash">Aucune critique à modérer.</p>}
      {reviews.map((r) => (
        <div key={r.id} className="flex items-start justify-between gap-6 rounded-lg border border-white/10 p-4 text-sm">
          <div>
            <div className="font-semibold">{movies.find((m) => m.id === r.movieId)?.title} · {'★'.repeat(r.rating)} · <span className="text-ash">{r.userName}</span></div>
            <p className="mt-1 text-bone/75">{r.text}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button onClick={() => update((d) => void (d.reviews.find((x) => x.id === r.id)!.status = r.status === 'visible' ? 'hidden' : 'visible'))} className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase ${r.status === 'visible' ? 'bg-green-600/30 text-green-300' : 'bg-white/10 text-ash'}`}>{r.status === 'visible' ? 'Visible' : 'Masquée'}</button>
            <button onClick={() => update((d) => void (d.reviews = d.reviews.filter((x) => x.id !== r.id)))} className="text-ash hover:text-magenta">✕</button>
          </div>
        </div>
      ))}
    </div>
  )
}

function UsersTab() {
  const users = useDB((d) => d.users)
  const [msg, setMsg] = useState('')
  return (
    <div className="space-y-8">
      <table className="w-full text-sm">
        <thead><tr><th className={th}>Nom</th><th className={th}>E-mail</th><th className={th}>Inscrit</th><th className={th}>Rôle</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t border-white/5">
              <td className={td}>{u.name}</td>
              <td className={td}>{u.email}</td>
              <td className={td}>{u.createdAt.slice(0, 10)}</td>
              <td className={td + ' w-40'}>
                <select className={cell} value={u.role} disabled={u.id === 'u-admin'} onChange={(e) => update((d) => void (d.users.find((x) => x.id === u.id)!.role = e.target.value as never))}>
                  <option value="customer">Client</option><option value="staff">Personnel</option><option value="admin">Administrateur</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="max-w-xl space-y-2">
        <Kicker>Notification à tous les clients</Kicker>
        <div className="flex gap-2">
          <input className={inputCls} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Ex. Le programme de la semaine est en ligne !" />
          <Btn disabled={!msg} onClick={() => { update((d) => d.users.filter((u) => u.role === 'customer').forEach((u) => u.notifications.unshift({ id: uid(), text: msg, at: new Date().toISOString(), read: false }))); setMsg('') }}>Envoyer</Btn>
        </div>
      </div>
      <div className="border-t border-white/10 pt-6">
        <Btn variant="ghost" onClick={() => confirm('Réinitialiser toutes les données de démonstration ?') && resetDB()}>Réinitialiser la démo</Btn>
      </div>
    </div>
  )
}

export default function Admin({ tab }: { tab?: string }) {
  const user = useSession()
  const allowed = useMemo(() => TABS.filter(([, , r]) => user && (user.role === 'admin' || (user.role === 'staff' && r === 'staff'))), [user])
  if (!user || user.role === 'customer')
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5">
        <Kicker>Administration TMV</Kicker>
        <h1 className="mt-3 font-serif text-5xl italic">Accès réservé au personnel.</h1>
        <p className="mt-4 text-sm text-bone/60">Connectez-vous avec un compte personnel ou direction (démo : admin@tmv.demo / tmv2026).</p>
        <div className="mt-6"><Btn onClick={() => go('/compte')}>Se connecter</Btn></div>
      </div>
    )
  const current = allowed.find(([k]) => k === tab)?.[0] ?? allowed[0][0]
  const View = { dashboard: Dashboard, programme: ProgrammeTab, import: ImportTab, films: FilmsTab, reservations: ReservationsTab, validation: ValidationTab, tarifs: TarifsTab, confiserie: ConfiserieTab, evenements: EvenementsTab, moderation: ModerationTab, utilisateurs: UsersTab }[current]
  return (
    <div className="flex min-h-screen pt-16">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 flex-col border-e border-white/10 p-4 md:flex">
        <div className="mb-4 px-3 font-mono text-[10px] uppercase tracking-[0.25em] text-ash">TMV · {user.role === 'admin' ? 'Direction' : 'Personnel'}</div>
        {allowed.map(([k, l]) => (
          <Link key={k} to={`/admin/${k}`} className={`rounded-lg px-3 py-2 text-sm ${current === k ? 'bg-white text-ink' : 'text-bone/70 hover:bg-white/5'}`}>{l}</Link>
        ))}
        <button onClick={logout} className="mt-auto px-3 text-start text-xs text-ash hover:text-white">Déconnexion</button>
      </aside>
      <div className="min-w-0 flex-1 p-5 md:p-10">
        <div className="mb-2 flex gap-2 overflow-x-auto md:hidden">
          {allowed.map(([k, l]) => <Link key={k} to={`/admin/${k}`} className={`shrink-0 rounded-full px-3 py-1.5 text-xs ${current === k ? 'bg-white text-ink' : 'border border-white/15'}`}>{l}</Link>)}
        </div>
        <div className="mb-8 flex items-end justify-between">
          <h1 className="font-display text-4xl font-black uppercase tracking-tight" style={{ fontVariationSettings: "'wdth' 80" }}>{TABS.find(([k]) => k === current)?.[1]}</h1>
          <span className="rounded-full border border-magenta/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-magenta">Démo · données locales</span>
        </div>
        <View />
      </div>
    </div>
  )
}
