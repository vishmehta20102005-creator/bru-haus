-- ==========================================================
-- BRÜ HAUS DATABASE SEED SCRIPT
-- Copy-paste this entire script into your Supabase SQL Editor
-- (Dashboard -> SQL Editor -> New Query -> Run)
-- ==========================================================

-- 1. TRUNCATE EXISTING DATA (Optional - uncomment if you want a fresh start)
-- TRUNCATE menu_items, menu_categories, gallery_photos, events, contact_submissions CASCADE;

-- 2. INSERT CATEGORIES AND SAVE THEIR IDS
-- Note: Using a temporary CTE or subqueries to map them cleanly
INSERT INTO menu_categories (name, display_order) VALUES
('Specials', 1),
('Matcha Lab', 2),
('Manual Brewings', 3),
('Tealogy & Shakes', 4),
('Protein Coffees', 5),
('Gourmet Food', 6);

-- 3. INSERT MENU ITEMS MAPPED TO CATEGORIES
INSERT INTO menu_items (category_id, title, price, description, image, tasting_notes, ingredients, origin, allergens, is_available, is_featured, display_order)
VALUES
-- specials
((SELECT id FROM menu_categories WHERE name = 'Specials' LIMIT 1), 
 'Brüs Special (Signature)', 360, 'Our signature blend of cinnamon, orange, and smooth cold brew, topped up with sparkling ginger ale.', 
 '/images/espresso_pour.png', ARRAY['Citrus Zest', 'Cinnamon Sweetness', 'Ginger Fizz'], 
 ARRAY['Signature House Cold Brew', 'Orange Essence', 'Organic Cinnamon', 'Top Up Ginger Ale'], NULL, ARRAY[]::text[], true, true, 1),

((SELECT id FROM menu_categories WHERE name = 'Specials' LIMIT 1), 
 'Cryo Boost', 360, 'An energizing fusion of tart cranberry juice and deep cold brew, topped up with Red Bull.', 
 '/images/espresso_pour.png', ARRAY['Tart Cranberry', 'Rich Espresso', 'Red Bull Spark'], 
 ARRAY['House Cold Brew', 'Cranberry Concentrate', 'Top Up Red Bull'], NULL, ARRAY[]::text[], true, false, 2),

((SELECT id FROM menu_categories WHERE name = 'Specials' LIMIT 1), 
 'Barista Sensations', 380, 'A refreshing, layered sensory beverage combining elderflower, sweet litchi, house espresso, and premium tonic.', 
 '/images/espresso_pour.png', ARRAY['Elderflower Floral', 'Sweet Litchi', 'Crisp Tonic Float'], 
 ARRAY['Double Shot Espresso', 'Elderflower Extract', 'Litchi Distillate', 'Top Up Tonic'], NULL, ARRAY[]::text[], true, true, 3),

-- matcha lab
((SELECT id FROM menu_categories WHERE name = 'Matcha Lab' LIMIT 1), 
 'Matcha Latte', 340, 'Ceremonial Uji matcha whisked with velvety steamed milk.', 
 '/images/espresso_pour.png', ARRAY['Earthy', 'Velvety Cream', 'Sweet Umami'], 
 ARRAY['Uji Ceremonial Matcha', 'Steamed Milk', 'Organic Honey'], NULL, ARRAY['Dairy'], true, false, 1),

((SELECT id FROM menu_categories WHERE name = 'Matcha Lab' LIMIT 1), 
 'Matcha Tiramisu', 360, 'Specialty cold brew matcha layered with creamy sweet mascarpone foam.', 
 '/images/espresso_pour.png', ARRAY['Sweet Mascarpone', 'Ceremonial Matcha', 'Earthy Richness'], 
 ARRAY['Mascarpone Cheese', 'Uji Matcha', 'Vanilla Extract', 'Steamed Cream'], NULL, ARRAY['Dairy'], true, true, 2),

((SELECT id FROM menu_categories WHERE name = 'Matcha Lab' LIMIT 1), 
 'Matcha Tender Coconut', 360, 'Traditional stone-ground matcha layered over refreshing fresh tender coconut water.', 
 '/images/espresso_pour.png', ARRAY['Coconut Refresh', 'Earthy Matcha', 'Natural Sweetness'], 
 ARRAY['Fresh Tender Coconut Water', 'Uji Ceremonial Matcha', 'Ice Cubes'], NULL, ARRAY[]::text[], true, true, 3),

