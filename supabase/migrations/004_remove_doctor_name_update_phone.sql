-- Remove personal owner/doctor name and update phone/WhatsApp number to 919494049060
update public.site_settings
set
  brand_name = 'SRI VISHNU AYURVEDIC HEALTH CARE',
  doctor_name = 'Our Ayurvedic Team',
  doctor_qualifications = 'Traditional Care & Customer Support',
  doctor_bio = 'Dedicated to providing authentic classical and traditional Ayurvedic formulations, individualized Prakriti guidance, and attentive customer support.',
  whatsapp_number = '919494049060',
  announcement_text = 'Free shipping on orders above Rs. 799 | Authentic Ayurvedic Formulations'
where id = 1;

update public.banners
set
  title = 'Authentic Classical Ayurveda',
  subtitle = 'Traditional Ayurvedic herbs prepared with care. Place orders directly on WhatsApp.'
where title like '%Doctor-Formulated%';

update public.banners
set
  subtitle = 'Send an enquiry to Our Team for personalized wellness guidance.',
  cta_label = 'Request Guidance'
where cta_href = '/consult';

update public.static_pages
set content = 'SRI VISHNU AYURVEDIC HEALTH CARE is dedicated to providing authentic classical and traditional Ayurvedic formulations. Every batch is prepared with strict attention to herb identity, traditional processing methods, and cleanliness.'
where slug = 'about';
