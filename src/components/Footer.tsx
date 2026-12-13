import { CINEMA, SRC } from '../data/seed'
import { useI18n } from '../lib/i18n'
import { Link, Wordmark } from './ui'

export default function Footer() {
  const { t, tx } = useI18n()
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-white/10 bg-ink">
      <div className="streaks absolute inset-0 opacity-30" />
      <div className="relative mx-auto max-w-[1600px] px-5 pb-10 pt-20 md:px-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="font-serif text-5xl italic leading-none md:text-6xl">{t('footer_line')}</div>
            <p className="mt-6 max-w-sm text-sm text-bone/60">{tx(CINEMA.location)}</p>
            <a href={`tel:${CINEMA.phoneIntl}`} className="mt-2 block font-mono text-lg text-marquee">
              {CINEMA.phone}
            </a>
          </div>
          <div className="space-y-2 text-sm">
            <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-ash">Cinéma</div>
            {[['/programme', t('nav_program')], ['/films', t('nav_films')], ['/experience', t('nav_experience')], ['/evenements', t('nav_events')], ['/infos', t('nav_info')]].map(([to, l]) => (
              <Link key={to} to={to} className="block text-bone/70 hover:text-white">
                {l}
              </Link>
            ))}
          </div>
          <div className="space-y-2 text-sm">
            <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-ash">TMV officiel</div>
            {[['Instagram', SRC.ig], ['Facebook', SRC.fb], ['TikTok', SRC.tiktok], ['Google Maps', SRC.maps], ['tmvcinemas.com', SRC.site]].map(([l, h]) => (
              <a key={l} href={h} target="_blank" rel="noreferrer" className="block text-bone/70 hover:text-white">
                {l} ↗
              </a>
            ))}
          </div>
          <div className="space-y-2 text-sm">
            <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-ash">Espace</div>
            <Link to="/compte" className="block text-bone/70 hover:text-white">{t('nav_account')}</Link>
            <Link to="/communaute" className="block text-bone/70 hover:text-white">{t('nav_community')}</Link>
            <Link to="/admin" className="block text-bone/70 hover:text-white">Administration TMV</Link>
          </div>
        </div>
        <div className="mt-24 flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-8 md:flex-row md:items-end">
          <Wordmark className="text-[22vw] leading-none text-white/[0.06] md:text-[15vw]" />
          <p className="max-w-md font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-ash">
            Programme et informations : sources officielles TMV (site, Facebook). Métadonnées films : Wikipédia / bandes-annonces officielles YouTube. Réservations : environnement de démonstration. Reconstructions 3D illustratives.
          </p>
        </div>
      </div>
    </footer>
  )
}
