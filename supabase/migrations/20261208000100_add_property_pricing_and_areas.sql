alter table public.imoveis
  add column if not exists area_privativa numeric(12,2),
  add column if not exists area_total numeric(12,2),
  add column if not exists valor_venda_na boolean not null default false,
  add column if not exists valor_aluguel numeric(14,2),
  add column if not exists valor_aluguel_na boolean not null default false,
  add column if not exists condominio_na boolean not null default false,
  add column if not exists iptu_na boolean not null default false;

update public.imoveis
set area_total = metros_quadrados
where area_total is null and metros_quadrados > 0;
