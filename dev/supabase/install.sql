-- CUBELAND (큐브랜드): worlds that are kept online.
-- Everything of the game lives in a schema of its own that the API does not show. The only ways in are the six functions public.cubeland_*.
-- It does not use the sign-in of the project, and nothing of any other app in it is read or changed. remove.sql takes all of it away again.
--
-- There are no accounts. cubeland_start() makes a code of 16 letters and numbers (80 random bits) and tells it once. Whoever has the code
-- can list, read, write and delete the worlds that were saved with it. Only a hash of it is kept, so that nobody can read it out of here.

create schema cubeland_private;
revoke all on schema cubeland_private from public, anon, authenticated;
comment on schema cubeland_private is 'CUBELAND(큐브랜드): 온라인에 저장한 세계. API로는 보이지 않으며 public.cubeland_* 함수로만 드나듭니다.';

create table cubeland_private.players (
  id        bigint generated always as identity primary key,
  code_hash bytea not null unique check (octet_length(code_hash) = 32),
  made_at   timestamptz not null default now(),
  seen_at   timestamptz not null default now()
);
comment on table cubeland_private.players is 'CUBELAND: 이어하기 코드 하나가 한 줄. 코드 자체가 아니라 해시만 있습니다. 이름이나 이메일은 없습니다.';

-- Every save gets a number that was never used before, so a world that was deleted and saved again is never taken for the old one.
create sequence cubeland_private.rev as bigint;

create table cubeland_private.worlds (
  player   bigint not null references cubeland_private.players (id) on delete cascade,
  id       text not null,
  rev      bigint not null,
  mark     text not null,
  dev      text not null,
  was      text[] not null default '{}',
  meta     jsonb not null,
  size     integer not null,
  data     bytea not null,
  made_at  timestamptz not null default now(),
  saved_at timestamptz not null default now(),
  primary key (player, id)
) with (toast.autovacuum_vacuum_scale_factor = 0.05, toast.autovacuum_vacuum_threshold = 200);
alter table cubeland_private.worlds alter column data set storage external; -- it comes packed already
comment on table cubeland_private.worlds is 'CUBELAND: 온라인에 저장한 세계. data 는 게임이 압축한 세계 파일(gzip), meta 는 목록에 보일 이름·모드·날짜, mark 는 이 판의 표시, was 는 그 전에 다른 기기들이 두고 간 판의 표시.';

-- What each address has used today: a hash that is another one every day, never the address itself. Rows of earlier days are deleted.
create table cubeland_private.traffic (
  day       date not null,
  who       text not null,
  calls     integer not null default 0,
  starts    integer not null default 0,
  bytes_in  bigint not null default 0,
  bytes_out bigint not null default 0,
  primary key (day, who)
);
comment on table cubeland_private.traffic is 'CUBELAND: 하루 사용량 한도를 위한 숫자. 접속 주소는 날마다 바뀌는 해시로만 있고 이틀 안에 지워집니다.';

-- The limits. They can be changed here at any time; the game itself need not be touched.
create table cubeland_private.limits (
  name  text primary key,
  value bigint not null,
  what  text not null
);
comment on table cubeland_private.limits is 'CUBELAND: 한도. value 만 고치면 바로 적용됩니다.';
insert into cubeland_private.limits (name, value, what) values
  ('world_bytes',      3000000, '세계 하나의 크기'),
  ('player_worlds',         30, '코드 하나로 둘 수 있는 세계의 수'),
  ('player_bytes',    12000000, '코드 하나로 둘 수 있는 전체 크기'),
  ('all_bytes',      100000000, '모든 세계를 합친 크기'),
  ('database_bytes', 350000000, '데이터베이스 전체(다른 앱 포함)가 이보다 크면 더 받지 않음'),
  ('day_calls',           5000, '접속 주소 하나가 하루에 부르는 횟수'),
  ('day_starts',            40, '접속 주소 하나가 하루에 만드는 코드의 수'),
  ('all_day_starts',      2000, '모두가 하루에 만드는 코드의 수'),
  ('day_in',         150000000, '접속 주소 하나가 하루에 올리는 양'),
  ('day_out',         40000000, '접속 주소 하나가 하루에 받는 양'),
  ('all_day_in',     300000000, '모두가 하루에 올리는 양'),
  ('all_day_out',     80000000, '모두가 하루에 받는 세계의 양');

alter table cubeland_private.players enable row level security;
alter table cubeland_private.worlds  enable row level security;
alter table cubeland_private.traffic enable row level security;
alter table cubeland_private.limits  enable row level security;
revoke all on all tables    in schema cubeland_private from public, anon, authenticated;
revoke all on all sequences in schema cubeland_private from public, anon, authenticated;

