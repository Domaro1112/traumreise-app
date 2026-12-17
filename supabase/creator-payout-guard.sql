-- Schutz gegen doppelte Auszahlungsanforderungen (z. B. zweimal schnell geklickt):
-- Pro Creator darf es nur eine offene Auszahlung (status = 'requested') geben.
create unique index if not exists creator_payouts_one_open
  on public.creator_payouts (creator_id)
  where status = 'requested';
