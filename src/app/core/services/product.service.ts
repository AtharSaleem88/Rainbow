import { Injectable, signal } from '@angular/core';
import { Product, Category, ProductFilter } from '../models/product.model';
import { GROCERY_SECTIONS, PERSONAL_CARE_SECTIONS } from '../models/grocery-categories';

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
  confectionery: ['sweet-tooth', 'snacks-bakery'], cosmetics: ['personal-care'],
  dairy: ['dairy-eggs'], 'detergents-toiletries': ['cleaning-essentials'],
  'fresh-produce': ['ultra-fresh', 'organic-veggies', 'chicken-meat-fish'], frozen: ['frozen-food'],
  groceries: ['grocery', 'masala-oil-more', 'sauces-spreads', 'breakfast-instant-food', 'tea-coffee-milk-drinks'],
  'health-beauty': ['pharma-wellness'], 'home-essentials': ['home-office']
};

const departments: Array<[string, string, string?, string?]> = [
  ['Baby Products', 'baby-products', 'assets/images/home/baby-care-products.png'],
  ['Bakery', 'bakery', 'assets/images/home/bakery-biscuits.png'],
  ['Beverages', 'beverages', 'assets/images/home/beverage-products.png'],
  ['Commercial Bakery', 'commercial-bakery', 'assets/images/home/bakery-biscuits.png'],
  ['Confectionery', 'confectionery', 'assets/images/home/sweet-tooth.png'],
  ['Cosmetics', 'cosmetics', 'assets/images/home/cosmetics-products.png'],
  ['Dairy', 'dairy', 'assets/images/home/dairy-bread-eggs.png'],
  ['Detergents & Toiletries', 'detergents-toiletries', 'assets/images/home/cleaning-essentials.png'],
  ['Electronics & Appliances', 'electronics-appliances', undefined, 'fa-tv'],
  ['Fashion Accessories', 'fashion-accessories', undefined, 'fa-glasses'],
  ['Fresh Produce', 'fresh-produce', 'assets/images/home/fruits-vegetables.png'],
  ['Frozen', 'frozen', 'assets/images/home/frozen-food.png'],
  ['Garments', 'garments', undefined, 'fa-tshirt'],
  ['Groceries', 'groceries', 'assets/images/home/atta-rice-dal.png'],
  ['Health & Beauty', 'health-beauty', 'assets/images/home/pharmacy-products.png'],
  ['Home Decor', 'home-decor', undefined, 'fa-home'],
  ['Home Essentials', 'home-essentials', 'assets/images/home/home-office.png'],
  ['Home Textile', 'home-textile', undefined, 'fa-bed'],
  ['Household', 'household', undefined, 'fa-home'],
  ['Outsource', 'outsource', undefined, 'fa-box'],
  ['Pet Care', 'pet-care', undefined, 'fa-paw'],
  ['Shoes', 'shoes', undefined, 'fa-shoe-prints'],
  ['Sports & Seasonal', 'sports-seasonal', undefined, 'fa-futbol'],
  ['Stationery', 'stationery', undefined, 'fa-pencil']
];

