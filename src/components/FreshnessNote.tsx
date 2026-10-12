'use client';
// Aviso de frescura de los precios: en vivo, copia guardada o con ofertas sin verificar.
import { DATA_AS_OF, checkedLabel, formatDay } from '@/lib/dates';
import { isOfferStale } from '@/lib/games';
import { useApp } from './Providers';

export function FreshnessNote() {
  const { liveStatus, games, now } = useApp();
  const offers = games.flatMap((g) => g.offers);
  const newest = offers.reduce((t, o) => Math.max(t, Date.parse(o.checkedAt)), 0);
  const stale = offers.length > 0 && offers.some((o) => isOfferStale(o, now));

  // Primer pintado (y mientras responde la API): el mismo texto que genera el servidor.
  let text = `Precios verificados a mano el ${formatDay(DATA_AS_OF)}`;
  if (liveStatus === 'live' && newest) text = `Ofertas en vivo · precios revisados ${checkedLabel(new Date(newest).toISOString(), now)}`;
  else if (liveStatus === 'snapshot') text = `Mostrando la última copia guardada · verificada el ${formatDay(DATA_AS_OF)}`;

  return (
    <>
      <span className="eyebrow">{text}</span>
      {stale && (
        <span className="stale-flag" role="status">
          Algunos precios no se han verificado recientemente: confirma en la tienda antes de comprar.
        </span>
      )}
    </>
  );
}
