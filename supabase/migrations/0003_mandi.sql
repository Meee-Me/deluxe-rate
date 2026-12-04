-- Official wholesale (mandi) prices from data.gov.in (Agmarknet), refreshed daily by /api/sync-mandi.
-- Kept apart from user reports: mandi rates are wholesale, shop prices are usually higher.
create table mandi_prices (
  id bigint generated always as identity primary key,
  commodity text not null, commodity_slug text not null,
  variety text not null default '',
  market text not null, market_slug text not null,
  city text not null, city_slug text not null,
  arrival_date date not null,
  min_kg numeric not null, max_kg numeric not null, modal_kg numeric not null,   -- rupees per kg
  unique (city_slug, commodity_slug, variety, market_slug, arrival_date)
);
alter table mandi_prices enable row level security;
create policy "public reads mandi prices" on mandi_prices for select to anon, authenticated using (true);
grant select on mandi_prices to anon, authenticated;

-- Newest day (within 7) per city + commodity + market.
create view mandi_latest with (security_invoker = true) as
with recent as (
  select * from mandi_prices where arrival_date >= (now() at time zone 'Asia/Kolkata')::date - 7
), latest as (
  select city_slug, commodity_slug, market_slug, max(arrival_date) as d from recent group by 1, 2, 3
)
select r.city_slug, (array_agg(r.city))[1] as city,
       r.commodity_slug, (array_agg(r.commodity))[1] as commodity,
       r.market_slug, (array_agg(r.market))[1] as market,
       r.arrival_date, min(r.min_kg) as lo, max(r.max_kg) as hi, round(avg(r.modal_kg), 2) as fair
from recent r join latest l
  on l.city_slug = r.city_slug and l.commodity_slug = r.commodity_slug
 and l.market_slug = r.market_slug and l.d = r.arrival_date
group by r.city_slug, r.commodity_slug, r.market_slug, r.arrival_date;

create function mandi_board(q text default '', p_city text default '', lim int default 12)
returns setof mandi_latest
language sql stable security invoker set search_path = public as $$
  select * from mandi_latest m
  where (p_city = '' or m.city_slug = p_city)
    and (q = '' or position(lower(q) in lower(m.commodity || ' ' || m.market || ' ' || m.city)) > 0)
  order by m.arrival_date desc, m.commodity
  limit least(greatest(lim, 1), 200)
$$;

grant select on mandi_latest to anon, authenticated;
grant execute on function mandi_board(text, text, int) to anon, authenticated;
