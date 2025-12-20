import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { SectorService } from './sector.service';

export interface Stat {
  number: number;
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class StatsService {
  private stats$ = new BehaviorSubject<Stat[]>([
    { number: 0, label: 'Best Practices' },
    { number: 0, label: 'Policies' },
    { number: 0, label: 'Data' }
  ]);

  constructor(private sectorService: SectorService) {}

  /**
   * Initialize and cache statistics from API and best practices
   * Should be called once in app component constructor
   */
  async initializeStats(): Promise<void> {
    try {
      // Fetch best practices data to get total records count
      const results = await this.sectorService.searchBestPractices('', undefined, 1, 100);
      
      if (results && results.data) {
        const currentStats = this.stats$.value;
        const bestPracticesStat = currentStats.find(stat => stat.label === 'Best Practices');
        if (bestPracticesStat) {
          bestPracticesStat.number = results.data.totalRecords || 0;
        }
        // Update the cached stats
        this.stats$.next([...currentStats]);
      }
    } catch (error) {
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
}
