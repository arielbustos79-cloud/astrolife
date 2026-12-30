-- Contador diario de interpretaciones de sueños.
-- Aplicar una vez en Supabase > SQL Editor antes de usar /suenos.

create table if not exists public.suenos_uso (
  id     bigint generated always as identity primary key,
  clave  text    not null,           -- HMAC de la IP, user_id, o 'global'
  dia    date    not null,           -- fecha en America/Santiago
  conteo integer not null default 0 check (conteo >= 0),
  unique (clave, dia)
);

-- RLS activada y sin políticas: nadie con anon/authenticated puede leer ni escribir.
alter table public.suenos_uso enable row level security;
revoke all on public.suenos_uso from anon, authenticated;
grant select, insert, update, delete on public.suenos_uso to service_role;

-- Comprueba tope global e individual y descuenta, todo en una transacción.
create or replace function public.suenos_consumir(p_clave text, p_dia date, p_limite int, p_tope int)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_conteo int;
begin
  delete from public.suenos_uso where dia < p_dia - 30;

  insert into public.suenos_uso (clave, dia) values ('global', p_dia) on conflict (clave, dia) do nothing;
  select conteo into v_conteo from public.suenos_uso where clave = 'global' and dia = p_dia for update;
  if v_conteo >= p_tope then
    return 'tope';
  end if;

  insert into public.suenos_uso (clave, dia) values (p_clave, p_dia) on conflict (clave, dia) do nothing;
  select conteo into v_conteo from public.suenos_uso where clave = p_clave and dia = p_dia for update;
  if v_conteo >= p_limite then
    return 'limite';
  end if;

  update public.suenos_uso set conteo = conteo + 1 where dia = p_dia and clave in ('global', p_clave);
  return 'ok';
end;
$$;

revoke all on function public.suenos_consumir(text, date, int, int) from public, anon, authenticated;
grant execute on function public.suenos_consumir(text, date, int, int) to service_role;
