import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Stat {
  number: number;
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class StatsService {

  constructor() { }

  /**
   * Fetch statistics from API
   * Currently returns mock data
   * TODO: Replace with actual API call once endpoint is ready
   * @returns Observable<Stat[]>
   */
  getStats(): Observable<Stat[]> {
    // Mock API response
    const mockStats: Stat[] = [
      { number: 0, label: 'Best Practices' },
      { number: 0, label: 'State Policies' },
      { number: 0, label: 'Data' }
    ];

    // Simulating API call with delay
    return of(mockStats);

    /* 
    // Future implementation with actual API:
    // return this.http.get<Stat[]>('/api/stats');
    */
  }
}
