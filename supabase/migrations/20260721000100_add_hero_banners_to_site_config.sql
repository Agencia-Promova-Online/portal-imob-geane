begin;

insert into public.site_config (config_key, config_value, config_type, description)
values (
  'hero_banners',
  '[]',
  'json',
  'Lista de banners da Hero com imagens para desktop e mobile'
)
on conflict (config_key) do update
set
  config_value = coalesce(public.site_config.config_value, excluded.config_value),
  config_type = excluded.config_type,
  description = excluded.description,
  updated_at = now();

commit;
