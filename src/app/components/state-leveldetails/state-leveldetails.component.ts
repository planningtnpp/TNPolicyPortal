import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IndiaMapComponent } from '../india-map/india-map.component';
import { StateCardComponent } from '../state-card/state-card.component';
import { StatsService } from '../../services/stats.service';
import { ExcelDataService } from '../../services/excel-data.service';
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
export class StateLeveldetailsComponent implements OnInit {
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
    private http: HttpClient,
    private excelDataService: ExcelDataService
  ) {}

  get stats() {
    return this.statsService.stats;
  }

  ngOnInit(): void {
    // Load initial state data when component loads
    this.updateStateData(this.selectedStateName || 'Tamil Nadu');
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
    await this.updateStateData(stateName);
  }

  private async updateStateData(stateName: string): Promise<void> {
    const excelData = await this.excelDataService.getStateData(stateName);
    if (excelData) {
      this.bestPracticesData = excelData.bestPractices;
      this.policiesData = excelData.policies;
      this.dataSetsData = excelData.data;
      this.starterKitsData = excelData.starters;
    }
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

