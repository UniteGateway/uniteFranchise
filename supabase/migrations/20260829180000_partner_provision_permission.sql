-- Who may mint franchise-partner logins.
--
-- SUPER_ADMIN and ADMIN always can. Other staff only can when this flag is true,
-- which only those two roles may grant. Franchise partners never receive it.

alter table public.profiles
  add column if not exists can_provision_partners boolean not null default false;

comment on column public.profiles.can_provision_partners is
  'When true, a non-admin staff user may create FRANCHISE_PARTNER logins and set their passwords. SUPER_ADMIN and ADMIN always can. Must stay false for FRANCHISE_PARTNER.';

create index if not exists profiles_can_provision_partners_idx
  on public.profiles (can_provision_partners)
  where can_provision_partners;
