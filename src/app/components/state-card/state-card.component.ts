import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-state-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './state-card.component.html',
  styleUrl: './state-card.component.scss'
})
export class StateCardComponent {
  @Input() prompt = '';
  @Input() titleLine1 = '';
  @Input() titleLine2 = '';
  @Input() subtitleMain = '';
  @Input() subtitleHighlight = '';
  @Input() count: number | null = null;
}
