-- LowKey · programador (Fase 3). Requiere pg_cron, pg_net y supabase_vault (disponibles en Supabase Free).
-- No se prueba en local (PGlite no trae estas extensiones); se verifica contra el proyecto real.
--
-- Cómo se autoriza al cron sin que nadie copie claves: el secreto se genera AQUÍ, en la bóveda de la base de datos.
-- El cron lo envía en el encabezado `x-sync-secret` y la Edge Function pregunta a `verify_sync_secret` si es válido.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- Secreto aleatorio (solo se crea si no existe).
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'sync_secret', 'Secreto del cron para llamar a la Edge Function sync-source')
where not exists (select 1 from vault.secrets where name = 'sync_secret');

-- ¿Es válido este secreto? Solo la clave de servicio (la Edge Function) puede preguntarlo.
create or replace function public.verify_sync_secret(candidate text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets s where s.name = 'sync_secret' and s.decrypted_secret = candidate)
$$;
revoke all on function public.verify_sync_secret(text) from public, anon, authenticated;
grant execute on function public.verify_sync_secret(text) to service_role;

-- Llama a la Edge Function con el secreto. La URL está en app_settings ('sync_function_url'); es propia de cada proyecto.
create or replace function public.invoke_sync_tick() returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  fn_url text;
  secret text;
  req    bigint;
begin
  select value into fn_url from public.app_settings where key = 'sync_function_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'sync_secret';
  if fn_url is null or secret is null then
    raise exception 'Falta app_settings.sync_function_url o el secreto sync_secret';
  end if;
  select net.http_post(
    url := fn_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-sync-secret', secret),
    body := jsonb_build_object('tick', true),
    timeout_milliseconds := 30000
  ) into req;
  return req;
end;
$$;
revoke all on function public.invoke_sync_tick() from public, anon, authenticated;
grant execute on function public.invoke_sync_tick() to service_role;

-- Cada 30 minutos: la función ejecuta solo las fuentes activas a las que les toca (según su `interval_minutes`).
select cron.schedule('lowkey-sync-tick', '*/30 * * * *', $job$select public.invoke_sync_tick()$job$);

-- Cada día: se borra el registro de sincronizaciones de más de 30 días (cuida los 500 MB del plan Free).
select cron.schedule('lowkey-purge-sync-runs', '17 3 * * *', $job$delete from public.sync_runs where started_at < now() - interval '30 days'$job$);
