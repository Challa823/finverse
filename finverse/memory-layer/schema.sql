create table if not exists users(id uuid primary key, email text unique, name text);
create table if not exists accounts(id uuid primary key, user_id uuid, balance numeric, risk_score numeric default 0);
create table if not exists transactions(id uuid primary key, account_id uuid, amount numeric, status text, created_at timestamptz default now());
create table if not exists recommendations(id uuid primary key, user_id uuid, agent text, recommendation text, created_at timestamptz default now());
create table if not exists audit_logs(id bigserial primary key, correlation_id text, actor text, decision text, created_at timestamptz default now());
