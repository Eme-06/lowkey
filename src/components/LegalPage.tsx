import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from './Icon';

/** Página de texto simple (sobre, contacto, privacidad, cookies, términos). */
export function LegalPage({ title, intro, draft = true, children }: { title: string; intro: string; draft?: boolean; children: ReactNode }) {
  return (
    <main className="container">
      <div className="crumbs">
        <Link prefetch={false} href="/">Inicio</Link>
        <span>/</span>
        <b>{title}</b>
      </div>
      <article className="article" style={{ paddingBottom: 56 }}>
        <h1>{title}</h1>
        <p className="a-lead">{intro}</p>
        {draft && (
          <div className="note" style={{ marginTop: 0, marginBottom: 20 }}>
            <Icon name="info" size={18} />
            <span>
              <b>Borrador pendiente de revisión</b>
              Este texto es una base de trabajo del prototipo. Antes de publicar el sitio debe revisarse con asesoría legal y adaptarse a la normativa de los países atendidos.
            </span>
          </div>
        )}
        <div className="a-body">{children}</div>
      </article>
    </main>
  );
}
