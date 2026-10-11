import { z } from 'zod';
import type { Game } from './types';

const isoDate = z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'fecha ISO inválida');
const httpsUrl = z.url().refine((u) => u.startsWith('https://'), 'el enlace debe ser HTTPS');
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'color hexadecimal inválido');

export const offerSchema = z
  .object({
    store: z.enum(['steam', 'gog', 'epic', 'itch', 'studio']),
    available: z.boolean(),
    priceDop: z.number().int().min(0).optional(),
    oldPriceDop: z.number().int().positive().optional(),
    discount: z.number().int().min(1).max(99).optional(),
    regional: z.record(z.string(), z.number().positive()).optional(),
    validUntil: isoDate.nullable(),
    checkedAt: isoDate,
    url: httpsUrl,
  })
  .superRefine((o, ctx) => {
    if (o.available && o.priceDop === undefined) ctx.addIssue({ code: 'custom', message: 'una oferta disponible necesita precio', path: ['priceDop'] });
    if (!o.available && o.priceDop !== undefined) ctx.addIssue({ code: 'custom', message: 'una oferta no disponible no lleva precio', path: ['priceDop'] });
    if (o.oldPriceDop !== undefined && o.priceDop !== undefined && o.oldPriceDop <= o.priceDop)
      ctx.addIssue({ code: 'custom', message: 'el precio anterior debe ser mayor que el actual', path: ['oldPriceDop'] });
    if (o.discount !== undefined && o.oldPriceDop === undefined)
      ctx.addIssue({ code: 'custom', message: 'un descuento necesita precio anterior', path: ['discount'] });
    if (o.validUntil && Date.parse(o.validUntil) <= Date.parse(o.checkedAt))
      ctx.addIssue({ code: 'custom', message: 'la vigencia debe ser posterior a la revisión', path: ['validUntil'] });
  });

export const gameSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug inválido'),
    title: z.string().min(1),
    kind: z.enum(['perm', 'temp', 'wk', 'f2p', 'deal']),
    genre: z.string().min(1),
    ramGb: z.number().int().positive(),
    gpu: z.enum(['ninguna', 'integrada', 'entrada', 'dedicada']),
    diskGb: z.number().positive(),
    keep: z.boolean(),
    isNew: z.boolean().optional(),
    addedAt: isoDate,
    evidence: z.enum(['publicados', 'probado', 'comunidad']),
    art: z.tuple([hexColor, hexColor]),
    blurb: z.string().min(20),
    limits: z.array(z.string()),
    tested: z.boolean().optional(),
    offers: z.array(offerSchema).min(1),
  })
  .superRefine((g, ctx) => {
    const avail = g.offers.filter((o) => o.available);
    if (!avail.length) ctx.addIssue({ code: 'custom', message: 'debe haber al menos una oferta disponible', path: ['offers'] });
    avail.forEach((o, i) => {
      if (g.kind === 'deal') {
        if (!o.priceDop || o.priceDop <= 0) ctx.addIssue({ code: 'custom', message: 'una oferta debe tener precio mayor que 0', path: ['offers', i, 'priceDop'] });
        if (!o.discount) ctx.addIssue({ code: 'custom', message: 'una oferta debe indicar su descuento', path: ['offers', i, 'discount'] });
      } else if (o.priceDop !== 0) {
        ctx.addIssue({ code: 'custom', message: 'un juego gratis debe costar 0', path: ['offers', i, 'priceDop'] });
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
