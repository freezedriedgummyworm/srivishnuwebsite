-- Update brand name, doctor details, WhatsApp number, and remove unverified certification copy
update public.site_settings
set
  brand_name = 'SRI VISHNU AYURVEDIC HEALTH CARE',
  doctor_name = 'Dr. S Sri Lakshmi Bai',
  doctor_qualifications = 'Ayurvedic Physician',
  whatsapp_number = '919963998779',
  logo_url = '/logo.jpeg',
  round_logo_url = '/logo-round.jpeg',
  use_image_logo = true
where id = 1;

update public.categories
set description = 'Classical Ayurvedic tablets and ghan vati'
where slug = 'vati-tablets';

update public.banners
set subtitle = 'Authentic Ayurvedic herbs prepared with traditional care. Place orders directly on WhatsApp.'
where subtitle like '%GMP%';

update public.static_pages
set content = 'SRI VISHNU AYURVEDIC HEALTH CARE is led by Dr. S Sri Lakshmi Bai, dedicated to providing authentic classical and clinic-tested Ayurvedic formulations. Every batch is prepared with strict attention to herb identity, traditional processing methods, and cleanliness.'
where slug = 'about';