create function cubeland_private.lim(p_name text) returns bigint
language sql stable set search_path = '' as $$
  select value from cubeland_private.limits where name = p_name
$$;

-- what the list tells about one world (the world itself is not read for it)
create function cubeland_private.about(p_id text, p_rev bigint, p_mark text, p_was text[], p_meta jsonb, p_size integer, p_at timestamptz) returns json
language sql stable set search_path = '' as $$
  select json_build_object('id', p_id, 'rev', p_rev, 'mark', p_mark, 'was', p_was, 'meta', p_meta, 'size', p_size, 'at', p_at)
$$;

create function cubeland_private.no(p_error text) returns json
language sql immutable set search_path = '' as $$
  select json_build_object('ok', false, 'error', p_error)
$$;

-- where a call comes from
create function cubeland_private.who() returns text
language plpgsql stable set search_path = '' as $$
declare address text; network inet;
begin
  address := nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip';
  if address is null then return '?'; end if;
  network := address::inet;
  if family(network) = 6 then network := network(set_masklen(network, 64)); end if;
  return left(encode(sha256(convert_to('cubeland ' || network::text || ' ' || current_date::text, 'UTF8')), 'hex'), 24);
exception when others then return '?';
end $$;

-- counts one call; false when today's limit is reached. (p_list: what goes out is only a list. It counts for the one who asks, but nobody else has to do without lists because of it.)
-- Every function counts first and locks a player afterwards, so that no two calls can wait for each other
create function cubeland_private.meter(p_in bigint, p_out bigint, p_start integer, p_list boolean default false) returns boolean
language plpgsql set search_path = '' as $$
declare w text := cubeland_private.who(); t cubeland_private.traffic; s record;
begin
  select * into t from cubeland_private.traffic where day = current_date and who = w;
  if coalesce(t.calls, 0) >= cubeland_private.lim('day_calls')
    or coalesce(t.starts, 0) + p_start > cubeland_private.lim('day_starts')
    or coalesce(t.bytes_in, 0) + p_in > cubeland_private.lim('day_in')
    or coalesce(t.bytes_out, 0) + p_out > cubeland_private.lim('day_out') then return false; end if;
  if p_in > 0 or p_out > 0 and not p_list or p_start > 0 then
    select coalesce(sum(bytes_in), 0) as i, coalesce(sum(bytes_out), 0) as o, coalesce(sum(starts), 0) as n into s from cubeland_private.traffic where day = current_date;
    if p_in > 0 and s.i + p_in > cubeland_private.lim('all_day_in') or p_out > 0 and s.o + p_out > cubeland_private.lim('all_day_out')
      or p_start > 0 and s.n + p_start > cubeland_private.lim('all_day_starts') then return false; end if;
  end if;
  -- the first call of the day from somewhere also tidies up: what was counted earlier, and codes that nobody has used for three months and that have no world
  if t.day is null then
    delete from cubeland_private.traffic where day < current_date - 1;
    delete from cubeland_private.players where id in (select p.id from cubeland_private.players p
      where p.seen_at < now() - interval '90 days' and not exists (select 1 from cubeland_private.worlds w where w.player = p.id) limit 500 for update skip locked);
  end if;
  insert into cubeland_private.traffic as q (day, who, calls, starts, bytes_in, bytes_out) values (current_date, w, 1, p_start, p_in, p_out)
    on conflict (day, who) do update set calls = q.calls + 1, starts = q.starts + excluded.starts, bytes_in = q.bytes_in + excluded.bytes_in, bytes_out = q.bytes_out + excluded.bytes_out;
  return true;
end $$;

-- whose code this is; null when there is no such code. p_lock: nobody else changes anything of this player until the call is over
create function cubeland_private.player(p_code text, p_lock boolean) returns bigint
language plpgsql set search_path = '' as $$
declare h bytea; me bigint;
begin
  if p_code is null or p_code !~ '^[0-9A-HJKMNP-TV-Z]{16}$' then return null; end if;
  h := sha256(convert_to(p_code, 'UTF8'));
  if p_lock then select id into me from cubeland_private.players where code_hash = h for update;
  else select id into me from cubeland_private.players where code_hash = h; end if;
  return me;
end $$;

-- when a code was used last, to the day
create function cubeland_private.seen(p_player bigint) returns void
language sql set search_path = '' as $$
  update cubeland_private.players set seen_at = now() where id = p_player and seen_at < now() - interval '1 day'
