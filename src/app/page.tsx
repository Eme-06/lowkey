import Link from 'next/link';
import { GuideCard } from '@/components/GuideCard';
import { HeroBanner } from '@/components/HeroBanner';
import { HomeSections } from '@/components/HomeSections';
import { Icon, type IconName } from '@/components/Icon';
import { GUIDES } from '@/content/guides';

const TRUST: Array<{ icon: IconName; title: string; text: string }> = [
  { icon: 'shield', title: 'Fuente y fecha siempre visibles', text: 'Cada precio muestra de dónde viene y cuándo lo revisamos. Si no se puede verificar, lo retiramos.' },
  { icon: 'globe', title: 'Región y moneda claras', text: 'Te avisamos cuando el precio final puede cambiar en tu tienda o en tu país.' },
  { icon: 'chip', title: 'Publicado no es probado', text: 'Separamos los requisitos oficiales de las pruebas propias, con el equipo y los ajustes usados.' },
];

export default function HomePage() {
  return (
    <main>
      <HeroBanner />
      <HomeSections />

      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Por qué puedes confiar en cada ficha</h2>
              <p>Sin claves, sin descargas propias: siempre te llevamos a la tienda oficial.</p>
            </div>
          </div>
          <div className="trust">
            {TRUST.map((t) => (
              <div key={t.title}>
                <div className="ib">
                  <Icon name={t.icon} size={22} />
                </div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="guias">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Guías para empezar</h2>
              <p>Guías generales y guías de juegos concretos, sin tecnicismos.</p>
            </div>
            <div className="sec-actions">
              <Link prefetch={false} className="see-all" href="/guias/">
                Ver todo <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>
          <div className="guides">
            {GUIDES.slice(0, 3).map((g) => (
              <GuideCard key={g.slug} guide={g} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
