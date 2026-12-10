import { Injectable, signal } from '@angular/core';
import { Product, Category, ProductFilter } from '../models/product.model';
import { GROCERY_SECTIONS, PERSONAL_CARE_SECTIONS } from '../models/grocery-categories';

// Barcode values are strings so leading zeroes are retained.
const flourArticles: Array<[string, string, string, string, number]> = [
  ['644925484295','Almond Flour',"NATURE'S HUG ORGANIC ALMOND FLOUR 350GM","Nature's Hug", 2995],
  ['8964000717554','Almond Flour','EARTH ALMOND FLOUR 180GM','Earth', 1230],
  ['094000111255','Barley Flour','KISAN BARLEY FLOUR 500GM','Kisan', 159],
  ['1174121314113','Barley Flour','NAWAB GANIC BARLEY FLOUR 200GM','Nawab Ganic', 144],
  ['1174121314168','Barley Flour','NAWAB GANIC CRACKED BARLEY 250GM','Nawab Ganic', 139],
  ['3111111502790','Coconut Flour','ECO GLOBAL COCONUT FLOUR 60GM','Eco Global', 175],
  ['8964000717387','Coconut Flour','EARTH COCONUT FLOUR ORGANIC 175GM G/FREE','Earth', 1580],
  ['8964000717752','Coconut Flour','EARTH COCONUT FLOUR REGULAR 450GM','Earth', 1580],
  ['0789232508095','Corn Flour','DORIVA CORN FLOUR 275GM','Doriva', 210],
  ['111068','Corn Flour','FOOD NET CORN FLOUR 250GM','Food Net', 175],
  ['111070','Corn Flour','FOOD NET CORN FLOUR 100GM','Food Net', 99],
  ['094000111118','Diet Flour','KISAN DIET FLOUR 1KG','Kisan', 299],
  ['1174121315226','Diet Flour','NAWAB GANIC DIET FLOUR 900GM','Nawab Ganic', 299],
  ['1174121316223','Diet Flour','NAWAB GANIC DIET FLOUR 450GM','Nawab Ganic', 189],
  ['8967815245122','Diet Flour','SUNBEAM DIET FLOUR 800GM','Sunbeam', 450],
  ['840162323070','Gluten Free Flour','HIMALAYAN CHEF SUGAR CONTROL FLOUR 800GM','Himalayan Chef', 750],
  ['840162323162','Gluten Free Flour','HIMALAYAN CHEF GLUTEN FREE FLOUR','Himalayan Chef', 750],
  ['094000111101','Millet Flour','KISAN MILLET FLOUR 500GM','Kisan', 105],
  ['9000000000704','Millet Flour','SMARTLY FRESH MILLET FLOUR 700GM','Smartly Fresh', 234],
  ['03004809083','Multigrain Flour','AL KISSAN MULTIGRAIN ATTA 2.5KG','Al Kissan', 925],
  ['0710497381703','Multigrain Flour','REEM FLOUR NUTRI MULTIGRAIN 2KG BAG','Reem', 699],
  ['094998800001','Multigrain Flour','KISAN MULTI GRAIN FLOUR 1KG','Kisan', 170],
  ['6990733002041','Organic Flour','REANA GLUTEN FREE FLOUR ORGANIC 500GM','Reana', 365],
  ['8699073300203','Organic Flour','REANA GLUTEN FREE FLOUR ORGANIC 1KG','Reana', 744],
  ['8699076600201','Organic Flour','REANA DIABETIC FLOUR ORGANIC 1KG','Reana', 649],
  ['094000111231','Other Grain Flour','KISAN WHEAT CHOKER FLOUR 500GM','Kisan', 95],
  ['2000008099028','Other Grain Flour','DAALI BAJRA FLOUR 500GM GLUTEN FREE','Daali', 189],
  ['2000019540014','Other Grain Flour','DAALI MUESLI 250GM','Daali', 769],
  ['2000019541028','Other Grain Flour','DAALI GARNOLA 250GM','Daali', 989],
  ['3111111501359','Other Grain Flour','ECO GLOBAL WHOLE OAT FIBER 500GM','Eco Global', 800],
  ['1174121314205','Porridge','NAWAB GANIC WHEAT PORRIDGE 250GM','Nawab Ganic', 129],
  ['1853779987121','Porridge','SUNBEAM BARLEY PORRIDGE FLAKES 100GM','Sunbeam', 100],
  ['2000017631035','Porridge','DAALI BARLEY PORRIDGE 300GM','Daali', 249],
  ['0745178766654','Rice Flour','BAKEA RICE FLOUR 300GM','Bakea', 115],
  ['094000111262','Rice Flour','KISAN RICE FLOUR 400GM','Kisan', 88],
  ['1174121314182','Rice Flour','NAWAB GANIC RICE FLOUR 500GM','Nawab Ganic', 229],
  ['3111111501304','Super Fine Flour','ECO GLOBAL SUPER FINE ALMOND FLOUR 300GM','Eco Global', 1680],
  ['5010478643918','Super Fine Flour','NAYAB FLOUR FINE 05KG RED','Nayab', 1095],
  ['8964002958498','Super Fine Flour','SUNRIDGE FLOUR SUPER WHITE 5KG','Sunridge', 974],
  ['8964002958702','Super Fine Flour','SUNRIDGE FLOUR SUPER 15KG','Sunridge', 2249],
  ['8966000040335','Super Fine Flour','SUNRIDGE FLOUR SUPER FINE 5KG','Sunridge', 925],
  ['8966000040342','Super Fine Flour','SUNRIDGE FLOUR SUPER FINE 10KG','Sunridge', 1660],
  ['0925100016006','Whole Grain Flour','HERITAGE FLOUR WHOLE WHEAT 5KG','Heritage', 625],
  ['124045','Whole Grain Flour','PUNJAB ATTA NO.1 20KG','Punjab Atta', 2199],
  ['124046','Whole Grain Flour','PUNJAB ATTA NO.1 10KG','Punjab Atta', 1275]
];
const flourImageBarcodes = new Set(['094000111255', '111068', '111070', '9000000000704', '03004809083', '8699073300203', '2000008099028', '2000019541028', '2000017631035', '0745178766654', '094000111262', '8964002958498', '124045', '124046']);
['1174121315226', '1174121316223', '1174121314168', '1174121314113', '644925484295', '840162323070', '840162323162', '3111111501359', '3111111501304', '3111111502790', '8964000717752', '8964000717387', '8964000717554', '2000019540014', '8966000040335', '8966000040342', '8964002958702', '8967815245122', '1853779987121', '0710497381703', '6990733002041', '8699076600201', '1174121314205', '1174121314182'].forEach(barcode => flourImageBarcodes.add(barcode));
const flourAlternateDemoBarcodes = new Set(['124045', '8964002958702', '1174121315226', '840162323162']);
const flourProducts: Product[] = flourArticles.map(([barcode, subSubCategory, title, brand, price], index) => ({
  id: 20000 + index, barcode, title, brand, category: 'Groceries', categorySlug: 'grocery', subCategory: 'Flour', subSubCategory, isAd: true,
  price, rating: 0, reviewCount: 0, image: flourImageBarcodes.has(barcode) ? `assets/images/flour-products/${barcode}.png` : '', inStock: !flourAlternateDemoBarcodes.has(barcode), additionalInfo: { Barcode: barcode }
})).filter(product => !!product.image && !/\bkis{1,2}an\b/i.test(product.brand));

const cocaColaArticles: Array<[string, string, string, number]> = [
  ['5449000133328', 'FD-011432', 'COCA COLA ZERO SUGAR 1LTR', 119],
  ['5449000051981', 'FD-000774', 'COCA COLA 1.5LTR', 165],
  ['5449000054227', 'FD-000775', 'COCA COLA 1LTR', 129],
  ['54491472', 'FD-000778', 'COCA COLA 500ML', 84],
  ['9555589200620', 'FD-015360', 'COCA COLA DRINK VANILLA 320ML', 489],
  ['8935049501527', 'FD-000782', 'COCA COLA LIGHT 330ML', 439],
  ['42117131', 'FD-000780', 'COCA COLA ORIGINAL 350ML', 65],
  ['8935049501541', 'FD-000783', 'COCA COLA PLUS FIBER 330ML', 399],
  ['5449000008046', 'FD-000784', 'COCA COLA SLIM CAN 250ML', 99],
  ['5449000133335', 'FD-000785', 'COCA COLA ZERO 1.5LTR', 165],
  ['8935049501534', 'FD-000786', 'COCA COLA ZERO 330ML', 439],
  ['90357626', 'FD-000781', 'COCA COLA ZERO 350ML', 69],
  ['5449000131836', 'FD-000787', 'COCA COLA ZERO 500ML', 84],
  ['5449000020987', 'FD-000789', 'COCA COLA ZERO TIN 250ML', 99],
  ['5449000131805', 'FD-000790', 'COCA COLA ZERO TIN 330ML', 439]
];
const cocaColaImageBarcodes = new Set(['5449000051981', '5449000054227', '54491472', '42117131', '5449000008046', '5449000133335', '5449000131836', '5449000020987']);
const cocaColaAdditionalImages: Record<string, string> = {
  '90357626': 'avif',
  '8935049501527': 'avif',
  '5449000131805': 'jpg',
  '8935049501534': 'webp',
  '9555589200620': 'webp',
  '5449000133328': 'jpg'
};
const cocaColaCatalogProducts: Product[] = cocaColaArticles.map(([barcode, sapCode, title, price], index) => ({
  id: 21000 + index, barcode, sapCode, title, brand: 'Coca-Cola', category: 'Beverages', categorySlug: 'beverages',
  subCategory: 'Carbonated Drinks', subSubCategory: 'Soda', price, rating: 0, reviewCount: 0,
  image: cocaColaImageBarcodes.has(barcode) ? `assets/images/demo-coca-cola/${barcode}.png` : cocaColaAdditionalImages[barcode] ? `assets/images/demo-coca-cola/${barcode}.${cocaColaAdditionalImages[barcode]}` : '', inStock: true, additionalInfo: { Barcode: barcode, 'SAP code': sapCode, Division: 'Food', Department: 'Beverages', Category: 'Carbonated Drinks', 'Sub category': 'Soda' }
})).filter(product => !!product.image);

