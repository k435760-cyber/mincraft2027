-- Takes everything of CUBELAND out of the project again, with all worlds that were saved online. Other apps are not touched.
drop function if exists public.cubeland_start(), public.cubeland_list(text), public.cubeland_put(text, text, bigint, text, text, jsonb, text), public.cubeland_get(text, text), public.cubeland_delete(text, text, bigint), public.cubeland_forget(text);
drop schema if exists cubeland_private cascade;
