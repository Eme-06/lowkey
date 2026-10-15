// Registro de adaptadores por `source_configs.id`.
//
// IMPORTANTE: los tres proveedores siguen sin implementar a propósito. Cada uno exige primero un permiso o una
// credencial que solo puede dar el proveedor, y su formato de feed no está documentado aquí. Inventarlo produciría
// precios falsos. Mientras tanto fallan con un mensaje claro (estado "skipped") y no tocan ninguna oferta.
//
// Para activar uno: 1) obtener la aprobación y las credenciales, 2) escribir su adaptador (que devuelva `OfferRecord[]`,
// emparejando por Steam App ID, con importes en centavos enteros), 3) probarlo con una muestra real del feed,
// 4) poner `enabled = true` en `source_configs`. El motor (reintentos, validación, registro) ya está listo.
import { steamStoreAdapter } from './steam.ts';
import { NotConfiguredError, type Adapter } from './types.ts';

const pending = (name: string, needs: string): Adapter => ({
  fetchOffers: () => Promise.reject(new NotConfiguredError(`${name}: adaptador pendiente. Necesita ${needs}.`)),
});

export const ADAPTERS: Record<string, Adapter> = {
  // Único adaptador real: la tienda de Steam (sin credenciales). Nace apagado: ver la migración 0005.
  'steam-store': steamStoreAdapter,
  'gmg-feed': pending('Green Man Gaming', 'la aprobación de su programa Business Affiliate, su API key y el formato documentado del feed'),
  'fanatical-awin': pending('Fanatical (Awin)', 'la aprobación en Awin, el feed de productos y las condiciones de uso'),
  'gog-feed': pending('GOG', 'la aprobación de su programa de afiliados y su feed oficial'),
};
