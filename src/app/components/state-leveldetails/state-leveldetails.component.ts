import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IndiaMapComponent } from '../india-map/india-map.component';
import { StateCardComponent } from '../state-card/state-card.component';
import { StatsService } from '../../services/stats.service';
import { environment } from '../../../environments/environment';

interface NitiStateResponse {
  best_practices?: number;
  policies?: number;
  dataSets?: number;
  starter_kits?: number;
  forum?: number;
  resources?: number;
}

@Component({
  selector: 'app-state-leveldetails',
  standalone: true,
  imports: [CommonModule, IndiaMapComponent],
  templateUrl: './state-leveldetails.component.html',
  styleUrl: './state-leveldetails.component.scss'
})
export class StateLeveldetailsComponent {
  selectedStateName: string | null = 'Tamil Nadu';
  bestPracticesData: number = 0;
  policiesData: number = 0;
  dataSetsData: number = 0;
  starterKitsData: number = 0;
  forumData: number = 0;
  resourcesData: number = 0;
  private searchApiUrl = environment.searchApiUrl;

  constructor(
    public statsService: StatsService,
    private http: HttpClient
  ) {}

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

  async onStateSelected(stateName: string): Promise<void> {
    this.selectedStateName = stateName;

  //   // Fetch data from NITI Aayog API
  // try {
  //   const encodedStateName = encodeURIComponent(stateName);
  //   const nitiUrl = `${this.searchApiUrl}/fetchFromS3`;
  //     const payload = {
  //       externalURL: `https://www.nitiforstates.gov.in/home_map_page_banner?mstate=${encodedStateName}`
  //     };
  //     const response = await firstValueFrom(
  //       this.http.post<NitiStateResponse>(nitiUrl, payload, { responseType: 'json' })
  //     );
  //     if (response) {
  //       // Update global variables with NITI API response
  //       this.bestPracticesData = response.best_practices || 0;
  //       this.policiesData = response.policies || 0;
  //       this.dataSetsData = response.dataSets || 0;
  //       this.starterKitsData = response.starter_kits || 0;
  //       this.forumData = response.forum || 0;
  //       this.resourcesData = response.resources || 0;
  //     }
  //   } catch (error) {
  //     console.error('Error fetching state data from NITI:', error);
  //   } 
  }

    navigateToBestPractices(): void {
    window.open('https://www.nitiforstates.gov.in/best-practice-landing', '_blank');
  }

  navigateToPolicies(): void {
    window.open('https://www.nitiforstates.gov.in/policy_landing_page', '_blank');
  }

  navigateToData(): void {
    window.open('https://www.nitiforstates.gov.in/data-landing', '_blank');
  }

  navigateToStarterKits(): void {
    window.open('https://www.nitiforstates.gov.in/starter_kits', '_blank');
  }

  onButtonClick(): void {
    // Redirect to NITI state page with dynamic state parameter
    const encodedStateName = encodeURIComponent(this.selectedStateName || 'Tamil Nadu');
    window.open(`https://www.nitiforstates.gov.in/home_map_page_banner?mstate=${encodedStateName}`, '_blank');
  }
}

