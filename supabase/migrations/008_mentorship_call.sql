-- Private Mentorship: the long application became a short call request
-- (name, email, market, optional WhatsApp). The old questions become optional;
-- earlier rows keep their answers. Security is unchanged (RLS on, no policies).

alter table public.mentorship_applications
    alter column country drop not null,
    alter column experience drop not null,
    alter column trading_since drop not null,
    alter column has_strategy drop not null,
    alter column difficulties drop not null,
    alter column motivation drop not null,
    alter column goals drop not null;
