-- Klick-Filter für Affiliate-Klicks: Bots, Doppelklicks, Klick-Serien, eigene Klicks
alter table public.affiliate_clicks add column if not exists user_agent   text;
alter table public.affiliate_clicks add column if not exists is_bot       boolean not null default false;
alter table public.affiliate_clicks add column if not exists bot_reason   text;
alter table public.affiliate_clicks add column if not exists device       text;
alter table public.affiliate_clicks add column if not exists visitor_hash text;
create index if not exists affiliate_clicks_visitor_idx on public.affiliate_clicks (visitor_hash, created_at desc);
create index if not exists affiliate_clicks_real_idx    on public.affiliate_clicks (is_bot, created_at desc);

-- ── Bisherige Klicks nachträglich einordnen ───────────────────────────────────
-- 1) Bots an der Browser-Kennung erkennen
update public.affiliate_clicks set is_bot = true, bot_reason = 'bot', device = 'bot'
where bot_reason is null and (
  user_agent is null or length(user_agent) < 20
  or user_agent !~* '(mozilla|opera)'
  or user_agent ~* '(bot|crawl|spider|slurp|scrap|fetch|preview|monitor|check|scan|probe|headless|phantom|puppeteer|playwright|selenium|lighthouse|curl|wget|python|axios|node-fetch|undici|go-http|okhttp|facebookexternalhit|whatsapp|telegram|discord|slack|ahrefs|semrush|yandex|baidu|bytespider|gptbot|claude|perplexity|ccbot|amazonbot|applebot|uptime|pingdom|validator)'
);

-- 2) Klick-Serien: gleiche Browser-Kennung, 6+ Klicks in derselben Minute
update public.affiliate_clicks c set is_bot = true, bot_reason = 'serie'
from (
  select user_agent, date_trunc('minute', created_at) m
  from public.affiliate_clicks where bot_reason is null
  group by 1, 2 having count(*) >= 6
) s
where c.bot_reason is null and c.user_agent = s.user_agent and date_trunc('minute', c.created_at) = s.m;

-- 3) Doppelklicks: gleicher Anbieter, gleiche Browser-Kennung, gleiche Minute – nur der erste zählt
update public.affiliate_clicks c set is_bot = true, bot_reason = 'doppelklick'
from (
  select id, row_number() over (partition by provider, user_agent, date_trunc('minute', created_at) order by created_at) rn
  from public.affiliate_clicks where bot_reason is null
) d
where c.id = d.id and d.rn > 1;

-- 4) Gerät für die übrigen Klicks nachtragen
update public.affiliate_clicks set device = case
  when user_agent ~* '(ipad|tablet|kindle|silk)' or (user_agent ~* 'android' and user_agent !~* 'mobile') then 'tablet'
  when user_agent ~* '(mobi|iphone|ipod|android)' then 'mobil'
  else 'computer' end
where device is null;
