const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://gttvhsraamuyammqhiqu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0dHZoc3JhYW11eWFtbXFoaXF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxMjQ5NjksImV4cCI6MjA5NTcwMDk2OX0.QfFwYZsJeHY5AEi4pTwe29454gM4hHUwddKhckT4Uf0';

const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================================
// CATEGORIES — matches the actual Brü Haus printed menu
// ============================================================
const CATEGORIES = [
  { name: 'Barista Special', slug: 'barista-special', display_order: 1 },
  { name: 'Hot Espresso', slug: 'hot-espresso', display_order: 2 },
  { name: 'Iced Espresso', slug: 'iced-espresso', display_order: 3 },
  { name: 'Matcha Lab', slug: 'matcha-lab', display_order: 4 },
  { name: 'Manual Brewings', slug: 'manual-brewings', display_order: 5 },
  { name: 'Cofftails', slug: 'cofftails', display_order: 6 },
  { name: 'Mocktails', slug: 'mocktails', display_order: 7 },
  { name: 'Frappé', slug: 'frappe', display_order: 8 },
  { name: 'Trending Tealogy', slug: 'trending-tealogy', display_order: 9 },
  { name: 'Shake It Off', slug: 'shake-it-off', display_order: 10 },
  { name: 'Protein Coffee', slug: 'protein-coffee', display_order: 11 },
  { name: 'Multigrain Sandwiches', slug: 'multigrain-sandwiches', display_order: 12 },
  { name: 'Croissant Sandwiches', slug: 'croissant-sandwiches', display_order: 13 },
  { name: 'Toast', slug: 'toast', display_order: 14 },
  { name: 'Pasta', slug: 'pasta', display_order: 15 },
  { name: 'Rice', slug: 'rice', display_order: 16 },
  { name: 'Quick Bites', slug: 'quick-bites', display_order: 17 },
  { name: 'Charcoal Burger', slug: 'charcoal-burger', display_order: 18 },
  { name: 'Salad', slug: 'salad', display_order: 19 },
  { name: 'Wraps', slug: 'wraps', display_order: 20 },
  { name: 'Hummus', slug: 'hummus', display_order: 21 },
  { name: 'Desserts', slug: 'desserts', display_order: 22 },
  { name: 'Protein Smoothie Bowl', slug: 'protein-smoothie-bowl', display_order: 23 },
];

