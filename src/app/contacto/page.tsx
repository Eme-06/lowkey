import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Contacto', description: 'Cómo contactar a LowKey y reportar un precio o enlace vencido.' };

export default function ContactPage() {
  return (
    <LegalPage title="Contacto" intro="Escríbenos para reportar un precio o enlace vencido, corregir un dato o hacernos una sugerencia.">
      <h2>Reportar un precio o enlace vencido</h2>
      <p>
        Indícanos el juego, la tienda y el país. Las ofertas más clicadas se revisan a diario durante el piloto y buscamos resolver cada reporte en 24 horas.
      </p>
      <h2>Correo</h2>
      <p>Correo de contacto: pendiente de definir antes de publicar (en el prototipo no hay un buzón real).</p>
      <h2>Qué no puedes pedirnos</h2>
      <p>No vendemos claves ni damos soporte técnico de los juegos: para eso, acude a la tienda oficial o al estudio.</p>
    </LegalPage>
  );
}
