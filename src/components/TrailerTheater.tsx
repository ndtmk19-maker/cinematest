import { useEffect, useState } from 'react'
import type { Movie } from '../data/types'
import { stopProjector, swish } from '../lib/audio'
import { useI18n } from '../lib/i18n'
import { ytThumb } from '../lib/format'
import { useDB } from '../lib/store'

/**
 * Trailer viewing as a ritual: house lights dim, curtains part, then the official trailer plays.
 * "Mode salle" places the viewer in a row of TMV red seats facing the screen.
 */
export default function TrailerTheater({ movie, onClose }: { movie: Movie; onClose: () => void }) {
  const { lang, t } = useI18n()
  const [m, setM] = useState(movie)
  const [phase, setPhase] = useState<'dim' | 'curtain' | 'play'>('dim')
  const [hall, setHall] = useState(true)
  const related = useDB((d) => d.movies.filter((x) => x.trailer && x.id !== m.id).slice(0, 6))

  useEffect(() => {
    stopProjector()
    setPhase('dim')
    const a = setTimeout(() => (setPhase('curtain'), swish(1.2)), 700)
    const b = setTimeout(() => setPhase('play'), 1900)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      clearTimeout(a)
      clearTimeout(b)
      removeEventListener('keydown', k)
      document.documentElement.style.overflow = ''
    }
  }, [m.id])

  // YouTube error 153 = embed without referrer/origin: pass origin explicitly and send a referrer.
  const origin = encodeURIComponent(location.origin)
  const src = `https://www.youtube.com/embed/${m.trailer}?autoplay=1&playsinline=1&rel=0&modestbranding=1&cc_load_policy=1&cc_lang_pref=${lang}&hl=${lang}&enablejsapi=1&origin=${origin}&widget_referrer=${origin}`

  return (
    <div className="fixed inset-0 z-[150] flex flex-col bg-black text-white" style={{ animation: 'fadeIn .6s both' }}>
      <style>{`@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }`}</style>
      <div className="flex items-center justify-between gap-3 px-5 py-4 md:px-10">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">{t('trailer')} · Salle TMV</div>
          <div className="truncate font-display text-lg font-bold max-md:text-base">{m.title}</div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => setHall(!hall)} className={`whitespace-nowrap rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] max-md:px-3 max-md:tracking-[0.12em] ${hall ? 'border-marquee text-marquee' : 'border-white/25 text-white/70'}`}>
            Mode salle {hall ? 'on' : 'off'}
          </button>
          <button onClick={onClose} className="whitespace-nowrap rounded-full border border-white/25 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-white hover:text-ink max-md:px-3 max-md:tracking-[0.12em]">
            Fermer<span className="max-md:hidden"> · Esc</span>
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-start justify-center overflow-hidden px-4 pt-2 max-md:items-center max-md:px-0 transition-[padding] duration-1000" style={{ perspective: hall ? '1400px' : undefined, paddingBottom: hall ? '17vh' : '1rem' }}>
        {/* screen spill light onto the "room" */}
        <div className="pointer-events-none absolute inset-0 transition-opacity duration-1000" style={{ opacity: phase === 'play' ? 0.5 : 0, background: `radial-gradient(60% 50% at 50% 45%, ${m.palette.glow}33, transparent 70%)` }} />
        <div className="relative aspect-video max-h-full overflow-hidden transition-all duration-1000" style={{ width: hall ? 'min(100%, 1280px, calc((100svh - 17vh - 220px) * 16 / 9))' : 'min(100%, 1280px, calc((100svh - 220px) * 16 / 9))', transform: hall ? 'rotateX(3deg)' : 'none' }}>
          <div className="absolute inset-0 overflow-hidden bg-black shadow-[0_0_120px_rgba(255,255,255,0.08)]">
            {phase === 'play' ? (
              <iframe
                className="h-full w-full"
                src={src}
                title={`${m.title} — bande-annonce`}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
              />
            ) : (
              <img src={ytThumb(m.trailer!)} alt="" className="h-full w-full object-cover opacity-40" />
            )}
          </div>
          {/* velvet curtains */}
          {(['left', 'right'] as const).map((s) => (
            <div
              key={s}
              className="absolute top-[-6%] h-[112%] w-[52%] transition-transform duration-[1200ms] ease-[cubic-bezier(.7,0,.2,1)]"
              style={{
                [s]: '-1%',
                background: 'repeating-linear-gradient(90deg, #4a0612 0 18px, #7a0b1f 30px, #4a0612 46px)',
                boxShadow: 'inset 0 -60px 80px rgba(0,0,0,.6)',
                transform: phase === 'dim' ? 'none' : `translateX(${s === 'left' ? '-104%' : '104%'})`,
              }}
            />
          ))}
        </div>
        <a href={`https://www.youtube.com/watch?v=${m.trailer}`} target="_blank" rel="noreferrer" className="absolute end-5 top-1 z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50 hover:text-white md:end-10">
          Ouvrir sur YouTube ↗
        </a>
        {hall && (
          <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[17vh] w-full" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" aria-hidden>
            {Array.from({ length: 2 }, (_, r) =>
              Array.from({ length: 14 + r * 2 }, (_, i) => {
                const n = 14 + r * 2
                const w = 1200 / n
                const y = 70 + r * 70
                return <path key={r + '-' + i} d={`M${i * w + 6},${y + 80} v-${50 + r * 10} q0,-22 ${w / 2 - 6},-22 q${w / 2 - 6},0 ${w / 2 - 6},22 v${50 + r * 10} z`} fill={r ? '#0d0306' : '#1d050b'} />
              }),
            )}
          </svg>
        )}
      </div>

      <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-5 md:px-10">
        {related.map((r) => (
          <button key={r.id} onClick={() => setM(r)} className="group relative w-44 shrink-0 overflow-hidden rounded-md text-start">
            <img src={ytThumb(r.trailer!, 'hq')} alt="" className="aspect-video w-full object-cover opacity-60 transition group-hover:opacity-100" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black p-2 text-[11px] font-semibold">{r.title}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
