import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AssistantLauncherService {
  readonly openRequests = new Subject<HTMLElement>();
  open(anchor: HTMLElement): void { this.openRequests.next(anchor); }
}
