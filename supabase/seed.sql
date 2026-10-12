-- GENERADO por scripts/generate-seed.ts a partir de src/content. No editar a mano: cambia el catálogo y vuelve a generar.
-- Es idempotente: se puede ejecutar varias veces sin duplicar nada.
begin;

-- Tiendas
insert into public.stores (id, name, letter, color, url, category, enabled)
values ('steam', 'Steam', 'S', '#2563eb', 'https://store.steampowered.com/', 'oficial', true)
on conflict (id) do update set name = excluded.name, letter = excluded.letter, color = excluded.color,
  url = excluded.url, category = excluded.category, enabled = excluded.enabled;
insert into public.stores (id, name, letter, color, url, category, enabled)
values ('gog', 'GOG', 'G', '#7c3aed', 'https://www.gog.com/', 'oficial', false)
on conflict (id) do update set name = excluded.name, letter = excluded.letter, color = excluded.color,
  url = excluded.url, category = excluded.category, enabled = excluded.enabled;
insert into public.stores (id, name, letter, color, url, category, enabled)
values ('epic', 'Epic Games', 'E', '#475569', 'https://store.epicgames.com/', 'oficial', false)
on conflict (id) do update set name = excluded.name, letter = excluded.letter, color = excluded.color,
  url = excluded.url, category = excluded.category, enabled = excluded.enabled;
insert into public.stores (id, name, letter, color, url, category, enabled)
values ('itch', 'itch.io', 'i', '#e11d48', 'https://itch.io/', 'oficial', false)
on conflict (id) do update set name = excluded.name, letter = excluded.letter, color = excluded.color,
  url = excluded.url, category = excluded.category, enabled = excluded.enabled;
insert into public.stores (id, name, letter, color, url, category, enabled)
values ('studio', 'Sitio del estudio', 'R', '#0f766e', 'https://example.com/', 'oficial', false)
on conflict (id) do update set name = excluded.name, letter = excluded.letter, color = excluded.color,
  url = excluded.url, category = excluded.category, enabled = excluded.enabled;

-- Fuente de las ofertas actuales (verificación manual). Las fuentes automáticas se añaden apagadas en la Fase 3.
insert into public.source_configs (id, store_id, kind, enabled, interval_minutes, stale_after_minutes, notes)
values ('manual-editorial', null, 'manual-editorial', true, 1440, 2880,
  'Precios leídos a mano de la ficha oficial de cada tienda. Pasadas 48 h se muestran como no verificados.')
on conflict (id) do update set kind = excluded.kind, enabled = excluded.enabled,
  interval_minutes = excluded.interval_minutes, stale_after_minutes = excluded.stale_after_minutes, notes = excluded.notes;

