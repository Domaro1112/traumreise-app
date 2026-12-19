-- ─────────────────────────────────────────────────────────────────────────────
-- Creator: Löschung des Profils (auf Antrag) und Ideen & Feedback
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) Löschantrag am Profil
alter table public.creator_profiles add column if not exists deletion_requested_at timestamptz;
alter table public.creator_profiles add column if not exists deletion_reason      text;
alter table public.creator_profiles add column if not exists deleted_at           timestamptz;

-- 2) Ideen & Feedback aus dem Creator-Bereich
create table if not exists public.creator_feedback (
  id                 uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  kind               text not null default 'idea' check (kind in ('idea', 'improvement', 'problem', 'praise')),
  message            text not null,
  screenshot_url     text,
  screenshot_path    text,
  status             text not null default 'new' check (status in ('new', 'seen', 'planned', 'done', 'declined')),
  admin_reply        text,
  replied_at         timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists creator_feedback_profile_idx on public.creator_feedback (creator_profile_id, created_at desc);
create index if not exists creator_feedback_status_idx  on public.creator_feedback (status, created_at desc);
alter table public.creator_feedback enable row level security;
grant select, insert, update, delete on public.creator_feedback to service_role;

-- 3) Profil löschen – in einem Schritt, ganz oder gar nicht.
--    Ohne Abrechnungsdaten: Profil wird komplett gelöscht.
--    Mit Abrechnungsdaten (Provisionen, Auszahlungen, Gutschriften): Diese bleiben
--    wegen der Aufbewahrungspflicht (§ 147 AO) erhalten; alles andere wird gelöscht
--    und das Profil auf einen leeren, gesperrten Eintrag ohne persönliche Daten reduziert.
--    Gibt die Beitrags-IDs zurück, damit die Website deren Bilder im Speicher löschen kann.
create or replace function public.creator_delete_profile(p_id uuid)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_app       uuid;
  v_subs      uuid[];
  v_has_books boolean;
begin
  select application_id into v_app from creator_profiles where id = p_id for update;
  if not found then raise exception 'not_found'; end if;

  if exists (select 1 from creator_payouts where creator_id = p_id and status = 'requested') then
    raise exception 'open_payout';
  end if;

  select coalesce(array_agg(id), '{}') into v_subs from creator_submissions where creator_profile_id = p_id;

  v_has_books := exists (select 1 from creator_commissions where creator_id = p_id)
              or exists (select 1 from creator_payouts     where creator_id = p_id)
              or exists (select 1 from creator_credit_notes where creator_id = p_id);

  if not v_has_books then
    delete from creator_billing where creator_id = p_id;
    delete from creator_profiles where id = p_id;            -- Rest wird mitgelöscht (cascade)
    if v_app is not null then delete from creator_applications where id = v_app; end if;
    return jsonb_build_object('mode', 'deleted', 'submission_ids', to_jsonb(v_subs));
  end if;

  -- Inhalte und persönliche Daten löschen
  delete from creator_submissions        where creator_profile_id = p_id;
  delete from creator_videos             where creator_profile_id = p_id;
  delete from creator_questions          where creator_profile_id = p_id;
  delete from creator_feedback           where creator_profile_id = p_id;
  delete from creator_visits             where creator_id = p_id;
  delete from newsletter_creator_sends   where creator_id = p_id;
  delete from creator_billing            where creator_id = p_id;   -- Gutschriften enthalten die Angaben selbst

  update creator_profiles set
    application_id = null,
    slug = 'geloescht-' || left(p_id::text, 8),
    display_name = 'Gelöschter Creator',
    contact_email = null, bio = null, short_bio = null,
    profile_image_url = null, hero_image_url = null, creator_type = null,
    topics = default, destinations = default, travel_styles = default,
    social_links = default, website_url = null, gallery_images = default,
    gallery_captions = default, featured_tips = default,
    packing_list = default, travel_profile = default,
    cta_label = null, cta_url = null, internal_notes = null,
    onboarding_token = null, onboarding_token_expires_at = null,
    ref_code = null, partner_enabled = false,
    awin_publisher_id = null, awin_direct_programs = default,
    pending_changes = null, pending_submitted_at = null,
    deletion_reason = null,
    status = 'archived',
    deleted_at = now(),
    updated_at = now()
  where id = p_id;

  if v_app is not null then delete from creator_applications where id = v_app; end if;
  return jsonb_build_object('mode', 'anonymized', 'submission_ids', to_jsonb(v_subs));
end;
$$;

revoke all on function public.creator_delete_profile(uuid) from public, anon, authenticated;
grant execute on function public.creator_delete_profile(uuid) to service_role;

notify pgrst, 'reload schema';
