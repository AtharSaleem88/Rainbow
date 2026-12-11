import { Component, inject, signal, computed, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { SeoService } from '../../core/services/seo.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductQuickViewComponent } from '../../shared/components/modals/product-quick-view/product-quick-view.component';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { SubcatSidebarComponent, SubCategoryItem, ShopFiltersComponent } from './components';
import { Product, ProductFilter } from '../../core/models/product.model';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ProductCardComponent,
    ProductQuickViewComponent,
    BreadcrumbsComponent,
    EmptyStateComponent,
    SubcatSidebarComponent,
    ShopFiltersComponent
  ],
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.scss']
})
export class ShopComponent implements OnInit {
  private productService = inject(ProductService);
  private seoService = inject(SeoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  categories = this.productService.getCategories();
  filteredProducts = signal<Product[]>([]);

  // Filter & Layout State
  viewMode = signal<'grid' | 'list'>('grid');
  selectedCategory = signal<string>('');
  selectedSubCategory = signal<string>('');
  selectedSubSubCategory = signal<string>('');
  selectedBrand = signal<string>('');
  selectedSort = signal<'featured' | 'price-low' | 'price-high' | 'rating'>('featured');
  minPrice = signal<number>(0);
  maxPrice = signal<number>(0);
  searchQuery = signal<string>('');
  monthlyDealsOnly = signal(false);
  priceDropsOnly = signal(false);
  readonly dealMode = computed(() => this.monthlyDealsOnly() || this.priceDropsOnly());
  cocaColaStore = signal(false);
  readonly brandArtwork: Record<string, string> = { rainbow: 'rainbow.jpg', knorr: 'knorr.jpg', garnier: 'garnier.jpg', loreal: 'loreal.jpg', vaseline: 'vaseline.jpg', nestle: 'nestle.jpg', shan: 'shan.jpg', nivea: 'nivea.jpg', lipton: 'lipton.jpg' };
  readonly brandPage = computed(() => {
    if (this.cocaColaStore()) return 'Coca-Cola';
    const brand = this.selectedBrand();
    const key = brand.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return !this.dealMode() && !this.selectedCategory() && this.brandArtwork[key] ? brand : '';
  });
  get brandPageImage(): string {
    const key = this.brandPage().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return `assets/images/brand-cards/${this.brandArtwork[key]}`;
  }
  get brandPageProducts(): Product[] { return this.cocaColaStore() ? this.cocaColaProducts : this.productService.getProducts({ brand: this.brandPage() }); }
  readonly cocaColaProducts = this.productService.getProducts().filter(p => p.brand.toLowerCase() === 'coca-cola');
  readonly cocaColaMaxPrice = Math.max(1000, ...this.cocaColaProducts.map(product => product.price));
  get cocaColaCategories() { return this.categories.filter(category => this.cocaColaProducts.some(product => product.categorySlug === category.slug)); }
  get cocaColaSubCategories(): string[] { return [...new Set(this.cocaColaProducts.filter(p => !this.selectedCategory() || p.categorySlug === this.selectedCategory()).map(p => p.subCategory).filter((value): value is string => !!value))].sort(); }
  private isDealProduct(p: Product): boolean {
    return this.priceDropsOnly() ? p.offerSection !== 'monthly' && p.oldPrice !== undefined && p.oldPrice > p.price : p.offerSection !== 'price-drop' && p.oldPrice !== undefined && p.discountPercent !== undefined;
  }
  get allDealProducts(): Product[] { return this.productService.getProducts().filter(p => this.isDealProduct(p)); }
  get filterBrands(): string[] { return [...new Set([...this.productService.getProducts({ category: this.selectedCategory(), subCategory: this.selectedSubCategory() }).map(product => product.brand), this.selectedBrand()].filter(Boolean))].sort(); }
  get dealBrands(): string[] { return [...new Set(this.productService.getProducts({ category: this.selectedCategory(), subCategory: this.selectedSubCategory() }).filter(p => this.isDealProduct(p)).map(p => p.brand))].sort(); }
  get dealSubCategories(): string[] {
    let categories: string[];
    if (this.selectedCategory() === 'grocery') categories = this.productService.getGrocerySections().map(section => section.name);
    else if (this.selectedCategory() === 'personal-care') categories = this.productService.getPersonalCareSections().map(section => section.name);
    else categories = this.productService.getProducts({ category: this.selectedCategory() }).filter(p => this.isDealProduct(p)).map(p => p.subCategory).filter((v): v is string => !!v);
    return [...new Set([...categories, this.selectedSubCategory()].filter(Boolean))].sort();
  }

  selectedQuickViewProduct = signal<Product | null>(null);

  readonly subSubCategories = computed(() => {
    const category = this.selectedCategory();
    const subcategory = this.selectedSubCategory();
    if (['groceries', 'grocery'].includes(category) && subcategory === 'Flour') {
      return [...new Set(this.productService.getProducts({ category, subCategory: subcategory }).map(product => product.subSubCategory).filter((name): name is string => !!name))].map(name => ({ name }));
    }
    if (!['fresh-produce', 'ultra-fresh', 'organic-veggies'].includes(category) || (subcategory && !['Vegetables', 'Fresh Vegetables', 'Organic Vegetables'].includes(subcategory))) return [];
    return [
      { name: 'Organic', image: 'assets/images/ultra_fresh/Curly-Kale.webp' },
      { name: 'Imported', image: 'assets/images/ultra_fresh/carrot.webp' },
      { name: 'Local Farm', image: 'assets/images/ultra_fresh/Palak.jpg' },
      { name: 'Pre-Cut & Cleaned', image: 'assets/images/ultra_fresh/shaljum.webp' }
    ];
  });

  readonly subCategories = computed<string[]>(() => {
    if (this.selectedCategory() === 'personal-care') return this.productService.getPersonalCareSections().map(section => section.name);
    if (this.selectedCategory() === 'grocery') return this.productService.getGrocerySections().map(section => section.name);
    const products = this.productService.getProducts(this.selectedCategory() ? { category: this.selectedCategory() } : undefined);
    return [...new Set(products.map(product => product.subCategory).filter((category): category is string => !!category))];
  });

  readonly subCategoryItems = computed<SubCategoryItem[]>(() => {
    if (this.selectedCategory() === 'personal-care') return this.productService.getPersonalCareSections().map(({ name, image, imagePosition }) => ({ name, image, imagePosition }));
    if (this.selectedCategory() === 'grocery') return this.productService.getGrocerySections().map(({ name, image }) => ({ name, image }));
    if (this.categories.some(category => category.slug === this.selectedCategory())) return this.productService.getDepartmentSections(this.selectedCategory());
    const defaultList: SubCategoryItem[] = [
      { name: 'Fresh Vegetables', image: 'assets/images/ultra_fresh/Palak.jpg' },
      { name: 'Fresh Fruits', image: 'assets/images/ultra_fresh/gwa.jpg' },
      { name: 'Mangoes & Melons', image: 'assets/images/ultra_fresh/gwa.jpg' },
      { name: 'Seasonal', image: 'assets/images/ultra_fresh/carrot.webp' },
      { name: 'Exotics', image: 'assets/images/ultra_fresh/Curly-Kale.webp' },
      { name: 'Freshly Cut & Sprouts', image: 'assets/images/ultra_fresh/gwa.jpg' },
      { name: 'Frozen Veg', image: 'assets/images/frozen/nugets.jpg' }
    ];

    const rawSubCats = this.subCategories();
    if (!rawSubCats.length) return this.selectedCategory() ? [] : defaultList;

    const allProducts = this.productService.getProducts();
    return rawSubCats.map(subCat => {
      const matchProduct = allProducts.find(p => p.subCategory === subCat && p.image);
      return {
        name: subCat,
        image: matchProduct?.image ?? 'assets/images/ultra_fresh/gwa.jpg'
      };
    });
  });

  get breadcrumbs(): BreadcrumbItem[] {
    return [
      { label: 'Home', url: '/' },
      { label: 'Shop' },
      { label: this.cocaColaStore() ? 'Coca-Cola' : this.priceDropsOnly() ? 'Price Drops' : this.monthlyDealsOnly() ? 'Monthly Deals' : this.categoryName }
    ];
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const wasMonthly = this.monthlyDealsOnly();
      const wasPriceDrops = this.priceDropsOnly();
      const wasBrandStore = this.cocaColaStore();
      this.cocaColaStore.set(params['brandStore'] === 'coca-cola');
      this.monthlyDealsOnly.set(!this.cocaColaStore() && params['deals'] === 'monthly');
      this.priceDropsOnly.set(!this.cocaColaStore() && params['deals'] === 'price-drops');
      if (wasBrandStore !== this.cocaColaStore() || wasMonthly !== this.monthlyDealsOnly() || wasPriceDrops !== this.priceDropsOnly() || this.selectedCategory() !== (params['category'] || '')) {
        this.minPrice.set(0);
        this.maxPrice.set(0);
      }
      const linkedMaxPrice = Number(params['maxPrice']);
      if (!this.cocaColaStore() && !this.dealMode() && Number.isFinite(linkedMaxPrice) && linkedMaxPrice > 0) this.maxPrice.set(linkedMaxPrice);
      else this.maxPrice.set(0);
      if (params['category']) {
        this.selectedCategory.set(params['category']);
      } else {
        this.selectedCategory.set('');
      }
      if (this.cocaColaStore()) {
        this.selectedBrand.set('Coca-Cola');
      } else if (params['brand']) {
        this.selectedBrand.set(params['brand']);
      } else {
        this.selectedBrand.set('');
      }
      if (params['subCategory']) {
        this.selectedSubCategory.set(params['subCategory']);
      } else {
        this.selectedSubCategory.set(this.dealMode() ? '' : this.defaultSubCategory(this.selectedCategory()));
      }
      this.selectedSubSubCategory.set('');
      if (params['q']) {
        this.searchQuery.set(params['q']);
      } else {
        this.searchQuery.set('');
      }
      this.applyFilters();
      this.updatePageSeo();
    });
  }

  private updatePageSeo(): void {
    const catName = this.cocaColaStore() ? 'Coca-Cola' : this.priceDropsOnly() ? 'Price Drops' : this.monthlyDealsOnly() ? 'Monthly Deals' : this.categoryName;
    const title = catName === 'All Grocery' ? 'Online Supermarket & Grocery Shop' : `${catName} — Online Supermarket`;
    this.seoService.setPageTitle(title);
    this.seoService.setMetaDescription(`Explore our fresh selection of ${catName.toLowerCase()} and grocery essentials at Rainbow.`);
  }

  applyFilters() {
    const filter: ProductFilter = {
      category: this.selectedCategory(),
      subCategory: this.selectedSubCategory(),
      brand: this.selectedBrand(),
      minPrice: this.minPrice(),
      maxPrice: this.maxPrice() > 0 ? this.maxPrice() : undefined,
      sortBy: this.selectedSort(),
      searchQuery: this.searchQuery()
    };
    let products = this.productService.getProducts(filter);
    if (this.dealMode()) products = products.filter(p => this.isDealProduct(p));

    // Apply sub-subcategory query filter if selected
    if (this.selectedSubSubCategory()) {
      const subsub = this.selectedSubSubCategory().toLowerCase();
      const terms: Record<string, string[]> = { 'local farm': ['local farm', 'farm fresh', 'fresh farm'], 'pre-cut & cleaned': ['pre-cut', 'pre cut', 'cleaned'] };
      products = products.filter(p => p.subSubCategory ? p.subSubCategory.toLowerCase() === subsub : (terms[subsub] ?? [subsub]).some(term =>
        `${p.title} ${p.subtitle ?? ''} ${p.description ?? ''} ${p.brand} ${(p.tags ?? []).join(' ')}`.toLowerCase().includes(term)
      ));
    }

    if (this.selectedSubCategory() === 'Flour' && !this.selectedSubSubCategory() && this.selectedSort() === 'featured') {
      const featured = products.filter(product => /^(sunridge|punjab atta)$/i.test(product.brand));
      const remaining = products.filter(product => !/^(sunridge|punjab atta)$/i.test(product.brand));
      const punjab = featured.filter(product => /^punjab atta$/i.test(product.brand));
      const sunridge = featured.filter(product => /^sunridge$/i.test(product.brand));
      const columns = window.innerWidth < 768 ? 2 : window.innerWidth < 992 ? 3 : window.innerWidth < 1200 ? 4 : 5;
      const alternating: Product[] = [];
      while (punjab.length || sunridge.length) {
        if (punjab.length) alternating.push(punjab.shift()!);
        if (sunridge.length) alternating.push(sunridge.shift()!);
      }
      remaining.splice(Math.min(columns, remaining.length), 0, ...alternating);
      products = remaining;
    }
    if (this.brandPage().toLowerCase() === 'rainbow' && this.selectedSort() === 'featured') {
      products = this.productService.spreadProductCategories(products);
    }
    this.filteredProducts.set(products);
  }

  @HostListener('window:resize') onWindowResize(): void {
    if (this.selectedSubCategory() === 'Flour' && this.selectedSort() === 'featured') this.applyFilters();
  }

  onCategorySelect(catSlug: string) {
    this.selectedCategory.set(catSlug === this.selectedCategory() ? '' : catSlug);
    this.selectedSubCategory.set(this.dealMode() ? '' : this.defaultSubCategory(this.selectedCategory()));
    this.selectedSubSubCategory.set('');
    if (this.dealMode() && this.selectedBrand() && !this.dealBrands.includes(this.selectedBrand())) this.selectedBrand.set('');
    this.applyFilters();
    this.updatePageSeo();
  }

  private defaultSubCategory(category: string): string {
    if (category === 'groceries') return this.productService.getDepartmentSections(category)[0]?.name ?? '';
    if (category === 'grocery') return this.productService.getGrocerySections()[0]?.name ?? '';
    return '';
  }

  onSubCategorySelect(subCategory: string) {
    this.selectedSubCategory.set(subCategory);
    this.selectedSubSubCategory.set('');
    if (this.dealMode() && this.selectedBrand() && !this.dealBrands.includes(this.selectedBrand())) this.selectedBrand.set('');
    this.applyFilters();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  onBrandChange(brand: string) {
    this.selectedBrand.set(this.cocaColaStore() ? 'Coca-Cola' : brand);
    this.applyFilters();
  }

  onMinPriceChange(val: number) {
    this.minPrice.set(val);
    this.applyFilters();
  }

  onMaxPriceChange(val: number) {
    this.maxPrice.set(val);
    this.applyFilters();
  }

  onSortChangeValue(sortVal: string) {
    this.selectedSort.set(sortVal as any);
    this.applyFilters();
  }

  onSubSubCategoryChange(subSubCat: string) {
    if (subSubCat && !this.selectedSubCategory()) {
      this.selectedSubCategory.set(this.selectedCategory() === 'organic-veggies' ? 'Organic Vegetables' : 'Vegetables');
    }
    this.selectedSubSubCategory.set(subSubCat);
    this.applyFilters();
  }

  get categoryName(): string {
    return this.categories.find(category => category.slug === this.selectedCategory())?.name ?? 'All Grocery';
  }

  get subCategoryDisplayName(): string {
    if (this.cocaColaStore()) return this.selectedSubCategory() || 'Coca-Cola products';
    if (this.priceDropsOnly() && !this.selectedCategory() && !this.selectedSubCategory()) return 'Price Drops';
    if (this.monthlyDealsOnly() && !this.selectedCategory() && !this.selectedSubCategory()) return 'Monthly Deals';
    if (this.selectedSubCategory()) {
      return this.selectedSubCategory();
    }
    if (this.selectedCategory()) {
      return 'All ' + this.categoryName;
    }
    return 'All Products';
  }

  resetFilters() {
    this.selectedCategory.set('');
    this.selectedSubCategory.set('');
    this.selectedSubSubCategory.set('');
    this.selectedBrand.set(this.cocaColaStore() ? 'Coca-Cola' : '');
    this.minPrice.set(0);
    this.maxPrice.set(0);
    this.selectedSort.set('featured');
    this.searchQuery.set('');
    this.applyFilters();
    this.updatePageSeo();
  }

  leaveBrandStore(): void { void this.router.navigate(['/shop']); }

  clearMonthlyFilters(): void {
    this.resetFilters();
    this.maxPrice.set(0);
    this.applyFilters();
    void this.router.navigate([], { relativeTo: this.route, queryParams: { deals: this.priceDropsOnly() ? 'price-drops' : 'monthly' }, replaceUrl: true });
  }

  openQuickView(product: Product) {
    this.selectedQuickViewProduct.set(product);
  }

  closeQuickView() {
    this.selectedQuickViewProduct.set(null);
  }
}
