-- =============================================================================
-- Seed Data for Ayurvedic E-Commerce Store (12 Sample Products across Categories)
-- =============================================================================

insert into public.site_settings (id, brand_name, whatsapp_number, doctor_name, doctor_qualifications)
values (1, 'SRI VISHNU AYURVEDIC HEALTH CARE', '919963998779', 'Dr. S Sri Lakshmi Bai', 'Ayurvedic Physician')
on conflict (id) do nothing;

insert into public.categories (name, slug, description, image_url, display_order) values
  ('Churnas & Powders', 'churnas-powders', 'Finely milled classical herbal powders', '/images/product-herb.svg', 1),
  ('Vati & Tablets', 'vati-tablets', 'Classical Ayurvedic tablets and ghan vati', '/images/product-tablet.svg', 2),
  ('Tailams & Oils', 'tailams-oils', 'Medicated herbal oils for external & hair/skin care', '/images/product-oil.svg', 3),
  ('Kwath & Syrups', 'kwath-syrups', 'Decoctions, arishtams, and herbal syrups', '/images/product-oil.svg', 4),
  ('Lehyam & Ghee', 'lehyam-ghee', 'Traditional rasayanas, avalehas, and medicated ghritas', '/images/product-herb.svg', 5),
  ('Capsules', 'capsules', 'Convenient single-herb & polyherbal capsules', '/images/product-tablet.svg', 6)
on conflict (slug) do nothing;

insert into public.health_concerns (name, slug, display_order) values
  ('Digestion', 'digestion', 1),
  ('Immunity', 'immunity', 2),
  ('Hair', 'hair', 3),
  ('Skin', 'skin', 4),
  ('Joint Pain', 'joint-pain', 5),
  ('Stress/Sleep', 'stress-sleep', 6),
  ('Diabetes Care', 'diabetes-care', 7),
  ('Women''s Health', 'womens-health', 8)
on conflict (slug) do nothing;

insert into public.doshas (name, slug, description, display_order) values
  ('Vata', 'vata', 'Grounding and warming formulations for Vata balance', 1),
  ('Pitta', 'pitta', 'Cooling and soothing formulations for Pitta balance', 2),
  ('Kapha', 'kapha', 'Light and invigorating formulations for Kapha balance', 3)
on conflict (slug) do nothing;

insert into public.product_forms (name, slug, display_order) values
  ('Churna', 'churna', 1),
  ('Tablet', 'tablet', 2),
  ('Capsule', 'capsule', 3),
  ('Oil', 'oil', 4),
  ('Syrup', 'syrup', 5),
  ('Ghee', 'ghee', 6)
on conflict (slug) do nothing;

insert into public.brands (name, slug) values
  ('Clinic Classical', 'clinic-classical'),
  ('Vaidya Formulations', 'vaidya-formulations')
on conflict (slug) do nothing;

insert into public.banners (title, subtitle, cta_label, cta_href, display_order) values
  ('Doctor-Formulated Classical Ayurveda', 'Authentic Ayurvedic herbs prepared with traditional care. Place orders directly on WhatsApp.', 'Browse Formulations', '/products', 1),
  ('Seasonal Immunity & Digestion Support', 'Explore Triphala, Giloy, Chyawanprash, and personalized Dosha-balancing kits.', 'Shop Immunity', '/products?concern=immunity', 2),
  ('Need Guidance Before Ordering?', 'Book an online or clinic consultation with our Ayurvedic doctor.', 'Consult the Doctor', '/consult', 3);

insert into public.coupons (code, discount_type, discount_value, min_order_amount, max_discount_amount) values
  ('WELCOME10', 'percent', 10, 499, 250),
  ('AYUR50', 'flat', 50, 599, 50)
on conflict (code) do nothing;

