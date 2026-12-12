-- =====================================================================
--  QG Vacances 2027 : création de la base Supabase
--  À coller en entier dans Supabase > SQL Editor > New query, puis "Run".
--  Le script peut être relancé sans risque (il ne supprime aucune réponse).
-- =====================================================================

-- 1) La table : une ligne par pote
create table if not exists public.participants (
  prenom          text primary key,
  mois_ideal      text check (mois_ideal in ('Juin','Juillet','Août','Septembre','Peu importe')),
  dates           text check (char_length(dates) <= 80),
  mois_planb      text check (mois_planb in ('Juin','Juillet','Août','Septembre','Peu importe')),
  mois_impossible text check (mois_impossible in ('Aucun','Juin','Juillet','Août','Septembre')),
  duree           int  check (duree between 1 and 60),
  mot             text check (char_length(mot) <= 140),
  palier          int  check (palier between 1 and 5),
  votes           jsonb not null default '{}'::jsonb check (pg_column_size(votes) < 2000),
  updated_at      timestamptz not null default now()
);

-- 2) La bande (pour ajouter quelqu'un plus tard : ajoute une ligne ici et relance)
insert into public.participants (prenom) values
  ('Tibo'), ('Lucas'), ('Simon'), ('Max'), ('Clément'), ('Paul')
on conflict (prenom) do nothing;

-- 3) Date de dernière modif automatique
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_touch_participants on public.participants;
create trigger trg_touch_participants
  before update on public.participants
  for each row execute function public.touch_updated_at();

-- 4) Sécurité : tout le monde lit, tout le monde peut modifier les réponses,
--    mais personne ne peut créer, supprimer ou renommer un pote depuis le site.
alter table public.participants enable row level security;

drop policy if exists "lecture pour tous" on public.participants;
create policy "lecture pour tous" on public.participants
  for select to anon, authenticated using (true);

drop policy if exists "modif des reponses" on public.participants;
create policy "modif des reponses" on public.participants
  for update to anon, authenticated using (true) with check (true);

grant usage on schema public to anon, authenticated;
revoke all on public.participants from anon, authenticated;
grant select on public.participants to anon, authenticated;
grant update (mois_ideal, dates, mois_planb, mois_impossible, duree, mot, palier, votes)
  on public.participants to anon, authenticated;

-- 5) Temps réel : le site se met à jour tout seul quand quelqu'un répond
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'participants'
  ) then
    alter publication supabase_realtime add table public.participants;
  end if;
end $$;


-- =====================================================================
-- 6) V2 : mois classés par priorité, semaines réelles du calendrier 2027, rôle dans la bande
-- =====================================================================
alter table public.participants
  add column if not exists mois_ordre       jsonb not null default '[]'::jsonb check (pg_column_size(mois_ordre) < 300),
  add column if not exists mois_impossibles jsonb not null default '[]'::jsonb check (pg_column_size(mois_impossibles) < 300),
  add column if not exists semaines         jsonb not null default '[]'::jsonb check (pg_column_size(semaines) < 1500),
  add column if not exists role             text check (char_length(role) <= 60);

grant update (mois_ordre, mois_impossibles, semaines, role) on public.participants to anon, authenticated;
notify pgrst, 'reload schema';

-- Vérification : doit afficher les 6 potes
select prenom, mois_ordre, semaines, palier, updated_at from public.participants order by prenom;

-- =====================================================================
-- V5 : onglet "Le programme" (ce qu'on fait là-bas)
-- =====================================================================
alter table public.participants add column if not exists envies jsonb not null default '{}'::jsonb;
grant update (envies) on public.participants to anon, authenticated;

-- =====================================================================
-- 7) PHASE DE TEST : remise à zéro de toutes les réponses depuis le site
--    Le code secret est vérifié ici, dans la base (il n'apparaît pas dans le site).
--    ⚠️ Remplace CHANGE-MOI par ton code avant de lancer, et supprime cette
--    fonction quand le site est définitif :  drop function public.reset_qg(text);
-- =====================================================================
create or replace function public.reset_qg(code text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if code is distinct from 'CHANGE-MOI' then
    raise exception 'Mauvais code';
  end if;
  update public.participants set
    mois_ideal = null, dates = null, mois_planb = null, mois_impossible = null,
    duree = null, mot = null, palier = null, role = null,
    votes = '{}'::jsonb, mois_ordre = '[]'::jsonb, mois_impossibles = '[]'::jsonb, semaines = '[]'::jsonb, envies = '{}'::jsonb
  where true;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.reset_qg(text) from public;
grant execute on function public.reset_qg(text) to anon, authenticated;

-- =====================================================================
-- 8) Ajouter un pote oublié depuis le site (prénom vérifié ici, 15 personnes max)
create or replace function public.add_pote(nom text) returns text
language plpgsql security definer set search_path = public as $$
declare p text := btrim(regexp_replace(coalesce(nom, ''), '\s+', ' ', 'g'));
begin
  if char_length(p) < 2 or char_length(p) > 20 then raise exception 'Le prénom doit faire entre 2 et 20 lettres'; end if;
  if p !~ '^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ ''-]*$' then raise exception 'Que des lettres, espaces, tirets ou apostrophes'; end if;
  if lower(p) = 'test' then raise exception 'Prénom réservé'; end if;
  if exists (select 1 from participants where lower(prenom) = lower(p)) then raise exception 'Ce prénom existe déjà'; end if;
  if (select count(*) from participants) >= 15 then raise exception 'La bande est complète (15 max)'; end if;
  insert into participants (prenom) values (p);
  return p;
end $$;
revoke all on function public.add_pote(text) from public;
grant execute on function public.add_pote(text) to anon, authenticated;
