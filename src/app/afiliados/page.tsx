import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Aviso de afiliados',
  description: 'Cómo se financia LowKey, qué enlaces pueden ser de afiliado y por qué eso no cambia los precios ni el orden.',
};

export default function AffiliatesPage() {
  return (
    <LegalPage
      title="Aviso de afiliados"
      intro="LowKey puede ganar una comisión cuando compras desde algunos enlaces. Aquí explicamos cuándo, cómo lo marcamos y qué no cambia."
    >
      <h2>Cómo se financia LowKey</h2>
      <p>
        Algunas tiendas tienen programas de afiliados: si entras a su tienda desde un enlace especial y compras, la tienda le paga una comisión a LowKey. Para ti el precio
        es el mismo; la comisión sale del margen de la tienda.
      </p>
      <h2>Estado actual</h2>
      <p>
        Hoy los enlaces de LowKey llevan directamente a la ficha oficial de la tienda y <b>no son de afiliado</b>. Si activamos programas de afiliación, esta página se
        actualizará con la lista de tiendas y la fecha.
      </p>
      <h2>Cómo reconocerlos</h2>
      <ul>
        <li>Junto al botón de compra aparece la leyenda “Enlace de afiliado” con un enlace a esta página.</li>
        <li>Técnicamente llevan el atributo <code>rel=&quot;sponsored&quot;</code>, que avisa a los buscadores de que el enlace es comercial.</li>
      </ul>
      <h2>Qué no cambia</h2>
      <ul>
        <li>El precio que ves es el de la tienda; no lo subimos para cobrar comisión.</li>
        <li>El orden de los resultados se decide por precio, descuento y requisitos, no por quién nos paga.</li>
        <li>Mostramos tiendas oficiales por separado de la reventa de claves, y esa reventa no aparece por ahora.</li>
        <li>Tus datos no se venden: ver la <a href="/privacidad/">política de privacidad</a>.</li>
      </ul>
      <h2>Programas</h2>
      <p>
        Cuando una tienda apruebe a LowKey, la anotaremos aquí. Las condiciones de cada programa (por ejemplo, avisar de la comisión y no alterar sus enlaces) las
        cumplimos al pie de la letra. Cómo calculamos y revisamos los precios está en <a href="/metodologia/">Cómo verificamos los precios</a>.
      </p>
    </LegalPage>
  );
}