((SELECT id FROM menu_categories WHERE name = 'Matcha Lab' LIMIT 1), 
 'Matcha Strawberry', 360, 'Premium ceremonial matcha poured over sweet house-cooked strawberry compote and cold milk.', 
 '/images/espresso_pour.png', ARRAY['Sweet Strawberry', 'Rich Matcha', 'Fruity Balance'], 
 ARRAY['House Strawberry Compote', 'Ceremonial Matcha', 'Chilled Whole Milk'], NULL, ARRAY['Dairy'], true, false, 4),

((SELECT id FROM menu_categories WHERE name = 'Matcha Lab' LIMIT 1), 
 'Matcha Blueberry', 360, 'Vibrant stone-ground green tea floated over sweet organic blueberry purée and whole milk.', 
 '/images/espresso_pour.png', ARRAY['Blueberry Jam', 'Stone Ground Matcha', 'Earthy Fruity'], 
 ARRAY['Organic Blueberry Purée', 'Ceremonial Matcha', 'Chilled Milk'], NULL, ARRAY['Dairy'], true, false, 5),

-- manual brewings
((SELECT id FROM menu_categories WHERE name = 'Manual Brewings' LIMIT 1), 
 'V60 Pour Over', 280, 'Single-origin beans hand-poured through a Hario V60 paper dripper to highlight delicate tasting notes.', 
 '/images/espresso_pour.png', ARRAY['Crisp Acidity', 'Clean Body', 'Floral Brightness'], 
 ARRAY['Chikmagalur Specialty Coffee Beans', 'Water'], 'Chikmagalur Highlands', ARRAY[]::text[], true, false, 1),

((SELECT id FROM menu_categories WHERE name = 'Manual Brewings' LIMIT 1), 
 'AeroPress', 280, 'Full-bodied immersion brew highlighting rich notes and deep caramel texture.', 
 '/images/espresso_pour.png', ARRAY['Caramel Sweetness', 'Medium Body', 'Low Acidity'], 
 ARRAY['Nilgiris Arabica Beans', 'Water'], 'Nilgiris Estates', ARRAY[]::text[], true, false, 2),

((SELECT id FROM menu_categories WHERE name = 'Manual Brewings' LIMIT 1), 
 'Origami Brew', 280, 'Crafted on an Origami ceramic dripper for a perfectly balanced body and smooth sweetness.', 
 '/images/espresso_pour.png', ARRAY['Balanced Sweetness', 'Fruity Undertones', 'Clean Finish'], 
 ARRAY['Baba Budangiri Arabica Beans', 'Water'], 'Baba Budangiri Hills', ARRAY[]::text[], true, true, 3),

-- tealogy & shakes
((SELECT id FROM menu_categories WHERE name = 'Tealogy & Shakes' LIMIT 1), 
 'Peach Ice Tea', 220, 'Premium black tea brewed cold, infused with sweet peach juice and fresh mint.', 
 '/images/espresso_pour.png', ARRAY['Peach Sweetness', 'Refreshing Mint', 'Crisp Black Tea'], 
 ARRAY['Cold Brewed Black Tea', 'Peach Juice Concentrate', 'Mint Sprigs'], NULL, ARRAY[]::text[], true, false, 1),

((SELECT id FROM menu_categories WHERE name = 'Tealogy & Shakes' LIMIT 1), 
 'Lotus Biscoff Shake', 360, 'Velvety vanilla bean ice cream blended with crushed Lotus Biscoff cookies and Biscoff spread.', 
 '/images/espresso_pour.png', ARRAY['Spiced Caramel', 'Creamy Cookie', 'Sweet Vanilla'], 
 ARRAY['Lotus Biscoff Cookies', 'Biscoff Cookie Butter', 'Vanilla Bean Ice Cream'], NULL, ARRAY['Dairy', 'Gluten'], true, false, 2),

((SELECT id FROM menu_categories WHERE name = 'Tealogy & Shakes' LIMIT 1), 
 'Ferrero Rocher Deluxe Shake', 420, 'Decadent dark chocolate shake loaded with crushed Ferrero Rocher chocolates, toasted hazelnuts, and fudge.', 
 '/images/espresso_pour.png', ARRAY['Decadent Chocolate', 'Roasted Hazelnut', 'Fudge Richness'], 
 ARRAY['Ferrero Rocher Chocolates', 'Toasted Hazelnuts', 'Dark Chocolate Fudge', 'Vanilla Ice Cream'], NULL, ARRAY['Dairy', 'Nuts', 'Gluten'], true, true, 3),