$$;

-- ---------- what the game calls ----------
-- The answer is always {ok: true, …} or {ok: false, error: …}:
-- busy (today's limit), code (no such code), bad (nonsense), big (world too large), mine (no room for this code), full (no room for anybody),
-- old (somebody has saved another version meanwhile; world tells which), gone (it is not here any more)

create function public.cubeland_start() returns json
language plpgsql security definer set search_path = '' as $$
declare b bytea; code text := '';
begin
  if not cubeland_private.meter(0, 0, 1) then return cubeland_private.no('busy'); end if;
  b := sha256(uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid()));
  for i in 0..15 loop code := code || substr('0123456789ABCDEFGHJKMNPQRSTVWXYZ', 1 + (get_byte(b, i) & 31), 1); end loop;
  insert into cubeland_private.players (code_hash) values (sha256(convert_to(code, 'UTF8')));
  return json_build_object('ok', true, 'code', code);
end $$;

create function public.cubeland_list(p_code text) returns json
language plpgsql security definer set search_path = '' as $$
declare me bigint; a json;
begin
  me := cubeland_private.player(p_code, false);
  if me is not null then
    a := json_build_object('ok', true,
      'worlds', (select coalesce(json_agg(cubeland_private.about(id, rev, mark, was, meta, size, saved_at) order by saved_at desc), '[]'::json) from cubeland_private.worlds where player = me),
      'room', cubeland_private.lim('player_bytes'), 'most', cubeland_private.lim('player_worlds'));
  end if;
  if not cubeland_private.meter(0, coalesce(octet_length(a::text), 0), 0, true) then return cubeland_private.no('busy'); end if;
  if me is null then return cubeland_private.no('code'); end if;
  perform cubeland_private.seen(me);
  return a;
end $$;

-- p_base: the number of the version that this one was made from, 0 for a world that is not online yet. p_mark: a word for this very version. p_dev: any word that stands for the device.
-- When another device goes on with a world, the last version of the one before is remembered by its mark: it may never have heard that it arrived, and must not take what came later for a second branch
create function public.cubeland_put(p_code text, p_id text, p_base bigint, p_mark text, p_dev text, p_meta jsonb, p_data text) returns json
language plpgsql security definer set search_path = '' as $$
declare me bigint; raw bytea; n integer; w record; there boolean; before text[] := '{}'; mine bigint; many integer; r bigint;
begin
  if p_id is null or p_id !~ '^[0-9a-z]{1,40}$' or p_mark is null or p_mark !~ '^[0-9a-z.]{1,40}$' or p_dev is null or p_dev !~ '^[0-9a-z]{1,40}$' or p_base is null or p_data is null
    or jsonb_typeof(p_meta) is distinct from 'object' or octet_length(p_meta::text) > 800 then return cubeland_private.no('bad'); end if;
  if octet_length(p_data) / 4 * 3 - 2 > cubeland_private.lim('world_bytes') then return cubeland_private.no('big'); end if;
  begin raw := decode(p_data, 'base64'); exception when others then return cubeland_private.no('bad'); end;
  n := octet_length(raw);
  if n < 1 then return cubeland_private.no('bad'); end if;
  if n > cubeland_private.lim('world_bytes') then return cubeland_private.no('big'); end if;
  if not cubeland_private.meter(n, 0, 0) then return cubeland_private.no('busy'); end if;
  me := cubeland_private.player(p_code, true);
  if me is null then return cubeland_private.no('code'); end if;
  perform cubeland_private.seen(me);

  select id, rev, mark, dev, was, meta, size, saved_at into w from cubeland_private.worlds where player = me and id = p_id;
  there := found;
  if there then
    if w.mark = p_mark then return json_build_object('ok', true, 'rev', w.rev); end if; -- this very version has arrived before; only the answer was lost
    if w.rev <> p_base then return json_build_object('ok', false, 'error', 'old', 'world', cubeland_private.about(w.id, w.rev, w.mark, w.was, w.meta, w.size, w.saved_at)); end if;
    before := w.was;
    if w.dev <> p_dev then before := (array[w.mark] || before)[1:20]; end if;
  elsif p_base <> 0 then return cubeland_private.no('gone'); end if;

  select coalesce(sum(size), 0), count(*) into mine, many from cubeland_private.worlds where player = me;
  if there then mine := mine - w.size; elsif many >= cubeland_private.lim('player_worlds') then return cubeland_private.no('mine'); end if;
  if mine + n > cubeland_private.lim('player_bytes') then return cubeland_private.no('mine'); end if;
  if not there or n > w.size then
    if (select coalesce(sum(size), 0) from cubeland_private.worlds) + n - (case when there then w.size else 0 end) > cubeland_private.lim('all_bytes')
      or pg_database_size(current_database()) + n > cubeland_private.lim('database_bytes') then return cubeland_private.no('full'); end if;
  end if;

  r := nextval('cubeland_private.rev');
  insert into cubeland_private.worlds as q (player, id, rev, mark, dev, was, meta, size, data) values (me, p_id, r, p_mark, p_dev, before, p_meta, n, raw)
    on conflict (player, id) do update set rev = excluded.rev, mark = excluded.mark, dev = excluded.dev, was = excluded.was, meta = excluded.meta, size = excluded.size, data = excluded.data, saved_at = now();
  return json_build_object('ok', true, 'rev', r);
