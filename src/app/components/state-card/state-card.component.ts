import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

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
	@Input() routePath: string | null = null;

	constructor(private router: Router) {}

	onCardClick(): void {
		if (this.routePath) {
			this.router.navigate([this.routePath]);
		}
	}
}
