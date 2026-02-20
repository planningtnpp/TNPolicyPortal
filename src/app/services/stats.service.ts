export interface Stat {
  number: number;
  label: string;
}

import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { SectorService } from './sector.service';

export interface StatsObject {
  bestPractices: any;
  policies: any;
  data: any;
}

@Injectable({
  providedIn: 'root'
})
export class StatsService {
  // Centralized stats object for use in components
  stats: StatsObject = {
    bestPractices: {},
    policies: {},
    data: {}
  };
  loading = false;


  private stats$ = new BehaviorSubject<Stat[]>([
    { number: 0, label: 'Best Practices' },
    { number: 0, label: 'Policies' },
    { number: 0, label: 'Data' }
  ]);

  constructor(public sectorService: SectorService) {}

  /**
   * Initialize and cache statistics from API and best practices
   * Should be called once in app component constructor
   */
  async initializeStats(): Promise<void> {
    try {
      // Fetch and store full responses for best practices, policies, and data
      const [bestPracticesRes, policiesRes, dataRes] = await Promise.all([
        this.sectorService.searchBestPractices({}),
        this.sectorService.searchPolicy({}),
        this.sectorService.searchData({})
      ]);

      this.stats.bestPractices = bestPracticesRes;
      this.stats.policies = policiesRes;
      this.stats.data = dataRes;
       this.loading  = false;
    } catch (error) {
       this.loading  = false;
      console.error('Error initializing stats:', error);
    }
  }

  /**
   * Get cached statistics as Observable
   * @returns Observable<Stat[]>
   */
  async getStats(): Promise<Observable<Stat[]>> {
    return await this.stats$.asObservable();
  }

  /**
   * Get cached statistics as value (synchronous)
   * @returns Stat[]
   */
  getStatsValue(): Stat[] {
    return this.stats$.value;
  }

  /**
   * Update a specific stat
   * @param label - The label of the stat to update
   * @param number - The new number value
   */
  updateStat(label: string, number: number): void {
    const currentStats = this.stats$.value;
    const stat = currentStats.find(s => s.label === label);
    if (stat) {
      stat.number = number;
      this.stats$.next([...currentStats]);
    }
  }

  /**
   * Get best practices from API
   * @returns Promise with best practices data
   */
  async getBestPractices(): Promise<any> {
    try {
      const response = await this.sectorService.searchBestPractices({});
      return response?.data?.bestPracticesData || [];
    } catch (error) {
      console.error('Error fetching best practices:', error);
      return [];
    }
  }

  /**
   * Get policies from API
   * @returns Promise with policies data
   */
  async getPolicies(): Promise<any> {
    try {
      const response = await this.sectorService.searchPolicy({});
      return response?.data?.policyData || [];
    } catch (error) {
      console.error('Error fetching policies:', error);
      return [];
    }
  }
}
