import { Component, ElementRef, ViewChild, inject, signal, HostListener, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ChatAssistantComponent } from '../chat-assistant/chat-assistant.component';

@Component({
  selector: 'app-floating-actions',
  standalone: true,
  imports: [CommonModule, RouterModule, ChatAssistantComponent],
  templateUrl: './floating-actions.component.html',
  styleUrls: ['./floating-actions.component.scss']
})
export class FloatingActionsComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private collisionFrame = 0;
  @ViewChild('helpButton') helpButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('assistantDialog') assistantDialog?: ElementRef<HTMLDialogElement>;
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  showScrollTop = signal(false);

  ngAfterViewInit(): void { if (typeof window !== 'undefined') this.scheduleCollisionCheck(); }
  ngOnDestroy(): void { if (typeof window !== 'undefined') cancelAnimationFrame(this.collisionFrame); }

  private scheduleCollisionCheck(): void {
    cancelAnimationFrame(this.collisionFrame);
    this.collisionFrame = requestAnimationFrame(() => {
      const floatingButtons = this.host.nativeElement.querySelectorAll('.rh-floating-btn') as NodeListOf<HTMLElement>;
      const productActions = window.matchMedia('(max-width: 767px)').matches
        ? document.querySelectorAll<HTMLElement>('.rh-shared-add-button, .rh-shared-quantity') : [];
      for (const button of Array.from(floatingButtons)) {
        const bounds = button.getBoundingClientRect();
        const overlaps = Array.from(productActions).some(action => {
          const rect = action.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && bounds.left < rect.right && bounds.right > rect.left && bounds.top < rect.bottom && bounds.bottom > rect.top;
        });
        button.classList.toggle('rh-behind-product-action', overlaps);
      }
    });
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  onWindowScroll(): void {
    this.showScrollTop.set(window.scrollY > 300);
    if (this.assistantDialog?.nativeElement.open) this.positionAssistant();
    this.scheduleCollisionCheck();
  }

  openAssistant(): void {
    const dialog = this.assistantDialog?.nativeElement;
    if (dialog && !dialog.open) {
      this.positionAssistant();
      dialog.showModal();
    }
  }

  private positionAssistant(): void {
    const dialog = this.assistantDialog?.nativeElement;
    const button = this.helpButton?.nativeElement;
    if (!dialog || !button) return;
    const bounds = button.getBoundingClientRect();
    dialog.style.setProperty('--assistant-bottom', `${Math.max(12, window.innerHeight - bounds.bottom)}px`);
    dialog.style.setProperty('--assistant-right', `${Math.max(12, window.innerWidth - bounds.left + 10)}px`);
  }

  scrollToLatestReply(): void {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const dialog = this.assistantDialog?.nativeElement;
      const reply = dialog?.querySelector<HTMLElement>('.assistant-message:last-child');
      if (!dialog?.open || !reply) return;
      const offset = reply.getBoundingClientRect().bottom - dialog.getBoundingClientRect().bottom + 18;
      if (offset > 0) dialog.scrollTo({ top: dialog.scrollTop + offset, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
  }

  closeAssistant(): void { this.assistantDialog?.nativeElement.close(); }
  onAssistantClosed(): void { this.helpButton?.nativeElement.focus(); }
  viewOrders(): void {
    this.closeAssistant();
    void this.router.navigate(['/account'], { queryParams: { tab: 'orders' } });
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
