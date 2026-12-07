-- The paid Alture Education lessons. They are never in the public code: the owner
-- uploads them here from her computer, and the server sends a module only to someone
-- who has bought the programme. Row level security is on with no policies: only the
-- server (service role) can read or write this table.

create table if not exists public.education_content (
    module int primary key check (module between 1 and 7),
    body jsonb not null,
    updated_at timestamptz not null default now()
);

alter table public.education_content enable row level security;
