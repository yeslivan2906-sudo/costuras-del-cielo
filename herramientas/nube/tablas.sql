-- Guardado en la nube de Costuras del Cielo (21 dic 2026; Yesli pidió «conectemos el subase»).
-- Se pega en Supabase → SQL Editor del proyecto del juego. Se puede correr otra vez sin romper nada.
-- Cada jugador entra con una cuenta anónima (sin correo ni datos personales). Solo puede leer y escribir SU fila.
-- El código de rescate se guarda cifrado (sha256); nadie puede listar los códigos, solo usarlos por las funciones.

create extension if not exists pgcrypto with schema extensions;

-- 1) La partida de cada jugador
create table if not exists public.costuras_partidas (
  user_id     uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  datos       jsonb not null,
  n           bigint not null default 0,              -- cuántas veces se ha guardado (Save.data._n)
  t           bigint not null default 0,              -- hora del guardado en el celular (Save.data._t, ms)
  actualizado timestamptz not null default now(),
  constraint costuras_partidas_tamano check (pg_column_size(datos) < 300000),
  constraint costuras_partidas_objeto check (jsonb_typeof(datos) = 'object')
);
alter table public.costuras_partidas enable row level security;

drop policy if exists "ver mi partida" on public.costuras_partidas;
create policy "ver mi partida" on public.costuras_partidas for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "crear mi partida" on public.costuras_partidas;
create policy "crear mi partida" on public.costuras_partidas for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "cambiar mi partida" on public.costuras_partidas;
create policy "cambiar mi partida" on public.costuras_partidas for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- (no hay política de borrar: el jugador no borra su fila desde el juego)

create or replace function public.costuras_hora() returns trigger language plpgsql set search_path = '' as $$
begin new.actualizado := now(); return new; end $$;
drop trigger if exists costuras_partidas_hora on public.costuras_partidas;
create trigger costuras_partidas_hora before insert or update on public.costuras_partidas
  for each row execute function public.costuras_hora();

-- 2) Códigos de rescate (para pasar el avance a otro celular)
create table if not exists public.costuras_codigos (
  hash    text primary key,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  creado  timestamptz not null default now()
);
alter table public.costuras_codigos enable row level security;   -- sin políticas: solo las funciones de abajo lo tocan

create table if not exists public.costuras_intentos (
  user_id uuid not null references auth.users (id) on delete cascade,
  cuando  timestamptz not null default now()
);
create index if not exists costuras_intentos_user on public.costuras_intentos (user_id, cuando);
alter table public.costuras_intentos enable row level security;

-- Mi código (lo crea la primera vez). Letras sin confusiones (sin 0/O, 1/I/L): 12 letras ≈ 59 bits.
create or replace function public.costuras_mi_codigo() returns text
language plpgsql security definer set search_path = '' as $$
declare
  yo uuid := auth.uid();
  letras text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  c text := ''; b bytea; i int;
begin
  if yo is null then raise exception 'sin sesión'; end if;
  -- el código no se guarda en claro: si ya hay uno, se hace otro nuevo (el viejo deja de servir)
  delete from public.costuras_codigos where user_id = yo;
  b := extensions.gen_random_bytes(12);
  for i in 0..11 loop c := c || substr(letras, (get_byte(b, i) % length(letras)) + 1, 1); end loop;
  insert into public.costuras_codigos (hash, user_id) values (encode(extensions.digest(c, 'sha256'), 'hex'), yo);
  return substr(c, 1, 4) || '-' || substr(c, 5, 4) || '-' || substr(c, 9, 4);
end $$;

-- Usar un código en el celular nuevo: devuelve la partida guardada con ese código y la pasa a este jugador.
-- El código sigue sirviendo, ahora para este celular. Máximo 8 intentos por hora.
create or replace function public.costuras_usar_codigo(codigo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  yo uuid := auth.uid();
  limpio text := upper(regexp_replace(coalesce(codigo, ''), '[^A-Za-z0-9]', '', 'g'));
  h text; dueno uuid; p record;
begin
  if yo is null then raise exception 'sin sesión'; end if;
  if (select count(*) from public.costuras_intentos where user_id = yo and cuando > now() - interval '1 hour') >= 8 then
    raise exception 'demasiados intentos';
  end if;
  insert into public.costuras_intentos (user_id) values (yo);
  delete from public.costuras_intentos where cuando < now() - interval '1 day';
  if length(limpio) <> 12 then return null; end if;
  h := encode(extensions.digest(limpio, 'sha256'), 'hex');
  select user_id into dueno from public.costuras_codigos where hash = h;
  if dueno is null then return null; end if;
  select datos, n, t into p from public.costuras_partidas where user_id = dueno;
  if dueno <> yo then
    if p.datos is not null then
      insert into public.costuras_partidas (user_id, datos, n, t) values (yo, p.datos, p.n, p.t)
        on conflict (user_id) do update set datos = excluded.datos, n = excluded.n, t = excluded.t;
      delete from public.costuras_partidas where user_id = dueno;
    end if;
    delete from public.costuras_codigos where user_id = yo;
    update public.costuras_codigos set user_id = yo where hash = h;
  end if;
  return coalesce(p.datos, '{}'::jsonb);
end $$;

-- El proyecto se creó SIN «dar acceso automático a las tablas nuevas»: se da aquí solo lo que hace falta.
revoke all on public.costuras_partidas, public.costuras_codigos, public.costuras_intentos from anon, authenticated;
grant select, insert, update on public.costuras_partidas to authenticated;

revoke all on function public.costuras_mi_codigo() from public, anon;
revoke all on function public.costuras_usar_codigo(text) from public, anon;
grant execute on function public.costuras_mi_codigo() to authenticated;
grant execute on function public.costuras_usar_codigo(text) to authenticated;
