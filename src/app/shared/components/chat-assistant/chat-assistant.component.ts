import { Component, EventEmitter, Input, OnDestroy, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

interface ChatMessage { from: 'assistant' | 'customer'; text: string; link?: string; linkText?: string; showContactDetails?: boolean; showOrders?: boolean; }

@Component({
  selector: 'app-chat-assistant', standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './chat-assistant.component.html',
  styleUrls: ['./chat-assistant.component.scss']
})
export class ChatAssistantComponent implements OnDestroy {
  @Input() customerName = '';
  @Output() viewOrders = new EventEmitter<void>();
  @Output() messagesChanged = new EventEmitter<void>();
  readonly messages = signal<ChatMessage[]>([]);
  draft = '';
  attachment: File | null = null;
  listening = false;
  inputStatus = '';
  private recognition: any;

  selectAttachment(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.attachment = input.files?.[0] ?? null;
    this.inputStatus = this.attachment ? 'Attachment selected. The demo assistant cannot read files yet.' : '';
    input.value = '';
  }

  removeAttachment(): void { this.attachment = null; this.inputStatus = ''; }

  toggleVoice(): void {
    if (this.listening) { this.recognition?.stop(); return; }
    const browser = window as any;
    const SpeechRecognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!SpeechRecognition) { this.inputStatus = 'Voice input is not available in this browser. Please type your message.'; return; }
    const recognition = new SpeechRecognition();
    this.recognition = recognition;
    recognition.lang = 'en-PK';
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      const text = event.results?.[0]?.[0]?.transcript?.trim();
      if (text) this.draft = [this.draft.trim(), text].filter(Boolean).join(' ');
      this.inputStatus = text ? 'Voice added to your message.' : 'No speech detected. Please try again.';
    };
    recognition.onerror = (event: any) => { this.inputStatus = event.error === 'not-allowed' ? 'Microphone access was denied. Please allow it in your browser settings.' : 'Voice input could not start. Please try again or type your message.'; };
    recognition.onend = () => { this.listening = false; this.recognition = null; };
    try { recognition.start(); this.listening = true; this.inputStatus = 'Listening…'; }
    catch { this.recognition = null; this.inputStatus = 'Voice input could not start. Please try again.'; }
  }

  ngOnDestroy(): void { this.recognition?.abort(); }

  get firstName(): string { return this.customerName.trim().split(/\s+/)[0] || 'there'; }

  send(value: string): void {
    const message = value.trim();
    if (!message && !this.attachment) return;
    const attachmentName = this.attachment?.name;
    const text = message.toLowerCase();
    let response: ChatMessage;
    if (/track|status|where.*order/.test(text)) {
      response = { from: 'assistant', text: 'You can check your order status and details in Order History.', showOrders: true };
    } else if (/place|buy|shop|new order|how.*order/.test(text)) {
      response = { from: 'assistant', text: 'Choose your products, add them to your cart, then proceed to checkout to select delivery or pickup and payment.', link: '/shop', linkText: 'Shop products' };
    } else if (/return|refund/.test(text)) {
      response = { from: 'assistant', text: 'Open Order History and select the refund option on an eligible order.', showOrders: true };
    } else if (/payment|pay|jazzcash|cash/.test(text)) {
      response = { from: 'assistant', text: 'Available payment methods are shown at checkout, including Cash on Delivery, JazzCash, Easypaisa, and card.' };
    } else {
      response = { from: 'assistant', text: 'For other questions, please contact our team:', showContactDetails: true };
    }
    if (attachmentName) response = { from: 'assistant', text: 'File attachments cannot be read by this demo assistant yet. Please describe what you need help with or contact our team.', showContactDetails: true };
    this.messages.update(items => [...items, { from: 'customer', text: [message, attachmentName ? `Attachment: ${attachmentName}` : ''].filter(Boolean).join('\n') }, response]);
    this.draft = '';
    this.attachment = null;
    this.inputStatus = '';
    this.messagesChanged.emit();
  }

}
