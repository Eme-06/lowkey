import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { RATES_AS_OF, RATES_SOURCE } from '@/content/catalog';
import { formatDay } from '@/lib/dates';

export const metadata: Metadata = {
  title: 'Cómo verificamos los precios',
  description: 'De dónde salen los precios, cuándo se revisan, cómo se calculan los descuentos y qué significa el símbolo ≈.',
};

export default function MethodologyPage() {
  const ratesDay = formatDay(`${RATES_AS_OF}T12:00:00-04:00`);
  return (
    <LegalPage
      title="Cómo verificamos los precios"
      intro="Cada precio que ves en LowKey viene de la ficha oficial de una tienda y lleva la fecha de su última revisión. Así lo hacemos."
      draft={false}
    >
      <h2>De dónde sale el precio</h2>
      <p>
        Hoy leemos el precio de la ficha oficial de cada juego en la tienda de Steam de Estados Unidos, en dólares (US$). Guardamos el importe en centavos enteros para
        evitar errores de redondeo. No usamos precios de reventa de claves ni de tiendas que no sean la oficial.
      </p>
      <h2>Cuándo se revisa</h2>
      <p>
        Cada oferta muestra cuándo se revisó (“Revisado hace…”). Por ahora la revisión es manual y puede tener horas de retraso: las ofertas cambian por país y por hora,
        así que el precio final siempre lo confirma la tienda antes de pagar. Cuando conectemos fuentes automáticas lo indicaremos aquí.
      </p>
      <h2>Vigencia y descuentos</h2>
      <ul>
        <li>Si la tienda solo muestra el día en que termina una oferta, asumimos el cierre habitual de las 10:00 (hora del Pacífico).</li>
        <li>Una oferta vencida se oculta automáticamente; no mostramos precios que ya no están vigentes.</li>
        <li>El porcentaje de descuento solo aparece si hay un precio anterior válido con el que compararlo, y lo comprobamos contra los dos importes.</li>
      </ul>
      <h2>Moneda y país</h2>
      <p>
        Todos empiezan en Estados Unidos y dólares; no detectamos tu ubicación. Si eliges otro país, el precio real sigue siendo el de dólares: lo que ves con el símbolo ≈
        es un <b>estimado</b> calculado con una tasa de cambio ({RATES_SOURCE}, del {ratesDay}), no el precio de la tienda en tu moneda. Solo mostramos el precio de tienda de
        otro país, sin el símbolo ≈, cuando lo hemos verificado.
      </p>
      <h2>Requisitos y “corre en tu PC”</h2>
      <p>
        Los requisitos son los que publica la tienda. La etiqueta “Probado por LowKey” solo se usa si de verdad lo probamos. Nuestro filtro por nivel de PC es una guía
        editorial y no garantiza FPS.
      </p>
      <h2>Imágenes</h2>
      <p>
        Las portadas vienen de la ficha oficial de cada juego y pertenecen a sus titulares. Las usamos para identificar el juego, con el permiso de quien administra LowKey.
        Si eres titular de derechos y quieres que cambiemos o retiremos una imagen, escríbenos desde <a href="/contacto/">Contacto</a>.
      </p>
      <h2>Qué hacemos si nos equivocamos</h2>
      <p>
        Cada ficha tiene el botón “Reportar precio o enlace vencido”. Corregimos el dato y actualizamos la fecha de revisión. También puedes escribirnos desde{' '}
        <a href="/contacto/">Contacto</a>.
      </p>
      <h2>Relación con la afiliación</h2>
      <p>
        Si algún enlace llegara a ser de afiliado, lo marcamos y no cambia el orden ni el precio que te mostramos. Detalles en el{' '}
        <a href="/afiliados/">aviso de afiliados</a>.
      </p>
    </LegalPage>
  );
}