-- protein coffees
((SELECT id FROM menu_categories WHERE name = 'Protein Coffees' LIMIT 1), 
 'Protein Espresso (Specialty)', 180, 'Our specialty double shot house espresso blended with 25g of premium whey protein isolate.', 
 '/images/espresso_pour.png', ARRAY['Rich Espresso', 'High Protein', 'Smooth Caramelized Texture'], 
 ARRAY['Specialty House Espresso', 'Premium Whey Protein Isolate (25g)'], NULL, ARRAY['Dairy'], true, false, 1),

-- gourmet food
((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Classic Croissant Sandwich', 380, 'Flaky, buttery house-baked croissant filled with fresh garden greens, heirloom tomatoes, and cheddar cheese.', 
 '/images/espresso_pour.png', ARRAY['Buttery Flaky', 'Savory Cheddar', 'Fresh Herbs'], 
 ARRAY['House Butter Croissant', 'Sharp Cheddar', 'Organic Heirloom Tomatoes', 'Garden Greens'], NULL, ARRAY['Dairy', 'Gluten'], true, false, 1),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Paneer Croissant Sandwich', 420, 'Buttery croissant filled with herb-marinated paneer chunks, chipotle spread, and fresh arugula.', 
 '/images/espresso_pour.png', ARRAY['Spicy Chipotle', 'Herb Paneer', 'Buttery Pastry'], 
 ARRAY['Buttery Croissant', 'Marinated Paneer', 'Chipotle Spread', 'Wild Arugula'], NULL, ARRAY['Dairy', 'Gluten'], true, false, 2),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Wild Mushroom Toast', 420, 'Sautéed wild button and shiitake mushrooms in garlic herb butter over toasted sourdough bread.', 
 '/images/espresso_pour.png', ARRAY['Garlic Butter', 'Earthy Mushroom', 'Toasted Sourdough'], 
 ARRAY['Toasted Sourdough Bread', 'Sautéed Button Mushrooms', 'Shiitake Mushrooms', 'Garlic Butter'], NULL, ARRAY['Gluten', 'Dairy'], true, true, 3),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Gourmet Avocado Toast', 450, 'Freshly smashed Hass avocados, cherry tomatoes, and microgreens on toasted multi-grain sourdough.', 
 '/images/espresso_pour.png', ARRAY['Creamy Avocado', 'Tangy Tomatoes', 'Crisp Sourdough'], 
 ARRAY['Toasted Sourdough', 'Smashed Hass Avocados', 'Cherry Tomatoes', 'Organic Microgreens'], NULL, ARRAY['Gluten'], true, true, 4),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Pesto Pasta', 460, 'Penne pasta tossed in aromatic house-made basil cashew pesto cream, topped with shaved parmesan.', 
 '/images/espresso_pour.png', ARRAY['Aromatic Basil', 'Creamy Cashew Pesto', 'Parmesan Shavings'], 
 ARRAY['Penne Pasta', 'Fresh Basil Pesto', 'Cream Sauce', 'Parmesan Cheese'], NULL, ARRAY['Dairy', 'Gluten', 'Nuts'], true, false, 5),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Spaghetti Aglio Olio', 500, 'Classic spaghetti tossed in premium extra virgin olive oil, sliced garlic, chili flakes, and fresh parsley.', 
 '/images/espresso_pour.png', ARRAY['Garlic Punch', 'EVOO Richness', 'Spicy Chili Spark'], 
 ARRAY['Spaghetti Pasta', 'Extra Virgin Olive Oil', 'Sautéed Garlic', 'Red Chili Flakes', 'Fresh Parsley'], NULL, ARRAY['Gluten'], true, false, 6),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Burnt Garlic Rice with Cheese', 480, 'Fragrant jasmine rice sautéed with golden burnt garlic, green onions, and layered with melted cheese.', 
 '/images/espresso_pour.png', ARRAY['Burnt Garlic Flavor', 'Melted Mozzarella', 'Jasmine Fragrance'], 
 ARRAY['Jasmine Rice', 'Burnt Garlic Chunks', 'Melted Cheese Blend', 'Green Onions'], NULL, ARRAY['Dairy'], true, false, 7),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Classic Charcoal Burger', 320, 'Premium house-made veggie burger patty with smoked cheese, served in an artisanal black charcoal bun.', 
 '/images/espresso_pour.png', ARRAY['Smokey Cheddar', 'Crisp Veggie Patty', 'Artisanal Charcoal Bun'], 
 ARRAY['Black Charcoal Bun', 'Gourmet Veggie Patty', 'Smoked Cheddar Cheese', 'Secret Sauce'], NULL, ARRAY['Gluten', 'Dairy'], true, false, 8),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Paneer Hummus Wrap', 310, 'Spiced paneer cubes, beetroot hummus, garden greens, and pickled veggies wrapped in a warm flatbread.', 
 '/images/espresso_pour.png', ARRAY['Earthy Beetroot Hummus', 'Spiced Paneer', 'Pickled Tang'], 
 ARRAY['Warm Flatbread Wrap', 'Beetroot Hummus', 'Spiced Paneer Cubes', 'Pickled Veggies'], NULL, ARRAY['Dairy', 'Gluten'], true, false, 9),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'New York Cheesecake', 260, 'Classic rich and creamy baked New York style cheesecake on a buttery graham cracker crust.', 
 '/images/espresso_pour.png', ARRAY['Creamy Vanilla', 'Buttery Crust', 'Classic Baked Sweetness'], 
 ARRAY['Cream Cheese', 'Graham Crackers', 'Vanilla Extract', 'Eggs', 'Sugar'], NULL, ARRAY['Dairy', 'Gluten', 'Eggs'], true, true, 10),

