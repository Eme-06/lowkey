import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Privacidad', description: 'Qué datos usa LowKey y cómo los protege.' };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacidad" intro="Recolectamos lo mínimo. Esta página explica qué datos usa LowKey y para qué.">
      <h2>Qué guardamos</h2>
      <p>
        LowKey no tiene cuentas ni pide correo. Guardamos en tu navegador (almacenamiento local) solo dos preferencias: el tema de color (oscuro o claro) y el país o
        moneda elegidos. No salen de tu dispositivo.
      </p>
      <h2>Qué no hacemos</h2>
      <ul>
        <li>No creamos perfiles ni recolectamos datos de menores.</li>
        <li>No activamos anuncios ni píxeles de publicidad.</li>
        <li>No pedimos datos personales para mostrar precios.</li>
      </ul>
      <h2>Más adelante</h2>
      <p>
        Si activamos analítica, un boletín, afiliación o anuncios, actualizaremos esta página (responsable, finalidades, retención, proveedores y derechos) y pediremos
        consentimiento antes de usar cualquier dato personal. Se revisará también la normativa dominicana de protección de datos (Ley 172-13) y la de los países atendidos.
      </p>
    </LegalPage>
  );
}