const promotionalArticles: Array<[string, string, string, string, string, string, number, number, 'price-drop' | 'monthly']> = [
  ['17577', 'Fresh Produce', 'chicken-meat-fish', 'Sea Food', 'FRESH FISH BLACK RAHO 1KG', 'Rainbow Fresh', 599, 640, 'price-drop'],
  ['8964001153795', 'Frozen', 'frozen-food', 'Frozen Items', 'OPA CRINKLE 1.8KG', 'OPA', 1644, 1850, 'price-drop'],
  ['8850006494745', 'Health & Beauty', 'pharma-wellness', 'Shampoo', 'PALMOLIVE SHAMPOO HEALTHY & SMOOTH 200ML', 'Palmolive', 399, 440, 'price-drop'],
  ['8966601372361', 'Groceries', 'grocery', 'Baking', 'SWITZELLA CHOCOLATE SYRUP 650GM', 'Switzella', 674, 750, 'price-drop'],
  ['79346', 'Confectionery', 'confectionery', 'Chocolate', 'LOACKER CHOCOLATE LARGE 1PC', 'Loacker', 160, 190, 'price-drop'],
  ['5735211088091', 'Health & Beauty', 'pharma-wellness', 'Hair Oil & Serum', 'HAIR MANTRA ESSENTIAL OIL LAVENDER 10ML', 'Hair Mantra', 967, 1290, 'price-drop'],
  ['8886950011066', 'Household', 'household', 'Detergent', 'BRITE MAXIMUM POWER 1KG', 'Brite', 564, 594, 'price-drop'],
  ['8964000062869', 'Groceries', 'grocery', 'Sauces', 'YOUNGS REAL MAYONNAISE 900ML POUCH', 'Youngs', 879, 934, 'price-drop'],
  ['8964003576592', 'Groceries', 'grocery', 'Spread', 'CHOCO JOY HAZELNUT COCOA SPREAD 350GM', 'Choco Joy', 704, 850, 'price-drop'],
  ['8964003314200', 'Groceries', 'grocery', 'Olive Oil', 'KALLAR KAHAR CHILLI GARLIC OLIVE OIL 500ML', 'Kallar Kahar', 2839, 3395, 'monthly'],
  ['62197', 'Groceries', 'grocery', 'Dry Fruit', 'RCC PREMIUM PEANUT SALTED KG', 'RCC', 1325, 1450, 'monthly'],
  ['620514001036', 'Groceries', 'grocery', 'Packed Spices', 'NATIONAL CHAT MASALA 85GM', 'National', 179, 190, 'monthly'],
  ['8961014007374', 'Health & Beauty', 'pharma-wellness', 'Shampoo', 'DOVE SHAMPOO HAIR FALL RESCUE 360ML', 'Dove', 889, 999, 'monthly'],
  ['8964003083175', 'Baby Products', 'baby-care', 'Baby Diapers', 'CANBEBE DIAPERS MINI JUMBO NO.2 70PCS', 'Canbebe', 2598, 2800, 'monthly'],
  ['8886950014845', 'Household', 'household', 'Detergent', 'BONUS DETERGENT ACTIVE 1KG', 'Bonus', 359, 380, 'monthly'],
  ['8964000346334', 'Dairy', 'dairy-eggs', 'Liquid Milk', 'OLPERS MILK 1.5LTR', 'Olpers', 514, 560, 'monthly'],
  ['8961101374037', 'Dairy', 'dairy-eggs', 'Liquid Milk', 'Nurpur Dairy Cream 200 ml', 'Nurpur', 199, 240, 'monthly'],
  ['8964000351185', 'Dairy', 'dairy-eggs', 'Cheese', "DEEN'S CHEESE CHEDDAR CHEESE 400GM", "Deen's", 1061, 1190, 'monthly'],
  ['8964000064603', 'Groceries', 'grocery', 'Cereals', 'FAUJI CHOCO CUPS 150GM', 'Fauji', 444, 575, 'monthly'],
  ['725765616500', 'Groceries', 'grocery', 'Pasta', 'YOUNGS PASTA SHELL 400GM', 'Youngs', 199, 240, 'monthly']
];
const promotionalImages: Record<string, string> = {
  '620514001036': 'assets/images/catalog-offers/620514001036.png',
  '17577': 'assets/images/catalog-offers/17577.png',
  '62197': 'assets/images/catalog-offers/62197.png',
  '79346': 'assets/images/catalog-offers/79346.avif',
  '8964001153795': 'assets/images/catalog-offers/8964001153795.png',
  '8850006494745': 'assets/images/catalog-offers/8850006494745.png',
  '8966601372361': 'assets/images/catalog-offers/8966601372361.png',
  '5735211088091': 'assets/images/catalog-offers/5735211088091.png',
  '8886950011066': 'assets/images/catalog-offers/8886950011066.png',
  '8964000062869': 'assets/images/catalog-offers/8964000062869.png',
  '8964003576592': 'assets/images/catalog-offers/8964003576592.avif',
  '8964003314200': 'assets/images/catalog-offers/8964003314200.png',
  '8961014007374': 'assets/images/catalog-offers/8961014007374.png',
  '8964003083175': 'assets/images/catalog-offers/8964003083175.png',
  '8886950014845': 'assets/images/catalog-offers/8886950014845.png',
  '8964000346334': 'assets/images/catalog-offers/8964000346334.png',
  '8961101374037': 'assets/images/catalog-offers/8961101374037.png',
  '8964000351185': 'assets/images/catalog-offers/8964000351185.png',
  '8964000064603': 'assets/images/catalog-offers/8964000064603.png',
  '725765616500': 'assets/images/catalog-offers/725765616500.png',
};

const promotionalProducts: Product[] = promotionalArticles.map(([barcode, category, categorySlug, subCategory, title, brand, price, oldPrice, offerSection], index) => ({
  id: 22000 + index, barcode, category, categorySlug, subCategory, title, brand, price, oldPrice, offerSection,
  discountPercent: Math.round((oldPrice - price) / oldPrice * 100), rating: 0, reviewCount: 0, image: promotionalImages[barcode] ?? '', inStock: true,
  additionalInfo: { Barcode: barcode }
}));

const farmArticles: Array<[string, string, number]> = [
  ['Fresh Eggplant Round / Gol Baingan', 'Vegetables', 49],
  ['Fresh Apple Gacha', 'Fruits', 649],
  ['Fresh Banana Pakistani', 'Fruits', 135],
  ['Fresh Bottle Gourd / Gol Kaddu', 'Vegetables', 149],
  ['Fresh Onion Red / Lal Piyaz', 'Vegetables', 110],
  ['Fresh Taro Root / Arvi', 'Vegetables', 199],
  ['Fresh Cucumber / Kheera', 'Vegetables', 80],
  ['Fresh Bottle Gourd Long / Loki', 'Vegetables', 149],
  ['Fresh Tomato / Tamatar', 'Vegetables', 110],
  ['Fresh Capsicum / Shimla Mirch', 'Vegetables', 180],
  ['Fresh Cabbage / Band Gobi', 'Vegetables', 110],
  ['Fresh Chicken Whole', 'Chicken', 679]
];
const farmImages: Record<string, string> = {
  'Fresh Bottle Gourd / Gol Kaddu': 'assets/images/fresh-produce/Kaddu.png',
  'Fresh Taro Root / Arvi': 'assets/images/fresh-produce/Arvi.png',
  'Fresh Cucumber / Kheera': 'assets/images/fresh-produce/Kheera.png',
  'Fresh Bottle Gourd Long / Loki': 'assets/images/fresh-produce/Lamba Kaddu.png',
  'Fresh Cabbage / Band Gobi': 'assets/images/fresh-produce/Cabbage.png',
  'Fresh Eggplant Round / Gol Baingan': 'assets/images/fresh-produce/Brinjal.png',
  'Fresh Apple Gacha': 'assets/images/fresh-produce/Apple.png',
  'Fresh Banana Pakistani': 'assets/images/fresh-produce/Banana.png',
  'Fresh Onion Red / Lal Piyaz': 'assets/images/fresh-produce/Piyaz.png',
  'Fresh Tomato / Tamatar': 'assets/images/fresh-produce/Tomato.png',
  'Fresh Capsicum / Shimla Mirch': 'assets/images/fresh-produce/Shimla.png',
};

const farmProducts: Product[] = farmArticles.map(([title, subCategory, price], index) => ({
  id: 23000 + index, title, subCategory, category: 'Fresh Produce', categorySlug: subCategory === 'Chicken' ? 'chicken-meat-fish' : 'ultra-fresh',
  // Demonstrate the existing alternate-selection flow on one fresh produce item.
  brand: 'Unbranded', price, rating: 0, reviewCount: 0, image: farmImages[title] ?? '', inStock: title !== 'Fresh Eggplant Round / Gol Baingan', freshFromFarm: subCategory !== 'Chicken',
  variants: subCategory === 'Chicken' ? undefined : [
    { id: '1kg', label: '1 kg', price },
    { id: '250g', label: '250 g', price: Math.round(price * .25 * 100) / 100 },
    { id: 'half-kg', label: '500 g', price: Math.round(price * .5 * 100) / 100 },
    { id: '750g', label: '750 g', price: Math.round(price * .75 * 100) / 100 }
  ]
}));

