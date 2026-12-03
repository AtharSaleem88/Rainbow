import { AfterViewInit, Component, ElementRef, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { SeoService } from '../../core/services/seo.service';
import { HeroSlide, SpotlightCategory, BrandItem, CampaignBanner } from './models/home.model';
import {
  HeroSliderComponent,
  CategoryGridComponent,
  // CategorySpotlightsComponent, // Restore when the spotlight section is enabled.
  MonthlyDealsComponent,
  ProductCollectionRailComponent,
  PromoBannersComponent,
  BrandShowcaseComponent,
  CampaignSliderComponent,
  StorePolicyComponent
} from './components';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    HeroSliderComponent,
    CategoryGridComponent,
    // CategorySpotlightsComponent,
    MonthlyDealsComponent,
    ProductCollectionRailComponent,
    PromoBannersComponent,
    BrandShowcaseComponent,
    CampaignSliderComponent,
    StorePolicyComponent
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private productService = inject(ProductService);
  private seoService = inject(SeoService);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  private sectionRevealObserver?: IntersectionObserver;

  readonly categories = this.productService.getCategories();
  readonly allProducts = this.productService.getProducts();
  readonly brands: BrandItem[] = [
    { name: 'Rainbow', logo: 'assets/images/brand-cards/rainbow.jpg' },
    { name: 'Knorr', logo: 'assets/images/brand-cards/knorr.jpg' },
    { name: 'Coca-Cola', logo: 'assets/images/brand-cards/coca-cola-new.jpg' },
    { name: 'Garnier', logo: 'assets/images/brand-cards/garnier.jpg' },
    { name: 'L’Oréal', logo: 'assets/images/brand-cards/loreal.jpg' },
    { name: 'Vaseline', logo: 'assets/images/brand-cards/vaseline.jpg' },
    { name: 'Nestlé', logo: 'assets/images/brand-cards/nestle.jpg' },
    { name: 'Shan', logo: 'assets/images/brand-cards/shan.jpg' },
    { name: 'Nivea', logo: 'assets/images/brand-cards/nivea.jpg' },
    { name: 'Lipton', logo: 'assets/images/brand-cards/lipton.jpg' }
  ];

  readonly farmProducts = this.allProducts.filter(p => p.freshFromFarm || ['ultra-fresh', 'organic-veggies'].includes(p.categorySlug)).sort((a, b) => Number(!!b.freshFromFarm) - Number(!!a.freshFromFarm));
  readonly priceDropProducts = this.allProducts.filter(p => p.offerSection !== 'monthly' && p.oldPrice && p.oldPrice > p.price).sort((a, b) => Number(b.offerSection === 'price-drop') - Number(a.offerSection === 'price-drop'));
  readonly rainbowFinds = (() => {
    const featuredIds = [24000, 146, 24001, 145, 139, 24002, 24003, 24004, 24005, 143, 147, 24006, 24007, 24008, 24009];
    const rank = new Map(featuredIds.map((id, index) => [id, index]));
    return this.allProducts.filter(p => p.brand === 'Rainbow')
      .sort((a, b) => (rank.get(a.id) ?? featuredIds.length) - (rank.get(b.id) ?? featuredIds.length));
  })();
  readonly frozenProducts = this.allProducts.filter(p => p.categorySlug === 'frozen-food');

  readonly monthlyDeal = {
    title: 'Rainbow Monthly Ad',
    eyebrow: 'MONTHLY AD',
    description: 'Discover fresh picks, pantry essentials and everyday favourites in this month’s ad.',
    categories: this.allProducts
      .filter(product => product.offerSection !== 'price-drop' && product.oldPrice !== undefined && product.discountPercent !== undefined)
      .sort((a, b) => Number(b.offerSection === 'monthly') - Number(a.offerSection === 'monthly'))
      .reduce((groups, product) => {
        const existing = groups.find(cat => cat.id === product.categorySlug);
        if (existing) {
          existing.deals.push(product);
        } else {
          groups.push({ id: product.categorySlug, name: product.category, deals: [product] });
        }
        return groups;
      }, [] as { id: string; name: string; deals: any[] }[])
  };

  readonly heroSlides: HeroSlide[] = [
    { id: 'own-brand', theme: 'rh-hero-new', eyebrow: '', hasSparkle: false, title: 'Own Brand Products', description: '', ctaText: 'Shop now', image: 'assets/images/home/own-brand-web.jpg', mobileImage: 'assets/images/home/own-brand-mobile.jpg', imageAlt: 'Rainbow own brand products at everyday low prices', link: '/shop', queryParams: { brand: 'Rainbow' }, hideCopy: true },
    { id: 'grocery', theme: 'rh-hero-new', eyebrow: '', hasSparkle: false, title: 'More choices, more savings', description: '', ctaText: 'Shop groceries', image: 'assets/images/home/grocery-web.jpg', mobileImage: 'assets/images/home/grocery-mobile.jpg', imageAlt: 'More choices and more savings on groceries', link: '/shop', queryParams: { category: 'groceries' }, hideCopy: true },
    { id: 'big-deals', theme: 'rh-hero-new', eyebrow: '', hasSparkle: false, title: 'Big Deals', description: '', ctaText: 'Shop deals', image: 'assets/images/home/big-deals-web.jpg', mobileImage: 'assets/images/home/big-deals-mobile.jpg', imageAlt: 'Shop big deals at Rainbow', link: '/shop', queryParams: { deals: 'price-drops' }, hideCopy: true },
    { id: 'beverages', theme: 'rh-hero-new rh-hero-new-beverages', eyebrow: '', hasSparkle: false, title: 'Endless refreshment', description: '', ctaText: 'Shop beverages', image: 'assets/images/home/beverage-web.jpg', mobileImage: 'assets/images/home/beverage-mobile.jpg', imageAlt: 'One sip, endless refreshment: shop beverages', link: '/shop', queryParams: { category: 'beverages' }, hideCopy: true },
    { id: 'pickup', theme: 'rh-hero-new', eyebrow: '', hasSparkle: false, title: 'Pick up your order', description: '', ctaText: 'Shop now', image: 'assets/images/home/pickup-web.jpg', mobileImage: 'assets/images/home/pickup-mobile.jpg', imageAlt: 'Order online, then pick up your packed order', link: '/shop', hideCopy: true }
  ];

  readonly spotlightCategories: SpotlightCategory[] = [
    { title: 'Bakery', description: 'Freshly baked favourites for every day.', image: 'assets/images/home/bakery-biscuits.png', category: 'bakery', theme: 'baby' },
    { title: 'Cosmetics', description: 'Beauty and personal care favourites.', image: 'assets/images/home/cosmetics-products.png', category: 'cosmetics', theme: 'beauty', sponsored: true },
    { title: 'Beverages', description: 'Refreshing drinks for every moment.', image: 'assets/images/home/beverage-products.png', category: 'beverages', theme: 'beverages', sponsored: true },
    { title: 'Pharmacy', description: 'Everyday wellness essentials.', image: 'assets/images/home/pharmacy-products.png', category: 'health-beauty', theme: 'pharmacy', sponsored: true }
  ];

  readonly campaignBanners: CampaignBanner[] = [
    { title: 'Back to School — Back to delicious', image: 'assets/images/campaign-back-to-school-v2.png', category: 'grocery', badge: 'FEATURED' },
    { title: 'Shan Foods — Bring home the taste of Pakistan', image: 'assets/images/campaign-shan-grocery-v2.png', category: 'grocery', badge: 'FEATURED' }
  ];

  ngOnInit(): void {
    this.seoService.setPageTitle('Rainbow - Online Grocery, Electronics & Everyday Essentials');
    this.seoService.setMetaDescription('Shop fresh grocery, pantry essentials, electronics, personal care and household items at Rainbow.');
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sections = this.hostElement.nativeElement.querySelectorAll<HTMLElement>(
      'app-hero-slider, app-category-grid, app-monthly-deals, app-category-spotlights, app-product-collection-rail, app-promo-banners, app-brand-showcase, app-campaign-slider, app-store-policy'
    );

    if (typeof IntersectionObserver === 'undefined') return;

    this.sectionRevealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('rh-home-in-view');
        this.sectionRevealObserver?.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

    sections.forEach(section => {
      section.classList.add('rh-home-reveal');
      this.sectionRevealObserver?.observe(section);
    });
  }

  ngOnDestroy(): void {
    this.sectionRevealObserver?.disconnect();
  }
}