// ============================================================
// MENU ITEMS — transcribed from actual Brü Haus printed menu
// ============================================================
const ITEMS = [
  // ── 1. BARISTA SPECIAL ──
  { categoryName: 'Barista Special', name: 'Brüs Special', price: 360,
    description: 'Signature cold brew infused with cinnamon and orange, topped with sparkling ginger ale.',
    ingredients: 'Cinnamon, Orange, Cold Brew, Ginger Ale',
    allergens: '', is_available: true, is_featured: true, display_order: 1 },
  { categoryName: 'Barista Special', name: 'Cryo Boost', price: 360,
    description: 'An energizing fusion of tart cranberry and deep cold brew, topped with Red Bull.',
    ingredients: 'Cranberry, Cold Brew, Red Bull',
    allergens: '', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Barista Special', name: 'Barista Sensations', price: 380,
    description: 'A layered sensory beverage with elderflower, litchi, espresso, and tonic water.',
    ingredients: 'Elderflower, Litchi, Espresso, Tonic Water',
    allergens: '', is_available: true, is_featured: true, display_order: 3 },

  // ── 2. HOT ESPRESSO ──
  { categoryName: 'Hot Espresso', name: 'Espresso', price: 160,
    description: 'A classic single-origin double shot pulled with precision.',
    ingredients: 'Espresso Beans, Water',
    allergens: '', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Hot Espresso', name: 'Hot Black', price: 190,
    description: 'Long black espresso diluted with hot water for a smooth, aromatic cup.',
    ingredients: 'Espresso, Hot Water',
    allergens: '', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Hot Espresso', name: 'Bonbon', price: 260,
    description: 'Sweet condensed milk layered with rich espresso for a dessert-like experience.',
    ingredients: 'Espresso, Condensed Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Hot Espresso', name: 'Cappuccino', price: 240,
    description: 'Velvety steamed milk foam perfectly balanced over a double espresso shot.',
    ingredients: 'Espresso, Steamed Milk, Milk Foam',
    allergens: 'Dairy', is_available: true, is_featured: true, display_order: 4 },
  { categoryName: 'Hot Espresso', name: 'Cortado', price: 220,
    description: 'Equal parts espresso and warm steamed milk for a balanced, smooth sip.',
    ingredients: 'Espresso, Steamed Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 5 },
  { categoryName: 'Hot Espresso', name: 'Latte', price: 260,
    description: 'Silky steamed milk poured over a double espresso with delicate microfoam art.',
    ingredients: 'Espresso, Steamed Milk',
    allergens: 'Dairy', is_available: true, is_featured: true, display_order: 6 },
  { categoryName: 'Hot Espresso', name: 'Flat White', price: 220,
    description: 'Smooth, full-bodied espresso with a thin layer of velvety microfoam.',
    ingredients: 'Espresso, Microfoam Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 7 },
  { categoryName: 'Hot Espresso', name: 'Mocha', price: 280,
    description: 'Rich espresso blended with premium dark chocolate and steamed milk.',
    ingredients: 'Espresso, Dark Chocolate, Steamed Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 8 },
  { categoryName: 'Hot Espresso', name: 'Hot Chocolate', price: 350,
    description: 'Premium Belgian dark chocolate melted into steamed whole milk.',
    ingredients: 'Belgian Dark Chocolate, Steamed Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 9 },

  // ── 3. ICED ESPRESSO ──
  { categoryName: 'Iced Espresso', name: 'Iced Espresso', price: 180,
    description: 'Chilled double espresso shot served over ice.',
    ingredients: 'Espresso, Ice',
    allergens: '', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Iced Espresso', name: 'Iced Black', price: 200,
    description: 'Cold long black espresso diluted with chilled water over ice.',
    ingredients: 'Espresso, Cold Water, Ice',
    allergens: '', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Iced Espresso', name: 'Iced Bonbon', price: 280,
    description: 'Chilled condensed milk layered with iced espresso.',
    ingredients: 'Espresso, Condensed Milk, Ice',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Iced Espresso', name: 'Iced Latte', price: 240,
    description: 'Smooth cold milk poured over iced espresso. Add Hazelnut/Vanilla @₹40.',
    ingredients: 'Espresso, Cold Milk, Ice',
    allergens: 'Dairy', is_available: true, is_featured: true, display_order: 4 },
  { categoryName: 'Iced Espresso', name: 'Vietnamese', price: 260,
    description: 'Strong Vietnamese-style espresso with sweetened condensed milk over ice.',
    ingredients: 'Espresso, Condensed Milk, Ice',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 5 },
  { categoryName: 'Iced Espresso', name: 'Iced Mocha', price: 250,
    description: 'Chilled espresso blended with dark chocolate and cold milk.',
    ingredients: 'Espresso, Dark Chocolate, Cold Milk, Ice',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 6 },
  { categoryName: 'Iced Espresso', name: 'Classic Cold Coffee', price: 260,
    description: 'Classic blended iced coffee with milk and a touch of sweetness.',
    ingredients: 'Espresso, Milk, Sugar, Ice',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 7 },
  { categoryName: 'Iced Espresso', name: 'Affogato', price: 280,
    description: 'Vanilla gelato drowned in a fresh double espresso shot.',
    ingredients: 'Espresso, Vanilla Gelato',
    allergens: 'Dairy', is_available: true, is_featured: true, display_order: 8 },
  { categoryName: 'Iced Espresso', name: 'Pistachio Affogato', price: 320,
    description: 'Premium pistachio gelato drowned in a fresh espresso shot with crushed pistachios.',
    ingredients: 'Espresso, Pistachio Gelato, Crushed Pistachios',
    allergens: 'Dairy, Nuts', is_available: true, is_featured: true, display_order: 9 },

  // ── 4. MATCHA LAB ──
  { categoryName: 'Matcha Lab', name: 'Matcha Latte (Hot/Cold)', price: 340,
    description: 'Ceremonial Uji matcha whisked with velvety steamed milk.',
    ingredients: 'Ceremonial Matcha, Steamed Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Matcha Lab', name: 'Matcha Tiramisu', price: 360,
    description: 'Cold brew matcha layered with creamy mascarpone foam.',
    ingredients: 'Matcha, Mascarpone, Cream',
    allergens: 'Dairy', is_available: true, is_featured: true, display_order: 2 },
  { categoryName: 'Matcha Lab', name: 'Matcha Tender Coconut', price: 360,
    description: 'Stone-ground matcha layered over fresh tender coconut water.',
    ingredients: 'Matcha, Fresh Tender Coconut Water',
    allergens: '', is_available: true, is_featured: true, display_order: 3 },
  { categoryName: 'Matcha Lab', name: 'Matcha Strawberry', price: 360,
    description: 'Premium matcha poured over house-cooked strawberry compote and cold milk.',
    ingredients: 'Matcha, Strawberry Compote, Cold Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Matcha Lab', name: 'Matcha Blueberry', price: 360,
    description: 'Vibrant matcha floated over organic blueberry purée and whole milk.',
    ingredients: 'Matcha, Blueberry Purée, Whole Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 5 },

  // ── 5. MANUAL BREWINGS ──
  { categoryName: 'Manual Brewings', name: 'V60 Pour Over (Hot/Iced)', price: 280,
    description: 'Single-origin beans hand-poured through a Hario V60 dripper.',
    ingredients: 'Single-Origin Coffee Beans, Filtered Water',
    allergens: '', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Manual Brewings', name: 'AeroPress (Hot/Iced)', price: 280,
    description: 'Full-bodied immersion brew with rich notes and deep caramel texture.',
    ingredients: 'Single-Origin Coffee Beans, Filtered Water',
    allergens: '', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Manual Brewings', name: 'French Press (Hot)', price: 280,
    description: 'Classic full-immersion brew with a rich, robust body.',
    ingredients: 'Single-Origin Coffee Beans, Filtered Water',
    allergens: '', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Manual Brewings', name: 'Origami Brew (Hot/Iced)', price: 280,
    description: 'Crafted on an Origami ceramic dripper for balanced body and smooth sweetness.',
    ingredients: 'Single-Origin Coffee Beans, Filtered Water',
    allergens: '', is_available: true, is_featured: true, display_order: 4 },

  // ── 6. COFFTAILS ──
  { categoryName: 'Cofftails', name: 'Whiskey Sour', price: 320,
    description: 'Non-alcoholic coffee mocktail inspired by the classic whiskey sour.',
    ingredients: 'Cold Brew, Lemon, Sugar Syrup, Bitters',
    allergens: '', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Cofftails', name: 'Classic Cold Brew', price: 280,
    description: 'Slow-steeped 18-hour cold brew served straight over ice.',
    ingredients: 'Cold Brew Coffee, Ice',
    allergens: '', is_available: true, is_featured: true, display_order: 2 },
  { categoryName: 'Cofftails', name: 'Cold Brew Lemonade', price: 300,
    description: 'Refreshing cold brew combined with fresh squeezed lemon.',
    ingredients: 'Cold Brew, Fresh Lemon, Sugar Syrup',
    allergens: '', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Cofftails', name: 'Espresso Tonic / Ginger Ale', price: 340,
    description: 'Double espresso poured over sparkling tonic or ginger ale.',
    ingredients: 'Espresso, Tonic Water / Ginger Ale, Ice',
    allergens: '', is_available: true, is_featured: true, display_order: 4 },
  { categoryName: 'Cofftails', name: 'Redbull Espresso', price: 360,
    description: 'Energy-boosted espresso layered with chilled Red Bull.',
    ingredients: 'Espresso, Red Bull, Ice',
    allergens: '', is_available: true, is_featured: false, display_order: 5 },
  { categoryName: 'Cofftails', name: 'Cold Brew Tonic', price: 320,
    description: 'Cold brew coffee poured over premium tonic water with ice.',
    ingredients: 'Cold Brew, Tonic Water, Ice',
    allergens: '', is_available: true, is_featured: false, display_order: 6 },
  { categoryName: 'Cofftails', name: 'Brüs Orange (Cold Brew Based)', price: 360,
    description: 'Cold brew layered with fresh orange juice and a citrus twist.',
    ingredients: 'Cold Brew, Fresh Orange Juice, Ice',
    allergens: '', is_available: true, is_featured: true, display_order: 7 },

  // ── 7. MOCKTAILS ──
  { categoryName: 'Mocktails', name: 'Sangria Kiss', price: 300,
    description: 'A fruity, wine-inspired non-alcoholic mocktail with mixed berries.',
    ingredients: 'Mixed Berries, Grape Juice, Orange, Soda',
    allergens: '', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Mocktails', name: 'Frizzy Blossom', price: 300,
    description: 'Floral and fizzy mocktail with elderflower and sparkling water.',
    ingredients: 'Elderflower Syrup, Lime, Sparkling Water',
    allergens: '', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Mocktails', name: 'Berry Bliss', price: 340,
    description: 'A vibrant blend of mixed berries with a sparkling finish.',
    ingredients: 'Blueberry, Raspberry, Strawberry, Soda',
    allergens: '', is_available: true, is_featured: true, display_order: 3 },
  { categoryName: 'Mocktails', name: 'Kiwi Yuzu', price: 320,
    description: 'Tangy kiwi and Japanese yuzu citrus in a refreshing chilled mocktail.',
    ingredients: 'Kiwi, Yuzu, Sugar Syrup, Soda',
    allergens: '', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Mocktails', name: 'Blue Berry Pop', price: 300,
    description: 'Effervescent blueberry soda pop with a sweet berry finish.',
    ingredients: 'Blueberry, Lemon, Soda, Sugar Syrup',
    allergens: '', is_available: true, is_featured: false, display_order: 5 },

  // ── 8. FRAPPÉ ──
  { categoryName: 'Frappé', name: 'Classic Frappé', price: 250,
    description: 'Classic blended iced coffee frappé with milk and ice.',
    ingredients: 'Espresso, Milk, Ice, Sugar',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Frappé', name: 'Hazelnut Frappé', price: 280,
    description: 'Creamy blended frappé with hazelnut syrup and espresso.',
    ingredients: 'Espresso, Hazelnut Syrup, Milk, Ice',
    allergens: 'Dairy, Nuts', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Frappé', name: 'Caramel Frappé', price: 280,
    description: 'Rich caramel blended with espresso, milk, and crushed ice.',
    ingredients: 'Espresso, Caramel Syrup, Milk, Ice',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Frappé', name: 'Mocha Frappé', price: 290,
    description: 'Chocolate and espresso blended with milk and ice.',
    ingredients: 'Espresso, Dark Chocolate, Milk, Ice',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Frappé', name: 'Irish Frappé', price: 280,
    description: 'Irish cream flavored blended coffee with espresso and milk.',
    ingredients: 'Espresso, Irish Cream Syrup, Milk, Ice',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 5 },
  { categoryName: 'Frappé', name: 'Biscoff Frappé', price: 340,
    description: 'Creamy frappé blended with crushed Lotus Biscoff and espresso.',
    ingredients: 'Espresso, Biscoff Spread, Biscoff Cookies, Milk, Ice',
    allergens: 'Dairy, Gluten', is_available: true, is_featured: true, display_order: 6 },
  { categoryName: 'Frappé', name: 'Mocha Brownie Frappé', price: 340,
    description: 'Decadent frappé blended with brownie chunks, chocolate, and espresso.',
    ingredients: 'Espresso, Brownie, Dark Chocolate, Milk, Ice',
    allergens: 'Dairy, Gluten', is_available: true, is_featured: true, display_order: 7 },

  // ── 9. TRENDING TEALOGY ──
  { categoryName: 'Trending Tealogy', name: 'Peach Ice Tea', price: 220,
    description: 'Premium black tea brewed cold with sweet peach juice and fresh mint.',
    ingredients: 'Black Tea, Peach Juice, Mint, Ice',
    allergens: '', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Trending Tealogy', name: 'Lemon Ice Tea', price: 220,
    description: 'Refreshing cold-brewed tea with fresh lemon and honey.',
    ingredients: 'Black Tea, Fresh Lemon, Honey, Ice',
    allergens: '', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Trending Tealogy', name: 'Cranberry Peach Ice Tea', price: 280,
    description: 'Fruity cold tea with cranberry and peach infusion.',
    ingredients: 'Black Tea, Cranberry, Peach, Ice',
    allergens: '', is_available: true, is_featured: true, display_order: 3 },

  // ── 10. SHAKE IT OFF ──
  { categoryName: 'Shake It Off', name: 'Biscoff Shake', price: 360,
    description: 'Velvety vanilla ice cream blended with crushed Biscoff cookies and spread.',
    ingredients: 'Vanilla Ice Cream, Biscoff Cookies, Biscoff Spread, Milk',
    allergens: 'Dairy, Gluten', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Shake It Off', name: 'Nutella Shake', price: 360,
    description: 'Creamy shake blended with Nutella hazelnut chocolate spread.',
    ingredients: 'Vanilla Ice Cream, Nutella, Milk',
    allergens: 'Dairy, Nuts', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Shake It Off', name: 'Brownie Shake', price: 360,
    description: 'Rich chocolate shake loaded with fresh brownie chunks.',
    ingredients: 'Chocolate Ice Cream, Brownie, Milk, Chocolate Sauce',
    allergens: 'Dairy, Gluten', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Shake It Off', name: 'Honey Banana Shake', price: 360,
    description: 'Natural honey and ripe banana blended with vanilla ice cream.',
    ingredients: 'Banana, Honey, Vanilla Ice Cream, Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Shake It Off', name: 'Bounty Shake', price: 350,
    description: 'Coconut and dark chocolate shake inspired by the classic Bounty bar.',
    ingredients: 'Coconut, Dark Chocolate, Vanilla Ice Cream, Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 5 },
  { categoryName: 'Shake It Off', name: 'Kitkat Shake', price: 360,
    description: 'Creamy chocolate shake blended with crushed KitKat wafers.',
    ingredients: 'Chocolate Ice Cream, KitKat, Milk, Chocolate Sauce',
    allergens: 'Dairy, Gluten', is_available: true, is_featured: false, display_order: 6 },
  { categoryName: 'Shake It Off', name: 'Ferrero Rocher Shake', price: 420,
    description: 'Decadent shake loaded with crushed Ferrero Rocher, toasted hazelnuts, and fudge.',
    ingredients: 'Ferrero Rocher, Hazelnuts, Chocolate, Vanilla Ice Cream, Milk',
    allergens: 'Dairy, Nuts', is_available: true, is_featured: true, display_order: 7 },
  { categoryName: 'Shake It Off', name: 'Mixed Berries Shake', price: 360,
    description: 'Refreshing berry shake with a blend of blueberries, strawberries, and raspberries.',
    ingredients: 'Blueberry, Strawberry, Raspberry, Vanilla Ice Cream, Milk',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 8 },

  // ── 11. PROTEIN COFFEE ──
  { categoryName: 'Protein Coffee', name: 'Regular Protein Coffee', price: 180,
    description: 'Double shot espresso blended with 25g premium whey protein isolate.',
    ingredients: 'Espresso, Whey Protein Isolate, Water',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Protein Coffee', name: 'Tiramisu Protein Coffee', price: 180,
    description: 'Tiramisu-flavored protein coffee with espresso and whey.',
    ingredients: 'Espresso, Tiramisu Whey Protein, Water',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Protein Coffee', name: 'Mocha Protein Coffee', price: 180,
    description: 'Rich mocha protein coffee with chocolate whey and espresso.',
    ingredients: 'Espresso, Chocolate Whey Protein, Water',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Protein Coffee', name: 'Caramel Protein Coffee', price: 180,
    description: 'Caramel-flavored protein coffee blended with espresso.',
    ingredients: 'Espresso, Caramel Whey Protein, Water',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Protein Coffee', name: 'Hazelnut Protein Coffee', price: 180,
    description: 'Hazelnut-flavored protein coffee with espresso and whey.',
    ingredients: 'Espresso, Hazelnut Whey Protein, Water',
    allergens: 'Dairy, Nuts', is_available: true, is_featured: false, display_order: 5 },

  // ── 12. MULTIGRAIN SANDWICHES ──
  { categoryName: 'Multigrain Sandwiches', name: 'Classic Salad Sandwich', price: 320,
    description: 'Multigrain bread loaded with fresh vegetables and creamy hummus.',
    ingredients: 'Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Creamy Hummus, Pesto, Tomato Sesame',
    allergens: 'Gluten', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Multigrain Sandwiches', name: 'Paneer Sandwich', price: 380,
    description: 'Multigrain sandwich with herb-marinated paneer and fresh vegetables.',
    ingredients: 'Paneer, Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Creamy Hummus, Pesto, Tomato Sesame',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Multigrain Sandwiches', name: 'Mushroom Sandwich', price: 380,
    description: 'Multigrain sandwich with sautéed mushrooms, jalapeño, and veggies.',
    ingredients: 'Mushroom, Jalapeño, Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Creamy Hummus, Pesto, Tomato Sesame',
    allergens: 'Gluten', is_available: true, is_featured: false, display_order: 3 },

  // ── 13. CROISSANT SANDWICHES ──
  { categoryName: 'Croissant Sandwiches', name: 'Classic Croissant Sandwich', price: 380,
    description: 'Flaky buttery croissant filled with fresh garden vegetables.',
    ingredients: 'Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Creamy Hummus, Pesto, Tomato Sesame',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Croissant Sandwiches', name: 'Paneer Croissant Sandwich', price: 420,
    description: 'Buttery croissant stuffed with herb-marinated paneer and veggies.',
    ingredients: 'Paneer, Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Creamy Hummus, Pesto, Tomato Sesame',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: true, display_order: 2 },
  { categoryName: 'Croissant Sandwiches', name: 'Mushroom Croissant Sandwich', price: 420,
    description: 'Croissant with sautéed mushrooms, jalapeño, and fresh vegetables.',
    ingredients: 'Mushroom, Jalapeño, Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Creamy Hummus, Pesto, Tomato Sesame',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 3 },

  // ── 14. TOAST ──
  { categoryName: 'Toast', name: 'Mushroom Toast', price: 420,
    description: 'Toasted artisan bread topped with sautéed wild mushrooms.',
    ingredients: 'Artisan Bread, Wild Mushrooms, Garlic, Herbs, Butter',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Toast', name: 'Avocado Toast', price: 450,
    description: 'Smashed avocado on toasted artisan bread with herbs and seeds.',
    ingredients: 'Artisan Bread, Avocado, Cherry Tomato, Seeds, Herbs',
    allergens: 'Gluten', is_available: true, is_featured: true, display_order: 2 },

  // ── 15. PASTA ──
  { categoryName: 'Pasta', name: 'Arrabbiata Pasta', price: 420,
    description: 'Classic penne in a spicy tomato and garlic sauce.',
    ingredients: 'Penne, Tomato, Garlic, Chili Flakes, Olive Oil, Basil',
    allergens: 'Gluten', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Pasta', name: 'Alfredo Pasta', price: 420,
    description: 'Creamy white sauce pasta with parmesan and butter.',
    ingredients: 'Penne, Cream, Butter, Parmesan, Garlic',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Pasta', name: 'Pink Sauce Pasta', price: 420,
    description: 'Penne in a beautiful blend of tomato and cream sauce.',
    ingredients: 'Penne, Tomato, Cream, Garlic, Herbs',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: true, display_order: 3 },
  { categoryName: 'Pasta', name: 'Pesto Pasta', price: 460,
    description: 'Fresh basil pesto tossed with penne and parmesan.',
    ingredients: 'Penne, Basil Pesto, Parmesan, Pine Nuts, Olive Oil',
    allergens: 'Gluten, Dairy, Nuts', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Pasta', name: 'Aglio Olio Spaghetti', price: 500,
    description: 'Classic Italian spaghetti with garlic, chili, and olive oil.',
    ingredients: 'Spaghetti, Garlic, Chili Flakes, Olive Oil, Parsley',
    allergens: 'Gluten', is_available: true, is_featured: true, display_order: 5 },

  // ── 16. RICE ──
  { categoryName: 'Rice', name: 'Mexican Rice with Gravy', price: 440,
    description: 'Spiced Mexican-style rice served with rich tomato gravy.',
    ingredients: 'Basmati Rice, Kidney Beans, Corn, Tomato, Spices, Gravy',
    allergens: '', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Rice', name: 'Burnt Garlic Rice with Cheese Sauce', price: 480,
    description: 'Fragrant garlic rice drizzled with creamy cheese sauce.',
    ingredients: 'Basmati Rice, Burnt Garlic, Cheese Sauce, Herbs',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Rice', name: 'Herb Rice with Cheese Sauce', price: 480,
    description: 'Aromatic herb-infused rice served with a rich cheese sauce.',
    ingredients: 'Basmati Rice, Mixed Herbs, Cheese Sauce',
    allergens: 'Dairy', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Rice', name: 'Pesto Rice with Pesto Sauce', price: 480,
    description: 'Basil pesto-flavored rice served with extra pesto sauce.',
    ingredients: 'Basmati Rice, Basil Pesto, Pine Nuts, Parmesan',
    allergens: 'Dairy, Nuts', is_available: true, is_featured: true, display_order: 4 },

  // ── 17. QUICK BITES ──
  { categoryName: 'Quick Bites', name: 'Salted Fries', price: 220,
    description: 'Crispy golden fries seasoned with sea salt.',
    ingredients: 'Potato, Sea Salt, Oil',
    allergens: '', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Quick Bites', name: 'Peri Peri Fries', price: 250,
    description: 'Crispy fries tossed in house-blend peri peri seasoning.',
    ingredients: 'Potato, Peri Peri Seasoning, Oil',
    allergens: '', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Quick Bites', name: 'Potato Wedges Salted', price: 260,
    description: 'Thick-cut potato wedges, golden and salted.',
    ingredients: 'Potato, Sea Salt, Herbs, Oil',
    allergens: '', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Quick Bites', name: 'Potato Wedges Peri Peri', price: 280,
    description: 'Thick potato wedges dusted with peri peri spice blend.',
    ingredients: 'Potato, Peri Peri Seasoning, Oil',
    allergens: '', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Quick Bites', name: 'Garlic Bread', price: 260,
    description: 'Toasted baguette brushed with garlic butter and herbs.',
    ingredients: 'Baguette, Garlic Butter, Herbs',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 5 },
  { categoryName: 'Quick Bites', name: 'Cheese Garlic Bread', price: 280,
    description: 'Garlic bread loaded with melted mozzarella cheese.',
    ingredients: 'Baguette, Garlic Butter, Mozzarella, Herbs',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 6 },
  { categoryName: 'Quick Bites', name: 'Cheese Bruschetta', price: 340,
    description: 'Toasted bread topped with fresh tomatoes, basil, and melted cheese.',
    ingredients: 'Ciabatta, Tomato, Basil, Mozzarella, Olive Oil',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: true, display_order: 7 },

  // ── 18. CHARCOAL BURGER ──
  { categoryName: 'Charcoal Burger', name: 'Classic Burger with Potato Wedges', price: 320,
    description: 'Charcoal bun burger with fresh veggies, creamy hummus, and potato wedges.',
    ingredients: 'Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Sliced Cheese, Creamy Hummus, Pesto, Tomato Sesame, Potato Wedges',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Charcoal Burger', name: 'Paneer Burger with Potato Wedges', price: 380,
    description: 'Charcoal bun with grilled paneer patty and fresh vegetables.',
    ingredients: 'Paneer, Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Creamy Hummus, Pesto, Tomato, Sesame, Potato Wedges',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: true, display_order: 2 },
  { categoryName: 'Charcoal Burger', name: 'Aloo Tikki Burger with Potato Wedges', price: 350,
    description: 'Charcoal bun with crispy aloo tikki, jalapeño, and fresh veggies.',
    ingredients: 'Aloo Tikki, Jalapeño, Carrot, Red Yellow Peppers, Onion, Lettuce, Cabbage, Creamy Hummus, Pesto, Potato Wedges',
    allergens: 'Gluten', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Charcoal Burger', name: 'Mushroom Burger with Potato Wedges', price: 380,
    description: 'Charcoal bun stuffed with sautéed mushrooms and fresh vegetables.',
    ingredients: 'Mushroom, Cabbage, Carrot, Capsicum, Onion, Lettuce, Cheese Slice, Potato Wedges',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 4 },

  // ── 19. SALAD ──
  { categoryName: 'Salad', name: 'Paneer Paradise (Hot)', price: 420,
    description: 'Warm salad with paneer, broccoli, baby corn, and creamy hummus.',
    ingredients: 'Broccoli, Baby Corn, Zucchini, Lettuce, Cherry Tomato, Olives, Veggies, Cheese, Hummus',
    allergens: 'Dairy', is_available: true, is_featured: true, display_order: 1 },
  { categoryName: 'Salad', name: 'Sauteed Corn Herb Salad (Hot/Cold)', price: 340,
    description: 'Sautéed corn tossed with herbs, lettuce, and sweet chilly sauce.',
    ingredients: 'Corn, Lettuce, Cherry Tomato, Veggies, Sweet Chilly Sauce',
    allergens: '', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Salad', name: 'Spicy Soya Salad (Hot)', price: 370,
    description: 'Warm spicy soya chunks tossed with greens and schezwan sauce.',
    ingredients: 'Soya Chunks, Lettuce, Cherry Tomato, Veggies, Schezwan Sauce',
    allergens: 'Soy', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Salad', name: 'Beans Sprout Salad (Hot/Cold)', price: 370,
    description: 'Fresh bean sprouts with veggies, pomegranate, and lemon dressing.',
    ingredients: 'Sprouts, Lettuce, Cherry Tomato, Veggies, Lemon, Pomegranate, Coriander',
    allergens: '', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Salad', name: 'Quinoa Salad (Hot)', price: 380,
    description: 'Warm quinoa bowl with fresh veggies and herbs.',
    ingredients: 'Quinoa, Lettuce, Cherry Tomato, Veggies, Coriander',
    allergens: '', is_available: true, is_featured: true, display_order: 5 },
  { categoryName: 'Salad', name: 'Peanut Melody Salad (Hot)', price: 370,
    description: 'Crunchy peanut salad with greens and sweet chilly dressing.',
    ingredients: 'Peanuts, Lettuce, Cherry Tomato, Veggies, Coriander, Sweet Chilly Sauce',
    allergens: 'Nuts', is_available: true, is_featured: false, display_order: 6 },
  { categoryName: 'Salad', name: 'Sauteed Exotic Veg Salad (Hot)', price: 350,
    description: 'Warm exotic sautéed vegetables with broccoli, baby corn, and zucchini.',
    ingredients: 'Broccoli, Baby Corn, Zucchini, Lettuce, Cherry Tomato, Veggies',
    allergens: '', is_available: true, is_featured: false, display_order: 7 },
  { categoryName: 'Salad', name: 'Caesar Salad (Cold)', price: 280,
    description: 'Classic cold caesar salad with crispy croutons and yogurt dressing.',
    ingredients: 'Lettuce, Cherry Tomato, Bread Croutons, Yogurt Dressing',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 8 },

  // ── 20. WRAPS ──
  { categoryName: 'Wraps', name: 'Vegetable Wrap', price: 280,
    description: 'Flour tortilla loaded with fresh crunchy vegetables and cheese.',
    ingredients: 'Red Yellow Peppers, Onion, Red Cabbage, Jalapeño, Lettuce, Cheese',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Wraps', name: 'Paneer Wrap', price: 310,
    description: 'Flour tortilla with grilled paneer and fresh vegetables.',
    ingredients: 'Paneer, Red Yellow Peppers, Lettuce, Onion, Red Cabbage, Cheese',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Wraps', name: 'Mushroom Wrap', price: 310,
    description: 'Flour tortilla with sautéed mushrooms and fresh vegetables.',
    ingredients: 'Red Yellow Peppers, Mushroom, Lettuce, Red Cabbage, Cheese, Onion',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 3 },

  // ── 21. HUMMUS ──
  { categoryName: 'Hummus', name: 'Classic Hummus', price: 320,
    description: 'Traditional creamy chickpea hummus with olive oil and pita.',
    ingredients: 'Chickpeas, Tahini, Lemon, Garlic, Olive Oil, Pita Bread',
    allergens: 'Gluten, Sesame', is_available: true, is_featured: false, display_order: 1 },
  { categoryName: 'Hummus', name: 'Beetroot Hummus', price: 340,
    description: 'Vibrant beetroot-infused hummus with pita bread.',
    ingredients: 'Chickpeas, Beetroot, Tahini, Lemon, Garlic, Pita Bread',
    allergens: 'Gluten, Sesame', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Hummus', name: 'Pesto Hummus', price: 340,
    description: 'Basil pesto blended hummus served with warm pita.',
    ingredients: 'Chickpeas, Basil Pesto, Tahini, Lemon, Garlic, Pita Bread',
    allergens: 'Gluten, Nuts, Sesame', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Hummus', name: 'Avocado Hummus', price: 400,
    description: 'Creamy avocado and chickpea hummus with warm pita.',
    ingredients: 'Chickpeas, Avocado, Tahini, Lemon, Garlic, Pita Bread',
    allergens: 'Gluten, Sesame', is_available: true, is_featured: true, display_order: 4 },
  { categoryName: 'Hummus', name: 'Signature Lebanese Platter', price: 860,
    description: 'Ultimate gourmet platter: warm pita, falafel, beetroot & classic hummus, muhammara sauce, and fattoush salad.',
    ingredients: 'Pita Bread, Falafel, Hummus, Muhammara Sauce, Fattoush Salad',
    allergens: 'Gluten, Sesame', is_available: true, is_featured: true, display_order: 5 },

  // ── 22. DESSERTS ──
  { categoryName: 'Desserts', name: 'NewYork Style Cheesecake', price: 260,
    description: 'Classic rich and creamy baked New York style cheesecake on a graham cracker crust.',
    ingredients: 'Cream Cheese, Graham Cracker, Butter, Sugar, Eggs, Cream',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: true, display_order: 1 },
  { categoryName: 'Desserts', name: 'Biscoff Cheesecake', price: 340,
    description: 'Creamy cheesecake with a Lotus Biscoff cookie base and caramel drizzle.',
    ingredients: 'Cream Cheese, Biscoff Cookies, Biscoff Spread, Butter, Cream',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 2 },
  { categoryName: 'Desserts', name: 'Nutella Cheesecake', price: 340,
    description: 'Hazelnut chocolate cheesecake with a chocolate cookie base.',
    ingredients: 'Cream Cheese, Nutella, Chocolate Cookies, Butter, Cream',
    allergens: 'Gluten, Dairy, Nuts', is_available: true, is_featured: false, display_order: 3 },
  { categoryName: 'Desserts', name: 'Blueberry Cheesecake', price: 340,
    description: 'Classic cheesecake topped with blueberry compote.',
    ingredients: 'Cream Cheese, Blueberry Compote, Graham Cracker, Butter, Cream',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 4 },
  { categoryName: 'Desserts', name: 'Double Chocolate Brownie', price: 260,
    description: 'Intensely fudgy double chocolate brownie with a crackly top.',
    ingredients: 'Dark Chocolate, Butter, Flour, Sugar, Eggs, Cocoa',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: false, display_order: 5 },
  { categoryName: 'Desserts', name: 'Walnut Brownie', price: 320,
    description: 'Rich chocolate brownie studded with toasted walnut pieces.',
    ingredients: 'Dark Chocolate, Walnuts, Butter, Flour, Sugar, Eggs',
    allergens: 'Gluten, Dairy, Nuts', is_available: true, is_featured: false, display_order: 6 },
  { categoryName: 'Desserts', name: 'Nutella Brownie', price: 340,
    description: 'Fudgy brownie swirled with Nutella hazelnut chocolate.',
    ingredients: 'Dark Chocolate, Nutella, Butter, Flour, Sugar, Eggs',
    allergens: 'Gluten, Dairy, Nuts', is_available: true, is_featured: false, display_order: 7 },
  { categoryName: 'Desserts', name: 'Biscoff Brownie', price: 340,
    description: 'Chocolate brownie with Biscoff cookie crumble and caramel swirl.',
    ingredients: 'Dark Chocolate, Biscoff Spread, Biscoff Cookies, Butter, Flour, Sugar',
    allergens: 'Gluten, Dairy', is_available: true, is_featured: true, display_order: 8 },

  // ── 23. PROTEIN SMOOTHIE BOWL ──
  { categoryName: 'Protein Smoothie Bowl', name: 'Chocolate Smoothie Bowl', price: 480,
    description: 'Thick chocolate smoothie bowl topped with granola, seeds, and fresh fruit.',
    ingredients: 'Banana, Chocolate Protein, Peanut Butter, Granola, Seeds, Berries',
    allergens: 'Dairy, Nuts', is_available: true, is_featured: true, display_order: 1 },
  { categoryName: 'Protein Smoothie Bowl', name: 'Mix Berries Smoothie Bowl', price: 480,
    description: 'Vibrant mixed berry smoothie bowl loaded with superfoods and toppings.',
    ingredients: 'Blueberry, Strawberry, Raspberry, Banana, Granola, Seeds, Honey',
    allergens: 'Dairy', is_available: true, is_featured: true, display_order: 2 },
];

// ============================================================
// GALLERY PHOTOS
// ============================================================
const PHOTOS = [
  { url: '/images/deja_brew_bar.jpg', caption: 'The Bar Counter', category: 'Vibes', display_order: 1 },
  { url: '/images/espresso_pour.png', caption: 'Artisanal Espresso Flow', category: 'Beverages', display_order: 2 },
  { url: '/images/artisanal_food.png', caption: 'Flaky Gourmet Croissants', category: 'Food', display_order: 3 },
  { url: '/images/bruhaus_logo_wall.jpg', caption: 'Our Slogan Wall Art', category: 'Vibes', display_order: 4 },
  { url: '/images/espresso_pour.png', caption: 'Latte Art Masterclass', category: 'Events', display_order: 5 },
  { url: '/images/deja_brew_bar.jpg', caption: 'Deja Brew Gatherings', category: 'Celebrations', display_order: 6 }
];

// ============================================================
// EVENTS
// ============================================================
const EVENTS = [
  {
    title: 'Jazz & Pour Evening',
    event_date: '2026-06-06',
    event_time: '20:30:00',
    description: 'Experience the ultimate late-night combination: a live acoustic jazz quartet playing smooth tracks, met with pour-overs and cold brew mocktails. 8:30 PM – 11:30 PM.',
    image_url: '/images/deja_brew_bar.jpg',
    is_active: true
  },
  {
    title: 'Latte Art Championship (Surat Bracket)',
    event_date: '2026-06-14',
    event_time: '16:00:00',
    description: "Surat's finest professional baristas go head-to-head in a bracket-style latte art contest. Free admission for spectators. 4:00 PM – 7:00 PM.",
    image_url: '/images/espresso_pour.png',
    is_active: true
  },
  {
    title: 'Single-Origin Cupping Masterclass',
    event_date: '2026-06-17',
    event_time: '18:30:00',
    description: 'Learn to taste coffee like a professional roaster, analyzing flavor wheels, roasting levels, and manual pouring ratios. 6:30 PM – 8:30 PM.',
    image_url: '/images/deja_brew_bar.jpg',
    is_active: true
  }
];

// ============================================================
// REVIEWS (contact_submissions)
// ============================================================
const REVIEWS = [
  {
    name: 'Aditya Shah',
    email: 'aditya@example.com',
    message: "Surat's first real specialty coffee roastery. The Origami Brew is perfectly calibrated, and the wild mushroom toast is incredible.",
    is_read: true,
    created_at: new Date('2026-05-15').toISOString()
  },
  {
    name: 'Pooja Mehta',
    email: 'pooja@example.com',
    message: "The Matcha Tender Coconut is extremely refreshing and layered. The moody jazz speakeasy ambience is unlike anything else in the city.",
    is_read: true,
    created_at: new Date('2026-05-18').toISOString()
  },
  {
    name: 'Karan Patel',
    email: 'karan@example.com',
    message: "Incredible attention to detail. From the custom microfoam art on the barista sensations to the flaky croissant sandwiches. A masterpiece.",
    is_read: true,
    created_at: new Date('2026-05-20').toISOString()
  }
];

// ============================================================
// SEED FUNCTION
// ============================================================
async function seed() {
  console.log('--- STARTING BRÜ HAUS COMPLETE DATABASE SEEDING ---');
  console.log(`Total categories: ${CATEGORIES.length}`);
  console.log(`Total menu items: ${ITEMS.length}`);

  const adminEmail = 'vishwamehta2010@gmail.com';
  const adminPass = 'vish@2010';

  try {
    // 1. Authenticate
    console.log(`\nAuthenticating: ${adminEmail}...`);
    const signInRes = await supabase.auth.signInWithPassword({ email: adminEmail, password: adminPass });
    if (signInRes.error) throw new Error(`Auth failed: ${signInRes.error.message}`);
    console.log('Authentication successful.');
    supabase.auth.setSession(signInRes.data.session);

    // 2. Clear existing data (fresh seed)
    console.log('\n--- CLEARING EXISTING DATA ---');
    await supabase.from('menu_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('Cleared menu_items.');
    await supabase.from('menu_categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('Cleared menu_categories.');
    await supabase.from('gallery_photos').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('Cleared gallery_photos.');
    await supabase.from('events').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('Cleared events.');
    await supabase.from('contact_submissions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('Cleared contact_submissions.');

    // 3. Seed Categories
    console.log('\n--- SEEDING CATEGORIES ---');
    const { data: catData, error: catError } = await supabase.from('menu_categories').insert(CATEGORIES).select();
    if (catError) throw catError;
    console.log(`Inserted ${catData.length} categories.`);

    // Build category name → ID map
    const catMap = {};
    catData.forEach((cat) => { catMap[cat.name] = cat.id; });

    // 4. Seed Menu Items (in batches to avoid payload limits)
    console.log('\n--- SEEDING MENU ITEMS ---');
    const itemsToInsert = ITEMS.map((item) => {
      const { categoryName, ...rest } = item;
      
      // Dynamically select image resembling the menu item
      let assignedImg = '/images/espresso_pour.png';
      const lowerName = rest.name.toLowerCase();
      const lowerCat = categoryName.toLowerCase();
      
      if (lowerName.includes("matcha") || lowerCat.includes("matcha")) {
        assignedImg = "/images/menu_barista_matcha.png";
      } else if (lowerCat.includes("croissant") || lowerCat.includes("toast") || lowerName.includes("croissant") || lowerName.includes("toast")) {
        assignedImg = "/images/artisanal_food.png";
      } else if (lowerCat.includes("pasta") || lowerName.includes("pasta")) {
        assignedImg = "/images/menu_food_1.png";
      } else if (lowerCat.includes("burger") || lowerName.includes("burger") || lowerName.includes("wrap") || lowerCat.includes("wraps")) {
        assignedImg = "/images/menu_food_2.png";
      } else if (lowerCat.includes("rice") || lowerName.includes("rice") || lowerName.includes("platter") || lowerCat.includes("hummus")) {
        assignedImg = "/images/menu_food_1.png";
      } else if (lowerName.includes("biscoff") || lowerName.includes("cheesecake") || lowerName.includes("ferrero") || lowerCat.includes("desserts")) {
        assignedImg = "/images/artisanal_food.png";
      }

      return { ...rest, category_id: catMap[categoryName], image_url: assignedImg };
    });

    const BATCH_SIZE = 30;
    let totalInserted = 0;
    for (let i = 0; i < itemsToInsert.length; i += BATCH_SIZE) {
      const batch = itemsToInsert.slice(i, i + BATCH_SIZE);
      let insertRes = await supabase.from('menu_items').insert(batch).select();

      if (insertRes.error) {
        const errMsg = insertRes.error.message;
        // Self-heal: if a column doesn't exist, strip it and retry
        if (errMsg.includes('Could not find the') && errMsg.includes('column')) {
          const match = errMsg.match(/column '([^']+)'/i) || errMsg.match(/'([^']+)' column/i);
          if (match && match[1]) {
            const missingCol = match[1];
            console.log(`Column "${missingCol}" not found. Stripping and retrying batch...`);
            const fixedBatch = batch.map(item => { const copy = {...item}; delete copy[missingCol]; return copy; });
            insertRes = await supabase.from('menu_items').insert(fixedBatch).select();
            if (insertRes.error) throw insertRes.error;
          } else {
            throw insertRes.error;
          }
        } else {
          throw insertRes.error;
        }
      }

      totalInserted += insertRes.data.length;
      console.log(`  Batch ${Math.floor(i/BATCH_SIZE)+1}: Inserted ${insertRes.data.length} items (total: ${totalInserted})`);
    }
    console.log(`Successfully seeded ${totalInserted} menu items.`);

    // 5. Seed Gallery Photos
    console.log('\n--- SEEDING GALLERY PHOTOS ---');
    const { data: photoData, error: photoError } = await supabase.from('gallery_photos').insert(PHOTOS).select();
    if (photoError) throw photoError;
    console.log(`Inserted ${photoData.length} gallery photos.`);

    // 6. Seed Events
    console.log('\n--- SEEDING EVENTS ---');
    const { data: eventData, error: eventError } = await supabase.from('events').insert(EVENTS).select();
    if (eventError) throw eventError;
    console.log(`Inserted ${eventData.length} events.`);

    // 7. Seed Reviews
    console.log('\n--- SEEDING REVIEWS ---');
    const { data: reviewData, error: reviewError } = await supabase.from('contact_submissions').insert(REVIEWS).select();
    if (reviewError) throw reviewError;
    console.log(`Inserted ${reviewData.length} reviews.`);

    console.log('\n=============================================');
    console.log('🎉 BRÜ HAUS COMPLETE MENU SEEDED SUCCESSFULLY! 🎉');
    console.log(`   ${CATEGORIES.length} categories`);
    console.log(`   ${totalInserted} menu items`);
    console.log(`   ${PHOTOS.length} gallery photos`);
    console.log(`   ${EVENTS.length} events`);
    console.log(`   ${REVIEWS.length} reviews`);
    console.log('=============================================');

  } catch (error) {
    console.error('\n❌ SEEDING ERROR:', error);
  }
}

seed();
