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
insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  'deep-dish-dungeon', 'Deep Dish Dungeon', 2871520, 'deal', 'Acción', 8, 'integrada', 2, true, 'publicados',
  '#96512c', '#38390e', 'Deep Dish Dungeon es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 8 GB de RAM y 2 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 10, 11 or superior","cpu":"Intel® Core™ i3 or superior","ram":"8 GB","gpu":"DX9 (shader model 3.0) or DX11 with feature level 9.3 capabilities.","disk":"2 GB"},"rec":{"os":"Windows 10, 11 or superior","cpu":"Intel® Core™ i5 or superior","ram":"16 GB","gpu":"Nvidia GTX 580 / AMD HD 7870 or newer","disk":"2 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/2871520/', null,
  '/juegos/deep-dish-dungeon.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2871520/a941857720d5b6a62a2e0a7646f2ca46b00039b6/header_alt_assets_1.jpg', 'Steam', 'owner-confirmed', 'Imagen de Deep Dish Dungeon © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Deep Dish Dungeon'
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
  'bombanana', 'BOMBANANA!', 4656000, 'deal', 'Casual', 8, 'integrada', 0.29, true, 'publicados',
  '#6c962c', '#0e3911', 'BOMBANANA! es un juego de casual para Windows. En la ficha de la tienda pide como mínimo 8 GB de RAM y 297 MB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 10/11 64-bit","cpu":"Intel Core i3-6100 / AMD Ryzen 3 1200","ram":"8 GB","gpu":"Intel HD Graphics 520 / AMD Radeon Vega 3 or equivalent","disk":"297 MB"},"rec":{"os":"Windows 10/11 64-bit","cpu":"Intel Core i5-8400 / AMD Ryzen 5 2600","ram":"16 GB","gpu":"Intel Iris Xe / NVIDIA GTX 1050 / AMD RX 560","disk":"297 MB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/4656000/', null,
  '/juegos/bombanana.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4656000/99c086faba625a8d3bc459bab444087d257ccbe1/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de BOMBANANA! © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de BOMBANANA!'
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
  'cult-of-the-lamb', 'Cult of the Lamb', 1313140, 'deal', 'Acción', 4, 'entrada', 4, true, 'publicados',
  '#93962c', '#1b390e', 'Cult of the Lamb es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 4 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 7 or later","cpu":"Intel Core i3-3240 (2 * 3400); AMD FX-4300 (4 * 3800)","ram":"4 GB","gpu":"GeForce GTX 560 Ti (1024 VRAM); Radeon HD 7750 (1024 VRAM)","disk":"4 GB"},"rec":{"os":"Windows 10","cpu":"Intel Core i5-3470","ram":"8 GB","gpu":"GeForce GTX 1050 (2048 VRAM); Radeon R9 380 (2048 VRAM)","disk":"4 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1313140/', null,
  '/juegos/cult-of-the-lamb.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1313140/19f32bb477a6e9d058e05193b4e282149bd70644/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Cult of the Lamb © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Cult of the Lamb'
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
  'warhammer-40-000-boltgun', 'Warhammer 40,000: Boltgun', 2005010, 'deal', 'Acción', 8, 'entrada', 5, true, 'publicados',
  '#962c4a', '#391f0e', 'Warhammer 40,000: Boltgun es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 8 GB de RAM y 5 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 10","cpu":"AMD Phenom II X4 965 / Intel Core i3-2120","ram":"8 GB","gpu":"1 GB VRAM, AMD Radeon HD 7770 / NVIDIA GeForce GTX 560","disk":"5 GB"},"rec":{"os":"Windows 10","cpu":"AMD Ryzen 5 1500X / Intel Core i5-8400","ram":"8 GB","gpu":"3 GB VRAM, AMD Radeon RX 580 / NVIDIA GeForce GTX 780 Ti","disk":"5 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/2005010/', null,
  '/juegos/warhammer-40-000-boltgun.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2005010/64c6d62c6350071313c65078cf21fbc362c92331/header_alt_assets_3.jpg', 'Steam', 'owner-confirmed', 'Imagen de Warhammer 40,000: Boltgun © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Warhammer 40,000: Boltgun'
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
  'total-war-warhammer-ii', 'Total War: WARHAMMER II', 594570, 'deal', 'Acción', 5, 'entrada', 60, true, 'publicados',
  '#562c96', '#390e36', 'Total War: WARHAMMER II es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 5 GB de RAM y 60 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 7 64Bit","cpu":"Intel® Core™ 2 Duo 3.0Ghz","ram":"5 GB","gpu":"NVIDIA GTX 460 1GB | AMD Radeon HD 5770 1GB | Intel HD4000 @720p","disk":"60 GB"},"rec":{"os":"Windows 7 / 8 (8.1)/ 10 64Bit","cpu":"Intel® Core™ i5-4570 3.20GHz","ram":"8 GB","gpu":"NVIDIA GeForce GTX 770 4GB | AMD Radeon R9 290X 4GB @1080p","disk":"60 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/594570/', null,
  '/juegos/total-war-warhammer-ii.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/594570/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Total War: WARHAMMER II © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Total War: WARHAMMER II'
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
  'heart-of-the-machine', 'Heart of the Machine', 2001070, 'deal', 'Rol', 6, 'entrada', 5, true, 'publicados',
  '#2c963f', '#0e3933', 'Heart of the Machine es un juego de rol para Windows. En la ficha de la tienda pide como mínimo 6 GB de RAM y 5 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i5-760 (quad-core) / AMD® Phenom™ II X4 965 (quad-core)","ram":"6 GB","gpu":"NVIDIA® GeForce® GTX 550 Ti (1 GB) / AMD® Radeon™ HD 7770 (1 GB)","disk":"5 GB"},"rec":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i5-4470 (quad-core) / AMD® FX-Series™ FX-4350 (quad-core)","ram":"8 GB","gpu":"NVIDIA® GeForce® GTX 760 (2 GB) / AMD® Radeon™ R9 380 (2 GB)","disk":"5 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/2001070/', null,
  '/juegos/heart-of-the-machine.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2001070/3fd7995ae0214104d0a695a6968e096fa2574238/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Heart of the Machine © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Heart of the Machine'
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
  'farm-to-table', 'Farm to Table', 3582250, 'deal', 'Rol', 4, 'integrada', 5, true, 'publicados',
  '#96732c', '#2b390e', 'Farm to Table es un juego de rol para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 5 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 10 or newer","cpu":"Intel Core i5-7360U or better","ram":"4 GB","gpu":"Intel UHD 630 or Better","disk":"5 GB"},"rec":{"os":"Windows 11","cpu":"AMD Ryzen 5600G","ram":"8 GB","gpu":"GTX 1060 or better","disk":"5 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/3582250/', null,
  '/juegos/farm-to-table.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3582250/4c806f6e13bab2fcc6c6b1367af92670567d5d0a/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Farm to Table © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Farm to Table'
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
  'dave-the-diver', 'DAVE THE DIVER', 1868140, 'deal', 'Aventura', 8, 'entrada', 10, true, 'publicados',
  '#53962c', '#0e391b', 'DAVE THE DIVER es un juego de aventura para Windows. En la ficha de la tienda pide como mínimo 8 GB de RAM y 10 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 10 64 bit","cpu":"Intel Core i3 Dual Core","ram":"8 GB","gpu":"NVIDIA Geforce GTS 450 / AMD Radeon HD 5570","disk":"10 GB"},"rec":{"os":"Windows 10 64 bit","cpu":"Intel Core i5 (Hexa Core) / i7 (Quad Core)","ram":"16 GB","gpu":"NVIDIA GTX 1060 3GB / AMD RX 480","disk":"10 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1868140/', null,
  '/juegos/dave-the-diver.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1868140/81bdb3bce15d27ca1b4554a642d91096e89be229/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de DAVE THE DIVER © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de DAVE THE DIVER'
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
  'total-war-warhammer', 'Total War: WARHAMMER', 364360, 'deal', 'Acción', 3, 'entrada', 35, true, 'publicados',
  '#2c9683', '#0e2439', 'Total War: WARHAMMER es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 3 GB de RAM y 35 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 7 64Bit","cpu":"Intel® Core™ 2 Duo 3.0Ghz","ram":"3 GB","gpu":"(DirectX 11) AMD Radeon HD 5770 1024MB | NVIDIA GTS 450 1024MB | Intel HD4000 @720P","disk":"35 GB"},"rec":{"os":"Windows 7/8.1/10 64Bit","cpu":"Intel® Core™ i5-4570 3.20GHz","ram":"8 GB","gpu":"(DirectX 11) AMD Radeon R9 270X 2048MB | NVIDIA GeForce GTX 760 2048MB @1080P","disk":"35 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/364360/', null,
  '/juegos/total-war-warhammer.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/364360/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Total War: WARHAMMER © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Total War: WARHAMMER'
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
  'space-haven', 'Space Haven', 979110, 'deal', 'Rol', 2, 'integrada', 0.24, true, 'publicados',
  '#8f2c96', '#390e1f', 'Space Haven es un juego de rol para Windows. En la ficha de la tienda pide como mínimo 2 GB de RAM y 246 MB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 10/7","cpu":"1.8 GHz","ram":"2 GB","gpu":"128MB 3D OpenGL 2.0 Compatible","disk":"246 MB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/979110/', null,
  '/juegos/space-haven.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/979110/73529f7afc14ec281cad99fe0284cbed06c552f0/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Space Haven © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Space Haven'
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
  'noita', 'Noita', 881100, 'deal', 'Acción', 4, 'integrada', 1.56, true, 'publicados',
  '#962c56', '#391a0e', 'Noita es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 1,56 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows Vista, 7, 8/8.1, 10","cpu":"Procesador de doble núcleo, Intel i5 o superior","ram":"4 GB","gpu":"512 MB de VRAM, soporte de OpenGL 3.0","disk":"1,56 GB"},"rec":{"os":"Windows Vista, 7, 8/8.1, 10","cpu":"Cuantos más núcleos, mejor","ram":"8 GB","gpu":"1024 MB de VRAM, soporte de OpenGL 3.0","disk":"2,44 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/881100/', null,
  '/juegos/noita.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/881100/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Noita © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Noita'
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
  'the-long-dark', 'The Long Dark', 305620, 'deal', 'Aventura', 4, 'integrada', 7, true, 'publicados',
  '#2c9668', '#0e2f39', 'The Long Dark es un juego de aventura para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 7 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 10","cpu":"Dual-Core Intel i5 CPU @ 2GHz+","ram":"4 GB","gpu":"Intel 4xxx Series w/ 512MB VRAM or better","disk":"7 GB"},"rec":{"os":"Windows 10","cpu":"Intel i7 CPU @ 2.6GHz or higher","ram":"8 GB","gpu":"nVidia GTX 555 w/ 1GB VRAM or better","disk":"7 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/305620/', null,
  '/juegos/the-long-dark.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/305620/a1e75390d63d32ccb8ba1caba53a7178f08f0722/header_alt_assets_2.jpg', 'Steam', 'owner-confirmed', 'Imagen de The Long Dark © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de The Long Dark'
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
  'naruto-to-boruto-shinobi-striker', 'NARUTO TO BORUTO: SHINOBI STRIKER', 633230, 'deal', 'Acción', 4, 'entrada', 40, true, 'publicados',
  '#642c96', '#390e31', 'NARUTO TO BORUTO: SHINOBI STRIKER es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 40 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 7/8.1/10","cpu":"Intel Core i3-8350K","ram":"4 GB","gpu":"Nvidia GeForce GT 640","disk":"40 GB"},"rec":{"os":"Windows 7/8.1/10","cpu":"Intel Core i5-2500K @ 3.30GHz / AMD FX-6300 Six-Core","ram":"6 GB","gpu":"AMD Radeon R9 270X / R7 265 2 GB / Nvidia GeForce GTX 660 2 GB","disk":"40 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/633230/', null,
  '/juegos/naruto-to-boruto-shinobi-striker.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/633230/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de NARUTO TO BORUTO: SHINOBI STRIKER © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de NARUTO TO BORUTO: SHINOBI STRIKER'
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
  'drova-forsaken-kin', 'Drova - Forsaken Kin', 1585180, 'deal', 'Acción', 2, 'integrada', 4.03, true, 'publicados',
  '#966f2c', '#2c390e', 'Drova - Forsaken Kin es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 2 GB de RAM y 4,03 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 7/Windows 8/Windows 10","cpu":"Dual Core Processor 2 Ghz","ram":"2 GB","gpu":"Integrated Graphics Card","disk":"4,03 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1585180/', null,
  '/juegos/drova-forsaken-kin.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1585180/b280ec74875caf5e221f7b70bd392ac776a60dcc/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Drova - Forsaken Kin © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Drova - Forsaken Kin'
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
  'total-war-rome-ii-emperor-edition', 'Total War: ROME II - Emperor Edition', 214950, 'deal', 'Estrategia', 2, 'integrada', 35, true, 'publicados',
  '#4a962c', '#0e391f', 'Total War: ROME II - Emperor Edition es un juego de estrategia para Windows. En la ficha de la tienda pide como mínimo 2 GB de RAM y 35 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"XP/ Vista / Windows 7 / Windows 8","cpu":"2 GHz Intel Dual Core processor / 2.6 GHz Intel Single Core processor","ram":"2 GB","gpu":"512 MB DirectX 9.0c compatible card (shader model 3, vertex texture fetch support).","disk":"35 GB"},"rec":{"os":"Windows 7 / Windows 8","cpu":"2nd Generation Intel Core i5 processor (or greater)","ram":"4 GB","gpu":"1024 MB DirectX 11 compatible graphics card.","disk":"35 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/214950/', null,
  '/juegos/total-war-rome-ii-emperor-edition.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/214950/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Total War: ROME II - Emperor Edition © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Total War: ROME II - Emperor Edition'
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
  'plateup', 'PlateUp!', 1599600, 'deal', 'Acción', 8, 'integrada', 2, true, 'publicados',
  '#968f2c', '#1f390e', 'PlateUp! es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 8 GB de RAM y 2 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"No indica","cpu":"Quad Core I5 or AMD equivalent","ram":"8 GB","gpu":"Intel HD Graphics 530 or AMD equivalent","disk":"2 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1599600/', null,
  '/juegos/plateup.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1599600/5787f84f6481b00b8d263475c06b177a1bff1ff8/header_alt_assets_7.jpg', 'Steam', 'owner-confirmed', 'Imagen de PlateUp! © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de PlateUp!'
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
  'overcooked-all-you-can-eat', 'Overcooked! All You Can Eat', 1243830, 'deal', 'Simuladores', 4, 'entrada', 8, true, 'publicados',
  '#6c2c96', '#390e2e', 'Overcooked! All You Can Eat es un juego de simuladores para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 8 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"WIN7-64 bit","cpu":"Intel Core 2 Quad Q6600 or AMD Phenom II X3 720","ram":"4 GB","gpu":"NVIDIA GeForce GTS 450, 1 GB / AMD Radeon HD 5750, 1 GB","disk":"8 GB"},"rec":{"os":"Windows 10 64 Bit","cpu":"Intel core i5-2300, 2.8 GHz or AMD FX-4300, 3.8 GHz","ram":"6 GB","gpu":"GeForce GTX 660 2GB VRAM / Radeon HD 7870 2GB VRAM","disk":"10 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1243830/', null,
  '/juegos/overcooked-all-you-can-eat.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1243830/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Overcooked! All You Can Eat © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Overcooked! All You Can Eat'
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
  'fallout-3-game-of-the-year-edition', 'Fallout 3: Game of the Year Edition', 22370, 'deal', 'Rol', 1, 'integrada', 7, true, 'publicados',
  '#2c964c', '#0e3938', 'Fallout 3: Game of the Year Edition es un juego de rol para Windows. En la ficha de la tienda pide como mínimo 1 GB de RAM y 7 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows XP / Vista","cpu":"Intel Pentium 4 a 2.4 GHz o equivalente","ram":"1 GB","gpu":"Gráfica con 256 MB de VRAM y compatible con DirectX 9.0c (nVidia 6800 o superior / ATI X850 o superior)","disk":"7 GB"},"rec":{"os":"Windows XP / Vista","cpu":"Intel Core 2 Duo","ram":"2 GB","gpu":"Tarjeta de 512 MB compatible con Direct X 9.0c (familias nVidia 8800 o ATI 3800)","disk":"7 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/22370/', null,
  '/juegos/fallout-3-game-of-the-year-edition.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22370/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Fallout 3: Game of the Year Edition © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Fallout 3: Game of the Year Edition'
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
  'art-of-rally', 'art of rally', 550320, 'deal', 'Acción', 4, 'entrada', 8, true, 'publicados',
  '#962c2d', '#392a0e', 'art of rally es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 8 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 8","cpu":"Intel Core i3 2.9 GHz or AMD equivalent","ram":"4 GB","gpu":"Nvidia GeForce GTX650 or AMD equivalent","disk":"8 GB"},"rec":{"os":"Windows 10","cpu":"Intel Core i5 3.6 GHz or AMD equivalent","ram":"8 GB","gpu":"Nvidia GeForce GTX970 or AMD equivalent","disk":"8 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/550320/', null,
  '/juegos/art-of-rally.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/550320/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de art of rally © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de art of rally'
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
  'sonic-x-shadow-generations', 'SONIC X SHADOW GENERATIONS', 2513280, 'deal', 'Acción', 8, 'entrada', 35.3, true, 'publicados',
  '#962c3f', '#39230e', 'SONIC X SHADOW GENERATIONS es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 8 GB de RAM y 35,3 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 10","cpu":"Intel Core i3-2120 or FX-6300","ram":"8 GB","gpu":"NVIDIA GeForce GTX 550 Ti, 1GB or AMD Radeon HD 5770, 1GB","disk":"35,3 GB"},"rec":{"os":"Windows 10","cpu":"Intel Core i7-2600 or AMD Ryzen 5 1400","ram":"12 GB","gpu":"NVIDIA GeForce GTX 780, 3GB or AMD Radeon RX 470, 4GB or Intel Arc A310, 4GB","disk":"35,3 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/2513280/', null,
  '/juegos/sonic-x-shadow-generations.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2513280/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de SONIC X SHADOW GENERATIONS © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de SONIC X SHADOW GENERATIONS'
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
  'dredge', 'DREDGE', 1562430, 'deal', 'Aventura', 4, 'entrada', 2, true, 'publicados',
  '#2c3a96', '#250e39', 'DREDGE es un juego de aventura para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 2 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 10","cpu":"Intel Core i3-2100 | AMD Phenom II X4 965","ram":"4 GB","gpu":"Nvidia 8800 GT 512MB | Radeon HD 6570 1GB","disk":"2 GB"},"rec":{"os":"Windows 10","cpu":"Intel Core i5-2550K | AMD FX-8370","ram":"6 GB","gpu":"Nvidia GTS 450 1GB | Radeon HD 5770 1GB","disk":"2 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1562430/', null,
  '/juegos/dredge.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1562430/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de DREDGE © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de DREDGE'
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
  'sleeping-dogs-definitive-edition', 'Sleeping Dogs: Definitive Edition', 307690, 'deal', 'Acción', 4, 'entrada', 20, true, 'publicados',
  '#862c96', '#390e23', 'Sleeping Dogs: Definitive Edition es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 20 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows Vista 64bit, Window 7 64bit, Windows 8 64bit (32bit O/S not supported)","cpu":"Core 2 Duo 2.4GHz or Athlon X2 2.7GHz","ram":"4 GB","gpu":"DirectX 10 or 11 compatible card, ATI Radeon 3870 or higher, NVIDIA GeForce 8800 GT or higher with 512MB graphics memory, Intel HD Graphics 2500 or higher","disk":"20 GB"},"rec":{"os":"Windows Vista 64bit, Window 7 64bit, Windows 8 64bit (32bit O/S not supported)","cpu":"Core i5-2300, Phenom II X4 940 or better","ram":"8 GB","gpu":"DirectX 10 or 11 compatible card, ATI Radeon 7750, NVIDIA GeForce GTX 560 or higher with 1GB graphics memory, Intel HD Graphics 4000 or higher","disk":"20 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/307690/', null,
  '/juegos/sleeping-dogs-definitive-edition.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/307690/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Sleeping Dogs: Definitive Edition © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Sleeping Dogs: Definitive Edition'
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
  'warhammer-vermintide-2', 'Warhammer: Vermintide 2', 552500, 'deal', 'Acción', 6, 'entrada', 60, true, 'publicados',
  '#2c9641', '#0e3933', 'Warhammer: Vermintide 2 es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 6 GB de RAM y 60 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"64-bit Windows 10","cpu":"Intel Core i5-2300 @ 2.80 GHz / AMD FX-4350 @ 4.2 GHz","ram":"6 GB","gpu":"NVIDIA GeForce GTX 460 or AMD Radeon HD 5870","disk":"60 GB"},"rec":{"os":"64-bit Windows 10","cpu":"Intel Core i7- 3770 @ 3.5 GHz or AMD FX-8350 @ 4 GHz","ram":"8 GB","gpu":"NVIDIA GeForce GTX 970/1060 or ATI Radeon R9 series","disk":"60 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/552500/', null,
  '/juegos/warhammer-vermintide-2.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/552500/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Warhammer: Vermintide 2 © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Warhammer: Vermintide 2'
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
  'sandustry', 'Sandustry', 2764460, 'deal', 'Simuladores', 4, 'entrada', 1, true, 'publicados',
  '#962f2c', '#392c0e', 'Sandustry es un juego de simuladores para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 1 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i5-4670K (quad-core) / AMD® FX-Series™ FX-8100 (quad-core)","ram":"4 GB","gpu":"NVIDIA® GeForce® GTX 550 Ti (1 GB) / AMD® Radeon™ HD 7750 (1 GB)","disk":"1 GB"},"rec":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i5-9600K (hexa-core) / AMD® Ryzen™ 5 1600 (hexa-core)","ram":"8 GB","gpu":"NVIDIA® GeForce® GTX 960 (4 GB) / AMD Radeon RX 570 (4 GB)","disk":"1 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/2764460/', null,
  '/juegos/sandustry.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2764460/985a3a20945ec9c8e3e898e16cdaffe99d00e884/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Sandustry © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Sandustry'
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
  'gang-beasts', 'Gang Beasts', 285900, 'deal', 'Acción', 4, 'integrada', 2, true, 'publicados',
  '#2c9674', '#0e2a39', 'Gang Beasts es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 2 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 7","cpu":"2nd generation Core i3, AMD A6, or higher","ram":"4 GB","gpu":"Nvidia 8800 GT, AMD 5670, Intel HD 3000","disk":"2 GB"},"rec":{"os":"Windows 10","cpu":"Core i5","ram":"8 GB","gpu":"SM4 1GB VRAM","disk":"2 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/285900/', null,
  '/juegos/gang-beasts.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/285900/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Gang Beasts © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Gang Beasts'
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
  'alan-wake', 'Alan Wake', 108710, 'deal', 'Acción', 2, 'integrada', 8, true, 'publicados',
  '#2c9396', '#0e1b39', 'Alan Wake es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 2 GB de RAM y 8 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows XP SP2","cpu":"Dual Core Intel a 2 GHz o AMD a 2.8 GHz","ram":"2 GB","gpu":"Gráfica con 512 MB de VRAM y compatible con DirectX 10","disk":"8 GB"},"rec":{"os":"Windows 7","cpu":"Quad Core Intel a 2.66 GHz o AMD a 3.2 GHz","ram":"4 GB","gpu":"Gráfica con 1 GB de VRAM y compatible con DirectX 10","disk":"8 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/108710/', null,
  '/juegos/alan-wake.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/108710/9c1728f937c2a7e632b447b02e442f6a5d88515c/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Alan Wake © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Alan Wake'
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
  'chants-of-sennaar', 'Chants of Sennaar', 1931770, 'deal', 'Aventura', 8, 'integrada', 0.59, true, 'publicados',
  '#96342c', '#392e0e', 'Chants of Sennaar es un juego de aventura para Windows. En la ficha de la tienda pide como mínimo 8 GB de RAM y 604 MB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 10 64-bit","cpu":"AMD FX-6300/Intel Core i3-6100","ram":"8 GB","gpu":"1GB VRAM, Intel HD Graphics 530","disk":"604 MB"},"rec":{"os":"Windows 10 64-bit","cpu":"AMD FX-6300/Intel Core i3-6100","ram":"8 GB","gpu":"1GB VRAM, AMD Radeon HD 5850/Nvidia GeForce GTX 460","disk":"604 MB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/1931770/', null,
  '/juegos/chants-of-sennaar.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1931770/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Chants of Sennaar © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Chants of Sennaar'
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
  'dishonored', 'Dishonored', 205100, 'deal', 'Acción', 3, 'entrada', 9, true, 'publicados',
  '#2c4f96', '#1d0e39', 'Dishonored es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 3 GB de RAM y 9 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows Vista / Windows 7","cpu":"Dual Core a 3.0 GHz o superior","ram":"3 GB","gpu":"512 MB de VRAM, compatible con DirectX 9 o superior (nVidia GeForce GTX 460 / ATI Radeon HD 5850)","disk":"9 GB"},"rec":{"os":"Windows Vista / Windows 7 (mejorado para sistemas de 64 bits)","cpu":"Quad Core a 2.4 GHz o superior (mejorado para procesadores multinúcleo)","ram":"4 GB","gpu":"768 MB de VRAM, compatible con DirectX 9 o superior (nVidia GeForce GTX 460 / ATI Radeon HD 5850)","disk":"9 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/205100/', null,
  '/juegos/dishonored.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/205100/08e23dc25023aac81f2b40e35785e01de64dd171/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Dishonored © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Dishonored'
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
  'enter-the-gungeon', 'Enter the Gungeon', 311690, 'deal', 'Acción', 2, 'integrada', 2, true, 'publicados',
  '#2c7196', '#0f0e39', 'Enter the Gungeon es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 2 GB de RAM y 2 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 7 or later","cpu":"Intel Core 2 Duo E6320 (2*1866) or equivalent","ram":"2 GB","gpu":"GeForce 7600 GS (512 MB) or equivalent","disk":"2 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/311690/', null,
  '/juegos/enter-the-gungeon.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/311690/471d245bd8a37011c16852694342e5ad2d8a4667/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Enter the Gungeon © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Enter the Gungeon'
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
  'astral-ascent', 'Astral Ascent', 1280930, 'deal', 'Acción', 2, 'entrada', 1, true, 'publicados',
  '#542c96', '#390e37', 'Astral Ascent es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 2 GB de RAM y 1 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 7 64-bit","cpu":"Intel Core i3-540 or AMD Phenom II X4 965","ram":"2 GB","gpu":"GeForce GTS 250 or Radeon HD 5770","disk":"1 GB"},"rec":{"os":"Windows 7+ 64-bit","cpu":"i3-6100","ram":"6 GB","gpu":"GeForce GT 730","disk":"1 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/1280930/', null,
  '/juegos/astral-ascent.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1280930/f1a1e98ad37e47d51d4f9ca5ad19465a10ff460d/header_alt_assets_1.jpg', 'Steam', 'owner-confirmed', 'Imagen de Astral Ascent © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Astral Ascent'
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
  'total-war-attila', 'Total War: ATTILA', 325610, 'deal', 'Estrategia', 3, 'entrada', 35, true, 'publicados',
  '#96962c', '#1d390e', 'Total War: ATTILA es un juego de estrategia para Windows. En la ficha de la tienda pide como mínimo 3 GB de RAM y 35 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows Vista*","cpu":"Intel Core 2 Duo 3 GHz","ram":"3 GB","gpu":"512 MB NVIDIA GeForce 8800 GT, AMD Radeon HD 2900 XT or Intel HD 4000","disk":"35 GB"},"rec":{"os":"Windows 7*","cpu":"2nd Generation Intel Core i5","ram":"4 GB","gpu":"2 GB NVIDIA GeForce GTX 560 Ti or AMD Radeon HD 5870","disk":"35 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/325610/', null,
  '/juegos/total-war-attila.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/325610/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Total War: ATTILA © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Total War: ATTILA'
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
  'darkwood', 'Darkwood', 274520, 'deal', 'Acción', 4, 'entrada', 10, true, 'publicados',
  '#2c9673', '#0e2b39', 'Darkwood es un juego de acción para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 10 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i3-2100 (dual-core) / AMD® Phenom™ II X2 565 (dual-core)","ram":"4 GB","gpu":"NVIDIA® GeForce® GTX 460 (1 GB) / AMD® Radeon™ HD 5770 (1 GB)","disk":"10 GB"},"rec":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i5-2400 (quad-core) / AMD® FX-Series™ FX-4300 (quad-core)","ram":"8 GB","gpu":"NVIDIA® GeForce® GT 660 (2 GB) / AMD® Radeon™ HD 7870 (2 GB)","disk":"10 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/274520/', null,
  '/juegos/darkwood.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/274520/18f5a6c6452d6292ebf9e4fcc199ce0759fb9a98/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Darkwood © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Darkwood'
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
  'workers-resources-soviet-republic', 'Workers & Resources: Soviet Republic', 784150, 'deal', 'Simuladores', 6, 'entrada', 9, true, 'publicados',
  '#962c7a', '#390e11', 'Workers & Resources: Soviet Republic es un juego de simuladores para Windows. En la ficha de la tienda pide como mínimo 6 GB de RAM y 9 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Pentium® G3250 (dual-core) / AMD® FX-Series™ FX-9590 (quad-core)","ram":"6 GB","gpu":"NVIDIA® GeForce® GTX 650 (2 GB) / AMD® Radeon™ HD 7770 (2 GB)","disk":"9 GB"},"rec":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i3-4160 (dual-core) / AMD® Ryzen™ 3 2200G (quad-core)","ram":"8 GB","gpu":"NVIDIA® GeForce® GTX 760 (2 GB) / AMD® Radeon™ HD 7870 (2 GB)","disk":"9 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/784150/', null,
  '/juegos/workers-resources-soviet-republic.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/784150/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Workers & Resources: Soviet Republic © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Workers & Resources: Soviet Republic'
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
  'tiny-bookshop', 'Tiny Bookshop', 2133760, 'deal', 'Rol', 8, 'integrada', 2, true, 'publicados',
  '#2c6d96', '#100e39', 'Tiny Bookshop es un juego de rol para Windows. En la ficha de la tienda pide como mínimo 8 GB de RAM y 2 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"Windows 7 or newer","cpu":"Intel Core i5-7360U or better","ram":"8 GB","gpu":"Intel UHD 630 or Better","disk":"2 GB"},"rec":{"os":"Windows 10","cpu":"AMD Ryzen 5600G","ram":"8 GB","gpu":"GTX 1060 or better","disk":"3 GB"}}'::jsonb, 'es', null, 'https://store.steampowered.com/app/2133760/', null,
  '/juegos/tiny-bookshop.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2133760/519031e524f64d61ea58b75df39dccfe31b68834/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Tiny Bookshop © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Tiny Bookshop'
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
  'against-the-storm', 'Against the Storm', 1336490, 'deal', 'Simuladores', 4, 'entrada', 5, true, 'publicados',
  '#962c7a', '#390e11', 'Against the Storm es un juego de simuladores para Windows. En la ficha de la tienda pide como mínimo 4 GB de RAM y 5 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i3-530 (dual-core) / AMD® Phenom™ II X4 965 (quad-core)","ram":"4 GB","gpu":"NVIDIA® GeForce® GTS 450 (1 GB) / AMD® Radeon™ HD 7750 (1 GB)","disk":"5 GB"},"rec":{"os":"Windows® 10 (64-bit)","cpu":"Intel® Core™ i5-2500K (quad-core) / AMD® FX-Series™ FX-8320 (quad-core)","ram":"8 GB","gpu":"NVIDIA® GeForce® GTX 970 (4 GB) / AMD® Radeon™ R9 290X (4 GB)","disk":"5 GB"}}'::jsonb, 'both', null, 'https://store.steampowered.com/app/1336490/', null,
  '/juegos/against-the-storm.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1336490/4df5edc84dea5dae1269f3f95c2bd2cf22333af6/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Against the Storm © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:56.420Z'::timestamptz, 'Portada de Against the Storm'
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
  'overwatch', 'Overwatch®', 2357570, 'f2p', 'Acción', 6, 'entrada', 50, true, 'publicados',
  '#2c9656', '#0e3639', 'Overwatch® es un juego de acción para Windows. Es gratis para jugar. En la ficha de la tienda pide como mínimo 6 GB de RAM y 50 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows® 10 64-bit (actualizado con el último service pack)","cpu":"Intel® Core™ i3 o AMD Phenom™ X3 8650","ram":"6 GB","gpu":"Serie NVIDIA® GeForce® GTX 600, serie AMD Radeon™ HD 7000","disk":"50 GB"},"rec":{"os":"Windows® 7 / Windows® 8 / Windows® 10 64-bit (actualizado con el último service pack)","cpu":"Intel® Core™ i5 o AMD Phenom™ II X3 o superior","ram":"8 GB","gpu":"NVIDIA® GeForce® GTX 1060/ GeForce® GTX 1650 o AMD R9 380/AMD RX 6400 o Intel® Arc™ A770","disk":"50 GB"}}'::jsonb, 'both', true, 'https://store.steampowered.com/app/2357570/', null,
  '/juegos/overwatch.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2357570/5c208b2699cd38ed6125d039be388fa744db54a4/header_alt_assets_23.jpg', 'Steam', 'owner-confirmed', 'Imagen de Overwatch® © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:58.292Z'::timestamptz, 'Portada de Overwatch®'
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
  'the-sims-4', 'The Sims™ 4', 1222670, 'f2p', 'Aventura', 4, 'integrada', 26, true, 'publicados',
  '#642c96', '#390e31', 'The Sims™ 4 es un juego de aventura para Windows. Es gratis para jugar. En la ficha de la tienda pide como mínimo 4 GB de RAM y 26 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.']::text[],
  '{"min":{"os":"(64 bits) Windows 10","cpu":"Intel Core i3-3220 a 3,3 GHz (2 núcleos, 4 hilos), AMD Ryzen 3 1200 a 3,1 GHz (4 núcleos) o superior","ram":"4 GB","gpu":"128 MB de memoria gráfica y compatibilidad con Pixel Shader 3.0 Tarjetas de vídeo compatibles: Tarjetas gráficas compatibles: NVIDIA GeForce 6600 o superior, ATI Radeon X1300 o superior, Intel GMA X4500 o superior","disk":"26 GB"},"rec":{"os":"Windows 10 de 64 bits","cpu":"Intel Core i5 (4 núcleos) o AMD Ryzen 5 o superior","ram":"8 GB","gpu":"1 GB de RAM de vídeo, NVIDIA GTX 650, AMD Radeon HD 7750 o superior","disk":"51 GB"}}'::jsonb, 'es', true, 'https://store.steampowered.com/app/1222670/', null,
  '/juegos/the-sims-4.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1222670/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de The Sims™ 4 © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:58.292Z'::timestamptz, 'Portada de The Sims™ 4'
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
  'my-hero-ultra-rumble', 'MY HERO ULTRA RUMBLE', 1607250, 'f2p', 'Acción', 4, 'entrada', 10, true, 'publicados',
  '#962c91', '#390e1a', 'MY HERO ULTRA RUMBLE es un juego de acción para Windows. Es gratis para jugar. En la ficha de la tienda pide como mínimo 4 GB de RAM y 10 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 10","cpu":"AMD FX-6300 / Intel Core i5-2550K","ram":"4 GB","gpu":"AMD Radeon HD 7770 / Nvidia GeForce GTX 650 Ti","disk":"10 GB"},"rec":{"os":"Windows 10","cpu":"AMD Ryzen 3 1200 / Intel Core i5-3470","ram":"8 GB","gpu":"AMD Radeon R9 280X / Nvidia GeForce GTX 660Ti","disk":"10 GB"}}'::jsonb, 'es', true, 'https://store.steampowered.com/app/1607250/', null,
  '/juegos/my-hero-ultra-rumble.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1607250/609881717ea2123b86cc44909a60ebbc790e7c39/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de MY HERO ULTRA RUMBLE © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:58.292Z'::timestamptz, 'Portada de MY HERO ULTRA RUMBLE'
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
  'aimlabs', 'Aimlabs', 714010, 'f2p', 'Acción', 4, 'entrada', 12, true, 'publicados',
  '#2c4c96', '#1e0e39', 'Aimlabs es un juego de acción para Windows. Es gratis para jugar. En la ficha de la tienda pide como mínimo 4 GB de RAM y 12 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"Windows 7/8/10","cpu":"Intel® Core™ 2 Duo E6600 or AMD Phenom™ X3 8750 processor or better","ram":"4 GB","gpu":"GTX 560 and up","disk":"12 GB"},"rec":{"os":"Windows 7/8/10","cpu":"Intel® Core™ 2 Duo E6600 or AMD Phenom™ X3 8750 processor or better","ram":"4 GB","gpu":"GTX 560 and up","disk":"20 GB"}}'::jsonb, 'both', true, 'https://store.steampowered.com/app/714010/', null,
  '/juegos/aimlabs.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/714010/d5e9221e92990e5736994f070ffcd7c4e3af9345/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Aimlabs © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:58.292Z'::timestamptz, 'Portada de Aimlabs'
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
  'eternal-return', 'Eternal Return', 1049590, 'f2p', 'Variado', 8, 'entrada', 20, true, 'publicados',
  '#2c4d96', '#1d0e39', 'Eternal Return es un juego de variado para Windows. Es gratis para jugar. En la ficha de la tienda pide como mínimo 8 GB de RAM y 20 GB de espacio en disco. Tiene textos en español, según la tienda.', array['Ficha automática: los datos salen de la tienda y no hemos probado el juego.', 'Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.']::text[],
  '{"min":{"os":"WINDOWS® 10 (64Bit)","cpu":"Intel Core i5-6400, AMD Ryzen 5 2600","ram":"8 GB","gpu":"NVIDIA GeForce GTX 650 Ti, AMD Radeon HD 7770","disk":"20 GB"},"rec":{"os":"WINDOWS 11 (64Bit)","cpu":"Intel Core i5-8400, AMD Ryzen 5 3500X","ram":"16 GB","gpu":"NVIDIA GeForce GTX 1060, AMD Radeon RX 580","disk":"20 GB"}}'::jsonb, 'both', true, 'https://store.steampowered.com/app/1049590/', null,
  '/juegos/eternal-return.jpg', 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1049590/72918ebacd0d4f8537969dc8b976ceb98f681cab/header.jpg', 'Steam', 'owner-confirmed', 'Imagen de Eternal Return © sus respectivos titulares, vía la ficha oficial de Steam.', '2026-10-15T15:57:58.292Z'::timestamptz, 'Portada de Eternal Return'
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
insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  'deep-dish-dungeon', 'steam', 'US', 'USD', true, 1274, 1499, 15,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/2871520/', null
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
  'bombanana', 'steam', 'US', 'USD', true, 479, 799, 40,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/4656000/', null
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
  'cult-of-the-lamb', 'steam', 'US', 'USD', true, 1249, 2499, 50,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1313140/', null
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
  'warhammer-40-000-boltgun', 'steam', 'US', 'USD', true, 659, 2199, 70,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/2005010/', null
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
  'total-war-warhammer-ii', 'steam', 'US', 'USD', true, 1499, 5999, 75,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/594570/', null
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
  'heart-of-the-machine', 'steam', 'US', 'USD', true, 899, 2999, 70,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/2001070/', null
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
  'farm-to-table', 'steam', 'US', 'USD', true, 899, 1499, 40,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/3582250/', null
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
  'dave-the-diver', 'steam', 'US', 'USD', true, 999, 1999, 50,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1868140/', null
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
  'total-war-warhammer', 'steam', 'US', 'USD', true, 1499, 5999, 75,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/364360/', null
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
  'space-haven', 'steam', 'US', 'USD', true, 999, 2499, 60,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/979110/', null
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
  'noita', 'steam', 'US', 'USD', true, 799, 1999, 60,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/881100/', null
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
  'the-long-dark', 'steam', 'US', 'USD', true, 499, 1999, 75,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/305620/', null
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
  'naruto-to-boruto-shinobi-striker', 'steam', 'US', 'USD', true, 499, 1999, 75,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/633230/', null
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
  'drova-forsaken-kin', 'steam', 'US', 'USD', true, 1249, 2499, 50,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1585180/', null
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
  'total-war-rome-ii-emperor-edition', 'steam', 'US', 'USD', true, 749, 2999, 75,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/214950/', null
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
  'plateup', 'steam', 'US', 'USD', true, 199, 1999, 90,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1599600/', null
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
  'overcooked-all-you-can-eat', 'steam', 'US', 'USD', true, 1199, 3999, 70,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1243830/', null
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
  'fallout-3-game-of-the-year-edition', 'steam', 'US', 'USD', true, 499, 1999, 75,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/22370/', null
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
  'art-of-rally', 'steam', 'US', 'USD', true, 1249, 2499, 50,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/550320/', null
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
  'sonic-x-shadow-generations', 'steam', 'US', 'USD', true, 1499, 4999, 70,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/2513280/', null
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
  'dredge', 'steam', 'US', 'USD', true, 1079, 2699, 60,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1562430/', null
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
  'sleeping-dogs-definitive-edition', 'steam', 'US', 'USD', true, 299, 1999, 85,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/307690/', null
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
  'warhammer-vermintide-2', 'steam', 'US', 'USD', true, 449, 2999, 85,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/552500/', null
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
  'sandustry', 'steam', 'US', 'USD', true, 974, 1499, 35,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/2764460/', null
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
  'gang-beasts', 'steam', 'US', 'USD', true, 799, 1999, 60,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/285900/', null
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
  'alan-wake', 'steam', 'US', 'USD', true, 224, 1499, 85,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/108710/', null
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
  'chants-of-sennaar', 'steam', 'US', 'USD', true, 999, 1999, 50,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1931770/', null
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
  'dishonored', 'steam', 'US', 'USD', true, 249, 999, 75,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/205100/', null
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
  'enter-the-gungeon', 'steam', 'US', 'USD', true, 299, 1499, 80,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/311690/', null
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
  'astral-ascent', 'steam', 'US', 'USD', true, 999, 2499, 60,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1280930/', null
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
  'total-war-attila', 'steam', 'US', 'USD', true, 899, 1999, 55,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/325610/', null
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
  'darkwood', 'steam', 'US', 'USD', true, 199, 1999, 90,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/274520/', null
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
  'workers-resources-soviet-republic', 'steam', 'US', 'USD', true, 999, 3999, 75,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/784150/', null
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
  'tiny-bookshop', 'steam', 'US', 'USD', true, 1299, 1999, 35,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/2133760/', null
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
  'against-the-storm', 'steam', 'US', 'USD', true, 899, 2999, 70,
  null, null, '2026-10-15T15:57:56.420Z'::timestamptz, '2026-10-17T15:57:56.420Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1336490/', null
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
  'overwatch', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-15T15:57:58.292Z'::timestamptz, '2026-10-17T15:57:58.292Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/2357570/', null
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
  'the-sims-4', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-15T15:57:58.292Z'::timestamptz, '2026-10-17T15:57:58.292Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1222670/', null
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
  'my-hero-ultra-rumble', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-15T15:57:58.292Z'::timestamptz, '2026-10-17T15:57:58.292Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1607250/', null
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
  'aimlabs', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-15T15:57:58.292Z'::timestamptz, '2026-10-17T15:57:58.292Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/714010/', null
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
  'eternal-return', 'steam', 'US', 'USD', true, 0, null, null,
  null, null, '2026-10-15T15:57:58.292Z'::timestamptz, '2026-10-17T15:57:58.292Z'::timestamptz,
  'manual-editorial', 'https://store.steampowered.com/app/1049590/', null
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;

commit;
