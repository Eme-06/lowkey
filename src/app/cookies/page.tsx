import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Cookies', description: 'Uso de cookies y almacenamiento local en LowKey.' };

export default function CookiesPage() {
  return (
    <LegalPage title="Cookies" intro="Hoy LowKey no usa cookies de seguimiento ni de publicidad.">
      <h2>Almacenamiento local</h2>
      <p>
        Para recordar tu tema (oscuro o claro) y tu país usamos el almacenamiento local del navegador, que no se envía a ningún servidor. Puedes borrarlo en cualquier
        momento desde los ajustes de tu navegador.
      </p>
      <h2>Terceros</h2>
      <p>No hay analítica ni anuncios activos. Si se añaden, se indicará aquí cada proveedor y se pedirá tu consentimiento antes de activarlos.</p>
    </LegalPage>
  );
}
