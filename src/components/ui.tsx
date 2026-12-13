import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Movie } from '../data/types'
import { useI18n } from '../lib/i18n'
import { go } from '../lib/router'
import { ytThumb } from '../lib/format'

export function Wordmark({ className = '', sub = true }: { className?: string; sub?: boolean }) {
  return (
    <span className={'inline-flex flex-col items-center leading-none select-none ' + className}>
      <span className="font-display font-black tracking-[-0.04em]" style={{ fontVariationSettings: "'wdth' 112" }}>
        TMV
      </span>
      {sub && <span className="mt-[0.12em] text-[0.22em] font-semibold tracking-[0.62em] ps-[0.62em]">CINEMAS</span>}
    </span>
  )
}

export function Link({ to, className, children, onClick }: { to: string; className?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <a
      href={'#' + to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey) return
        e.preventDefault()
        onClick?.()
        go(to)
      }}
    >
      {children}
    </a>
  )
}

export function Btn({ children, onClick, variant = 'solid', className = '', type = 'button', disabled }: { children: ReactNode; onClick?: () => void; variant?: 'solid' | 'ghost' | 'marquee'; className?: string; type?: 'button' | 'submit'; disabled?: boolean }) {
  const base = 'group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] transition disabled:opacity-35 disabled:pointer-events-none'
  const v = {
    solid: 'bg-magenta text-white hover:bg-white hover:text-ink',
    ghost: 'border border-white/25 text-bone hover:border-white hover:bg-white/5',
    marquee: 'bg-marquee text-ink hover:bg-white',
  }[variant]
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${v} ${className}`}>
      {children}
    </button>
  )
}

export function Kicker({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={'font-mono text-[11px] uppercase tracking-[0.28em] text-ash ' + className}>{children}</div>
}

export function SourceTag({ href, label, tone = 'official' }: { href?: string; label: string; tone?: 'official' | 'illustration' | 'demo' | 'external' }) {
  const c = { official: 'text-marquee border-marquee/40', illustration: 'text-violet-300 border-violet-300/40', demo: 'text-magenta border-magenta/50', external: 'text-sky-300 border-sky-300/40' }[tone]
  const inner = <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] ${c}`}>● {label}</span>
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className="hover:opacity-80">
      {inner}
    </a>
  ) : (
    inner
  )
}

export function DemoBanner() {
  const { t } = useI18n()
  return (
    <div className="flex items-center gap-3 rounded-xl border border-magenta/40 bg-magenta/10 px-4 py-3 text-xs leading-relaxed text-bone/85">
      <span className="font-mono uppercase tracking-[0.2em] text-magenta">{t('demo')}</span>
      <span>Aucune transaction réelle, aucun siège réellement bloqué : la billetterie TMV, le paiement CIB/Edahabia (SATIM) et les plans de salle officiels sont prêts à être connectés.</span>
    </div>
  )
}

/** Typographic one-sheet in the film's own palette, using the official trailer still when available. */
export function Poster({ m, className = '', still = true, size = 'md', eager = false }: { m: Movie; className?: string; still?: boolean; size?: 'sm' | 'md' | 'lg'; eager?: boolean }) {
  const [ok, setOk] = useState(true)
  const [posterOk, setPosterOk] = useState(true)
  const title = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-5xl' : 'text-2xl'
  if (m.poster && posterOk)
    return (
      <div className={'relative aspect-[2/3] overflow-hidden ' + className} style={{ background: m.palette.bg }}>
        {/* Stylized palette/title base visible immediately while the poster image decodes */}
        <div className="absolute inset-0 flex flex-col justify-end p-4" style={{ background: `radial-gradient(120% 80% at 50% 0%, ${m.palette.accent}22, transparent 60%)` }}>
          <div className={`font-display font-black uppercase leading-[0.9] tracking-tight text-white/80 ${title}`} style={{ fontVariationSettings: "'wdth' 80" }}>
            {m.title}
          </div>
          <div className="mt-3 h-[3px] w-10" style={{ background: m.palette.accent }} />
        </div>
        <img
          src={m.poster}
          onError={() => setPosterOk(false)}
          alt={`Affiche officielle — ${m.title}`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
      </div>
    )
  return (
    <div className={'relative aspect-[2/3] overflow-hidden ' + className} style={{ background: m.palette.bg }}>
      {still && m.trailer && ok && (
        <img src={ytThumb(m.trailer, 'hq')} onError={() => setOk(false)} alt="" className="absolute inset-0 h-full w-full scale-[1.9] object-cover opacity-70 transition duration-700 group-hover:scale-[2.05]" style={{ objectPosition: '50% 45%' }} />
      )}
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 30%, ${m.palette.bg} 92%), radial-gradient(120% 80% at 50% 0%, ${m.palette.accent}22, transparent 60%)` }} />
      <div className="absolute inset-x-0 top-0 flex justify-between p-3 font-mono text-[9px] uppercase tracking-[0.2em] text-white/60">
        <span>TMV · Garden City</span>
        <span>{m.release?.slice(0, 4) ?? '2026'}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4">
        <div className={`font-display font-black uppercase leading-[0.9] tracking-tight text-white ${title}`} style={{ fontVariationSettings: "'wdth' 80", textShadow: `0 0 40px ${m.palette.accent}55` }}>
          {m.title}
        </div>
        {m.director && size !== 'sm' && <div className="mt-2 font-serif text-sm italic text-white/70">un film de {m.director}</div>}
        <div className="mt-3 h-[3px] w-10" style={{ background: m.palette.accent }} />
      </div>
    </div>
  )
}

export function SplitTitle({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={'block ' + className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        // Each word is masked on its own (with room for accents) so lines wrap instead of overflowing.
        <span key={i} aria-hidden className="me-[0.22em] inline-block overflow-hidden pb-[0.06em] pt-[0.16em] align-bottom">
          <span className="inline-block" style={{ animation: `rise 1s cubic-bezier(0.2,0.8,0.1,1) ${delay + i * 0.07}s both` }}>
            {w}
          </span>
        </span>
      ))}
    </span>
  )
}

/** Reveal on enter (IntersectionObserver), a soft "rack focus" from blur to sharp. */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.08, rootMargin: '80px' })
    ref.current && io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={className}
      style={{ transition: `opacity .45s ${delay}s, filter .5s ${delay}s, transform .55s cubic-bezier(.2,.8,.1,1) ${delay}s`, opacity: on ? 1 : 0, filter: on ? 'blur(0)' : 'blur(4px)', transform: on ? 'none' : 'translateY(18px)' }}
    >
      {children}
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.22em] text-ash">{label}</span>
      {children}
    </label>
  )
}
export const inputCls = 'w-full rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-bone outline-none transition placeholder:text-white/30 focus:border-magenta'
