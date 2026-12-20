-- Add round_logo_url and set brand_name + logos for Sri Vishnu Ayurvedic Health Care
alter table public.site_settings
  add column if not exists round_logo_url text default '/logo-round.jpeg';

update public.site_settings
set
  brand_name = case
    when brand_name = '[BRAND NAME]' or brand_name = '' then 'Sri Vishnu Ayurvedic Health Care'
    else brand_name
  end,
  logo_url = '/logo.jpeg',
  round_logo_url = '/logo-round.jpeg',
  use_image_logo = true
where id = 1;
