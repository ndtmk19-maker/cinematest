import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Kicker, Link, Reveal, SourceTag } from '../components/ui'
import { CINEMA, SRC } from '../data/seed'
import { useI18n } from '../lib/i18n'
import { useDB } from '../lib/store'
import { setStageMovie, stage } from '../three/stage'
import { dzd } from '../lib/format'

const Auditorium = lazy(() => import('../three/Auditorium'))

const CHAPTERS = [
  { k: '01', title: 'L’arrivée', sub: 'Dernier étage, Garden City', body: 'On monte au dernier étage du centre commercial. Le néon rouge « CINEMA » s’allume au-dessus des portes vitrées, l’écran géant annonce la séance du soir.', img: '/tmv/entrance-ninho.jpg', tag: 'Photo officielle TMV', tone: 'official' as const },
  { k: '02', title: 'Le hall', sub: 'Affiches, écrans, comptoir', body: 'Dans le hall, les écrans LED diffusent les séances, les affiches et le QR code Instagram de TMV. On retire ses billets au comptoir.', img: '/tmv/lobby-screen-dune.jpg', tag: 'Photo officielle TMV', tone: 'official' as const },
  { k: '03', title: 'La salle', sub: '3 salles aux normes internationales', body: 'Sièges ergonomiques réalisés sur mesure, projection laser en qualité 2K et son Dolby 7.1 : le rideau s’ouvre, les lumières s’éteignent.', img: '/tmv/auditorium-illustration.jpg', tag: 'Illustration — non contractuelle', tone: 'illustration' as const },
]

const TECH = [
  { n: 'Laser', t: 'Projection laser · 2K', d: 'Une source laser donne une image plus lumineuse, des noirs plus profonds et des couleurs stables du début à la fin de la séance.' },
  { n: '7.1', t: 'Dolby Surround 7.1', d: 'Huit canaux répartis autour de la salle : les voix au centre, les effets qui passent derrière vous, les basses qui se ressentent.' },
  { n: '3', t: 'Trois salles', d: 'Trois salles équipées aux normes internationales, pour une programmation large : blockbusters, animation, cinéma d’auteur, VOSTFR et VOSTAR.' },
  { n: 'Ergo', t: 'Confort sur mesure', d: '« Un confort d’assise exceptionnel ergonomique réalisé sur mesure » — selon le site officiel de TMV.' },
]

const FAQ = [
  ['Quel est le prix d’une place ?', 'Le programme officiel du 14 au 17 décembre affiche un tarif unique de 900 DA par séance.'],
  ['Que signifient VOSTFR et VOSTAR ?', 'Version originale sous-titrée en français (VOSTFR) ou en arabe (VOSTAR). Les autres séances sont indiquées « version n.c. » faute de précision sur le programme.'],
  ['Où se trouve TMV Cinemas ?', 'Au dernier étage du centre commercial Garden City, à Alger. Itinéraire via Google Maps depuis la page « Venir ».'],
  ['Comment contacter le cinéma ?', `Par téléphone au ${CINEMA.phone}, ou via les messageries Instagram et Facebook officielles de TMV.`],
  ['Puis-je réserver en ligne ?', 'Ce site présente une billetterie de démonstration prête à être reliée au système de TMV. En attendant, les billets s’achètent au comptoir du cinéma.'],
]