((SELECT id FROM menu_categories WHERE name = 'Gourmet Food' LIMIT 1), 
 'Signature Lebanese Platter', 860, 'The ultimate gourmet speakeasy platter: warm pita bread, crispy spiced falafel, beetroot and classic hummus, smoky muhammara sauce, and refreshing fattoush salad.', 
 '/images/espresso_pour.png', ARRAY['Rich Hummus', 'Crispy Falafel', 'Smoky Muhammara', 'Warm Pita'], 
 ARRAY['Warm Pita Bread', 'Spiced Falafel', 'Beetroot Hummus', 'Smoky Muhammara Sauce', 'Fattoush Salad'], NULL, ARRAY['Gluten', 'Nuts'], true, true, 11);

-- 4. INSERT GALLERY PHOTOS
INSERT INTO gallery_photos (url, caption, category, display_order) VALUES
('/images/deja_brew_bar.jpg', 'The Bar Counter', 'vibes', 1),
('/images/espresso_pour.png', 'Artisanal Espresso Flow', 'beverages', 2),
('/images/artisanal_food.png', 'Flaky Gourmet Croissants', 'food', 3),
('/images/bruhaus_logo_wall.jpg', 'Our Slogan Wall Art', 'vibes', 4),
('/images/espresso_pour.png', 'Latte Art Masterclass', 'events', 5),
('/images/deja_brew_bar.jpg', 'Deja Brew Gatherings', 'celebrations', 6);

-- 5. INSERT EVENTS
INSERT INTO events (title, event_date, event_time, description, location, image, is_active) VALUES
('Jazz & Pour Evening', '2026-06-06', '8:30 PM – 11:30 PM', 'Experience the ultimate late-night combination: a live acoustic jazz quartet playing smooth tracks, met with pour-overs and cold brew mocktails.', 'Brü Haus Main Room', '/images/deja_brew_bar.jpg', true),
('Latte Art Championship (Surat Bracket)', '2026-06-14', '4:00 PM – 7:00 PM', 'Surat''s finest professional baristas go head-to-head in a high-stakes, bracket-style bracket latte art contest. Free admission for spectators.', 'The Barista Island', '/images/espresso_pour.png', true),
('Single-Origin Cupping Masterclass', '2026-06-17', '6:30 PM – 8:30 PM', 'Learn to taste coffee like a professional roaster, analyzing flavor wheels, roasting levels, and manual pouring ratios.', 'Roastery Bar Counter', '/images/deja_brew_bar.jpg', true);

-- 6. INSERT GUEST REVIEWS
INSERT INTO contact_submissions (name, email, rating, favorite_item, review_text, is_read, created_at) VALUES
('Aditya Shah', 'aditya@example.com', 5, 'Origami Brew & Mushroom Toast', 'Surat''s first real specialty coffee roastery. The Origami Brew is perfectly calibrated, and the wild mushroom toast is incredible.', true, NOW() - INTERVAL '10 days'),
('Pooja Mehta', 'pooja@example.com', 5, 'Matcha Tender Coconut', 'The Matcha Tender Coconut is extremely refreshing and layered. The moody jazz speakeasy ambience is unlike anything else in the city.', true, NOW() - INTERVAL '7 days'),
('Karan Patel', 'karan@example.com', 5, 'Barista Sensations', 'Incredible attention to detail. From the custom microfoam art on the barista sensations to the flaky croissant sandwiches. A masterpiece.', true, NOW() - INTERVAL '4 days');
