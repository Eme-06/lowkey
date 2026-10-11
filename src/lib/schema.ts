// Reglas de validación del catálogo (ver tests en __tests__/schema.test.ts).
import { z } from 'zod';
import type { Game } from './types';

const isoDate = z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'fecha ISO inválida');
const httpsUrl = z.url().refine((u) => u.startsWith('https://'), 'el enlace debe ser HTTPS');
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'color hexadecimal inválido');
const cents = (n: number) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;

const requirementSchema = z.object({
  os: z.string().min(1),
  cpu: z.string().min(1),
  ram: z.string().min(1),
  gpu: z.string().min(1),
  disk: z.string().min(1),
});

export const offerSchema = z
  .object({
    store: z.enum(['steam', 'gog', 'epic', 'itch', 'studio']),
    available: z.boolean(),
    priceUsd: z.number().min(0).refine(cents, 'el precio admite como máximo 2 decimales').optional(),
    oldPriceUsd: z.number().positive().refine(cents, 'el precio anterior admite como máximo 2 decimales').optional(),
    discount: z.number().int().min(1).max(99).optional(),
    regional: z.record(z.string(), z.number().positive()).optional(),
    validUntil: isoDate.nullable(),
    checkedAt: isoDate,
    url: httpsUrl,
  })
  .superRefine((o, ctx) => {
    if (o.available && o.priceUsd === undefined) ctx.addIssue({ code: 'custom', message: 'una oferta disponible necesita precio', path: ['priceUsd'] });
    if (!o.available && o.priceUsd !== undefined) ctx.addIssue({ code: 'custom', message: 'una oferta no disponible no lleva precio', path: ['priceUsd'] });
    if (o.oldPriceUsd !== undefined && o.priceUsd !== undefined && o.oldPriceUsd <= o.priceUsd)
      ctx.addIssue({ code: 'custom', message: 'el precio anterior debe ser mayor que el actual', path: ['oldPriceUsd'] });
    if (o.discount !== undefined && o.oldPriceUsd === undefined)
      ctx.addIssue({ code: 'custom', message: 'un descuento necesita precio anterior', path: ['discount'] });
    if (o.discount !== undefined && o.oldPriceUsd !== undefined && o.priceUsd !== undefined) {
      const real = Math.round((1 - o.priceUsd / o.oldPriceUsd) * 100);
      if (Math.abs(real - o.discount) > 1)
        ctx.addIssue({ code: 'custom', message: `el descuento (${o.discount} %) no coincide con los precios (${real} %)`, path: ['discount'] });
    }
    if (o.validUntil && Date.parse(o.validUntil) <= Date.parse(o.checkedAt))
      ctx.addIssue({ code: 'custom', message: 'la vigencia debe ser posterior a la revisión', path: ['validUntil'] });
  });

export const gameSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug inválido'),
    title: z.string().min(1),
    kind: z.enum(['perm', 'temp', 'wk', 'f2p', 'deal']),
    genre: z.string().min(1),
    ramGb: z.number().positive(),
    gpu: z.enum(['ninguna', 'integrada', 'entrada', 'dedicada']),
    diskGb: z.number().positive(),
    keep: z.boolean(),
    evidence: z.enum(['publicados', 'probado', 'comunidad']),
    art: z.tuple([hexColor, hexColor]),
    blurb: z.string().min(20),
    limits: z.array(z.string()),
    requirements: z.object({ min: requirementSchema, rec: requirementSchema.optional() }),
    spanish: z.enum(['es', 'latam', 'both']).optional(),
    purchases: z.boolean().optional(),
    sourceUrl: httpsUrl,
    tested: z.boolean().optional(),
    offers: z.array(offerSchema).min(1),
  })
  .superRefine((g, ctx) => {
    const avail = g.offers.filter((o) => o.available);
    if (!avail.length) ctx.addIssue({ code: 'custom', message: 'debe haber al menos una oferta disponible', path: ['offers'] });
    avail.forEach((o, i) => {
      if (g.kind === 'deal') {
        if (!o.priceUsd || o.priceUsd <= 0) ctx.addIssue({ code: 'custom', message: 'una oferta debe tener precio mayor que 0', path: ['offers', i, 'priceUsd'] });
        if (!o.discount) ctx.addIssue({ code: 'custom', message: 'una oferta debe indicar su descuento', path: ['offers', i, 'discount'] });
      } else if (o.priceUsd !== 0) {
        ctx.addIssue({ code: 'custom', message: 'un juego gratis debe costar 0', path: ['offers', i, 'priceUsd'] });
      }
      if ((g.kind === 'temp' || g.kind === 'wk') && !o.validUntil)
        ctx.addIssue({ code: 'custom', message: 'una promoción temporal necesita fecha de vencimiento', path: ['offers', i, 'validUntil'] });
    });
  });

/** Valida todo el catálogo. `now` evita aceptar revisiones con fecha futura. */
export function validateGames(games: Game[], now: Date): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const g of games) {
    if (seen.has(g.slug)) errors.push(`${g.slug}: slug repetido`);
    seen.add(g.slug);
    const res = gameSchema.safeParse(g);
    if (!res.success) res.error.issues.forEach((i) => errors.push(`${g.slug}: ${i.path.join('.')} ${i.message}`));
    g.offers.forEach((o) => {
      if (Date.parse(o.checkedAt) > now.getTime()) errors.push(`${g.slug}: revisión con fecha futura (${o.store})`);
    });
  }
  return errors;
}