function Tour() {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))), { threshold: 0.6 })
    refs.current.forEach((r) => r && io.observe(r))
    return () => io.disconnect()
  }, [])
  return (
    <section className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        {CHAPTERS.map((c, i) => (
          <div key={c.k} className="absolute inset-0 transition-all duration-[1400ms]" style={{ opacity: active === i ? 1 : 0, transform: active === i ? 'scale(1)' : 'scale(1.08)', filter: active === i ? 'blur(0)' : 'blur(8px)' }}>
            <img src={c.img} alt={c.title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent rtl:bg-gradient-to-l" />
            <div className="absolute end-5 top-24 md:end-10">
              <SourceTag label={c.tag} tone={c.tone} />
            </div>
          </div>
        ))}
        <div className="absolute bottom-10 end-5 flex gap-2 md:end-10">
          {CHAPTERS.map((c, i) => (
            <span key={c.k} className={`h-1 rounded-full transition-all duration-700 ${active === i ? 'w-14 bg-white' : 'w-5 bg-white/30'}`} />
          ))}
        </div>
      </div>
      <div className="relative -mt-[100vh]">
        {CHAPTERS.map((c, i) => (
          <div key={c.k} ref={(el) => void (refs.current[i] = el)} data-i={i} className="flex h-screen items-center px-5 md:px-10">
            <div className="max-w-xl">
              <div className="font-mono text-sm text-marquee">{c.k}</div>
              <h2 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight md:text-8xl" style={{ fontVariationSettings: "'wdth' 72" }}>
                {c.title}
              </h2>
              <div className="mt-3 font-serif text-2xl italic text-white/70">{c.sub}</div>
              <p className="mt-6 text-lg leading-relaxed text-white/80">{c.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Experience() {
  const { tx, lang } = useI18n()
  const snacks = useDB((d) => d.snacks)
  const [lights, setLights] = useState(true)
  useEffect(() => {
    setStageMovie(null)
    stage.curtain = 1
    stage.seat = { row: 6, col: 9 }
    return () => void (stage.seat = null)
  }, [])
  useEffect(() => void (stage.lights = lights ? 0.9 : 0.05), [lights])
  return (
    <div>
      <section className="relative flex min-h-[80vh] flex-col justify-end overflow-hidden px-5 pb-16 pt-40 md:px-10">
        <div className="streaks absolute inset-0 opacity-50" />
        <div className="relative">
          <Kicker>L’expérience TMV</Kicker>
          <h1 className="mt-4 max-w-[12ch] font-display text-[15vw] font-black uppercase leading-[0.8] tracking-[-0.04em] md:text-[9vw]" style={{ fontVariationSettings: "'wdth' 80" }}>
            Le premier complexe de la capitale
          </h1>
          <p className="mt-8 max-w-2xl font-serif text-2xl leading-snug text-white/80">« {CINEMA.officialQuote} »</p>
          <div className="mt-4">
            <SourceTag href={SRC.site} label="Texte officiel · tmvcinemas.com" />
          </div>
        </div>
      </section>

      <Tour />

      <section className="mx-auto max-w-[1600px] px-5 py-24 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Kicker>Salle virtuelle</Kicker>
            <h2 className="mt-2 font-serif text-5xl italic md:text-6xl">Asseyez-vous. Les lumières baissent.</h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setLights(!lights)} className="rounded-full border border-white/25 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] hover:bg-white hover:text-ink">
              {lights ? 'Éteindre la salle' : 'Rallumer'}
            </button>
            <SourceTag label="Reconstruction 3D illustrative" tone="illustration" />
          </div>
        </div>
        <div className="relative mt-8 aspect-[16/8] overflow-hidden rounded-2xl border border-white/10">
          <Suspense fallback={<div className="h-full w-full bg-black" />}>
            <Auditorium mode="seat" className="!absolute inset-0" onPick={(id) => (stage.seat = { row: id.charCodeAt(0) - 65, col: Number(id.slice(1)) })} />
          </Suspense>
          <div className="pointer-events-none absolute bottom-4 start-4 rounded bg-black/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em]">Cliquez un siège pour changer de point de vue</div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-16 md:px-10">
        <Kicker>Technologies</Kicker>
        <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-4">
          {TECH.map((x, i) => (
            <Reveal key={x.t} delay={i * 0.08} className="group bg-ink p-8 transition hover:bg-ink-3">
              <div className="font-display text-7xl font-black leading-none tracking-tight text-transparent transition group-hover:text-magenta" style={{ WebkitTextStroke: '1.5px #f2eee8', fontVariationSettings: "'wdth' 75" }}>
                {x.n}
              </div>
              <div className="mt-6 font-semibold">{x.t}</div>
              <p className="mt-3 text-sm leading-relaxed text-bone/65">{x.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-24 md:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <Kicker>Confiserie</Kicker>
            <h2 className="mt-2 font-serif text-5xl italic">Popcorn, boissons & combos</h2>
            <p className="mt-4 text-sm text-bone/60">Pré-commandez avec votre billet et récupérez au comptoir.</p>
            <div className="mt-4">
              <SourceTag label="Produits & prix de démonstration — carte officielle à importer" tone="demo" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {snacks.map((s) => (
              <div key={s.id} className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 p-4">
                <div className="absolute -bottom-10 -end-10 h-40 w-40 rounded-full bg-gradient-to-br from-crimson via-magenta to-violet opacity-30 blur-2xl transition duration-700 group-hover:scale-150 group-hover:opacity-60" />
                <div className="relative flex h-full flex-col justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">{s.kind}</span>
                  <div>
                    <div className="font-semibold leading-tight">{tx(s.name)}</div>
                    <div className="mt-1 font-mono text-marquee">{dzd(s.price, lang)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-16 md:px-10">
        <Kicker>Questions fréquentes</Kicker>
        <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold">
                {q}
                <span className="font-mono text-xl transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-bone/70">{a}</p>
            </details>
          ))}
        </div>
        <div className="mt-10">
          <Link to="/infos" className="font-display text-2xl font-bold uppercase underline decoration-magenta decoration-2 underline-offset-8">
            Préparer sa venue →
          </Link>
        </div>
      </section>
    </div>
  )
}
