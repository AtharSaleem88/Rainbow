import { Component, Input, signal, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Product } from '../../../../core/models/product.model';
import { ProductCardComponent } from '../../../../shared/components/product-card/product-card.component';

export interface MonthlyDealData {
  title: string;
  eyebrow: string;
  description: string;
  startDate?: string;
  endDate?: string;
  categories: { id: string; name: string; deals: Product[] }[];
}

interface CatalogTarget { label: string; category: string; subCategory?: string; top: number; height: number; }
interface CatalogPage { file: string; name: string; targets: CatalogTarget[]; }

@Component({
  selector: 'app-monthly-deals',
  standalone: true,
  imports: [CommonModule, RouterModule, ProductCardComponent],
  templateUrl: './monthly-deals.component.html',
  styleUrls: ['./monthly-deals.component.scss']
})
export class MonthlyDealsComponent {
  @Input({ required: true }) dealData!: MonthlyDealData;
  @Input({ required: true }) products: Product[] = [];

  activeMonthlyDealCategory = signal<string>('all');
  monthlyOfferPage = signal(0);
  @ViewChild('monthlyProducts') monthlyProducts?: ElementRef<HTMLElement>;
  @ViewChild('catalogDialog') catalogDialog?: ElementRef<HTMLDialogElement>;
  readonly catalogPages: CatalogPage[] = [
    { file: 'Grocery-1.jpeg', name: 'Grocery, page 1', targets: [{ label: 'Cooking Oil', category: 'groceries', subCategory: 'Cooking Oil', top: 0, height: 100 }] },
    { file: 'Grocery-2.jpeg', name: 'Grocery, page 2', targets: [{ label: 'Cooking Oil', category: 'groceries', subCategory: 'Cooking Oil', top: 0, height: 75 }, { label: 'Groceries', category: 'groceries', top: 75, height: 25 }] },
    { file: 'frozen.jpeg', name: 'Frozen, page 1', targets: [{ label: 'Frozen', category: 'frozen', top: 0, height: 100 }] },
    { file: 'frozen-2.jpeg', name: 'Frozen, page 2', targets: [{ label: 'Frozen', category: 'frozen', top: 0, height: 100 }] },
    { file: 'confecctonary.jpeg', name: 'Confectionery', targets: [{ label: 'Confectionery', category: 'confectionery', top: 0, height: 100 }] },
    { file: 'Household-1.jpeg', name: 'Household, page 1', targets: [{ label: 'Detergents & Toiletries', category: 'detergents-toiletries', top: 0, height: 100 }] },
    { file: 'Household-2.jpeg', name: 'Household, page 2', targets: [{ label: 'Detergents & Toiletries', category: 'detergents-toiletries', top: 0, height: 100 }] },
    { file: 'heathbeeauty-1.jpeg', name: 'Health and beauty, page 1', targets: [{ label: 'Baby Products', category: 'baby-products', top: 0, height: 58 }, { label: 'Health & Beauty', category: 'health-beauty', top: 58, height: 42 }] },
    { file: 'heathbeeauty-2.jpeg', name: 'Health and beauty, page 2', targets: [{ label: 'Health & Beauty', category: 'health-beauty', top: 0, height: 100 }] },
    { file: 'cosmetic-1.jpeg', name: 'Cosmetics', targets: [{ label: 'Cosmetics', category: 'cosmetics', top: 0, height: 100 }] },
    { file: 'electronics.jpeg', name: 'Electronics', targets: [{ label: 'Electronics & Appliances', category: 'electronics-appliances', top: 0, height: 100 }] }
  ];

  openCatalog(): void { this.catalogDialog?.nativeElement.showModal(); }
  closeCatalog(): void { this.catalogDialog?.nativeElement.close(); }

  get monthlyDeals(): Product[] {
    const cat = this.activeMonthlyDealCategory();
    if (cat === 'all') {
      return this.dealData.categories.flatMap(category => category.deals);
    }
    return this.dealData.categories.find(category => category.id === cat)?.deals ?? [];
  }

  scrollMonthlyOffers(direction: number): void {
    if (!this.monthlyProducts?.nativeElement) return;
    const container = this.monthlyProducts.nativeElement;
    const page = Math.max(0, Math.min(2, this.monthlyOfferPage() + Math.sign(direction)));
    this.monthlyOfferPage.set(page);
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    container.scrollTo({ left: (container.scrollWidth - container.clientWidth) * (page / 2), behavior });
  }

  scrollToMonthlyPage(page: number): void {
    if (!this.monthlyProducts?.nativeElement) return;
    const container = this.monthlyProducts.nativeElement;
    const targetPage = Math.max(0, Math.min(2, page));
    this.monthlyOfferPage.set(targetPage);
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    container.scrollTo({ left: (container.scrollWidth - container.clientWidth) * (targetPage / 2), behavior });
  }

  onMonthlyOffersScroll(): void {
    const container = this.monthlyProducts?.nativeElement;
    if (!container) return;
    const maxScroll = container.scrollWidth - container.clientWidth;
    const page = maxScroll > 0 ? Math.round((container.scrollLeft / maxScroll) * 2) : 0;
    this.monthlyOfferPage.set(Math.max(0, Math.min(2, page)));
  }

}
