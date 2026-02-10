import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IndiaMapComponent } from '../india-map/india-map.component';
import { StateCardComponent } from '../state-card/state-card.component';
import { StatsService } from '../../services/stats.service';

@Component({
  selector: 'app-state-leveldetails',
  standalone: true,
  imports: [CommonModule, IndiaMapComponent, StateCardComponent],
  templateUrl: './state-leveldetails.component.html',
  styleUrl: './state-leveldetails.component.scss'
})
export class StateLeveldetailsComponent {
  selectedStateName: string | null = 'Tamil Nadu';

  constructor(public statsService: StatsService) {}

  get stats() {
    return this.statsService.stats;
  }

  get bestPracticesCount(): number {
    const bp = this.stats.bestPractices?.data;
    if (!bp) {
      return 0;
    }

    const list = bp.bestPracticesData || [];

    if (!this.selectedStateName) {
      return bp.totalRecords ?? list.length ?? 0;
    }

    const state = this.selectedStateName.toLowerCase();
    return list.filter((item: any) => (item.state || '').toLowerCase() === state).length;
  }

  get policiesCount(): number {
    const pol = this.stats.policies?.data;
    if (!pol) {
      return 0;
    }

    const list = pol.policyData || [];

    if (!this.selectedStateName) {
      return pol.totalRecords ?? list.length ?? 0;
    }

    const state = this.selectedStateName.toLowerCase();
    return list.filter((item: any) => (item.state || '').toLowerCase() === state).length;
  }

  get dataCount(): number {
    const d = this.stats.data?.data;
    if (!d) {
      return 0;
    }

    const list = d.dataResponse || [];

    if (!this.selectedStateName) {
      return d.totalRecords ?? list.length ?? 0;
    }

    const state = this.selectedStateName.toLowerCase();
    // Some data items may not have a state field; filter only when present.
    return list.filter((item: any) => (item.state || '').toLowerCase() === state).length;
  }

  onStateSelected(stateName: string): void {
    this.selectedStateName = stateName;
  }
}
