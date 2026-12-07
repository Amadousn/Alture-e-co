-- People who asked to be told when Alture Education opens. One email, on opening day.
-- Written only by the server (service role) from /api/launch-list.
-- Row level security is on with no policies: nobody else can read or write it.

create table if not exists public.launch_list (
    email text primary key check (char_length(email) between 5 and 200),
    source text not null default 'education-free-end',
    created_at timestamptz not null default now()
);

alter table public.launch_list enable row level security;