-- Juegos
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'brawlhalla', 'Brawlhalla', 291550, 'f2p', 'Acción', 2, 'ninguna', 0.8, true, 'publicados',
  '#16a34a', '#0e7490', 'Juego de peleas multijugador gratuito, con partidas cortas y personajes que se desbloquean jugando. Es de los más ligeros de la lista.', array['Tiene compras opcionales dentro del juego (paquetes de leyendas y cosméticos).']::text[],
  '{"min":{"os":"No indica","cpu":"No indica","ram":"2 GB","gpu":"No indica","disk":"800 MB"},"rec":{"os":"No indica","cpu":"No indica","ram":"4 GB (y conexión de banda ancha)","gpu":"No indica","disk":"2 GB"}}'::jsonb, 'both', true, 'https://store.steampowered.com/app/291550/', null,
  '/juegos/brawlhalla.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/291550/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Brawlhalla © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Brawlhalla'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'team-fortress-2', 'Team Fortress 2', 440, 'f2p', 'Acción', 0.5, 'ninguna', 15, true, 'publicados',
  '#ea580c', '#7c2d12', 'Shooter por equipos con clases de personajes muy distintas. Es gratuito y pide muy poca memoria, aunque ocupa bastante disco.', array['Tiene compras dentro del juego, incluidas cajas con resultado aleatorio.']::text[],
  '{"min":{"os":"Windows 7 (32/64 bits), Vista o XP","cpu":"1,7 GHz o mejor","ram":"512 MB","gpu":"No indica","disk":"15 GB"},"rec":{"os":"Windows 7 (32/64 bits)","cpu":"Pentium 4 a 3,0 GHz o mejor","ram":"1 GB","gpu":"No indica","disk":"15 GB"}}'::jsonb, 'both', true, 'https://store.steampowered.com/app/440/', null,
  '/juegos/team-fortress-2.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/440/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Team Fortress 2 © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Team Fortress 2'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'dota-2', 'Dota 2', 570, 'f2p', 'Estrategia', 4, 'integrada', 60, true, 'publicados',
  '#b91c1c', '#1c1917', 'MOBA competitivo por equipos de cinco, gratuito. Es exigente en tiempo de aprendizaje y en disco: la tienda pide 60 GB libres.', array['Ocupa 60 GB de disco.', 'Tiene compras dentro del juego.']::text[],
  '{"min":{"os":"Windows 7 o superior","cpu":"Doble núcleo Intel o AMD a 2,8 GHz","ram":"4 GB","gpu":"GeForce 8600/9600GT o Radeon HD 2600/3600","disk":"60 GB"}}'::jsonb, 'both', true, 'https://store.steampowered.com/app/570/', null,
  '/juegos/dota-2.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/570/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Dota 2 © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Dota 2'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'unturned', 'Unturned', 304930, 'f2p', 'Supervivencia', 8, 'ninguna', 4, true, 'publicados',
  '#65a30d', '#1a2e05', 'Supervivencia en mundo abierto contra zombis, gratuita. Visualmente simple, pero la tienda pide 8 GB de RAM como mínimo.', array['Solo está en inglés.', 'Tiene compras dentro del juego, incluidas algunas con resultado aleatorio.']::text[],
  '{"min":{"os":"Windows 7 SP1 o superior","cpu":"3 GHz","ram":"8 GB","gpu":"DirectX 10","disk":"4 GB"},"rec":{"os":"Windows 10 de 64 bits","cpu":"4 GHz","ram":"16 GB","gpu":"DirectX 11","disk":"6 GB"}}'::jsonb, null, true, 'https://store.steampowered.com/app/304930/', null,
  '/juegos/unturned.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/304930/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Unturned © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Unturned'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'terraria', 'Terraria', 105600, 'deal', 'Supervivencia', 2.5, 'ninguna', 0.2, true, 'publicados',
  '#16a34a', '#14532d', 'Aventura de exploración y construcción en 2D: cavas, fabricas herramientas y te enfrentas a jefes. Pide muy poco de tu PC.', '{}'::text[],
  '{"min":{"os":"Windows XP, Vista, 7, 8/8.1 o 10","cpu":"2,0 GHz","ram":"2,5 GB","gpu":"128 MB de memoria de vídeo, Shader Model 2.0 o superior","disk":"200 MB"},"rec":{"os":"Windows 7, 8/8.1 o 10","cpu":"Doble núcleo a 3,0 GHz","ram":"4 GB","gpu":"256 MB de memoria de vídeo, Shader Model 2.0 o superior","disk":"200 MB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/105600/', null,
  '/juegos/terraria.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/105600/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Terraria © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Terraria'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'celeste', 'Celeste', 504230, 'deal', 'Plataformas', 2, 'integrada', 1.2, true, 'publicados',
  '#7c3aed', '#1e1b4b', 'Plataformas de precisión en píxeles sobre escalar una montaña. Exige habilidad, no hardware: corre con una gráfica integrada.', '{}'::text[],
  '{"min":{"os":"Windows 7 o superior","cpu":"Intel Core i3 M380","ram":"2 GB","gpu":"Intel HD 4000","disk":"1200 MB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/504230/', null,
  '/juegos/celeste.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/504230/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Celeste © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Celeste'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'vampire-survivors', 'Vampire Survivors', 1794680, 'deal', 'Acción', 1, 'ninguna', 2.5, true, 'publicados',
  '#9f1239', '#2e1065', 'Supervivencia por oleadas en la que tu personaje ataca solo y tú eliges las mejoras. Partidas cortas y requisitos mínimos.', '{}'::text[],
  '{"min":{"os":"Windows 10 de 64 bits","cpu":"Arquitectura x64 con SSE2","ram":"1 GB","gpu":"Compatible con DX11/DX12","disk":"2500 MB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1794680/', null,
  '/juegos/vampire-survivors.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/1794680/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Vampire Survivors © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Vampire Survivors'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'the-henry-stickmin-collection', 'The Henry Stickmin Collection', 1089980, 'deal', 'Aventura', 4, 'integrada', 1, true, 'publicados',
  '#0ea5e9', '#7c2d12', 'Colección de aventuras de humor en las que eliges el camino y los finales cambian. Se juega con pocas teclas y casi sin exigencias.', array['Solo está en inglés.']::text[],
  '{"min":{"os":"Windows 7 SP1 o superior","cpu":"Doble núcleo a 2,3 GHz","ram":"4 GB","gpu":"Intel HD 4000","disk":"1 GB"},"rec":{"os":"Windows 10","cpu":"Doble núcleo a 2,3 GHz","ram":"8 GB","gpu":"Gráfica dedicada","disk":"1 GB"}}'::jsonb, null, null, 'https://store.steampowered.com/app/1089980/', null,
  '/juegos/the-henry-stickmin-collection.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/1089980/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de The Henry Stickmin Collection © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de The Henry Stickmin Collection'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'a-short-hike', 'A Short Hike', 1055540, 'deal', 'Aventura', 2, 'integrada', 0.4, true, 'publicados',
  '#38bdf8', '#065f46', 'Aventura relajada de exploración: subes una montaña, hablas con otros personajes y descubres secretos a tu ritmo.', '{}'::text[],
  '{"min":{"os":"Windows 7 SP1 o superior","cpu":"Doble núcleo Intel o AMD a 2 GHz o mejor","ram":"2 GB","gpu":"Intel Graphics 4400 o mejor","disk":"400 MB"}}'::jsonb, 'latam', null, 'https://store.steampowered.com/app/1055540/', null,
  '/juegos/a-short-hike.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/1055540/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de A Short Hike © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de A Short Hike'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'katana-zero', 'Katana ZERO', 460950, 'deal', 'Acción', 1, 'integrada', 0.2, true, 'publicados',
  '#e11d48', '#1c1917', 'Acción rápida en píxeles con un samurái: cada nivel se resuelve con reflejos y probando una y otra vez. Muy ligero.', '{}'::text[],
  '{"min":{"os":"Windows 7, 8, 8.1 o 10 (x64)","cpu":"Intel Pentium E2180 o equivalente","ram":"1 GB","gpu":"GeForce 7600 GT (256 MB)","disk":"200 MB"},"rec":{"os":"Windows 7, 8, 8.1 o 10 (x64)","cpu":"Intel Core i3-3240 o equivalente","ram":"2 GB","gpu":"GeForce 8800 GTS (512 MB)","disk":"200 MB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/460950/', null,
  '/juegos/katana-zero.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/460950/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Katana ZERO © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Katana ZERO'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'neon-white', 'Neon White', 1533420, 'deal', 'Acción', 6, 'entrada', 6, true, 'publicados',
  '#f43f5e', '#0f172a', 'Plataformas en primera persona basadas en la velocidad: completas niveles lo más rápido posible usando cartas como armas y saltos.', array['Pide una tarjeta dedicada de gama baja y 6 GB de RAM.']::text[],
  '{"min":{"os":"Windows 10 de 64 bits","cpu":"Intel Core 2 Duo E6750 (2,66 GHz) o AMD Phenom II X3 720","ram":"6 GB","gpu":"GeForce GTS 450 (1 GB) o Radeon HD 5750 (1 GB)","disk":"6 GB"},"rec":{"os":"Windows 10 de 64 bits","cpu":"Intel Core i3-2100 (3,1 GHz) o AMD Phenom II X4 965","ram":"6 GB","gpu":"GeForce GTX 750 Ti (2 GB) o Radeon HD 7850 (2 GB)","disk":"6 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/1533420/', null,
  '/juegos/neon-white.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/1533420/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Neon White © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Neon White'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'lost-in-play', 'Lost in Play', 1328840, 'deal', 'Puzles', 4, 'ninguna', 3, true, 'publicados',
  '#f59e0b', '#7c2d12', 'Aventura de puzles dibujada a mano que sigue a dos hermanos por mundos de fantasía, con acertijos sin texto.', array['La tienda no indica la gráfica mínima.']::text[],
  '{"min":{"os":"Windows 7 o superior","cpu":"Intel i3 7100 o mejor","ram":"4 GB","gpu":"No indica","disk":"3 GB"},"rec":{"os":"Windows 10","cpu":"Intel i5 o mejor","ram":"8 GB","gpu":"No indica","disk":"4 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/1328840/', null,
  '/juegos/lost-in-play.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/1328840/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Lost in Play © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Lost in Play'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'little-big-adventure-2', 'Little Big Adventure 2', 398000, 'deal', 'Aventura', 1, 'ninguna', 1.01, true, 'publicados',
  '#0d9488', '#1e3a8a', 'Clásico de aventura y acción con exploración libre. Sus requisitos son mínimos, pero la tienda lo lista para versiones antiguas de Windows.', array['La tienda lo indica para Windows XP, Vista y 7; comprueba en su página si funciona en tu sistema.']::text[],
  '{"min":{"os":"Windows XP, Vista o 7","cpu":"1,8 GHz","ram":"1 GB","gpu":"No indica","disk":"1010 MB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/398000/', null,
  '/juegos/little-big-adventure-2.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/398000/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Little Big Adventure 2 © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Little Big Adventure 2'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'stray', 'Stray', 1332010, 'deal', 'Aventura', 8, 'entrada', 10, true, 'publicados',
  '#f97316', '#0c4a6e', 'Aventura atmosférica en la que controlas a un gato callejero en una ciudad futurista. Es de las más exigentes de esta lista.', array['Pide 8 GB de RAM, una gráfica dedicada y 10 GB libres.']::text[],
  '{"min":{"os":"Windows 10","cpu":"Intel Core i5-2300 o AMD FX-6350","ram":"8 GB","gpu":"GeForce GTX 650 Ti (2 GB) o Radeon R7 360 (2 GB)","disk":"10 GB"},"rec":{"os":"Windows 10","cpu":"Intel Core i5-8400 o AMD Ryzen 5 2600","ram":"8 GB","gpu":"GeForce GTX 780 (3 GB) o Radeon R9 290X (4 GB)","disk":"10 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/1332010/', null,
  '/juegos/stray.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/1332010/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Stray © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Stray'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'wobbledogs', 'Wobbledogs', 1424330, 'deal', 'Simulación', 8, 'integrada', 2, true, 'publicados',
  '#ec4899', '#4c1d95', 'Simulador tranquilo y con humor: crías perros extraños que mutan y evolucionan dentro de una casa.', array['Pide 8 GB de RAM aunque la gráfica mínima es integrada.']::text[],
  '{"min":{"os":"Windows 7","cpu":"Intel Core i5","ram":"8 GB","gpu":"Intel HD Graphics 4600","disk":"2 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1424330/', null,
  '/juegos/wobbledogs.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/1424330/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Wobbledogs © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Wobbledogs'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'gorogoa', 'Gorogoa', 557600, 'deal', 'Puzles', 0.5, 'ninguna', 0.68, true, 'publicados',
  '#a16207', '#1e293b', 'Puzle visual dibujado a mano: combinas escenas para descubrir cómo se conectan. Pide muy poco de tu PC.', '{}'::text[],
  '{"min":{"os":"Windows 10","cpu":"1 GHz","ram":"512 MB","gpu":"GeForce 6 o Radeon X1000","disk":"680 MB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/557600/', null,
  '/juegos/gorogoa.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/557600/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Gorogoa © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Gorogoa'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'just-shapes-and-beats', 'Just Shapes & Beats', 531510, 'deal', 'Ritmo', 8, 'integrada', 1, true, 'publicados',
  '#d946ef', '#0f172a', 'Juego de ritmo y esquiva: sigues la música mientras evitas formas que llegan al compás. Tiene modo cooperativo.', array['Pide 8 GB de RAM y una gráfica compatible con DirectX 11.']::text[],
  '{"min":{"os":"Windows 7","cpu":"Intel Core i3 a 3,0 GHz (64 bits)","ram":"8 GB","gpu":"Gráfica compatible con DirectX 11 y al menos 512 MB de vídeo","disk":"1 GB"},"rec":{"os":"Windows 10","cpu":"Intel Core i5 a 3,5 GHz (64 bits)","ram":"8 GB","gpu":"Gráfica compatible con DirectX 11 y al menos 1024 MB de vídeo","disk":"1 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/531510/', null,
  '/juegos/just-shapes-and-beats.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/531510/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Just Shapes & Beats © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Just Shapes & Beats'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'totally-accurate-battle-simulator', 'Totally Accurate Battle Simulator', 508440, 'deal', 'Simulación', 8, 'dedicada', 4, true, 'publicados',
  '#facc15', '#9a3412', 'Sandbox de batallas con muñecos tambaleantes: armas ejércitos y los pones a pelear. Es el que más exige de las ofertas.', array['Pide gráfica dedicada (GTX 670 o equivalente), 8 GB de RAM y 4 GB libres.']::text[],
  '{"min":{"os":"Windows 7","cpu":"Intel Core i5-2400 (3,1 GHz) o AMD FX-6300 (3,5 GHz) o equivalente","ram":"8 GB","gpu":"GeForce GTX 670 o Radeon R9 270 (2 GB, Shader Model 5.0)","disk":"4 GB"},"rec":{"os":"Windows 10","cpu":"Intel Core i7-4770 (3,4 GHz) o AMD Ryzen 5 1600 (3,2 GHz) o equivalente","ram":"8 GB","gpu":"GeForce GTX 970 o Radeon R9 290X (4 GB, Shader Model 5.0)","disk":"6 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/508440/', null,
  '/juegos/totally-accurate-battle-simulator.jpg', 'https://cdn.akamai.steamstatic.com/steam/apps/508440/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Totally Accurate Battle Simulator © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-11T22:10:00.000Z'::timestamptz, 'Portada de Totally Accurate Battle Simulator'
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;