insert into public.static_pages (slug, title, content) values
  ('about', 'About Us', 'SRI VISHNU AYURVEDIC HEALTH CARE is led by Dr. S Sri Lakshmi Bai, dedicated to providing authentic classical and clinic-tested Ayurvedic formulations. Every batch is prepared with strict attention to herb quality, traditional processing methods, and cleanliness.'),
  ('contact', 'Contact Us', 'For order enquiries, dosage questions, or clinic appointments, reach out directly via WhatsApp or visit our clinic during working hours. Our team responds promptly to help you choose the right pack sizes and track dispatches.'),
  ('faq', 'Frequently Asked Questions', 'How do I place an order?\nAdd products to your cart, enter your delivery address on checkout, and click "Place Order on WhatsApp". Your order ID is saved and sent directly to our clinic WhatsApp.\n\nHow do I pay?\nThere is no online payment gateway on this website. Payment details (UPI / bank transfer / cash on delivery where available) are confirmed manually by our team over WhatsApp.'),
  ('privacy-policy', 'Privacy Policy', 'We collect your name, phone number, email (optional), and delivery address solely to process and fulfill your Ayurvedic medicine orders and consultation requests. Your data is never sold to third parties.'),
  ('terms', 'Terms & Conditions', 'All products listed are classical or proprietary Ayurvedic preparations. Orders submitted on the website are confirmed manually over WhatsApp subject to stock availability and prescription guidance where applicable.'),
  ('shipping-policy', 'Shipping Policy', 'Orders confirmed over WhatsApp are typically dispatched within 1-2 business days across India. Standard delivery takes 3-7 business days depending on your pincode. Free shipping applies above the threshold displayed in the header banner.'),
  ('refund-policy', 'Refund & Cancellation Policy', 'Because all payments are confirmed manually over WhatsApp after order placement, cancellations prior to dispatch are processed directly with our clinic team over WhatsApp. Damaged or incorrect items reported within 48 hours of delivery with unboxing photos are eligible for replacement or refund via UPI/bank transfer.')
on conflict (slug) do nothing;

-- Seed 12 sample Ayurvedic products across all 6 categories
do $$
declare
  c_churna uuid; c_vati uuid; c_oil uuid; c_syrup uuid; c_ghee uuid; c_cap uuid;
  b_classic uuid; b_vaidya uuid;
  f_churna uuid; f_tab uuid; f_cap uuid; f_oil uuid; f_syrup uuid; f_ghee uuid;
  p_id uuid;