const demoDepartmentSections: Record<string, string[]> = {
  'baby-products': ['Diapers & Wipes', 'Baby Food', 'Baby Bath & Care'],
  bakery: ['Breads', 'Cakes', 'Biscuits & Pastries'], beverages: ['Soft Drinks', 'Juices', 'Water'],
  'commercial-bakery': ['Baking Ingredients', 'Bakery Supplies'], confectionery: ['Chocolates', 'Sweets', 'Snacks'],
  cosmetics: ['Makeup', 'Facial Care', 'Fragrance'], dairy: ['Milk', 'Yoghurt & Labneh', 'Cheese', 'Eggs'],
  'detergents-toiletries': ['Laundry', 'Cleaning Supplies', 'Toiletries'],
  'electronics-appliances': ['Electronics', 'Small Appliances'], 'fashion-accessories': ['Bags', 'Accessories'],
  'fresh-produce': ['Fruits', 'Vegetables', 'Leafy Greens', 'Organic Vegetables'],
  frozen: ['Frozen Chicken', 'Frozen Snacks', 'Frozen Veg', 'Paratha & Bread'],
  garments: ['Men', 'Women', 'Children'], groceries: ['Rice & Grains', 'Pulses', 'Masala & Spices', 'Cooking Oil', 'Spreads'],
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
      id: 802,
      title: 'Organic Honey Jar',
      subtitle: '250 g',
      subCategory: 'Spreads',
      category: 'Sauces & Spreads',
      categorySlug: 'sauces-spreads',
      brand: 'Al-Shifa',
      price: 680,
      rating: 4.9,
      reviewCount: 19,
      image: 'assets/images/Classic_ecom/cheas.jpg',
      description: '100% pure raw organic mountain honey.',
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
      image: 'assets/images/ultra_fresh/Palak.jpg',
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
      id: 808,
      title: 'Green Tea Pack',
      subtitle: '50 bags',
      subCategory: 'Tea',
      category: 'Tea & Coffee',
      categorySlug: 'tea-coffee-milk-drinks',
      brand: 'Tapal',
      price: 380,
      oldPrice: 450,
      discountPercent: 15,
      badge: '15% OFF',
      rating: 4.8,
      reviewCount: 37,
      image: 'assets/images/Head/grocery.png',
      description: 'Pure green tea bags rich in antioxidants.',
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
      image: 'assets/images/ultra_fresh/Palak.jpg',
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
      image: 'assets/images/ultra_fresh/carrot.webp',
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
      image: 'assets/images/ultra_fresh/Curly-Kale.webp',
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
      image: 'assets/images/ultra_fresh/shaljum.webp',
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
      price: 490,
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
      price: 155,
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
  ]);

  // Sales data is not available in this demo; review counts identify featured products.
  private readonly demoTopSellingIds = new Set([...this.products()]
    .filter(product => product.inStock && product.reviewCount > 0)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 12).map(product => product.id));

  isTopSelling(product: Product): boolean { return product.inStock && this.demoTopSellingIds.has(product.id); }

  getCategories(): Category[] {
    return departments.map(([name, slug, image, icon], index) => ({ id: index + 1, name, slug, image, icon, itemCount: this.getProducts({ category: slug }).length }));
  }

  getGrocerySections() { return GROCERY_SECTIONS; }
  getPersonalCareSections() { return PERSONAL_CARE_SECTIONS; }

  getDepartmentSections(slug: string): { name: string; image?: string; icon?: string }[] {
    const department = departments.find(item => item[1] === slug);
    if (!department) return [];
    const products = this.getProducts({ category: slug });
    const names = [...new Set([...(demoDepartmentSections[slug] ?? []), ...products.map(p => p.subCategory).filter((name): name is string => !!name)])];
    return names.map(name => ({ name, image: products.find(p => p.subCategory === name)?.image ?? department[2], icon: department[3] ?? 'fa-tags' }));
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
      result = result.filter(p => p.subCategory === filter.subCategory);
    }
    if (filter.brand) {
      result = result.filter(p => p.brand.toLowerCase() === filter.brand?.toLowerCase());
    }
    if (filter.searchQuery) {
      const q = filter.searchQuery.toLowerCase();
      result = result.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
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
        result = [...result].sort((a, b) => a.price - b.price);
      } else if (filter.sortBy === 'price-high') {
        result = [...result].sort((a, b) => b.price - a.price);
      } else if (filter.sortBy === 'rating') {
        result = [...result].sort((a, b) => b.rating - a.rating);
      }
    }

    return result;
  }

  getProductById(id: number): Product | undefined {
    return this.products().find(p => p.id === id);
  }

  getFeaturedDeals(): Product[] {
    return this.products().filter(p => p.isDeal);
  }
}
