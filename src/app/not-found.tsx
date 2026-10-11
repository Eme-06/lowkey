import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="container" style={{ padding: '72px 0 96px', textAlign: 'center' }}>
      <h1 style={{ fontSize: 44, letterSpacing: -1.2, fontWeight: 800 }}>No encontramos esa página</h1>
      <p className="muted" style={{ margin: '14px auto 28px', maxWidth: 520 }}>
        Puede que el enlace haya cambiado o que la oferta ya no esté disponible. Prueba con las ofertas o los juegos gratis.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link prefetch={false} className="btn btn-primary" href="/ofertas/">
          Ver ofertas
        </Link>
        <Link prefetch={false} className="btn btn-outline" href="/gratis/">
          Ver juegos gratis
        </Link>
      </div>
    </main>
  );
}
