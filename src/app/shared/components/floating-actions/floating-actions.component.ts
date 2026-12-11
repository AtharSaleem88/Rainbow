import { Component, ElementRef, ViewChild, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ChatAssistantComponent } from '../chat-assistant/chat-assistant.component';
import { AssistantLauncherService } from '../../../core/services/assistant-launcher.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-floating-actions',
  standalone: true,
  imports: [CommonModule, RouterModule, ChatAssistantComponent],
  templateUrl: './floating-actions.component.html',
  styleUrls: ['./floating-actions.component.scss']
})
export class FloatingActionsComponent {
  @ViewChild('assistantDialog') assistantDialog?: ElementRef<HTMLDialogElement>;
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly assistantLauncher = inject(AssistantLauncherService);
  private assistantAnchor?: HTMLElement;
  fromHeader = signal(false);
  showScrollTop = signal(false);

  constructor() {
    this.assistantLauncher.openRequests.pipe(takeUntilDestroyed()).subscribe(anchor => this.openAssistant(anchor));
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  onWindowScroll(): void {
    this.showScrollTop.set(window.scrollY > 300);
    if (this.assistantDialog?.nativeElement.open) this.positionAssistant();
  }

  openAssistant(anchor: HTMLElement, fromHeader = true): void {
    const dialog = this.assistantDialog?.nativeElement;
    if (dialog && !dialog.open) {
      this.assistantAnchor = anchor;
      this.fromHeader.set(fromHeader);
      this.positionAssistant();
      dialog.showModal();
    }
  }

  private positionAssistant(): void {
    const dialog = this.assistantDialog?.nativeElement;
    const button = this.assistantAnchor;
    if (!dialog || !button) return;
    const bounds = button.getBoundingClientRect();
    if (this.fromHeader()) {
      dialog.style.setProperty('--assistant-top', `${Math.min(window.innerHeight - 120, bounds.bottom + 10)}px`);
      dialog.style.setProperty('--assistant-header-right', `${Math.max(12, window.innerWidth - bounds.right)}px`);
      return;
    }
    dialog.style.setProperty('--assistant-bottom', `${Math.max(12, window.innerHeight - bounds.bottom)}px`);
    dialog.style.setProperty('--assistant-mobile-bottom', `${Math.max(12, window.innerHeight - bounds.top + 12)}px`);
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
  onAssistantClosed(): void { this.assistantAnchor?.focus(); }
  viewOrders(): void {
    this.closeAssistant();
    void this.router.navigate(['/account'], { queryParams: { tab: 'orders' } });
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
