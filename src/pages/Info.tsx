import { Kicker, SourceTag } from '../components/ui'
import { CINEMA, PROGRAM_META, SRC } from '../data/seed'
import { useI18n } from '../lib/i18n'
import { useDB } from '../lib/store'

export default function Info() {
  const { tx } = useI18n()
  const shows = useDB((d) => d.showtimes.filter((s) => s.published))
  const times = shows.map((s) => s.time).sort()
  return (
    <div className="mx-auto max-w-[1600px] px-5 pt-32 md:px-10">
      <Kicker>Venir à TMV</Kicker>
      <h1 className="mt-4 font-display text-[14vw] font-black uppercase leading-[0.8] tracking-[-0.04em] md:text-[8vw]" style={{ fontVariationSettings: "'wdth' 75" }}>
        Garden City,
        <br />
        <span className="font-serif font-normal normal-case italic tracking-normal">dernier étage.</span>
      </h1>
      <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl border border-white/10">
          <iframe title="Carte — TMV Cinemas Garden City" src={SRC.mapsEmbed} className="h-[60vh] w-full grayscale invert-[0.92] hue-rotate-180" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <a href={SRC.maps} target="_blank" rel="noreferrer" className="absolute bottom-4 start-4 rounded-full bg-magenta px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-white hover:text-ink">
            Itinéraire Google Maps ↗
          </a>
        </div>
        <div className="space-y-8">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Adresse</div>
            <div className="mt-2 text-2xl">{tx(CINEMA.location)}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Téléphone</div>
            <a href={`tel:${CINEMA.phoneIntl}`} className="mt-2 block font-display text-4xl font-black text-marquee">
              {CINEMA.phone}
            </a>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Séances</div>
            <div className="mt-2 text-lg">{times.length ? `Première séance ${times[0].replace(':', 'h')} — dernière séance ${times[times.length - 1].replace(':', 'h')}` : 'Programme non publié'}</div>
            <div className="mt-1 text-xs text-ash">D’après le programme officiel ({PROGRAM_META.label.toLowerCase()}). Horaires d’ouverture du centre commercial : à confirmer auprès de Garden City.</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">S’y rendre</div>
            <ul className="mt-2 space-y-1 text-bone/80">
              <li>En voiture ou en VTC : guidage direct via Google Maps.</li>
              <li>Une fois au centre commercial : montez au dernier étage, suivez le néon « CINEMA ».</li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <SourceTag href={SRC.site} label="Adresse & téléphone · site officiel" />
            <SourceTag href={SRC.maps} label="Localisation · Google Maps" tone="external" />
          </div>
          <div className="flex gap-4 pt-4 text-sm">
            {[['Instagram', SRC.ig], ['Facebook', SRC.fb], ['TikTok', SRC.tiktok]].map(([l, h]) => (
              <a key={l} href={h} target="_blank" rel="noreferrer" className="underline decoration-white/30 underline-offset-4 hover:decoration-magenta">
                {l} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-16 grid grid-cols-1 gap-3 md:grid-cols-2">
        <figure>
          <img src="/tmv/entrance-ninho.jpg" alt="Entrée de TMV Cinemas avec le néon CINEMA" className="aspect-[4/3] w-full rounded-sm object-cover" />
          <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">L’entrée de TMV Cinemas · photo officielle</figcaption>
        </figure>
        <figure>
          <img src="/tmv/lobby-screen-dune.jpg" alt="Écran du hall TMV Garden City" className="aspect-[4/3] w-full rounded-sm object-cover" />
          <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">L’écran du hall · photo officielle</figcaption>
        </figure>
      </div>
    </div>
  )
}
