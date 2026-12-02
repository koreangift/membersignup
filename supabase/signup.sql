begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[a-z0-9_]{3,20}$'),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 100),
  address text not null check (char_length(btrim(address)) between 1 and 500),
  created_at timestamptz not null default now(),
  constraint profiles_username_unique unique (username)
);

alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;

create policy "Members can read their own profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

create function public.create_member_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, full_name, address)
  values (
    new.id,
    lower(btrim(new.raw_user_meta_data ->> 'username')),
    btrim(new.raw_user_meta_data ->> 'full_name'),
    btrim(new.raw_user_meta_data ->> 'address')
  );
  return new;
end;
$$;

revoke execute on function public.create_member_profile()
from public, anon, authenticated;

create trigger create_member_profile_after_signup
after insert on auth.users
for each row execute function public.create_member_profile();

commit;