-- Ofertas
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'brawlhalla', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/291550/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'team-fortress-2', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/440/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'dota-2', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/570/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'unturned', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/304930/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'terraria', 'steam', 'US', 'USD', true, 499, 999, 50,
  null, '2026-10-15T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/105600/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'celeste', 'steam', 'US', 'USD', true, 499, 1999, 75,
  null, '2026-10-24T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/504230/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'vampire-survivors', 'steam', 'US', 'USD', true, 374, 499, 25,
  null, '2026-10-25T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1794680/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'the-henry-stickmin-collection', 'steam', 'US', 'USD', true, 599, 1499, 60,
  null, '2026-10-22T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1089980/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'a-short-hike', 'steam', 'US', 'USD', true, 439, 799, 45,
  null, '2026-10-17T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1055540/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'katana-zero', 'steam', 'US', 'USD', true, 899, 1499, 40,
  null, '2026-10-15T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/460950/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'neon-white', 'steam', 'US', 'USD', true, 999, 2499, 60,
  null, '2026-10-22T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1533420/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'lost-in-play', 'steam', 'US', 'USD', true, 399, 1999, 80,
  null, '2026-10-15T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1328840/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'little-big-adventure-2', 'steam', 'US', 'USD', true, 299, 999, 70,
  null, '2026-10-22T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/398000/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'stray', 'steam', 'US', 'USD', true, 1499, 2999, 50,
  null, '2026-10-22T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1332010/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'wobbledogs', 'steam', 'US', 'USD', true, 499, 1999, 75,
  null, '2026-10-22T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1424330/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'gorogoa', 'steam', 'US', 'USD', true, 374, 1499, 75,
  null, '2026-10-22T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/557600/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'just-shapes-and-beats', 'steam', 'US', 'USD', true, 1199, 1999, 40,
  null, '2026-10-25T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/531510/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'totally-accurate-battle-simulator', 'steam', 'US', 'USD', true, 679, 1999, 66,
  null, '2026-10-22T17:00:00.000Z'::timestamptz, '2026-10-11T22:10:00.000Z'::timestamptz, '2026-10-13T22:10:00.000Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/508440/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;

commit;
