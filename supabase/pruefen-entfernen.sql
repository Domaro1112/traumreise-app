-- ApeAround: Entfernt den Hinweis „(prüfen)“ aus allen Blog-Artikeln und Reisezielen.
-- Im Supabase SQL Editor ausführen. Erfasst auch „(Prüfen)“ und „(bitte prüfen)“
-- samt Leerzeichen davor – in allen Textfeldern, Listen und JSON-Feldern.

-- 1) Vorschau: Wie viele Einträge sind betroffen?
select 'blog_articles' as tabelle, count(*) as betroffen
from public.blog_articles t where t::text ~* '\((bitte )?prüfen\)'
union all
select 'destinations', count(*)
from public.destinations t where t::text ~* '\((bitte )?prüfen\)';

-- 2) Entfernen
do $$
declare
  c record;
  pattern constant text := '\s*\((bitte )?prüfen\)';
begin
  for c in
    select table_name, column_name, data_type, udt_name
    from information_schema.columns
    where table_schema = 'public'
      and table_name in ('blog_articles', 'destinations')
      and (data_type in ('text', 'character varying', 'jsonb', 'json') or udt_name in ('_text', '_varchar'))
  loop
    if c.data_type in ('text', 'character varying') then
      execute format('update public.%I set %I = regexp_replace(%I, %L, %L, %L) where %I ~* %L',
        c.table_name, c.column_name, c.column_name, pattern, '', 'gi', c.column_name, '\((bitte )?prüfen\)');
    elsif c.data_type in ('jsonb', 'json') then
      execute format('update public.%I set %I = regexp_replace(%I::text, %L, %L, %L)::%s where %I::text ~* %L',
        c.table_name, c.column_name, c.column_name, pattern, '', 'gi', c.data_type, c.column_name, '\((bitte )?prüfen\)');
    else
      execute format('update public.%I set %I = array(select regexp_replace(x, %L, %L, %L) from unnest(%I) with ordinality as u(x, n) order by n) where array_to_string(%I, %L) ~* %L',
        c.table_name, c.column_name, pattern, '', 'gi', c.column_name, c.column_name, ' ', '\((bitte )?prüfen\)');
    end if;
  end loop;
end $$;

-- 3) Kontrolle: sollte bei beiden 0 zeigen
select 'blog_articles' as tabelle, count(*) as noch_vorhanden
from public.blog_articles t where t::text ~* '\((bitte )?prüfen\)'
union all
select 'destinations', count(*)
from public.destinations t where t::text ~* '\((bitte )?prüfen\)';
