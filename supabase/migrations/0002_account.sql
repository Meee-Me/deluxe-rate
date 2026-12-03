-- Who posted a price (Deluxe Main account id), for per-account rate limits and "Your prices".
-- Not added to the anon column grant in 0001, so the public can't read it.
alter table prices add column account_id text;
create index prices_account_idx on prices (account_id, created_at);