begin
  select id into c_churna from public.categories where slug = 'churnas-powders';
  select id into c_vati from public.categories where slug = 'vati-tablets';
  select id into c_oil from public.categories where slug = 'tailams-oils';
  select id into c_syrup from public.categories where slug = 'kwath-syrups';
  select id into c_ghee from public.categories where slug = 'lehyam-ghee';
  select id into c_cap from public.categories where slug = 'capsules';

  select id into b_classic from public.brands where slug = 'clinic-classical';
  select id into b_vaidya from public.brands where slug = 'vaidya-formulations';

  select id into f_churna from public.product_forms where slug = 'churna';
  select id into f_tab from public.product_forms where slug = 'tablet';
  select id into f_cap from public.product_forms where slug = 'capsule';
  select id into f_oil from public.product_forms where slug = 'oil';
  select id into f_syrup from public.product_forms where slug = 'syrup';
  select id into f_ghee from public.product_forms where slug = 'ghee';

  -- 1. Ashwagandha Root Churna
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_best_seller, is_featured, avg_rating, review_count)
  values ('Ashwagandha Root Churna', 'ashwagandha-churna', 'Traditional single-herb powder supporting strength and restful sleep.', 'Finely sieved Nagori Ashwagandha root powder prepared in small clinic batches.', '100% Pure Withania somnifera Root Powder.', '1/2 to 1 tsp with warm milk after dinner.', 'Supports physical vitality and calm sleep cycles.', 'Consult your doctor if pregnant or taking thyroid medication.', c_churna, b_classic, f_churna, true, true, 4.8, 24)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default, display_order) values
      (p_id, '100g', 'ASH-100', 299, 350, 35, true, 1),
      (p_id, '250g', 'ASH-250', 649, 780, 18, false, 2);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-herb.svg', 'Ashwagandha Root Churna', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('stress-sleep', 'immunity');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('vata', 'kapha');
  end if;

  -- 2. Triphala Churna
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_best_seller, avg_rating, review_count)
  values ('Triphala Churna', 'triphala-churna', 'Equal-part Amalaki, Bibhitaki, and Haritaki powder for gentle digestive support.', 'Prepared strictly according to classical Ayurvedic texts using seedless dried fruits.', 'Amalaki, Bibhitaki, Haritaki in equal proportion.', '1 tsp with lukewarm water at bedtime.', 'Supports healthy digestion and gentle cleansing.', 'Avoid during pregnancy or loose motions.', c_churna, b_classic, f_churna, true, 4.7, 31)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default, display_order) values
      (p_id, '100g', 'TRI-100', 185, 220, 42, true, 1),
      (p_id, '250g', 'TRI-250', 399, 490, 20, false, 2);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-herb.svg', 'Triphala Churna', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('digestion', 'immunity');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('vata', 'pitta', 'kapha');
  end if;

  -- 3. Brahmi Bhringraj Hair Tailam
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_best_seller, avg_rating, review_count)
  values ('Brahmi Bhringraj Hair Tailam', 'brahmi-bhringraj-oil', 'Traditional sesame-base herbal oil infused with Brahmi, Bhringraj, and Amla.', 'Slow-cooked following classical Taila Paka Vidhi in cold-pressed sesame oil.', 'Sesame Oil, Brahmi, Bhringraj, Amla, Hibiscus.', 'Warm 5-10ml gently and massage into scalp 2-3 times weekly.', 'Nourishes hair roots and supports scalp hydration.', 'For external use only.', c_oil, b_vaidya, f_oil, true, 4.9, 19)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default, display_order) values
      (p_id, '200ml', 'BRA-200', 349, 420, 28, true, 1),
      (p_id, '500ml', 'BRA-500', 749, 920, 12, false, 2);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-oil.svg', 'Brahmi Bhringraj Hair Tailam', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('hair', 'stress-sleep');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('pitta', 'vata');
  end if;

  -- 4. Giloy Ghan Vati
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_best_seller, avg_rating, review_count)
  values ('Giloy Ghan Vati', 'giloy-ghan-vati', 'Concentrated aqueous extract tablets of Guduchi for daily immune resilience.', 'Prepared from concentrated decoction of fresh Neem-grown Giloy stems.', 'Tinospora cordifolia Stem Aqueous Extract 500mg.', '1-2 tablets twice daily after meals.', 'Supports natural immune defenses and seasonal resilience.', 'Consult your doctor if managing blood sugar medications.', c_vati, b_classic, f_tab, true, 4.6, 15)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default, display_order) values
      (p_id, '60 Tablets', 'GIL-60', 240, 290, 40, true, 1),
      (p_id, '120 Tablets', 'GIL-120', 440, 550, 22, false, 2);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-tablet.svg', 'Giloy Ghan Vati', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('immunity', 'diabetes-care');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('pitta', 'kapha');
  end if;

  -- 5. Mahanarayana Tailam
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_new_arrival, avg_rating, review_count)
  values ('Mahanarayana Tailam', 'mahanarayana-tailam', 'Classical 20+ herb medicated oil for joint comfort and Abhyanga massage.', 'Authentic Bhaishajya Ratnavali formulation for external joint & muscle care.', 'Sesame Oil, Dashamoola, Ashwagandha, Shatavari, Bala.', 'Apply warm oil over joints and massage for 15 minutes.', 'Helps soothe joint stiffness and pacify Vata.', 'External use only.', c_oil, b_classic, f_oil, true, 4.8, 11)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default) values
      (p_id, '200ml', 'MAH-200', 425, 500, 19, true);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-oil.svg', 'Mahanarayana Tailam', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('joint-pain');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('vata');
  end if;

  -- 6. Kumkumadi Facial Tailam
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_new_arrival, avg_rating, review_count)
  values ('Kumkumadi Facial Tailam', 'kumkumadi-tailam', 'Traditional saffron-infused facial oil for natural radiance and skin nourishment.', 'Classical Ashtanga Hridaya facial oil featuring Kashmiri Saffron and Manjistha.', 'Kesar, Manjistha, Red Sandalwood, Yashtimadhu, Sesame Oil.', 'Apply 3-4 drops on clean damp facial skin at night.', 'Supports even skin tone and deep hydration.', 'External use only.', c_oil, b_vaidya, f_oil, true, 4.9, 14)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default) values
      (p_id, '30ml', 'KUM-30', 590, 720, 16, true);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-oil.svg', 'Kumkumadi Tailam', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('skin');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('pitta', 'vata');
  end if;

  -- 7. Shatavari Kalpa
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_new_arrival, avg_rating, review_count)
  values ('Shatavari Kalpa Granules', 'shatavari-kalpa', 'Nourishing Shatavari and cardamom formulation supporting women''s vitality.', 'Prepared with fresh Shatavari root extract and aromatic cardamom.', 'Asparagus racemosus, Elettaria cardamomum, Cane Sugar base.', '1-2 tsp with warm milk twice daily.', 'Supports women''s vitality and Pitta-Vata harmony.', 'Contains cane sugar; consult physician if monitoring glucose.', c_ghee, b_vaidya, f_ghee, true, 4.7, 9)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default) values
      (p_id, '200g', 'SHA-200', 360, 420, 25, true);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-herb.svg', 'Shatavari Kalpa', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('womens-health');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('pitta', 'vata');
  end if;

  -- 8. Nishamalaki Capsules
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_new_arrival, avg_rating, review_count)
  values ('Nishamalaki Capsules', 'nishamalaki-capsules', 'Classical Haridra and Amalaki combination supporting metabolic wellness.', 'Time-tested combination of Turmeric and Amla in vegetarian capsules.', 'Curcuma longa Rhizome & Emblica officinalis Fruit Extract.', '1-2 capsules twice daily before meals.', 'Supports healthy glucose metabolism and antioxidant defense.', 'Monitor blood sugar regularly if on prescribed medication.', c_cap, b_classic, f_cap, true, 4.5, 8)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default) values
      (p_id, '60 Capsules', 'NIS-60', 320, 380, 30, true);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-tablet.svg', 'Nishamalaki Capsules', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('diabetes-care', 'immunity');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('kapha', 'pitta');
  end if;

  -- 9. Dashamoolarishtam Syrup
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_best_seller, avg_rating, review_count)
  values ('Dashamoolarishtam', 'dashamoolarishtam', 'Classical fermented decoction supporting postpartum recovery and Vata balance.', 'Prepared via natural Sandhana Kalpana fermentation with Dashamoola roots.', 'Dashamoola, Ashwagandha, Guduchi, Draksha, Dhataki, Jaggery.', '15-20ml with equal lukewarm water after meals.', 'Supports physical strength, joint comfort, and Vata balance.', 'Consult physician if pregnant or monitoring blood sugar.', c_syrup, b_classic, f_syrup, true, 4.7, 13)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default) values
      (p_id, '450ml', 'DAS-450', 290, 340, 22, true);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-oil.svg', 'Dashamoolarishtam', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('womens-health', 'joint-pain');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('vata');
  end if;

  -- 10. Hingwashtak Churna
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, avg_rating, review_count)
  values ('Hingwashtak Churna', 'hingwashtak-churna', 'Warming digestive spice blend with roasted Hing, Trikatu, and Jeera.', 'Classical formula taken with the first bite of meals to support healthy Agni.', 'Shunthi, Maricha, Pippali, Ajwain, Saindhava Lavana, Jeera, Hing.', '1/2 tsp with ghee before meals or warm water after meals.', 'Helps ease bloating, heaviness, and sluggish digestion.', 'Use cautiously in high Pitta or acidity.', c_churna, b_classic, f_churna, 4.6, 17)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default) values
      (p_id, '100g', 'HIN-100', 210, 250, 26, true);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-herb.svg', 'Hingwashtak Churna', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('digestion');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('vata', 'kapha');
  end if;

  -- 11. Yogaraja Guggulu Vati
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, avg_rating, review_count)
  values ('Yogaraja Guggulu Tablets', 'yogaraja-guggulu', 'Traditional purified Guggulu resin tablets for joint mobility and Vata comfort.', 'Shodhit Guggulu blended with Triphala, Chitraka, and Rasna.', 'Purified Commiphora mukul, Triphala, Trikatu, Rasna, Vidanga.', '1-2 tablets twice daily with lukewarm water.', 'Supports joint mobility and balanced Vata.', 'Avoid during pregnancy.', c_vati, b_vaidya, f_tab, 4.5, 10)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default) values
      (p_id, '60 Tablets', 'YOG-60', 275, 330, 4, true);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-tablet.svg', 'Yogaraja Guggulu', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('joint-pain');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('vata', 'kapha');
  end if;

  -- 12. Brahmi Ghrita (Medicated Cow Ghee)
  insert into public.products (name, slug, short_description, description, ingredients, dosage_usage, benefits, precautions, category_id, brand_id, form_id, is_new_arrival, avg_rating, review_count)
  values ('Brahmi Ghrita', 'brahmi-ghrita', 'Clarified A2 cow ghee infused with fresh Brahmi, Vacha, and Shankhapushpi.', 'Prepared using traditional Ghrita Paka Vidhi for calm focus and sleep.', 'Cow Ghee, Bacopa monnieri, Acorus calamus, Convolvulus pluricaulis.', '1/2 to 1 tsp with warm water or milk in the morning.', 'Nourishes the nervous system and supports mental clarity.', 'Use in moderation if monitoring cholesterol.', c_ghee, b_vaidya, f_ghee, true, 4.8, 7)
  on conflict (slug) do nothing returning id into p_id;
  if p_id is not null then
    insert into public.product_variants (product_id, label, sku, price, mrp, stock, is_default) values
      (p_id, '150g', 'BRG-150', 480, 560, 14, true);
    insert into public.product_images (product_id, url, alt_text, display_order) values (p_id, '/images/product-herb.svg', 'Brahmi Ghrita', 1);
    insert into public.product_health_concerns (product_id, concern_id) select p_id, id from public.health_concerns where slug in ('stress-sleep');
    insert into public.product_doshas (product_id, dosha_id) select p_id, id from public.doshas where slug in ('pitta', 'vata');
  end if;
end $$;
