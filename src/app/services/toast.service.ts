import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

@Injectable({ providedIn: 'root' })
export class ToastService {
  constructor(private messageService: MessageService) {}

  success(message: string, summary: string = 'Success') {
    this.messageService.add({
      severity: 'success',
      summary: summary,
      detail: message,
      life: 3000
    });
  }

  error(message: string, summary: string = 'Error') {
    this.messageService.add({
      severity: 'error',
      summary: summary,
      detail: message,
      life: 4000
    });
  }

  info(message: string, summary: string = 'Info') {
    this.messageService.add({
      severity: 'info',
      summary: summary,
      detail: message,
      life: 3000
    });
  }

  warn(message: string, summary: string = 'Warning') {
    this.messageService.add({
      severity: 'warn',
      summary: summary,
      detail: message,
      life: 3000
    });
  }
}
