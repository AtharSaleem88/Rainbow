import { Component, Input, signal, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Category } from '../../../../core/models/product.model';

@Component({
  selector: 'app-category-grid',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './category-grid.component.html',
  styleUrls: ['./category-grid.component.scss']
})
export class CategoryGridComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) categories: Category[] = [];
  readonly expanded = signal(false);

  readonly trackCategory = (_index: number, category: Category) => category.id;
  readonly categoryRow = (index: number): number => Math.floor((index % 9) / 3) + 1;
  readonly categoryColumn = (index: number): number => Math.floor(index / 9) * 3 + index % 3 + 1;
  readonly desktopCategoryRow = (index: number): number => Math.floor((index % 18) / 9) + 1;
  readonly desktopCategoryColumn = (index: number): number => Math.floor(index / 18) * 9 + index % 9 + 1;
  readonly categoryHasOverflow = signal(false);
  activeCategoryPageIndex = signal<number>(0);
  categoryPages = signal<number[]>([0, 1, 2]);

  @ViewChild('categoryGrid') categoryGrid?: ElementRef<HTMLElement>;
  private categoryResizeObserver?: ResizeObserver;

  toggleCategories(): void {
    const collapsing = this.expanded();
    if (collapsing && window.matchMedia('(max-width: 767px)').matches) {
      this.categoryGrid?.nativeElement.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
    this.expanded.set(!collapsing);
  }

  ngAfterViewInit(): void {
    const grid = this.categoryGrid?.nativeElement;
    if (!grid) return;
    this.categoryResizeObserver = new ResizeObserver(() => this.updateCategoryScrollState(grid));
    this.categoryResizeObserver.observe(grid);
  }

  ngOnDestroy(): void {
    this.categoryResizeObserver?.disconnect();
  }

  onCategoryScroll(event: Event): void {
    this.updateCategoryScrollState(event.target as HTMLElement);
  }

  private updateCategoryScrollState(grid: HTMLElement): void {
    const maxScroll = Math.max(0, grid.scrollWidth - grid.clientWidth);
    const overflow = grid.clientWidth > 0 && maxScroll > 1;
    this.categoryHasOverflow.set(overflow);
    const pageSize = window.matchMedia('(max-width: 767px)').matches ? 9 : 18;
    const pageCount = Math.max(1, Math.ceil(this.categories.length / pageSize));
    this.categoryPages.set(Array.from({ length: pageCount }, (_, index) => index));
    this.activeCategoryPageIndex.set(overflow ? Math.round(Math.min(1, Math.max(0, grid.scrollLeft / maxScroll)) * (pageCount - 1)) : 0);
  }

  onCategoryGridKeydown(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget || !this.categoryHasOverflow()) return;
    const page = event.key === 'Home' ? 0 : event.key === 'End' ? this.categoryPages().length - 1
      : event.key === 'ArrowLeft' ? this.activeCategoryPageIndex() - 1
      : event.key === 'ArrowRight' ? this.activeCategoryPageIndex() + 1 : null;
    if (page === null) return;
    event.preventDefault();
    this.scrollToCategoryPage(page);
  }

  scrollToCategoryPage(pageIndex: number): void {
    if (this.categoryGrid?.nativeElement) {
      const maxScroll = Math.max(0, this.categoryGrid.nativeElement.scrollWidth - this.categoryGrid.nativeElement.clientWidth);
      const page = Math.min(this.categoryPages().length - 1, Math.max(0, pageIndex));
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      let target = maxScroll * page / Math.max(1, this.categoryPages().length - 1);
      const item = this.categoryGrid.nativeElement.querySelector<HTMLElement>('.rh-category-item');
      if (item) {
        const step = item.getBoundingClientRect().width + (parseFloat(getComputedStyle(this.categoryGrid.nativeElement).columnGap) || 0);
        const columns = window.matchMedia('(max-width: 767px)').matches ? 3 : 9;
        if (step > 0) target = Math.min(maxScroll, page * step * columns);
      }
      this.categoryGrid.nativeElement.scrollTo({ left: target, behavior });
    }
  }

}
