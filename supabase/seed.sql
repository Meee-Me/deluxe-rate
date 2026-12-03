-- SAMPLE DATA ONLY. Every row is marked sample = true and shows a "sample" chip on the site.
-- Run in the Supabase SQL editor. To remove it all later: supabase/unseed.sql
with s(item, category, price, unit, city, area, days_ago) as (values
  ('Tomato',        'Vegetables & fruit',  32, 'kg',    'Bengaluru', 'Indiranagar',   0),
  ('Tomato',        'Vegetables & fruit',  38, 'kg',    'Bengaluru', 'Indiranagar',   2),
  ('Tomato',        'Vegetables & fruit',  40, 'kg',    'Bengaluru', 'Indiranagar',   5),
  ('Auto to Majestic', 'Transport',       180, 'trip',  'Bengaluru', 'Indiranagar',   1),
  ('Auto to Majestic', 'Transport',       220, 'trip',  'Bengaluru', 'Indiranagar',   4),
  ('Haircut',       'Services',           150, 'visit', 'Bengaluru', 'Koramangala',   3),
  ('Masala dosa',   'Food & tea',          70, 'plate', 'Bengaluru', 'Jayanagar',     1),
  ('Onion',         'Vegetables & fruit',  35, 'kg',    'Mumbai',    'Dadar',         0),
  ('Onion',         'Vegetables & fruit',  40, 'kg',    'Mumbai',    'Dadar',         3),
  ('Vada pav',      'Food & tea',          20, 'piece', 'Mumbai',    'Andheri',       1),
  ('Plumber visit', 'Services',           400, 'visit', 'Mumbai',    'Bandra',        6),
  ('Auto to Connaught Place', 'Transport', 90, 'trip',  'Delhi',     'Karol Bagh',    2),
  ('Auto to Connaught Place', 'Transport',120, 'trip',  'Delhi',     'Karol Bagh',    5),
  ('Milk',          'Groceries',           56, 'litre', 'Delhi',     'Dwarka',        0),
  ('Rent 1BHK',     'Rent',            18000, 'month',  'Pune',      'Kothrud',      10),
  ('Chai',          'Food & tea',          15, 'piece', 'Pune',      'Deccan',        1)
)
insert into prices (item, category, price, unit, city, area, paid_on, sample, item_slug, city_slug, area_slug)
select item, category, price, unit, city, area,
       (now() at time zone 'Asia/Kolkata')::date - days_ago, true,
       trim(both '-' from regexp_replace(lower(item), '[^a-z0-9]+', '-', 'g')),
       trim(both '-' from regexp_replace(lower(city), '[^a-z0-9]+', '-', 'g')),
       trim(both '-' from regexp_replace(lower(area), '[^a-z0-9]+', '-', 'g'))
from s;