// The supplied prices are for the package sizes shown in the own-brand carousel.
const rainbowVarietyArticles: Array<[string, string, string, string, string, number, string]> = [
  ['Rainbow Choco Shells 450 g', 'Breakfast & Instant Food', 'breakfast-instant-food', 'Cereals & Breakfast', '450 g', 695, 'assets/images/rainbow_finds/choco shell 450.png'],
  ['Rainbow Detergent Powder Premium', 'Household', 'household', 'Detergent', '1 kg', 399, 'assets/images/rainbow_finds/Rainbow Detergent Powder Premium.png'],
  ['Rainbow Bread Fresh Milky', 'Bakery', 'bakery-biscuits', 'Breads', 'Large', 179, 'assets/images/rainbow_finds/Rainbow Bread Fresh Milky.png'],
  ['Rainbow Rusk Round', 'Bakery', 'bakery-biscuits', 'Rusk', 'Large', 250, 'assets/images/rainbow_finds/Rusk Round.png'],
  ['Rainbow Moong Whole Premium', 'Groceries', 'grocery', 'Pulses', '1 kg', 349, 'assets/images/rainbow_finds/Moong dal.png'],
  ['Rainbow Dal Masoor Red Bareek Premium', 'Groceries', 'grocery', 'Pulses', '1 kg', 509, 'assets/images/rainbow_finds/Masoor dal.png'],
  ['Rainbow Kainat Rice Steam 1121', 'Groceries', 'grocery', 'Rice', '1 kg', 375, 'assets/images/rainbow_finds/kainat chawal.png'],
  ['Rainbow Desi Ghee', 'Groceries', 'grocery', 'Oil & Ghee', '1 kg', 2450, 'assets/images/rainbow_finds/Rainbow Desi Ghee 1kg.png'],
  ['Rainbow Choco Rings 150 g', 'Breakfast & Instant Food', 'breakfast-instant-food', 'Cereals & Breakfast', '150 g', 290, 'assets/images/rainbow_finds/choco ring.png']
];
const rainbowVarietyProducts: Product[] = rainbowVarietyArticles.map(([title, category, categorySlug, subCategory, size, price, image], index) => ({
  id: 24000 + index, title, category, categorySlug, subCategory, brand: 'Rainbow', price, image,
  subtitle: size, additionalInfo: { 'Pack size': size }, rating: 0, reviewCount: 0, inStock: true,
  variants: subCategory === 'Pulses' ? [
    { id: '1kg', label: '1 kg', price },
    { id: '250g', label: '250 g', price: Math.round(price * .25 * 100) / 100 },
    { id: 'half-kg', label: '500 g', price: Math.round(price * .5 * 100) / 100 },
    { id: '750g', label: '750 g', price: Math.round(price * .75 * 100) / 100 }
  ] : undefined
}));

const homepageCategoryImages: Record<string, string> = {
  'paan-corner': 'assets/images/home/paan-corner.png',
  'dairy-eggs': 'assets/images/home/dairy-bread-eggs.png',
  'ultra-fresh': 'assets/images/home/fruits-vegetables.png',
  beverages: 'assets/images/home/beverage-products.png',
  'snacks-bakery': 'assets/images/home/snacks-munchies.png',
  'breakfast-instant-food': 'assets/images/home/breakfast-instant-food.png',
  'sweet-tooth': 'assets/images/home/sweet-tooth.png',
  'bakery-biscuits': 'assets/images/home/bakery-biscuits.png',
  'tea-coffee-milk-drinks': 'assets/images/home/tea-coffee.png',
  grocery: 'assets/images/home/atta-rice-dal.png',
  'masala-oil-more': 'assets/images/home/oil-ghee.png',
  'sauces-spreads': 'assets/images/home/sauces-spreads.png',
  'chicken-meat-fish': 'assets/images/home/chicken-meat-fish.png',
  'organic-veggies': 'assets/images/home/organic-healthy.png',
  'baby-care': 'assets/images/home/baby-care-products.png',
  'pharma-wellness': 'assets/images/home/pharmacy-products.png',
  'cleaning-essentials': 'assets/images/home/cleaning-essentials.png',
  'home-office': 'assets/images/home/home-office.png',
  'personal-care': 'assets/images/home/cosmetics-products.png',
  'frozen-food': 'assets/images/home/frozen-food.png'
};

// Map the store's departments onto the legacy demo catalog without breaking old links.
const departmentSources: Record<string, string[]> = {
  'baby-products': ['baby-care'], bakery: ['bakery-biscuits', 'dairy-eggs'], beverages: ['beverages'],
  confectionery: ['confectionery', 'sweet-tooth', 'snacks-bakery'], cosmetics: ['personal-care'],
  dairy: ['dairy-eggs'], 'detergents-toiletries': ['cleaning-essentials'],
  'fresh-produce': ['ultra-fresh', 'organic-veggies', 'chicken-meat-fish'], frozen: ['frozen-food'],
  groceries: ['grocery', 'masala-oil-more', 'sauces-spreads', 'breakfast-instant-food', 'tea-coffee-milk-drinks'],
  'health-beauty': ['pharma-wellness'], 'home-essentials': ['home-office']
};

function grocerySubcategoryName(name: string): string {
  const normalized = name.trim().toLowerCase().replace(/\s+/g, ' ');
  const aliases: Record<string, string> = {
    'rice': 'Rice & Grains', 'rice & grains': 'Rice & Grains',
    'spread': 'Spreads', 'spreads': 'Spreads',
    'cereals': 'Cereals & Breakfast', 'cereals & breakfast': 'Cereals & Breakfast',
    'packed spices': 'Masala & Spices', 'masala & spices': 'Masala & Spices',
    'olive oil': 'Cooking Oil', 'oil & ghee': 'Cooking Oil', 'cooking oil': 'Cooking Oil'
  };
  return aliases[normalized] ?? name.trim();
}

const departments: Array<[string, string, string?, string?]> = [
  ['Baby Products', 'baby-products', 'assets/images/home/baby-care-products.png'],
  ['Bakery', 'bakery', 'assets/images/home/bakery-biscuits.png'],
  ['Beverages', 'beverages', 'assets/images/home/beverage-products.png'],
  ['Car Accessories', 'car-accessories'],
  ['Confectionery', 'confectionery', 'assets/images/home/sweet-tooth.png'],
  ['Cosmetics', 'cosmetics', 'assets/images/home/cosmetics-products.png'],
  ['Dairy', 'dairy', 'assets/images/home/dairy-bread-eggs.png'],
  ['Detergents & Toiletries', 'detergents-toiletries', 'assets/images/home/cleaning-essentials.png'],
  ['Electronics & Appliances', 'electronics-appliances', undefined, 'fa-tv'],
  ['Fresh Produce', 'fresh-produce', 'assets/images/home/fruits-vegetables.png'],
  ['Frozen', 'frozen', 'assets/images/home/frozen-food.png'],
  ['Garments', 'garments', undefined, 'fa-tshirt'],
  ['Groceries', 'groceries', 'assets/images/home/atta-rice-dal.png'],
  ['Health & Beauty', 'health-beauty', 'assets/images/home/pharmacy-products.png'],
  ['Home Decor', 'home-decor', undefined, 'fa-home'],
  ['Home Essentials', 'home-essentials', 'assets/images/home/home-office.png'],
  ['Home Textile', 'home-textile', undefined, 'fa-bed'],
  ['Household', 'household', undefined, 'fa-home'],
  ['Pet Care', 'pet-care', undefined, 'fa-paw'],
  ['Stationery', 'stationery', undefined, 'fa-pencil']
];

const demoDepartmentSections: Record<string, string[]> = {
  'baby-products': ['Diapers & Wipes', 'Baby Food', 'Baby Bath & Care'],
  bakery: ['Breads', 'Cakes', 'Biscuits & Pastries'], beverages: ['Soft Drinks', 'Juices', 'Water'],
  'commercial-bakery': ['Baking Ingredients', 'Bakery Supplies'], confectionery: ['Chocolates', 'Sweets', 'Snacks'],
  cosmetics: ['Makeup', 'Facial Care', 'Fragrance'], dairy: ['Milk', 'Yoghurt & Labneh', 'Cheese', 'Eggs'],
  'detergents-toiletries': ['Laundry', 'Cleaning Supplies', 'Toiletries'],
  'electronics-appliances': ['Electronics', 'Small Appliances'], 'car-accessories': ['Car Care', 'Car Accessories'],
  'fresh-produce': ['Fruits', 'Vegetables', 'Leafy Greens', 'Organic Vegetables'],
  frozen: ['Frozen Chicken', 'Frozen Snacks', 'Frozen Veg', 'Paratha & Bread'],
  garments: ['Men', 'Women', 'Children'], groceries: ['Flour', 'Rice & Grains', 'Pulses', 'Masala & Spices', 'Cooking Oil', 'Spreads'],
  'health-beauty': ['Health Care', 'Personal Care'], 'home-decor': ['Decorations', 'Home Fragrance'],
  'home-essentials': ['Kitchen Essentials', 'Home Storage'], 'home-textile': ['Bedding', 'Towels'],
  household: ['Household Supplies', 'Kitchen Supplies'], outsource: ['Other Products'],
  'pet-care': ['Pet Food', 'Pet Accessories'], shoes: ['Men’s Shoes', 'Women’s Shoes', 'Children’s Shoes'],
  'sports-seasonal': ['Sports', 'Seasonal'], stationery: ['Writing', 'Office Supplies']
};

@Injectable({
  providedIn: 'root'
})
export class ProductService {
 private categories = signal<Category[]>(
  [
    { id: 19, name: 'Personal Care', slug: 'personal-care', itemCount: 13 },
    { id: 10, name: 'Grocery', slug: 'grocery', icon: 'fa-shopping-basket', itemCount: 120 },
    { id: 1, name: 'Paan Corner', slug: 'paan-corner', itemCount: 0 },
    { id: 2, name: 'Dairy, Bread & Eggs', slug: 'dairy-eggs', icon: 'fa-egg', itemCount: 32 },
    { id: 3, name: 'Fruits & Vegetables', slug: 'ultra-fresh', icon: 'fa-apple-alt', itemCount: 48 },
    { id: 4, name: 'Cold Drinks & Juices', slug: 'beverages', icon: 'fa-glass-cheers', itemCount: 0 },
    { id: 5, name: 'Snacks & Munchies', slug: 'snacks-bakery', icon: 'fa-cookie-bite', itemCount: 0 },
    { id: 6, name: 'Breakfast & Instant Food', slug: 'breakfast-instant-food', itemCount: 0 },
    { id: 7, name: 'Sweet Tooth', slug: 'sweet-tooth', itemCount: 0 },
    { id: 8, name: 'Bakery & Biscuits', slug: 'bakery-biscuits', itemCount: 0 },
    { id: 9, name: 'Tea & Coffee', slug: 'tea-coffee-milk-drinks', itemCount: 0 },
    { id: 11, name: 'Oil & Ghee', slug: 'masala-oil-more', itemCount: 0 },
    { id: 12, name: 'Sauces & Spreads', slug: 'sauces-spreads', itemCount: 0 },
    { id: 13, name: 'Chicken, Meat & Fish', slug: 'chicken-meat-fish', itemCount: 0 },
    { id: 14, name: 'Organic & Healthy Living', slug: 'organic-veggies', icon: 'fa-leaf', itemCount: 50 },
    { id: 15, name: 'Baby Care', slug: 'baby-care', itemCount: 0 },
    { id: 16, name: 'Pharma & Wellness', slug: 'pharma-wellness', itemCount: 2 },
    { id: 17, name: 'Cleaning Essentials', slug: 'cleaning-essentials', itemCount: 0 },
    { id: 18, name: 'Home & Office', slug: 'home-office', itemCount: 0 },
    { id: 20, name: 'Frozen Food', slug: 'frozen-food', itemCount: 11 },
  ].map(category => ({
    ...category,
    image: homepageCategoryImages[category.slug]
  }))
);