end $$;

create function public.cubeland_get(p_code text, p_id text) returns json
language plpgsql security definer set search_path = '' as $$
declare me bigint; n integer; w record;
begin
  me := cubeland_private.player(p_code, false);
  if me is not null then select size into n from cubeland_private.worlds where player = me and id = p_id; end if;
  if not cubeland_private.meter(0, coalesce(n, 0) * 4 / 3, 0) then return cubeland_private.no('busy'); end if; -- (it goes out as text, which is longer)
  if me is null then return cubeland_private.no('code'); end if;
  perform cubeland_private.seen(me);
  if n is null then return cubeland_private.no('gone'); end if;
  select rev, mark, data into w from cubeland_private.worlds where player = me and id = p_id;
  if not found then return cubeland_private.no('gone'); end if;
  return json_build_object('ok', true, 'rev', w.rev, 'mark', w.mark, 'data', translate(encode(w.data, 'base64'), E'\n', ''));
end $$;

-- p_base: the version that is meant. Something newer that somebody saved meanwhile is not thrown away unseen
create function public.cubeland_delete(p_code text, p_id text, p_base bigint) returns json
language plpgsql security definer set search_path = '' as $$
declare me bigint; w record;
begin
  if not cubeland_private.meter(0, 0, 0) then return cubeland_private.no('busy'); end if;
  me := cubeland_private.player(p_code, true);
  if me is null then return cubeland_private.no('code'); end if;
  perform cubeland_private.seen(me);
  select rev into w from cubeland_private.worlds where player = me and id = p_id;
  if found then
    if w.rev is distinct from p_base then return cubeland_private.no('old'); end if;
    delete from cubeland_private.worlds where player = me and id = p_id;
  end if;
  return json_build_object('ok', true);
end $$;

-- everything that was saved with this code, and the code itself
create function public.cubeland_forget(p_code text) returns json
language plpgsql security definer set search_path = '' as $$
declare me bigint;
begin
  if not cubeland_private.meter(0, 0, 0) then return cubeland_private.no('busy'); end if;
  me := cubeland_private.player(p_code, true);
  if me is null then return cubeland_private.no('code'); end if;
  delete from cubeland_private.players where id = me;
  return json_build_object('ok', true);
end $$;

revoke all on all functions in schema cubeland_private from public, anon, authenticated;
revoke all on function public.cubeland_start(), public.cubeland_list(text), public.cubeland_put(text, text, bigint, text, text, jsonb, text), public.cubeland_get(text, text), public.cubeland_delete(text, text, bigint), public.cubeland_forget(text) from public;
grant execute on function public.cubeland_start(), public.cubeland_list(text), public.cubeland_put(text, text, bigint, text, text, jsonb, text), public.cubeland_get(text, text), public.cubeland_delete(text, text, bigint), public.cubeland_forget(text) to anon, authenticated;

comment on function public.cubeland_start() is 'CUBELAND: 새 이어하기 코드를 만듭니다.';
comment on function public.cubeland_list(text) is 'CUBELAND: 이 코드로 저장한 세계의 목록.';
comment on function public.cubeland_put(text, text, bigint, text, text, jsonb, text) is 'CUBELAND: 세계 하나를 저장합니다. 다른 기기가 그 사이 저장했으면 덮어쓰지 않습니다.';
comment on function public.cubeland_get(text, text) is 'CUBELAND: 세계 하나를 받습니다.';
comment on function public.cubeland_delete(text, text, bigint) is 'CUBELAND: 세계 하나를 온라인에서 지웁니다.';
comment on function public.cubeland_forget(text) is 'CUBELAND: 이 코드와 그 세계를 모두 지웁니다.';
