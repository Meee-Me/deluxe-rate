-- Deluxe Rate: prices table, public read-only views, search function.
-- Extra columns beyond the brief: *_slug (group keys, set by the server), flagged (outlier
-- held for review), sample (seed data marker).

create table prices (
  id uuid primary key default gen_random_uuid(),
  item text not null check (char_length(item) between 1 and 60),
  category text not null,
  price numeric not null check (price > 0 and price < 10000000),
  unit text not null,
  city text not null check (char_length(city) between 1 and 40),
  area text not null check (char_length(area) between 1 and 60),
  paid_on date not null check (paid_on <= (now() at time zone 'Asia/Kolkata')::date),
  created_at timestamptz not null default now(),
  ip_hash text,                              -- salted hash for rate limiting, never the raw IP
  hidden boolean not null default false,     -- hidden by the admin
  flagged boolean not null default false,    -- outlier: saved, but not in the fair price until approved
  sample boolean not null default false,     -- seed data, see supabase/seed.sql
  item_slug text not null check (item_slug <> ''),
  city_slug text not null check (city_slug <> ''),
  area_slug text not null check (area_slug <> '')
);

create index prices_group_idx on prices (city_slug, item_slug, area_slug, unit);
create index prices_ip_idx on prices (ip_hash, created_at);

-- RLS: the public can read visible rows, but never ip_hash (column-level grant).
-- No insert/update policies: writes only happen with the service role from server code.
alter table prices enable row level security;
create policy "public reads visible prices" on prices
  for select to anon, authenticated using (not hidden);
revoke all on prices from anon, authenticated;
grant select (id, item, category, price, unit, city, area, paid_on, created_at,
              hidden, flagged, sample, item_slug, city_slug, area_slug)
  on prices to anon, authenticated;

-- One row per item + city + area + unit. The fair price is the median of visible,
-- unflagged reports.
create view price_groups with (security_invoker = true) as
select
  city_slug, item_slug, area_slug, unit,
  (array_agg(item order by created_at desc))[1] as item,
  (array_agg(city order by created_at desc))[1] as city,
  (array_agg(area order by created_at desc))[1] as area,
  (array_agg(category order by created_at desc))[1] as category,
  round((percentile_cont(0.5) within group (order by price::float8))::numeric, 2) as fair,
  min(price) as lo,
  max(price) as hi,
  count(*)::int as n,
  max(paid_on) as last_paid,
  bool_and(sample) as sample
from prices
where not hidden and not flagged
group by city_slug, item_slug, area_slug, unit;

create view price_cities with (security_invoker = true) as
select city_slug, (array_agg(city order by created_at desc))[1] as city, count(*)::int as n
from prices
where not hidden and not flagged
group by city_slug;

-- Home page board: most reports first, then most recent. position() avoids LIKE wildcards.
create function rate_board(q text default '', p_city text default '', p_cat text default '', lim int default 60)
returns setof price_groups
language sql stable security invoker set search_path = public as $$
  select * from price_groups g
  where (p_city = '' or g.city_slug = p_city)
    and (p_cat = '' or g.category = p_cat)
    and (q = '' or position(lower(q) in lower(g.item || ' ' || g.area || ' ' || g.city || ' ' || g.category)) > 0)
  order by g.n desc, g.last_paid desc
  limit least(greatest(lim, 1), 200)
$$;

grant select on price_groups, price_cities to anon, authenticated;
grant execute on function rate_board(text, text, text, int) to anon, authenticated;