  private products = signal<Product[]>([
    {
      id: 801,
      title: 'Extra Virgin Olive Oil',
      subtitle: '500 ml',
      subCategory: 'Cooking Oil',
      category: 'Oil & Ghee',
      categorySlug: 'masala-oil-more',
      brand: 'Borges',
      price: 1450,
      oldPrice: 1620,
      discountPercent: 10,
      badge: '10% OFF',
      rating: 4.8,
      reviewCount: 32,
      image: 'assets/images/Head/oilGhee.avif',
      description: 'Cold pressed extra virgin olive oil.',
      inStock: true
    },
    {
      id: 803,
      title: 'Whole Wheat Bread',
      subtitle: 'Large',
      subCategory: 'Breads',
      category: 'Dairy, Bread & Eggs',
      categorySlug: 'dairy-eggs',
      brand: 'Dawn',
      price: 160,
      rating: 4.7,
      reviewCount: 54,
      image: 'assets/images/frozen/AlooParatha.webp',
      description: 'Freshly baked whole wheat fiber bread.',
      inStock: true
    },
    {
      id: 804,
      title: 'Fresh Farm Spinach',
      subtitle: '500 g',
      subCategory: 'Leafy Greens',
      category: 'Fruits & Vegetables',
      categorySlug: 'ultra-fresh',
      brand: 'Rainbow Fresh',
      price: 90,
      badge: 'Out of Stock',
      rating: 4.6,
      reviewCount: 22,
      image: 'assets/images/fresh-produce/Spinach.png',
      description: 'Crisp green iron-rich spinach bunch.',
      variants: [
        { id: '250g', label: '250 g', price: 45 },
        { id: 'half-kg', label: '1/2 kg', price: 90 },
        { id: '750g', label: '750 g', price: 135 },
        { id: '1kg', label: '1 kg', price: 180 }
      ],
      inStock: false
    },
    {
      id: 805,
      title: 'Basmati Rice Super',
      subtitle: '5 kg',
      subCategory: 'Rice',
      category: 'Grocery',
      categorySlug: 'grocery',
      brand: 'Guard',
      price: 1750,
      oldPrice: 1950,
      discountPercent: 10,
      badge: 'Price Drop',
      rating: 4.9,
      reviewCount: 41,
      image: 'assets/images/Head/rice.webp',
      description: 'Aged long grain aromatic super kernel basmati rice.',
      inStock: true
    },
    {
      id: 806,
      title: 'Almond Milk Unsweetened',
      subtitle: '1 L',
      subCategory: 'Dairy Alternatives',
      category: 'Dairy, Bread & Eggs',
      categorySlug: 'dairy-eggs',
      brand: 'Alpro',
      price: 620,
      rating: 4.7,
      reviewCount: 15,
      image: 'assets/images/home/dairy-bread-eggs.png',
      description: 'Plant-based unsweetened creamy almond milk.',
      inStock: true
    },
    {
      id: 807,
      title: 'Cheddar Cheese Slices',
      subtitle: '200 g',
      subCategory: 'Cheese',
      category: 'Dairy, Bread & Eggs',
      categorySlug: 'dairy-eggs',
      brand: 'Happy Cow',
      price: 490,
      rating: 4.8,
      reviewCount: 28,
      image: 'assets/images/Classic_ecom/cheas.jpg',
      description: 'Rich and creamy processed cheddar cheese slices.',
      inStock: true
    },
    {
      id: 901,
      title: 'Coca-Cola Classic Bottle 500 ml',
      subtitle: 'Illustrative product and price',
      subCategory: 'Soft Drinks',
      category: 'Cold Drinks & Juices',
      categorySlug: 'beverages',
      brand: 'Coca-Cola',
      price: 120,
      rating: 0,
      reviewCount: 0,
      image: 'assets/images/demo-coca-cola/classic-bottle.png',
      description: 'Product for preview. Price and availability are illustrative.',
      inStock: true
    },
    {
      id: 902,
      title: 'Coca-Cola Classic Can 330 ml',
      subtitle: 'Illustrative product and price',
      subCategory: 'Soft Drinks',
      category: 'Cold Drinks & Juices',
      categorySlug: 'beverages',
      brand: 'Coca-Cola',
      price: 160,
      rating: 0,
      reviewCount: 0,
      image: 'assets/images/demo-coca-cola/classic-can.png',
      description: 'Product for preview. Price and availability are illustrative.',
      inStock: true
    },
    {
      id: 101,
      title: 'Fresh Organic Guava',
      subCategory: 'Fruits',
      subtitle: 'Farm fresh premium hand-picked guavas',
      category: 'Ultra Fresh & Produce',
      categorySlug: 'ultra-fresh',
      brand: 'Rainbow Farm',
      price: 180,
      oldPrice: 220,
      discountPercent: 18,
      rating: 4.8,
      reviewCount: 34,
      image: 'assets/images/ultra_fresh/fresh-organic-guava.png',
      galleryImages: ['assets/images/ultra_fresh/fresh-organic-guava.png'],
      description: 'Hand-harvested fresh guavas packed with vitamin C and natural sweetness. Grown without harmful synthetic pesticides.',
      additionalInfo: { 'Weight': '250 g / 500 g / 750 g / 1 kg', 'Origin': 'Local Farms', 'Storage': 'Keep in cool dry place' },
      variants: [
        { id: '250g', label: '250 g', price: 45, oldPrice: 55 },
        { id: 'half-kg', label: '1/2 kg', price: 95, oldPrice: 115 },
        { id: '750g', label: '750 g', price: 135, oldPrice: 165 },
        { id: '1kg', label: '1 kg', price: 180, oldPrice: 220 }
      ],
      badge: 'SALE',
      inStock: true,
      isDeal: true,
      dealEndsIn: '2026-10-31'
    },
    {
      id: 102,
      title: 'Pure Farm Milk Yogurt',
      subCategory: 'Yoghurt & Labneh',
      subtitle: 'Creamy high protein natural yogurt',
      category: 'Dairy & Eggs',
      categorySlug: 'dairy-eggs',
      brand: 'Rainbow Dairy',
      price: 150,
      oldPrice: 175,
      discountPercent: 14,
      rating: 4.9,
      reviewCount: 52,
      image: 'assets/images/ultra_fresh/Yogurt.png',
      galleryImages: ['assets/images/ultra_fresh/Yogurt.png'],
      description: 'Rich, smooth, traditional probiotic yogurt made from 100% pure fresh cow milk.',
      additionalInfo: { 'Volume': '500g', 'Type': 'Full Cream Probiotic' },
      variants: [
        { id: '500g', label: '500 g', price: 150, oldPrice: 175 },
        { id: '1kg', label: '1 kg', price: 280, oldPrice: 310 }
      ],
      badge: 'POPULAR',
      inStock: true,
      isDeal: true
    },
    {
      id: 103,
      title: 'Farm Fresh Organic Eggs (Pack of 12)',
      subCategory: 'Eggs',
      subtitle: 'Grade A antibiotic-free fresh eggs',
      category: 'Dairy & Eggs',
      categorySlug: 'dairy-eggs',
      brand: 'Rainbow Fresh',
      price: 290,
      oldPrice: 320,
      discountPercent: 10,
      rating: 4.7,
      reviewCount: 88,
      image: 'assets/images/ultra_fresh/grocerry-fresh-eggs.jpeg',
      galleryImages: ['assets/images/ultra_fresh/grocerry-fresh-eggs.jpeg'],
      description: 'Naturally nutritious eggs rich in Omega-3 and protein. Delivered daily from verified local free-range farms.',
      additionalInfo: { 'Quantity': '12 Eggs', 'Grade': 'Grade A Large' },
      badge: 'HOT',
      inStock: true
    },
    {
      id: 104,
      title: 'Fresh Farm Spinach (Palak)',
      subCategory: 'Vegetables',
      subtitle: 'Crisp green iron-rich spinach bunch',
      category: 'Ultra Fresh & Produce',
      categorySlug: 'ultra-fresh',
      brand: 'Rainbow Organic',
      price: 110,
      oldPrice: 150,
      discountPercent: 27,
      rating: 4.6,
      reviewCount: 29,
      image: 'assets/images/fresh-produce/Spinach.png',
      description: 'Washed and ready-to-cook leafy spinach packed with essential minerals and vitamins.',
      additionalInfo: { 'Weight': '250 g / 500 g / 750 g / 1 kg', 'Organic': 'Yes' },
      variants: [
        { id: '250g', label: '250 g', price: 28, oldPrice: 38 },
        { id: 'half-kg', label: '1/2 kg', price: 60, oldPrice: 80 },
        { id: '750g', label: '750 g', price: 83, oldPrice: 113 },
        { id: '1kg', label: '1 kg', price: 110, oldPrice: 150 }
      ],
      inStock: false
    },
    {
      id: 105,
      title: 'Button Mushrooms Fresh Pack',
      subCategory: 'Vegetables',
      subtitle: 'Tender white button mushrooms',
      category: 'Ultra Fresh & Produce',
      categorySlug: 'ultra-fresh',
      brand: 'Rainbow Fresh',
      price: 390,
      oldPrice: 470,
      discountPercent: 17,
      rating: 4.5,
      reviewCount: 19,
      image: 'assets/images/ultra_fresh/mashroom.jpg',
      description: 'Carefully harvested button mushrooms ideal for soups, stir-fries, and gourmet pasta dishes.',
      additionalInfo: { 'Weight': '250 g / 500 g / 750 g / 1 kg' },
      variants: [
        { id: '250g', label: '250 g', price: 98, oldPrice: 118 },
        { id: 'half-kg', label: '1/2 kg', price: 210, oldPrice: 250 },
        { id: '750g', label: '750 g', price: 293, oldPrice: 353 },
        { id: '1kg', label: '1 kg', price: 390, oldPrice: 470 }
      ],
      inStock: true
    },
    {
      id: 106,
      title: 'Fresh Red Carrots',
      subCategory: 'Vegetables',
      subtitle: 'Sweet crunchy organic carrots',
      category: 'Organic & Vegetables',
      categorySlug: 'organic-veggies',
      brand: 'Rainbow Organic',
      price: 90,
      oldPrice: 110,
      discountPercent: 18,
      rating: 4.8,
      reviewCount: 41,
      image: 'assets/images/fresh-produce/Carrot.png',
      description: 'Crisp and juicy sweet carrots packed with beta-carotene.',
      additionalInfo: { 'Weight': '250 g / 500 g / 750 g / 1 kg' },
      variants: [
        { id: '250g', label: '250 g', price: 23, oldPrice: 28 },
        { id: 'half-kg', label: '1/2 kg', price: 48, oldPrice: 60 },
        { id: '750g', label: '750 g', price: 68, oldPrice: 83 },
        { id: '1kg', label: '1 kg', price: 90, oldPrice: 110 }
      ],
      inStock: true
    },
    {
      id: 107,
      title: 'Organic Curly Kale Bunch',
      subCategory: 'Organic Vegetables',
      subtitle: 'Superfood nutrient-dense kale leaves',
      category: 'Organic & Vegetables',
      categorySlug: 'organic-veggies',
      brand: 'Rainbow Organic',
      price: 160,
      oldPrice: 190,
      discountPercent: 15,
      rating: 4.9,
      reviewCount: 15,
      image: 'assets/images/fresh-produce/Greek.png',
      description: 'Fresh curly kale leaves perfect for healthy smoothies, salads, and kale chips.',
      additionalInfo: { 'Weight': '250 g / 500 g / 750 g / 1 kg' },
      variants: [
        { id: '250g', label: '250 g', price: 40, oldPrice: 48 },
        { id: 'half-kg', label: '1/2 kg', price: 85, oldPrice: 100 },
        { id: '750g', label: '750 g', price: 120, oldPrice: 143 },
        { id: '1kg', label: '1 kg', price: 160, oldPrice: 190 }
      ],
      inStock: true
    },
    {
      id: 108,
      title: 'Fresh White Shaljum (Turnip)',
      subCategory: 'Vegetables',
      subtitle: 'Crisp farm fresh turnip root',
      category: 'Organic & Vegetables',
      categorySlug: 'organic-veggies',
      brand: 'Rainbow Organic',
      price: 75,
      oldPrice: 95,
      discountPercent: 21,
      rating: 4.4,
      reviewCount: 12,
      image: 'assets/images/fresh-produce/Shaljam.png',
      description: 'Tender white turnips sourced directly from local agricultural yields.',
      additionalInfo: { 'Weight': '250 g / 500 g / 750 g / 1 kg' },
      variants: [
        { id: '250g', label: '250 g', price: 19, oldPrice: 24 },
        { id: 'half-kg', label: '1/2 kg', price: 40, oldPrice: 50 },
        { id: '750g', label: '750 g', price: 56, oldPrice: 71 },
        { id: '1kg', label: '1 kg', price: 75, oldPrice: 95 }
      ],
      inStock: false
    },
    {
      id: 109,
      title: 'Shan Biryani Masala',
      subCategory: 'Masala & Spices',
      subtitle: 'Pakistani spice blend for classic biryani',
      category: 'Masala & Pantry Staples',
      categorySlug: 'grocery',
      brand: 'Shan',
      price: 195,
      oldPrice: 220,
      discountPercent: 11,
      rating: 4.8,
      reviewCount: 61,
      image: 'assets/images/Head/grocery.png',
      additionalInfo: { 'Weight': '60g' },
      inStock: true,
      isDeal: true
    },
    {
      id: 110,
      title: 'Premium Pakistani Basmati Rice',
      subCategory: 'Rice & Grains',
      subtitle: 'Long grain rice for everyday family meals',
      category: 'Rice & Grains',
      categorySlug: 'grocery',
      brand: 'Rainbow Select',
      price: 620,
      oldPrice: 690,
      discountPercent: 10,
      rating: 4.7,
      reviewCount: 45,
      image: 'assets/images/Head/rice.webp',
      additionalInfo: { 'Weight': '1 kg' },
      variants: [
        { id: '1kg', label: '1 kg', price: 620, oldPrice: 690 },
        { id: '5kg', label: '5 kg', price: 2990, oldPrice: 3250 }
      ],
      inStock: true,
      isDeal: true
    },
    {
      id: 111,
      title: 'Chana Daal',
      subCategory: 'Pulses',
      subtitle: 'Everyday Pakistani pantry staple',
      category: 'Rice, Daal & Staples',
      categorySlug: 'grocery',
      brand: 'Rainbow Select',
      price: 260,
      oldPrice: 290,
      discountPercent: 10,
      rating: 4.6,
      reviewCount: 32,
      image: 'assets/images/Classic_ecom/daal channa.webp',
      additionalInfo: { 'Weight': '1 kg / 1/2 kg' },
      variants: [
        { id: '250g', label: '250 g', price: 65, oldPrice: 73 },
        { id: 'half-kg', label: '1/2 kg', price: 135, oldPrice: 150 },
        { id: '750g', label: '750 g', price: 195, oldPrice: 218 },
        { id: '1kg', label: '1 kg', price: 260, oldPrice: 290 }
      ],
      inStock: true,
      isDeal: true
    },
    {
      id: 112,
      title: 'Cooking Oil',
      subCategory: 'Cooking Oil',
      subtitle: 'A kitchen essential for everyday cooking',
      category: 'Cooking Essentials',
      categorySlug: 'grocery',
      brand: 'Rainbow Select',
      price: 590,
      oldPrice: 650,
      discountPercent: 9,
      rating: 4.6,
      reviewCount: 38,
      image: 'assets/images/Head/oilGhee.avif',
      additionalInfo: { 'Volume': '1 L' },
      variants: [
        { id: '1l', label: '1 L', price: 590, oldPrice: 650 },
        { id: '5l', label: '5 L', price: 2850, oldPrice: 3000 }
      ],
      inStock: true,
      isDeal: true
    },
    {
      id: 113,
      title: 'Frozen Chicken Wings',
      subCategory: 'Frozen Chicken',
      subtitle: 'Ready for your favourite spicy wings recipe',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 780,
      oldPrice: 860,
      discountPercent: 9,
      rating: 4.7,
      reviewCount: 28,
      image: 'assets/images/frozen/Wings.webp',
      additionalInfo: { 'Weight': '500g' },
      inStock: true,
      isDeal: true
    },
    {
      id: 114,
      title: 'Crispy Chicken Nuggets',
      subCategory: 'Frozen Snacks',
      subtitle: 'Quick, family-friendly freezer favourite',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 690,
      oldPrice: 760,
      discountPercent: 9,
      rating: 4.8,
      reviewCount: 54,
      image: 'assets/images/frozen/nugets.jpg',
      additionalInfo: { 'Weight': '500g' },
      inStock: true,
      isDeal: true
    },
    {
      id: 115,
      title: 'Aloo Paratha',
      subCategory: 'Paratha & Bread',
      subtitle: 'A quick breakfast with a classic desi filling',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 420,
      oldPrice: 480,
      discountPercent: 13,
      rating: 4.6,
      reviewCount: 39,
      image: 'assets/images/frozen/partha.jpg',
      additionalInfo: { 'Quantity': '5 Pieces' },
      inStock: true,
      isDeal: true
    },
    {
      id: 116,
      title: 'Chicken Shashlik',
      subCategory: 'Frozen Chicken',
      subtitle: 'Marinated and ready for a quick cook',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 850,
      oldPrice: 930,
      discountPercent: 9,
      rating: 4.5,
      reviewCount: 22,
      image: 'assets/images/frozen/Shashlik.webp',
      additionalInfo: { 'Weight': '500g' },
      inStock: true,
      isDeal: true
    },
    {
      id: 117,
      title: 'Chicken Chapli Kababs',
      subCategory: 'Frozen Snacks',
      subtitle: 'A desi freezer staple for easy meals',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 780,
      oldPrice: 850,
      discountPercent: 8,
      rating: 4.7,
      reviewCount: 31,
      image: 'assets/images/frozen/Chicken Chapli kabobs.jpg',
      additionalInfo: { 'Quantity': '6 Pieces' },
      inStock: true,
      isDeal: true
    },

    {
      id: 119,
      title: 'Farm Fresh Green Peas',
      subCategory: 'Frozen Veg',
      subtitle: 'Tender sweet garden peas frozen at peak freshness',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 260,
      oldPrice: 290,
      discountPercent: 10,
      rating: 4.8,
      reviewCount: 38,
      image: 'assets/images/frozen/green-peas.png',
      additionalInfo: { 'Weight': '500g' },
      inStock: true,
      isDeal: true
    },
    {
      id: 120,
      title: 'Sweet Golden Corn Kernels',
      subCategory: 'Frozen Veg',
      subtitle: 'Naturally sweet and crunchy whole kernel corn',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 310,
      oldPrice: 350,
      discountPercent: 11,
      rating: 4.7,
      reviewCount: 29,
      image: 'assets/images/ultra_fresh/carrot.webp',
      additionalInfo: { 'Weight': '500g' },
      inStock: true,
      isDeal: true
    },
    {
      id: 122,
      title: 'Punjabi Crispy Samosas (12 Pack)',
      subCategory: 'Samosas & Rolls',
      subtitle: 'Traditional spiced potato and peas filling in flaky pastry',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 490,
      oldPrice: 550,
      discountPercent: 11,
      rating: 4.8,
      reviewCount: 65,
      image: 'assets/images/frozen/partha.jpg',
      additionalInfo: { 'Quantity': '12 Pieces' },
      inStock: true,
      isDeal: true
    },
    {
      id: 123,
      title: 'Traditional Malai Kulfi (Pack of 4)',
      subCategory: 'Ice Cream & Desserts',
      subtitle: 'Rich creamy authentic cardamom and pistachio kulfi',
      category: 'Frozen Food',
      categorySlug: 'frozen-food',
      brand: 'Rainbow Frozen',
      price: 380,
      oldPrice: 420,
      discountPercent: 10,
      rating: 4.9,
      reviewCount: 72,
      image: 'assets/images/ultra_fresh/Yogurt.png',
      additionalInfo: { 'Quantity': '4 Sticks' },
      inStock: true,
      isDeal: true
    },
    {
      id: 124,
      title: 'Garnier SkinActive Micellar Cleansing Water Vitamin C (400ml)',
      subCategory: 'Face Cleansers',
      subtitle: 'Gentle micellar water that removes makeup and boosts skin radiance',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Garnier',
      price: 1450,
      oldPrice: 1650,
      discountPercent: 12,
      rating: 4.8,
      reviewCount: 94,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '400 ml', 'Skin Type': 'All Skin Types / Dull Skin' },
      inStock: true,
      isDeal: true
    },
    {
      id: 125,
      title: 'Garnier Bright Complete Vitamin C Face Wash (100ml)',
      subCategory: 'Face Cleansers',
      subtitle: 'Deep cleansing face wash enriched with pure Yuzu Lemon extract',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Garnier',
      price: 690,
      oldPrice: 780,
      discountPercent: 11,
      rating: 4.7,
      reviewCount: 112,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '100 ml', 'Skin Type': 'Dull & Tired Skin' },
      inStock: true,
      isDeal: true
    },
    {
      id: 126,
      title: 'Garnier Bright Complete 30x Vitamin C Booster Serum (30ml)',
      subCategory: 'Serums & Treatments',
      subtitle: 'Fast-action brightening serum to reduce dark spots in 3 days',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Garnier',
      price: 1850,
      oldPrice: 2100,
      discountPercent: 12,
      rating: 4.9,
      reviewCount: 186,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '30 ml', 'Active Ingredient': 'Vitamin C + Niacinamide' },
      inStock: true,
      isDeal: true
    },
    {
      id: 127,
      title: 'Garnier Bright Complete Super UV Matte SPF 50+ Sunscreen (30ml)',
      subCategory: 'Sun Protection',
      subtitle: 'Non-greasy broad spectrum UVA/UVB protection with Vitamin C',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Garnier',
      price: 1290,
      oldPrice: 1450,
      discountPercent: 11,
      rating: 4.8,
      reviewCount: 67,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '30 ml', 'SPF': 'SPF 50+ PA+++' },
      inStock: true,
      isDeal: true
    },
    {
      id: 128,
      title: 'Garnier SkinActive Micellar Cleansing Water Salicylic BHA (400ml)',
      subCategory: 'Face Cleansers',
      subtitle: 'Cleanses, removes makeup, and visibly fights acne-causing bacteria',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Garnier',
      price: 1490,
      oldPrice: 1690,
      discountPercent: 12,
      rating: 4.8,
      reviewCount: 88,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '400 ml', 'Skin Type': 'Acne-Prone Skin' },
      inStock: true,
      isDeal: true
    },
    {
      id: 129,
      title: 'Garnier Fast Clear 2% Salicylic BHA Face Wash (100ml)',
      subCategory: 'Face Cleansers',
      subtitle: 'Gentle exfoliating foaming cleanser to target acne and excess oil',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Garnier',
      price: 720,
      oldPrice: 820,
      discountPercent: 12,
      rating: 4.7,
      reviewCount: 95,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '100 ml', 'Active Ingredient': '2% Salicylic BHA' },
      inStock: true,
      isDeal: true
    },
    {
      id: 130,
      title: 'Garnier Fast Clear 4% Salicylic BHA Booster Serum (30ml)',
      subCategory: 'Serums & Treatments',
      subtitle: 'Concentrated clarifying formula to visibly reduce acne and blemishes',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Garnier',
      price: 1890,
      oldPrice: 2150,
      discountPercent: 12,
      rating: 4.8,
      reviewCount: 143,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '30 ml', 'Active Ingredient': '4% Salicylic Acid + Vitamin C' },
      inStock: true,
      isDeal: true
    },
    {
      id: 131,
      title: 'Roberto Cavalli Eau de Parfum (75ml)',
      subCategory: 'Fragrances & Perfumes',
      subtitle: 'Captivating amber floral fragrance for the sophisticated woman',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Roberto Cavalli',
      price: 18500,
      oldPrice: 22000,
      discountPercent: 16,
      rating: 4.9,
      reviewCount: 48,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '75 ml', 'Type': 'Eau de Parfum' },
      inStock: true,
      isDeal: true
    },
    {
      id: 132,
      title: 'Gucci Guilty Absolute Pour Femme (90ml)',
      subCategory: 'Fragrances & Perfumes',
      subtitle: 'Sensual blend of blackberry, goldenwood and bulgarian rose',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Gucci',
      price: 24500,
      oldPrice: 29000,
      discountPercent: 15,
      rating: 5.0,
      reviewCount: 62,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '90 ml', 'Type': 'Eau de Parfum' },
      inStock: true,
      isDeal: true
    },
    {
      id: 133,
      title: 'Hugo Boss The Scent Private Accord (100ml)',
      subCategory: 'Fragrances & Perfumes',
      subtitle: 'Magnetic and alluring oriental woody fragrance',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Hugo Boss',
      price: 21000,
      oldPrice: 24500,
      discountPercent: 14,
      rating: 4.8,
      reviewCount: 55,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '100 ml', 'Type': 'Eau de Parfum' },
      inStock: true,
      isDeal: true
    },
    {
      id: 134,
      title: 'Chanel Chance Parfum Cheveux Hair Mist (35ml)',
      subCategory: 'Fragrances & Perfumes',
      subtitle: 'Delicate floral scent infused with pink pepper and amber patchouli',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Chanel',
      price: 19500,
      oldPrice: 23000,
      discountPercent: 15,
      rating: 4.9,
      reviewCount: 78,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '35 ml', 'Type': 'Parfum Cheveux / Hair Mist' },
      inStock: true,
      isDeal: true
    },
    {
      id: 135,
      title: 'Baminos Lementum Luxe Botanical Day Cream (50ml)',
      subCategory: 'Face Creams',
      subtitle: 'Intense hydration with organic botanical extracts and antioxidants',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Baminos',
      price: 3200,
      oldPrice: 3800,
      discountPercent: 15,
      rating: 4.7,
      reviewCount: 39,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '50 ml', 'Skin Type': 'All Skin Types' },
      inStock: true,
      isDeal: true
    },
    {
      id: 136,
      title: 'Baminos Lementum Radiant Body Lotion & Cleanser (250ml)',
      subCategory: 'Body Care',
      subtitle: 'Nourishing plant-based formula for silky smooth glowing skin',
      category: 'Personal Care',
      categorySlug: 'personal-care',
      brand: 'Baminos',
      price: 2600,
      oldPrice: 3100,
      discountPercent: 15,
      rating: 4.8,
      reviewCount: 42,
      image: 'assets/images/shop/supermarket/img_02.png',
      additionalInfo: { 'Volume': '250 ml', 'Ingredients': 'Organic Aloe + Botanical Oils' },
      inStock: true,
      isDeal: true
    },
    {
      id: 137,
      title: 'VX 100% Real Whey Protein Isolate - Awesome Chocolate (5 lbs)',
      subCategory: 'Sports Nutrition',
      subtitle: 'Ultra-pure whey isolate for muscle growth, endurance and rapid recovery',
      category: 'Pharma & Wellness',
      categorySlug: 'pharma-wellness',
      brand: 'VX Nutrition',
      price: 16500,
      oldPrice: 19000,
      discountPercent: 13,
      rating: 4.9,
      reviewCount: 118,
      image: 'assets/images/shop/supermarket/img_06.png',
      additionalInfo: { 'Weight': '5 lbs (2.27 kg)', 'Protein per scoop': '26g Ultra-Filtered Whey' },
      inStock: true,
      isDeal: true
    },
    {
      id: 138,
      title: 'VX 100% Real Whey Protein - Vanilla Ice Cream (5 lbs)',
      subCategory: 'Sports Nutrition',
      subtitle: 'Clean lean protein fuel for athletic performance and daily fitness',
      category: 'Pharma & Wellness',
      categorySlug: 'pharma-wellness',
      brand: 'VX Nutrition',
      price: 16500,
      oldPrice: 19000,
      discountPercent: 13,
      rating: 4.8,
      reviewCount: 96,
      image: 'assets/images/shop/supermarket/img_06.png',
      additionalInfo: { 'Weight': '5 lbs (2.27 kg)', 'Protein per scoop': '26g Ultra-Filtered Whey' },
      inStock: true,
      isDeal: true
    },
    {
      id: 139,
      title: 'Rainbow Bread Fresh Plain Large',
      subCategory: 'Breads & Rusk',
      subtitle: 'Daily fresh soft & fluffy large plain bread',
      category: 'Dairy, Bread & Eggs',
      categorySlug: 'dairy-eggs',
      brand: 'Rainbow',
      price: 179,
      oldPrice: 199,
      discountPercent: 10,
      rating: 4.8,
      reviewCount: 42,
      image: 'assets/images/rainbow_finds/Rainbow Bread Fresh Plain Large.png',
      galleryImages: ['assets/images/rainbow_finds/Rainbow Bread Fresh Plain Large.png'],
      description: 'Rainbow Bread Fresh Plain Large is baked fresh daily using premium wheat flour, offering a soft texture and delicious taste perfect for daily breakfast, sandwiches, and toast.',
      additionalInfo: { 'Barcode': '0721688370000', 'Size': 'Large', 'Category': 'Commercial Bakery / Breads & Rusk', 'Origin': 'Rainbow Bakery', 'Storage': 'Store in a cool, dry place' },
      tags: ['Daily Fresh', 'Soft & Fluffy', 'Rainbow Exclusive'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 140,
      title: 'Rainbow Bread Fresh Plain Small',
      subCategory: 'Breads & Rusk',
      subtitle: 'Daily fresh baked soft plain bread',
      category: 'Dairy, Bread & Eggs',
      categorySlug: 'dairy-eggs',
      brand: 'Rainbow',
      price: 89,
      oldPrice: 99,
      discountPercent: 10,
      rating: 4.7,
      reviewCount: 38,
      image: 'assets/images/rainbow_finds/Rainbow Bread Fresh Plain Small.png',
      galleryImages: ['assets/images/rainbow_finds/Rainbow Bread Fresh Plain Small.png'],
      description: 'Rainbow Bread Fresh Plain Small is ideal for daily breakfast and quick snacks. Prepared with high-quality ingredients for wholesome freshness and taste.',
      additionalInfo: { 'Barcode': '0721688370024', 'Size': 'Small', 'Category': 'Commercial Bakery / Breads & Rusk', 'Origin': 'Rainbow Bakery', 'Storage': 'Store in a cool, dry place' },
      tags: ['Daily Fresh', 'Soft & Fluffy', 'Rainbow Exclusive'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 143,
      title: 'Rainbow Tea Danedar 430gm',
      subCategory: 'Tea',
      subtitle: 'Strong & rich granular black tea blend',
      category: 'Tea & Coffee',
      categorySlug: 'tea-coffee-milk-drinks',
      brand: 'Rainbow',
      price: 759,
      oldPrice: 820,
      discountPercent: 7,
      rating: 4.8,
      reviewCount: 56,
      image: 'assets/images/rainbow_finds/Rainbow Tea Danedar 430gm.png',
      galleryImages: ['assets/images/rainbow_finds/Rainbow Tea Danedar 430gm.png'],
      description: 'Rainbow Tea Danedar 430GM is carefully selected from premium tea gardens, delivering a rich amber liquor, robust aroma, and strong brisk taste for the ultimate cup of karak chai.',
      additionalInfo: { 'Barcode': '8964000867341', 'Weight': '430 gm', 'Category': 'Groceries / Tea', 'Type': 'Danedar Black Tea' },
      tags: ['Rich Aroma', 'Strong Karak Chai', 'Premium Blend'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 144,
      title: 'Rainbow Tea Mixture 430gm',
      subCategory: 'Tea',
      subtitle: 'Aromatic & balanced specialty tea mixture blend',
      category: 'Tea & Coffee',
      categorySlug: 'tea-coffee-milk-drinks',
      brand: 'Rainbow',
      price: 759,
      oldPrice: 820,
      discountPercent: 7,
      rating: 4.7,
      reviewCount: 39,
      image: 'assets/images/rainbow_finds/Rainbow Tea Mixture 430gm.png',
      galleryImages: ['assets/images/rainbow_finds/Rainbow Tea Mixture 430gm.png'],
      description: 'Rainbow Tea Mixture 430GM combines fine leaf and granular teas to create an exceptionally balanced flavor, delightful aroma, and refreshing color for everyday tea lovers.',
      additionalInfo: { 'Barcode': '8964000867334', 'Weight': '430 gm', 'Category': 'Groceries / Tea', 'Type': 'Special Tea Mixture' },
      tags: ['Smooth Taste', 'Aromatic Blend', 'Golden Color'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 145,
      title: 'Rainbow Tissue Thick & Soft Pop Up 2x150',
      subCategory: 'Tissue, Rolls & Wipes',
      subtitle: '2-ply ultra soft & absorbent pop-up facial tissues',
      category: 'Cleaning Essentials',
      categorySlug: 'cleaning-essentials',
      brand: 'Rainbow',
      price: 149,
      oldPrice: 170,
      discountPercent: 12,
      rating: 4.8,
      reviewCount: 31,
      image: 'assets/images/rainbow_finds/721688370215.png',
      galleryImages: ['assets/images/rainbow_finds/721688370215.png'],
      description: 'Rainbow Tissue Thick & Soft Pop Up (2x150 sheets) offers premium 2-ply softness and high absorbency. Convenient pop-up dispenser pack ideal for home, car, dining table, and office desks.',
      additionalInfo: { 'Barcode': '0721688370215', 'Pack Size': '2 x 150 Sheets (300 Total)', 'Category': 'Household / Tissue, Rolls & Wipes', 'Ply': '2-Ply Extra Soft' },
      tags: ['2-Ply Extra Soft', 'High Absorbency', 'Value Pack'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 146,
      title: 'Rainbow Choco Balls',
      subCategory: 'Cereals & Breakfast',
      subtitle: 'Crunchy, chocolate-coated breakfast cereal (300g)',
      category: 'Breakfast & Instant Food',
      categorySlug: 'breakfast-instant-food',
      brand: 'Rainbow',
      price: 499,
      rating: 4.9,
      reviewCount: 45,
      image: 'assets/images/rainbow_finds/rainbow-choco-balls-300g.jpg',
      galleryImages: ['assets/images/rainbow_finds/rainbow-choco-balls-300g.jpg'],
      description: 'A 300g box of crunchy, chocolate-coated breakfast cereal made with whole grains. Packed with wholesome energy and delicious chocolate taste kids love.',
      additionalInfo: { 'Weight': '300 g', 'Energy': 'Whole Grain Energy', 'Texture': 'Crunchy & Nutritious', 'Storage': 'Store in a cool dry place' },
      tags: ['Whole Grain', 'Choco Crunch', 'Kids Favourite'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 147,
      title: 'Rainbow Sugar 1KG',
      subCategory: 'Sugar & Sweeteners',
      subtitle: 'Premium refined sparkling white granulated sugar',
      category: 'Atta, Rice & Dal',
      categorySlug: 'grocery',
      brand: 'Rainbow',
      price: 149,
      rating: 4.8,
      reviewCount: 52,
      image: 'assets/images/rainbow_finds/rainbow-sugar-1kg.jpg',
      galleryImages: ['assets/images/rainbow_finds/rainbow-sugar-1kg.jpg'],
      description: 'Rainbow Refined Granulated Sugar 1KG is processed from the finest sugarcane crops to deliver sparkling white, pure, and uniform sweetness. Perfect for everyday tea, sweet dishes, baking, and refreshing beverages.',
      additionalInfo: { 'Net Weight': '1 kg (1000g)', 'Purity': '100% Pure Refined Granulated', 'Source': 'Natural Sugarcane', 'Storage': 'Keep in an airtight container' },
      tags: ['100% Pure', 'Refined Granulated', 'Purity Guaranteed'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 148,
      title: 'Rainbow Choco Shells',
      subCategory: 'Cereals & Breakfast',
      subtitle: 'Crunchy chocolate-coated shell breakfast cereal (150g)',
      category: 'Breakfast & Instant Food',
      categorySlug: 'breakfast-instant-food',
      brand: 'Rainbow',
      price: 290,
      rating: 4.8,
      reviewCount: 37,
      image: 'assets/images/rainbow_finds/rainbow-choco-shells-150g.jpg',
      galleryImages: ['assets/images/rainbow_finds/rainbow-choco-shells-150g.jpg'],
      description: 'A 150g box of crunchy, nutritious chocolate-coated shell breakfast cereal made with whole grains and featuring a cartoon bear mascot. Delicious with cold or warm milk.',
      additionalInfo: { 'Weight': '150 g', 'Energy': 'Whole Grain Energy', 'Texture': 'Crispy Shells', 'Storage': 'Store in a cool dry place' },
      tags: ['Whole Grain', 'Choco Shells', 'Kids Favourite'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 149,
      title: 'Rainbow Choco Rings',
      subCategory: 'Cereals & Breakfast',
      subtitle: 'Crunchy chocolate-coated ring breakfast cereal (300g)',
      category: 'Breakfast & Instant Food',
      categorySlug: 'breakfast-instant-food',
      brand: 'Rainbow',
      price: 490,
      rating: 4.9,
      reviewCount: 41,
      image: 'assets/images/rainbow_finds/rainbow-choco-rings-300g.jpg',
      galleryImages: ['assets/images/rainbow_finds/rainbow-choco-rings-300g.jpg'],
      description: 'A 300g box of crunchy, nutritious chocolate-coated ring breakfast cereal made with whole grains and featuring a cartoon bear mascot. Gives children long-lasting morning energy and great flavor.',
      additionalInfo: { 'Weight': '300 g', 'Energy': 'Whole Grain Energy', 'Shape': 'Choco Rings', 'Storage': 'Store in a cool dry place' },
      tags: ['Whole Grain', 'Choco Rings', 'Kids Favourite'],
      badge: 'RAINBOW EXCLUSIVE',
      inStock: true
    },
    {
      id: 150,
      title: 'Masoor Daal (Red Lentils)',
      subCategory: 'Pulses',
      subtitle: 'Premium unpolished split red lentils',
      category: 'Rice, Daal & Staples',
      categorySlug: 'grocery',
      brand: 'Rainbow Select',
      price: 280,
      oldPrice: 310,
      discountPercent: 10,
      rating: 4.8,
      reviewCount: 39,
      image: 'assets/images/Classic_ecom/masoor-dal-red-lentils.png',
      galleryImages: ['assets/images/Classic_ecom/masoor-dal-red-lentils.png'],
      description: 'Naturally nutritious and unpolished Masoor Daal (Split Red Lentils). Rich in dietary fiber, high-quality plant protein, and cooks quickly into a smooth, comforting Pakistani daal.',
      additionalInfo: { 'Weight': '1 kg / 1/2 kg', 'Type': 'Red Split Lentils', 'Origin': 'Punjab, Pakistan', 'Storage': 'Store in a cool dry place' },
      variants: [
        { id: '250g', label: '250 g', price: 70, oldPrice: 78 },
        { id: 'half-kg', label: '1/2 kg', price: 145, oldPrice: 165 },
        { id: '750g', label: '750 g', price: 210, oldPrice: 233 },
        { id: '1kg', label: '1 kg', price: 280, oldPrice: 310 }
      ],
      tags: ['High Protein', 'Unpolished', 'Quick Cooking'],
      badge: 'POPULAR',
      inStock: true
    },
    {
      id: 151,
      title: 'White Chickpeas (Kabuli Chana)',
      subCategory: 'Pulses',
      subtitle: 'Grade-A bold white chickpeas',
      category: 'Rice, Daal & Staples',
      categorySlug: 'grocery',
      brand: 'Rainbow Select',
      price: 360,
      oldPrice: 400,
      discountPercent: 10,
      rating: 4.7,
      reviewCount: 44,
      image: 'assets/images/Classic_ecom/InstantPotChana3.webp',
      galleryImages: ['assets/images/Classic_ecom/InstantPotChana3.webp'],
      description: 'Extra-large, uniform Grade-A Kabuli Chana (White Chickpeas). Naturally sun-dried, cleaned, and sorted. Excellent for hearty Lahori Murgh Chana, traditional Chana Masala, and zesty salads.',
      additionalInfo: { 'Weight': '1 kg / 1/2 kg', 'Grade': 'Grade-A Bold', 'Origin': 'Punjab, Pakistan', 'Storage': 'Store in a cool dry place' },
      variants: [
        { id: '250g', label: '250 g', price: 90, oldPrice: 100 },
        { id: 'half-kg', label: '1/2 kg', price: 185, oldPrice: 210 },
        { id: '750g', label: '750 g', price: 270, oldPrice: 300 },
        { id: '1kg', label: '1 kg', price: 360, oldPrice: 400 }
      ],
      tags: ['Grade-A Bold', 'High Fiber', 'Pantry Essential'],
      inStock: true
    },
    {
      id: 152,
      title: 'Red Kidney Beans (Lobia / Rajma)',
      subCategory: 'Pulses',
      subtitle: 'Nutrient-rich red kidney beans',
      category: 'Rice, Daal & Staples',
      categorySlug: 'grocery',
      brand: 'Rainbow Select',
      price: 320,
      oldPrice: 360,
      discountPercent: 11,
      rating: 4.8,
      reviewCount: 28,
      image: 'assets/images/Classic_ecom/red_beans.webp',
      galleryImages: ['assets/images/Classic_ecom/red_beans.webp'],
      description: 'Selected premium Red Kidney Beans (Lobia / Rajma) packed with natural minerals, iron, and slow-burning carbohydrates. Holds shape wonderfully during slow-cooking in rich spiced gravies.',
      additionalInfo: { 'Weight': '1 kg / 1/2 kg', 'Type': 'Red Kidney Beans', 'Origin': 'Local Harvest', 'Storage': 'Keep in airtight container' },
      variants: [
        { id: '250g', label: '250 g', price: 80, oldPrice: 90 },
        { id: 'half-kg', label: '1/2 kg', price: 165, oldPrice: 185 },
        { id: '750g', label: '750 g', price: 240, oldPrice: 270 },
        { id: '1kg', label: '1 kg', price: 320, oldPrice: 360 }
      ],
      tags: ['High Iron', 'Rich Protein', 'Premium Select'],
      inStock: true
    }
    , ...flourProducts, ...cocaColaCatalogProducts, ...promotionalProducts, ...farmProducts, ...rainbowVarietyProducts
  ].filter(product => product.categorySlug !== 'personal-care' && product.id !== 151 && product.id !== 152));

  // Sales data is not available in this demo; review counts identify featured products.
  private readonly demoTopSellingIds = new Set([...this.products()]
    .filter(product => product.inStock && product.reviewCount > 0)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 12).map(product => product.id));

  isTopSelling(product: Product): boolean { return product.inStock && this.demoTopSellingIds.has(product.id); }

  getCategories(): Category[] {
    return departments.map(([name, slug], index) => ({ id: index + 1, name, slug, image: `assets/images/category-tiles/${slug}.png`, itemCount: this.getProducts({ category: slug }).length }));
  }

  getGrocerySections() { return GROCERY_SECTIONS; }
  getPersonalCareSections() { return PERSONAL_CARE_SECTIONS; }

  getDepartmentSections(slug: string): { name: string; image?: string; icon?: string }[] {
    const department = departments.find(item => item[1] === slug);
    if (!department) return [];
    const products = this.getProducts({ category: slug });
    const rawNames = [...(demoDepartmentSections[slug] ?? []), ...products.map(p => p.subCategory).filter((name): name is string => !!name)];
    const names = [...new Map(rawNames.map(name => slug === 'groceries' ? grocerySubcategoryName(name) : name.trim()).map(name => [name.toLowerCase(), name])).values()];
    const groceryImages: Record<string, string> = {
      'Flour': 'flour', 'Coffee': 'coffee', 'Pulses': 'pulses', 'Masala & Spices': 'spices',
      'Cooking Oil': 'cooking-oil', 'Spreads': 'spreads', 'Rice': 'rice', 'Rice & Grains': 'rice', 'Tea': 'tea',
      'Cereals & Breakfast': 'cereals', 'Sugar & Sweeteners': 'sugar', 'Sauces': 'sauces', 'Dry Fruit': 'dry-fruit', 'Pasta': 'pasta'
    };
    return names.map(name => ({ name, image: slug === 'groceries' && groceryImages[name] ? `assets/images/grocery-subcategories/${groceryImages[name]}.png` : products.find(p => p.subCategory === name && p.image)?.image ?? department[2], icon: department[3] ?? 'fa-tags' }));
  }

  spreadProductCategories(products: Product[]): Product[] {
    const groups = new Map<string, Product[]>();
    for (const product of products) {
      const category = (product.subCategory || product.categorySlug).toLowerCase();
      const group = groups.get(category) ?? [];
      group.push(product);
      groups.set(category, group);
    }

    const ordered: Product[] = [];
    let previous = '';
    while (ordered.length < products.length) {
      const available = [...groups.entries()].filter(([category, group]) => group.length && category !== previous);
      const choices = available.length ? available : [...groups.entries()].filter(([, group]) => group.length);
      choices.sort((a, b) => b[1].length - a[1].length);
      const [category, group] = choices[0];
      ordered.push(group.shift()!);
      previous = category;
    }
    return ordered;
  }

  getProducts(filter?: ProductFilter): Product[] {
    let result = this.products();

    if (!filter) return result;

    let grocerySectionApplied = false;
    if (filter.category && Object.prototype.hasOwnProperty.call(departmentSources, filter.category)) {
      const sources = departmentSources[filter.category];
      result = result.filter(product => sources.includes(product.categorySlug));
      if (filter.category === 'bakery') result = result.filter(product => product.categorySlug !== 'dairy-eggs' || product.subCategory === 'Breads');
      if (filter.category === 'dairy') result = result.filter(product => product.subCategory !== 'Breads');
    } else if (filter.category && departments.some(department => department[1] === filter.category)) {
      result = result.filter(product => product.categorySlug === filter.category);
    } else if (filter.category === 'grocery') {
      const section = GROCERY_SECTIONS.find(item => item.name === filter.subCategory);
      if (section) {
        result = result.filter(product => product.categorySlug === section.categorySlug && (!section.productSubCategories || section.productSubCategories.includes(product.subCategory ?? '')));
        grocerySectionApplied = true;
      } else {
        const grocerySlugs = new Set(['grocery', ...GROCERY_SECTIONS.map(item => item.categorySlug)]);
        result = result.filter(product => grocerySlugs.has(product.categorySlug));
      }
    } else if (filter.category) {
      const cat = filter.category;
      const isPulses = cat.toLowerCase() === 'pulses';
      result = result.filter(p => p.categorySlug === cat || p.category === cat || (isPulses && p.subCategory?.toLowerCase() === 'pulses'));
    }
    if ((filter.category === 'personal-care' || filter.category === 'cosmetics') && filter.subCategory) {
      const section = PERSONAL_CARE_SECTIONS.find(item => item.name === filter.subCategory);
      if (section) {
        result = result.filter(product => section.productSubCategories.includes(product.subCategory ?? ''));
        grocerySectionApplied = true;
      }
    }
    if (filter.subCategory && !grocerySectionApplied) {
      result = result.filter(p => filter.category === 'groceries'
        ? !!p.subCategory && grocerySubcategoryName(p.subCategory).toLowerCase() === grocerySubcategoryName(filter.subCategory!).toLowerCase()
        : p.subCategory === filter.subCategory);
    }
    if (filter.brand) {
      result = result.filter(p => p.brand.toLowerCase() === filter.brand?.toLowerCase());
    }
    if (filter.searchQuery) {
      const q = filter.searchQuery.toLowerCase();
      result = result.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.barcode?.includes(q) || p.sapCode?.toLowerCase().includes(q));
    }
    if ((filter.minPrice ?? 0) > 0 || filter.maxPrice !== undefined) {
      result = result.filter(p => p.priceAvailable !== false);
    }
    if (filter.minPrice !== undefined) {
      result = result.filter(p => p.price >= filter.minPrice!);
    }
    if (filter.maxPrice !== undefined) {
      result = result.filter(p => p.price <= filter.maxPrice!);
    }
    if (filter.rating) {
      result = result.filter(p => p.rating >= filter.rating!);
    }
    if (filter.sortBy) {
      if (filter.sortBy === 'price-low') {
        result = [...result].sort((a, b) => Number(a.priceAvailable === false) - Number(b.priceAvailable === false) || a.price - b.price);
      } else if (filter.sortBy === 'price-high') {
        result = [...result].sort((a, b) => Number(a.priceAvailable === false) - Number(b.priceAvailable === false) || b.price - a.price);
      } else if (filter.sortBy === 'rating') {
        result = [...result].sort((a, b) => b.rating - a.rating);
      }
    }

    return result;
  }

  getRelatedProducts(product: Product): Product[] {
    const subCategory = product.subCategory?.trim().toLowerCase();
    if (!subCategory) return [];
    return this.getProducts().filter(candidate => candidate.id !== product.id
      && candidate.categorySlug === product.categorySlug
      && candidate.subCategory?.trim().toLowerCase() === subCategory);
  }

  getProductById(id: number): Product | undefined {
    return this.products().find(p => p.id === id);
  }

  getFeaturedDeals(): Product[] {
    return this.products().filter(p => p.isDeal);
  }
}
