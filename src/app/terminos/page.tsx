import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Términos', description: 'Condiciones de uso de LowKey.' };

export default function TermsPage() {
  return (
    <LegalPage title="Términos de uso" intro="Condiciones básicas para usar LowKey.">
      <h2>Información orientativa</h2>
      <p>
        Los precios, descuentos, fechas y requisitos se verifican a mano y pueden cambiar por país y por hora. El precio final y las condiciones de cada promoción los
        confirma siempre la tienda oficial.
      </p>
      <h2>Compras y enlaces</h2>
      <p>
        LowKey no vende juegos ni claves: los enlaces llevan a tiendas oficiales o a distribuidores autorizados. Cualquier compra se rige por los términos de la tienda.
        Si en el futuro hay enlaces de afiliación, se indicarán claramente y no cambiarán el orden editorial.
      </p>
      <h2>Contenido</h2>
      <p>Los nombres y marcas pertenecen a sus titulares y se usan solo para identificar productos. Las portadas del prototipo son ilustraciones de ejemplo.</p>
    </LegalPage>
  );
}
