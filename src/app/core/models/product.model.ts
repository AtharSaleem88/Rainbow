export interface Product {
  id: number;
  title: string;
  subtitle?: string;
  category: string;
  categorySlug: string;
  subCategory?: string;
  subSubCategory?: string;
  barcode?: string;
  sapCode?: string;
  priceAvailable?: boolean;
  isAd?: boolean;
  offerSection?: 'price-drop' | 'monthly';
  freshFromFarm?: boolean;
  brand: string;
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  image: string;
  galleryImages?: string[];
  description?: string;
  additionalInfo?: { [key: string]: string };
  variants?: ProductVariant[];
  badge?: string;
  tags?: string[];
  inStock: boolean;
  isDeal?: boolean;
  dealEndsIn?: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  oldPrice?: number;
}

/** Sort weight options without changing the product's default selected variant. */
export function orderedProductVariants(variants: ProductVariant[] | undefined): ProductVariant[] {
  if (!variants?.length) return [];
  const weights: Record<string, number> = { '250g': 250, 'half-kg': 500, '500g': 500, '750g': 750, '1kg': 1000 };
  if (!variants.every(variant => weights[variant.id] !== undefined)) return variants;
  return [...variants].sort((a, b) => weights[a.id] - weights[b.id]);
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  image?: string;
  itemCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: ProductVariant;
  outOfStockChoice?: 'best-match' | 'specific' | 'notify';
  replacementProductIds?: number[];
  instruction?: string;
}

export interface ProductFilter {
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  sortBy?: 'featured' | 'price-low' | 'price-high' | 'rating' | 'newest';
  searchQuery?: string;
}
