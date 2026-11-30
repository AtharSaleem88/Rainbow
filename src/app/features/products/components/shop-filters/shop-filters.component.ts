import { Component, Input, Output, EventEmitter, ElementRef, HostListener, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Category, Product } from '../../../../core/models/product.model';
import { GROCERY_SECTIONS } from '../../../../core/models/grocery-categories';

@Component({
  selector: 'app-shop-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './shop-filters.component.html',
  styleUrls: ['./shop-filters.component.scss']
})
export class ShopFiltersComponent implements OnDestroy {
  @ViewChild('brandFilter') brandFilter!: ElementRef<HTMLElement>;
  @ViewChild('sortFilter') sortFilter!: ElementRef<HTMLElement>;
  @ViewChild('filterTrigger') filterTrigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('filterClose') filterClose?: ElementRef<HTMLButtonElement>;
  @ViewChild('filterDialog') filterDialog?: ElementRef<HTMLElement>;

  readonly brandOptions = [
    { value: '', label: 'All Brands' },
    { value: 'Rainbow Farm', label: 'Rainbow Farm' },
    { value: 'Rainbow Organic', label: 'Rainbow Organic' },
    { value: 'Rainbow Select', label: 'Rainbow Select' },
    { value: 'Rainbow Frozen', label: 'Rainbow Frozen' },
    { value: 'Shan', label: 'Shan' },
    { value: 'Nestlé', label: 'Nestlé' },
    { value: 'Pepsi', label: 'Pepsi' },
    { value: 'Coca-Cola', label: 'Coca-Cola' },
    { value: 'Nivea', label: 'Nivea' },
    { value: 'Dove', label: 'Dove' },
    { value: 'L’Oréal', label: 'L’Oréal' },
    { value: 'Pampers', label: 'Pampers' },
    { value: 'Unilever', label: 'Unilever' },
    { value: 'Garnier', label: 'Garnier' },
    { value: 'Lipton', label: 'Lipton' },
    { value: 'Knorr', label: 'Knorr' },
    { value: 'Chanel', label: 'Chanel' },
    { value: 'Gucci', label: 'Gucci' },
    { value: 'Hugo Boss', label: 'Hugo Boss' },
    { value: 'Roberto Cavalli', label: 'Roberto Cavalli' },
    { value: 'Baminos', label: 'Baminos' },
    { value: 'VX Nutrition', label: 'VX Nutrition' }
  ];
  readonly sortOptions = [
    { value: 'featured', label: 'Recommended' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Top Rated' }
  ];
  brandMenuOpen = false;
  sortMenuOpen = false;
  mobileFilterModalOpen = false;

  tempMinPrice = 0;
  tempMaxPrice = 0;
  tempSelectedSort = 'featured';
  tempSelectedSubSubCategory = '';
  tempCategory = '';
  tempSubCategory = '';
  tempBrand = '';

  @Input() monthlyMode = false;
  @Input() buttonOnly = false;
  @Input() availableBrands: string[] = [];
  @Input() brandLocked = false;
  @Input() allPricesMax = 0;
  @Input() categories: Category[] = [];
  @Input() dealProducts: Product[] = [];
  @Input() selectedCategory = '';
  @Input() selectedSubCategory = '';
  @Output() categoryChanged = new EventEmitter<string>();
  @Output() subCategoryChanged = new EventEmitter<string>();
  get mobileDealSubCategories(): string[] { if (this.tempCategory === 'grocery') return GROCERY_SECTIONS.map(section => section.name); return [...new Set(this.dealProducts.filter(p => !this.tempCategory || p.categorySlug === this.tempCategory).map(p => p.subCategory).filter((v): v is string => !!v))].sort(); }
  get mobileDealBrands(): string[] {
    const section = this.tempCategory === 'grocery' ? GROCERY_SECTIONS.find(item => item.name === this.tempSubCategory) : undefined;
    const grocerySlugs = new Set(['grocery', ...GROCERY_SECTIONS.map(item => item.categorySlug)]);
    return [...new Set(this.dealProducts.filter(product => {
      if (section) return product.categorySlug === section.categorySlug && (!section.productSubCategories || section.productSubCategories.includes(product.subCategory ?? ''));
      const categoryMatches = !this.tempCategory || (this.tempCategory === 'grocery' ? grocerySlugs.has(product.categorySlug) : product.categorySlug === this.tempCategory);
      return categoryMatches && (!this.tempSubCategory || product.subCategory === this.tempSubCategory);
    }).map(product => product.brand))].sort();
  }

  @Input() selectedBrand = '';
  @Input() minPrice = 0;
  @Input() maxPrice = 0;
  @Input() selectedSort = 'featured';
  @Input() subSubCategories: string[] = [];
  @Input() selectedSubSubCategory = '';

  @Output() brandChanged = new EventEmitter<string>();
  @Output() minPriceChanged = new EventEmitter<number>();
  @Output() maxPriceChanged = new EventEmitter<number>();
  @Output() sortChanged = new EventEmitter<string>();
  @Output() subSubCategoryChanged = new EventEmitter<string>();

  get selectedSortLabel(): string {
    return this.sortOptions.find(option => option.value === this.selectedSort)?.label ?? 'Recommended';
  }

  get defaultMaxPrice(): number { return 0; }

  get activeMobileFilterCount(): number {
    let count = 0;
    if (this.selectedSort && this.selectedSort !== 'featured') count++;
    if (this.minPrice > 0 || this.maxPrice !== this.defaultMaxPrice) count++;
    if (this.selectedSubSubCategory) count++;
    if (this.monthlyMode) { if (this.selectedCategory) count++; if (this.selectedSubCategory) count++; }
    if (this.selectedBrand && !this.brandLocked) count++;
    return count;
  }

  toggleBrandMenu(): void {
    this.brandMenuOpen = !this.brandMenuOpen;
    this.sortMenuOpen = false;
  }

  toggleSortMenu(): void {
    this.sortMenuOpen = !this.sortMenuOpen;
    this.brandMenuOpen = false;
  }

  selectBrand(value: string): void {
    this.brandChanged.emit(value);
    this.brandMenuOpen = false;
    this.brandFilter.nativeElement.querySelector('button')?.focus();
  }

  selectSort(value: string): void {
    this.sortChanged.emit(value);
    this.sortMenuOpen = false;
    this.sortFilter.nativeElement.querySelector('button')?.focus();
  }

  openMobileFilterModal(): void {
    this.tempMinPrice = this.minPrice;
    this.tempMaxPrice = this.maxPrice;
    this.tempSelectedSort = this.selectedSort;
    this.tempSelectedSubSubCategory = this.selectedSubSubCategory;
    this.tempCategory = this.selectedCategory;
    this.tempSubCategory = this.selectedSubCategory;
    this.tempBrand = this.selectedBrand;
    this.mobileFilterModalOpen = true;
    if (typeof document !== 'undefined') {
      document.body.classList.add('rh-filter-modal-open');
    }
    setTimeout(() => this.filterClose?.nativeElement.focus());
  }

  closeMobileFilterModal(): void {
    this.mobileFilterModalOpen = false;
    if (typeof document !== 'undefined') {
      document.body.classList.remove('rh-filter-modal-open');
    }
    this.filterTrigger?.nativeElement.focus();
  }

  ngOnDestroy(): void { if (typeof document !== 'undefined') document.body.classList.remove('rh-filter-modal-open'); }

  setQuickPrice(min: number, max: number): void {
    this.tempMinPrice = min;
    this.tempMaxPrice = max;
  }

  applyMobileFilters(): void {
    if (this.monthlyMode) {
      const categoryChanged = this.tempCategory !== this.selectedCategory;
      if (categoryChanged) this.categoryChanged.emit(this.tempCategory);
      if (categoryChanged || this.tempSubCategory !== this.selectedSubCategory) this.subCategoryChanged.emit(this.tempSubCategory);
    }
    if (!this.brandLocked && this.tempBrand !== this.selectedBrand) this.brandChanged.emit(this.tempBrand);
    if (this.tempMinPrice !== this.minPrice) {
      this.minPriceChanged.emit(this.tempMinPrice);
    }
    if (this.tempMaxPrice !== this.maxPrice) {
      this.maxPriceChanged.emit(this.tempMaxPrice);
    }
    if (this.tempSelectedSort !== this.selectedSort) {
      this.sortChanged.emit(this.tempSelectedSort);
    }
    if (this.tempSelectedSubSubCategory !== this.selectedSubSubCategory) {
      this.subSubCategoryChanged.emit(this.tempSelectedSubSubCategory);
    }
    this.closeMobileFilterModal();
  }

  resetTempFilters(): void {
    this.tempMinPrice = 0;
    this.tempMaxPrice = this.defaultMaxPrice;
    this.tempSelectedSort = 'featured';
    this.tempSelectedSubSubCategory = '';
    this.tempCategory = '';
    this.tempSubCategory = '';
    this.tempBrand = this.brandLocked ? this.selectedBrand : '';
  }

  @HostListener('document:click', ['$event'])
  closeMenusOnOutsideClick(event: MouseEvent): void {
    if (this.brandMenuOpen && !this.brandFilter.nativeElement.contains(event.target as Node)) {
      this.brandMenuOpen = false;
    }
    if (this.sortMenuOpen && !this.sortFilter.nativeElement.contains(event.target as Node)) {
      this.sortMenuOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  closeMenusOnEscape(): void {
    if (this.mobileFilterModalOpen) {
      this.closeMobileFilterModal();
      return;
    }
    if (this.brandMenuOpen) {
      this.brandMenuOpen = false;
      this.brandFilter.nativeElement.querySelector('button')?.focus();
    }
    if (this.sortMenuOpen) {
      this.sortMenuOpen = false;
      this.sortFilter.nativeElement.querySelector('button')?.focus();
    }
  }

  @HostListener('document:keydown.tab', ['$event'])
  keepFocusInFilter(event: KeyboardEvent): void {
    if (!this.mobileFilterModalOpen || !this.filterDialog) return;
    const controls = Array.from(this.filterDialog.nativeElement.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href]'));
    if (!controls.length) return;
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  onMinPriceChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.minPriceChanged.emit(value);
  }

  onMaxPriceChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.maxPriceChanged.emit(value);
  }

  selectSubSubCategory(name: string): void {
    this.subSubCategoryChanged.emit(name);
  }
}
