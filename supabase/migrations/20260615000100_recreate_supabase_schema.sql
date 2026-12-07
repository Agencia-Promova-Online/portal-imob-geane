begin;

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.imoveis (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text not null,
  descricao_detalhada text,
  metros_quadrados numeric(12,2) not null default 0,
  area_privativa numeric(12,2),
  area_total numeric(12,2),
  unidade_area text not null default 'm²' check (unidade_area in ('m²', 'ha')),
  valor numeric(14,2) not null default 0,
  valor_venda_na boolean not null default false,
  valor_aluguel numeric(14,2),
  valor_aluguel_na boolean not null default false,
  quartos integer not null default 0,
  banheiros integer not null default 0,
  garagem integer not null default 0,
  tipo text not null check (tipo in ('apartamento','casa','kitnet','cobertura','sobrado','chacara','fazenda','terreno')),
  bairro text not null,
  cidade text not null,
  estado varchar(2) not null,
  cep text,
  endereco_completo text,
  ano_construcao integer,
  condicao text check (condicao in ('novo','seminovo','usado','reformado','na_planta')),
  mobiliado boolean default false,
  aceita_financiamento boolean default false,
  aceita_fgts boolean default false,
  iptu numeric(12,2),
  iptu_na boolean not null default false,
  condominio numeric(12,2),
  condominio_na boolean not null default false,
  caracteristicas jsonb not null default '[]'::jsonb,
  comodidades jsonb not null default '[]'::jsonb,
  suites integer default 0,
  vagas_cobertas integer default 0,
  vagas_descobertas integer default 0,
  andar integer,
  total_andares integer,
  elevador boolean default false,
  portaria_24h boolean default false,
  piscina boolean default false,
  academia boolean default false,
  salao_festas boolean default false,
  playground boolean default false,
  quadra_esportiva boolean default false,
  jardim boolean default false,
  churrasqueira boolean default false,
  area_servico boolean default false,
  despensa boolean default false,
  escritorio boolean default false,
  varanda boolean default false,
  sacada boolean default false,
  vista_mar boolean default false,
  vista_cidade boolean default false,
  vista_parque boolean default false,
  orientacao_solar text check (orientacao_solar in ('norte','sul','leste','oeste','nordeste','noroeste','sudeste','sudoeste')),
  capa text,
  link_localizacao text,
  link_video text,
  campos_visiveis jsonb not null default '{"quartos":true,"banheiros":true,"garagem":true,"metros_quadrados":true}'::jsonb,
  campos_customizados jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.imovel_images (
  id uuid primary key default gen_random_uuid(),
  imovel_id uuid not null references public.imoveis(id) on delete cascade,
  filename text not null,
  original_name text not null,
  url text not null,
  size bigint not null default 0,
  type text not null,
  is_cover boolean not null default false,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  conteudo text not null,
  resumo text,
  autor text not null default 'Equipe ImóvelPro',
  slug text not null unique,
  status text not null default 'rascunho' check (status in ('publicado','rascunho')),
  tags text[] not null default '{}'::text[],
  imagem_capa text,
  meta_description text,
  visualizacoes integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_config (
  id uuid primary key default gen_random_uuid(),
  config_key text not null unique,
  config_value text,
  config_type text not null default 'string',
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  email text not null unique,
  password_hash text not null,
  name text not null,
  role text not null default 'admin' check (role in ('admin','super_admin')),
  status text not null default 'active' check (status in ('active','inactive')),
  last_login timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_imoveis_tipo on public.imoveis(tipo);
create index if not exists idx_imoveis_cidade on public.imoveis(cidade);
create index if not exists idx_imoveis_bairro on public.imoveis(bairro);
create index if not exists idx_imoveis_valor on public.imoveis(valor);
create index if not exists idx_imoveis_created_at on public.imoveis(created_at desc);
create index if not exists idx_imovel_images_imovel_id on public.imovel_images(imovel_id);
create index if not exists idx_imovel_images_cover on public.imovel_images(imovel_id, is_cover);
create index if not exists idx_blog_posts_status on public.blog_posts(status);
create index if not exists idx_blog_posts_created_at on public.blog_posts(created_at desc);
create index if not exists idx_admin_users_email on public.admin_users(email);
create index if not exists idx_admin_users_auth_user_id on public.admin_users(auth_user_id);

drop trigger if exists trg_imoveis_updated_at on public.imoveis;
create trigger trg_imoveis_updated_at
before update on public.imoveis
for each row execute function public.set_updated_at();

drop trigger if exists trg_blog_posts_updated_at on public.blog_posts;
create trigger trg_blog_posts_updated_at
before update on public.blog_posts
for each row execute function public.set_updated_at();

drop trigger if exists trg_site_config_updated_at on public.site_config;
create trigger trg_site_config_updated_at
before update on public.site_config
for each row execute function public.set_updated_at();

drop trigger if exists trg_admin_users_updated_at on public.admin_users;
create trigger trg_admin_users_updated_at
before update on public.admin_users
for each row execute function public.set_updated_at();

create or replace function public.is_authorized_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.auth_user_id = auth.uid()
      and au.status = 'active'
      and au.role in ('admin', 'super_admin')
  );
$$;

alter table public.imoveis enable row level security;
alter table public.imovel_images enable row level security;
alter table public.blog_posts enable row level security;
alter table public.site_config enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "imoveis_public_select" on public.imoveis;
create policy "imoveis_public_select"
on public.imoveis
for select
to anon, authenticated
using (true);

drop policy if exists "imoveis_admin_write" on public.imoveis;
create policy "imoveis_admin_write"
on public.imoveis
for all
to authenticated
using (public.is_authorized_admin())
with check (public.is_authorized_admin());

drop policy if exists "imovel_images_public_select" on public.imovel_images;
create policy "imovel_images_public_select"
on public.imovel_images
for select
to anon, authenticated
using (true);

drop policy if exists "imovel_images_admin_write" on public.imovel_images;
create policy "imovel_images_admin_write"
on public.imovel_images
for all
to authenticated
using (public.is_authorized_admin())
with check (public.is_authorized_admin());

drop policy if exists "blog_public_select_all" on public.blog_posts;
create policy "blog_public_select_all"
on public.blog_posts
for select
to anon, authenticated
using (true);

drop policy if exists "blog_admin_write" on public.blog_posts;
create policy "blog_admin_write"
on public.blog_posts
for all
to authenticated
using (public.is_authorized_admin())
with check (public.is_authorized_admin());

drop policy if exists "site_config_public_select" on public.site_config;
create policy "site_config_public_select"
on public.site_config
for select
to anon, authenticated
using (true);

drop policy if exists "site_config_admin_write" on public.site_config;
create policy "site_config_admin_write"
on public.site_config
for all
to authenticated
using (public.is_authorized_admin())
with check (public.is_authorized_admin());

drop policy if exists "admin_users_self_or_admin_select" on public.admin_users;
create policy "admin_users_self_or_admin_select"
on public.admin_users
for select
to authenticated
using (public.is_authorized_admin() or auth.uid() = auth_user_id);

drop policy if exists "admin_users_admin_write" on public.admin_users;
create policy "admin_users_admin_write"
on public.admin_users
for all
to authenticated
using (public.is_authorized_admin())
with check (public.is_authorized_admin());

insert into public.site_config (config_key, config_value, config_type, description)
values
  ('site_name', 'ImóvelPro', 'string', 'Nome do site'),
  ('primary_color', '#3B82F6', 'string', 'Cor primária'),
  ('secondary_color', '#10B981', 'string', 'Cor secundária'),
  ('logo_url', '', 'string', 'Logo principal'),
  ('logo_horizontal_url', '', 'string', 'Logo horizontal'),
  ('logo_quadrada_url', '', 'string', 'Logo quadrada'),
  ('favicon_url', '', 'string', 'Favicon'),
  ('webhook_url', 'https://meu-n8n.com/webhook/imovel', 'string', 'Webhook principal'),
  ('contact_info', '{"email":"contato@imovelpro.com","phone":"(11) 99999-9999","cnpj":"12.345.678/0001-90","address":"São Paulo, SP - Brasil","razaoSocial":"ImóvelPro Ltda","creci":""}', 'json', 'Informações de contato'),
  ('theme_config', '{"primaryColor":"#3B82F6","secondaryColor":"#10B981","logo":"","logoHorizontal":"","logoQuadrada":"","favicon":"","siteName":"ImóvelPro","webhookUrl":"https://meu-n8n.com/webhook/imovel","contactInfo":{"email":"contato@imovelpro.com","phone":"(11) 99999-9999","cnpj":"12.345.678/0001-90","address":"São Paulo, SP - Brasil","razaoSocial":"ImóvelPro Ltda","creci":""}}', 'json', 'Backup completo do tema')
on conflict (config_key) do update
set
  config_value = excluded.config_value,
  config_type = excluded.config_type,
  description = excluded.description,
  updated_at = now();

do $$
declare
  v_user_id uuid;
  v_email text := 'admin@imovelpro.com';
  v_password text := 'admin123';
begin
  select id
    into v_user_id
  from auth.users
  where email = v_email
  limit 1;

  if v_user_id is null then
    v_user_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    values (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      v_email,
      crypt(v_password, gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"name":"Administrador","role":"super_admin"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    insert into auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    )
    values (
      gen_random_uuid(),
      v_user_id,
      jsonb_build_object('sub', v_user_id::text, 'email', v_email),
      'email',
      v_user_id::text,
      now(),
      now(),
      now()
    );
  end if;

  update auth.users
  set email_confirmed_at = coalesce(email_confirmed_at, now())
  where id = v_user_id;

  insert into public.admin_users (
    auth_user_id,
    email,
    password_hash,
    name,
    role,
    status,
    last_login
  )
  values (
    v_user_id,
    v_email,
    crypt(v_password, gen_salt('bf')),
    'Administrador',
    'super_admin',
    'active',
    null
  )
  on conflict (email) do update
  set
    auth_user_id = excluded.auth_user_id,
    password_hash = excluded.password_hash,
    name = excluded.name,
    role = excluded.role,
    status = excluded.status,
    updated_at = now();
end $$;

commit;
