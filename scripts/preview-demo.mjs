// Vista previa local con datos de ejemplo: sirve el sitio compilado (carpeta out/) y simula /api/history y /api/lows.
// Sirve para ver el historial de precios sin Supabase ni Cloudflare. Los datos son INVENTADOS: no son precios reales.
// Uso: npm run build && node scripts/preview-demo.mjs [carpeta=out] [puerto=5175]
// /api/offers no se simula: la web usa su copia estática de ofertas.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const OUT = resolve(process.argv[2] ?? 'out');
const PORT = Number(process.argv[3] ?? 5175);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.woff2': 'font/woff2' };

// Días desde hoy hacia atrás: así el gráfico siempre queda reciente.
const day = (daysAgo) => new Date(Date.now() - daysAgo * 86_400_000).toISOString();

// [hace cuántos días, precio en centavos]
const HISTORY = {
  celeste: [[14, 1999], [10, 1299], [6, 1999], [3, 499]],
  terraria: [[14, 999], [8, 499], [4, 549]],
  'vampire-survivors': [[14, 499]], // nunca cambió: no debe presumir de mínimo
};
const points = (slug) => (HISTORY[slug] ?? []).map(([d, c]) => ({ store: 'steam', priceCents: c, oldPriceCents: c < 1999 ? 1999 : null, at: day(d) }));
const lows = Object.entries(HISTORY).map(([game, list]) => {
  const prices = list.map(([, c]) => c);
  const low = Math.min(...prices);
  const lowAgo = Math.min(...list.filter(([, c]) => c === low).map(([d]) => d)); // la más reciente
  return { game, store: 'steam', lowCents: low, lowAt: day(lowAgo), highCents: Math.max(...prices), trackedSince: day(14) };
});

const json = (res, body, status = 200) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
};

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === '/api/history') {
    const game = url.searchParams.get('game') ?? '';
    return json(res, { generatedAt: new Date().toISOString(), game, region: 'US', points: points(game) });
  }
  if (url.pathname === '/api/lows') return json(res, { generatedAt: new Date().toISOString(), region: 'US', lows });
  if (url.pathname.startsWith('/api/')) return json(res, { error: 'no simulado en la vista previa' }, 503);

  let file = join(OUT, normalize(decodeURIComponent(url.pathname)));
  if (!file.startsWith(OUT)) {
    res.writeHead(403).end();
    return;
  }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
  } catch {
    file = join(file, 'index.html');
  }
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('404');
  }
}).listen(PORT, () => console.log(`Vista previa con datos de ejemplo en http://localhost:${PORT}`));
