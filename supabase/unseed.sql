-- Removes the sample prices added by supabase/seed.sql (real reports are untouched).
delete from prices where sample;
