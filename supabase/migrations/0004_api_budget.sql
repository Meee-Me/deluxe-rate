-- Daily cap on paid price-lookup calls, so strangers can't burn the quota. Service role only.
create table api_budget (day date primary key, n int not null default 0);
alter table api_budget enable row level security;
revoke all on api_budget from anon, authenticated;

create function take_budget(p_limit int) returns boolean
language plpgsql security invoker set search_path = public as $$
declare ok int;
begin
  insert into api_budget (day, n) values ((now() at time zone 'Asia/Kolkata')::date, 1)
  on conflict (day) do update set n = api_budget.n + 1 where api_budget.n < p_limit
  returning 1 into ok;
  return ok is not null;
end $$;
revoke all on function take_budget(int) from public, anon, authenticated;
