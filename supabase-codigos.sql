-- VII: códigos de reserva asignados por persona.
-- Pega esto en Supabase → SQL Editor → Run. Solo una vez.

create table if not exists public.vii_codigos (
  codigo       text primary key check (char_length(codigo) = 12),
  persona      text not null,
  email        text,
  edicion      text not null default 'Deluxe Edition',
  creado_en    timestamptz not null default now(),
  expira_en    timestamptz not null default (now() + interval '1 day'),
  reservado_en timestamptz
);

alter table public.vii_codigos enable row level security;
-- Sin políticas: nadie puede leer la tabla desde la web.
-- Solo se entra por la función de abajo.

create or replace function public.reservar_codigo(p_codigo text, p_email text default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  fila public.vii_codigos%rowtype;
begin
  select * into fila from public.vii_codigos
   where codigo = upper(regexp_replace(p_codigo, '[^A-Za-z0-9]', '', 'g'))
   for update;

  if not found then
    return 'no_existe';
  end if;

  if fila.reservado_en is not null then
    return 'ya_reservado';
  end if;

  if now() > fila.expira_en then
    return 'expirado';
  end if;

  update public.vii_codigos
     set reservado_en = now(),
         email = coalesce(nullif(p_email, ''), email)
   where codigo = fila.codigo;

  return 'ok:' || fila.persona || ':' || fila.edicion;
end;
$$;

revoke all on function public.reservar_codigo(text, text) from public;
grant execute on function public.reservar_codigo(text, text) to anon, authenticated;

-- Asignar un código a una persona (caduca en 1 día si no lo reserva).
-- Cambia el código, el nombre y la edición, y corre solo esta línea por persona:
-- insert into public.vii_codigos (codigo, persona, edicion)
-- values ('ABCD1234EFGH', 'Nombre de la persona', 'Deluxe Edition');
