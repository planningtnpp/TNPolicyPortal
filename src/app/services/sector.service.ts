
import { Injectable } from '@angular/core';
import { Observable, of, firstValueFrom, Subject } from 'rxjs';
import { delay } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { FILTER_OPTIONS } from '../components/filter-sidebar/filter-options.constants';

export interface SectorData {
  bestPractices: number;
  datasets: number;
  policies: number;
  starterKits: number;
}

export interface BestPractice {
  documentId: string;
  name: string;
  levelOfImplementation: string;
  countries: string;
  state: string;
  district: string;
  sectors: string[];
  subSectors?: string[];
  crossCuttingThemes: string;
  description?: string;
  imageUrl?: string;
  fileUrl?: string;
  private: boolean;
  bestpractice?: string; // Legacy field mapping
  sector?: string; // Legacy field mapping
  policies?: string[];
  files?: any[];
}

export interface SearchBestPracticesRequest {
  name?: string;
  district?: string[];
  sectors?: string[];
  subSectors?: string[];
  state?: string[];
  countries?: string[];
  levelOfImplementation?: string[];
  crossCuttingThemes?: string[];
  page: number;
  count: number;
}

@Injectable({
  providedIn: 'root'
})
export class SectorService {
  dataSearchQuery: string = '';
  dataSearch$ = new Subject<string>();
  dataUpload$ = new Subject<void>();
  dataFilters: any = {};
  dataFilters$ = new Subject<any>();
  dataRefresh$ = new Subject<void>();
  private apiUrl = environment.apiUrl;
  private searchApiUrl = environment.searchApiUrl;

  bestPracticeFilters: any = {};
  bestPracticesFilters$ = new Subject<any>();
  bestPracticesRefresh$ = new Subject<void>();
  bestPracticesSearch$ = new Subject<string>();
  bestPracticesUpload$ = new Subject<void>();
  bestPracticeQuery: { name?: string } = {};
  policyFilters: any = {};
  policyFilters$ = new Subject<any>();
  policiesRefresh$ = new Subject<void>();
  policiesSearch$ = new Subject<string>();
  policiesUpload$ = new Subject<void>();
  policyQuery: { name?: string } = {};

  sectors: any[] = [];

  constructor(private http: HttpClient, private authService: AuthService, private router: Router) { }

  /**
   * Fetch sector data by sector name and district
   * Currently returns mock data
   * TODO: Replace with actual API call once endpoint is ready
   * @param sectorName - Name of the sector
   * @param district - Selected district (default: 'All')
   * @returns Observable<SectorData>
   */
  getSectorData(sectorName: string, district: string = 'All'): Observable<SectorData> {
    // Mock API response data for each sector
    const mockSectorDataMap: Map<string, SectorData> = new Map([
      ['Manufacturing', { bestPractices: 166, datasets: 66, policies: 431, starterKits: 5 }],
      ['MSME', { bestPractices: 142, datasets: 54, policies: 389, starterKits: 8 }],
      ['Skill Livelihoods and Labour Welfare', { bestPractices: 128, datasets: 48, policies: 356, starterKits: 6 }],
      ['Tourism', { bestPractices: 95, datasets: 42, policies: 278, starterKits: 4 }],
      ['Education', { bestPractices: 189, datasets: 78, policies: 512, starterKits: 12 }],
      ['Energy', { bestPractices: 152, datasets: 61, policies: 423, starterKits: 7 }],
      ['Urbanization', { bestPractices: 118, datasets: 55, policies: 334, starterKits: 5 }],
      ['Agriculture and Allied Services', { bestPractices: 174, datasets: 72, policies: 468, starterKits: 10 }],
      ['Health and Nutrition', { bestPractices: 156, datasets: 69, policies: 445, starterKits: 9 }],
      ['Water and Wash', { bestPractices: 134, datasets: 58, policies: 387, starterKits: 6 }]
    ]);

    const sectorData = mockSectorDataMap.get(sectorName) || { bestPractices: 0, datasets: 0, policies: 0, starterKits: 0 };

    // Simulating API call with delay
    return of(sectorData).pipe(delay(300));

    /* 
    // Future implementation with actual API:
    // return this.http.get<SectorData>(`/api/sectors/${sectorName}?district=${district}`);
    */
  }

  /**
   * Get all sectors
   * @returns Observable with list of sectors
   */
  getAllSectors(): Observable<any[]> {
    const sectors = [
      { name: 'Manufacturing', color: '#2c3e7f' },
      { name: 'MSME', color: '#2c5aa0' },
      { name: 'Skill Livelihoods and Labour Welfare', color: '#8b4c7f' },
      { name: 'Tourism', color: '#6b5b99' },
      { name: 'Education', color: '#9d3c3c' },
      { name: 'Energy', color: '#b8a61a' },
      { name: 'Urbanization', color: '#a67c52' },
      { name: 'Agriculture and Allied Services', color: '#4a7d5f' },
      { name: 'Health and Nutrition', color: '#5a8b7f' },
      { name: 'Water and Wash', color: '#6ba0a0' }
    ];

    return of(sectors).pipe(delay(100));
  }

  handleContribute(activeTab:number) {
    const userToken = localStorage.getItem('tnppAuthToken');
    if (!userToken) {
      this.authService.open();
      return;
    }
    // Pass the active tab index as navigation state
    this.router.navigate(['/admin'], { state: { activeTab: activeTab } });
  }

  /**
   * Get all districts
   * @returns Observable with list of districts
   */
  getAllDistricts(): Observable<any[]> {
    const districts = [
      { name: 'All' },
      { name: 'Ariyalur' },
      { name: 'Chengalpattu' },
      { name: 'Chennai' },
      { name: 'Coimbatore' },
      { name: 'Cuddalore' },
      { name: 'Dharmapuri' },
      { name: 'Dindigul' },
      { name: 'Erode' },
      { name: 'Kallakurichi' },
      { name: 'Kanchipuram' },
      { name: 'Kanniyakumari' },
      { name: 'Karur' },
      { name: 'Krishnagiri' },
      { name: 'Madurai' },
      { name: 'Mayiladuthurai' },
      { name: 'Nagapattinam' },
      { name: 'Namakkal' },
      { name: 'Nilgiris' },
      { name: 'Perambalur' },
      { name: 'Pudukkottai' },
      { name: 'Ramanathapuram' },
      { name: 'Ranipet' },
      { name: 'Salem' },
      { name: 'Sivaganga' },
      { name: 'Tenkasi' },
      { name: 'Thanjavur' },
      { name: 'Theni' },
      { name: 'Thoothukudi' },
      { name: 'Tiruchirappalli' },
      { name: 'Tirunelveli' },
      { name: 'Tirupathur' },
      { name: 'Tiruppur' },
      { name: 'Tiruvallur' },
      { name: 'Tiruvannamalai' },
      { name: 'Tiruvarur' },
      { name: 'Vellore' },
      { name: 'Viluppuram' },
      { name: 'Virudhunagar' }
    ];

    return of(districts).pipe(delay(100));
  }

  /**
   * Search best practices with pagination
   * @param name - Sector/practice name (optional)
   * @param district - District name (optional)
   * @param page - Page number (required, starts from 1)
   * @param count - Number of records per page (required)
   * @returns Promise with array of best practice results
   */
  async searchBestPractices(filters: any, page: number = 1, count: number = 10): Promise<any> {
    const normalizedFilters =
      typeof filters === 'string'
        ? (filters.trim() ? { name: filters.trim() } : {})
        : (filters ?? {});

    const request: SearchBestPracticesRequest = {
      ...(normalizedFilters as any),
      page,
      count
    };
    return await firstValueFrom(this.http.post<any[]>(`${this.searchApiUrl}/searchBestPractices`, request));
  }

  /**
   * Search policies with pagination
   * @param name - Policy name (optional)
   * @param page - Page number (required, starts from 1)
   * @param count - Number of records per page (required)
   * @returns Promise with array of policy results
   */
  async searchPolicies(name?: string, page: number = 1, count: number = 10): Promise<any> {
    return this.searchPolicy(name ?? '', page, count);
  }

  /**
   * Search policies with server-side filters (payload-based, like searchBestPractices)
   * @param filters - Filter payload object or a string (treated as name)
   * @param page - Page number
   * @param count - Page size
   */
  async searchPolicy(filters: any, page: number = 1, count: number = 10): Promise<any> {
    const normalizedFilters =
      typeof filters === 'string'
        ? (filters.trim() ? { name: filters.trim() } : {})
        : (filters ?? {});

    const request: any = {
      ...(normalizedFilters as any),
      page,
      count
    };

    // Ensure name is a string if present
    if (Array.isArray(request.name)) {
      request.name = request.name.length ? String(request.name[0]) : '';
    }

    return await firstValueFrom(this.http.post<any[]>(`${this.searchApiUrl}/searchPolicy`, request));
  }

  /**
   * Search data catalog with pagination
   * @param filters - Filter payload object or a string (treated as name)
   * @param page - Page number
   * @param count - Page size
   */
  async searchData(filters: any, page: number = 1, count: number = 100): Promise<any> {
    const normalizedFilters =
      typeof filters === 'string'
        ? (filters.trim() ? { name: filters.trim() } : {})
        : (filters ?? {});

    const request: any = {
      ...(normalizedFilters as any),
      page,
      count
    };

    if (Array.isArray(request.name)) {
      request.name = request.name.length ? String(request.name[0]) : '';
    }

    return await firstValueFrom(this.http.post<any>(`${this.searchApiUrl}/searchData`, request));
  }

  /**
   * Add a new best practice or update existing one
   * @param record - Best practice record to add or update
   * @param editData - Existing best practice data for updates (if undefined, performs insert)
   * @returns Promise with response
   */
  async addBestPractice(record: any, editData?: BestPractice): Promise<any> {
    if (editData) {
      return await firstValueFrom(this.http.post<any>(`${this.apiUrl}/updateBestPractices`, record));
    } else {
      return await firstValueFrom(this.http.post<any>(`${this.apiUrl}/insertBestPractices`, record));
    }
  }


  async addPolicy(record: any, editData?: any): Promise<any> {
    if (editData) {
      return await firstValueFrom(this.http.post<any>(`${this.apiUrl}/updatePolicy`, record));
    } else {
      return await firstValueFrom(this.http.post<any>(`${this.apiUrl}/insertPolicy`, record));
    }
  }

  /**
   * Trigger refresh of best practices data in all subscribed components
   */
  refreshBestPractices(): void {
    this.bestPracticesRefresh$.next();
  }

  refreshPolicies(): void {
    this.policiesRefresh$.next();
  }

   refreshData(): void {
    this.dataRefresh$.next();
  }

  /**
   * Publish applied best-practice filters to subscribers.
   * Components like BestPracticesTabComponent can subscribe and trigger a new search.
   */
  applyBestPracticesFilters(filters: any): void {
    this.bestPracticeFilters = {
      ...(filters ?? {}),
      ...(this.bestPracticeQuery ?? {})
    };
    this.bestPracticesFilters$.next(this.bestPracticeFilters);
  }

  clearBestPracticesPayload(): void {
    // Clear both filters and query, then publish a single "empty payload" refresh.
    this.bestPracticeQuery = {};
    this.bestPracticeFilters = {};
    this.bestPracticesSearch$.next('');
  }

  applyPolicyFilters(filters: any): void {
    this.policyFilters = { ...(filters ?? {}) };
    this.policyFilters$.next(this.policyFilters);
  }

  clearPolicyFilters(): void {
    this.policyFilters = {};
    this.policyFilters$.next(this.policyFilters);
  }

  clearDataFilters(): void {
    this.dataFilters = {};
    this.dataFilters$.next(this.dataFilters);
  }

  publishBestPracticesSearch(query: string): void {
    const normalized = (query ?? '').toString().trim();
    this.bestPracticeQuery = normalized ? { name: normalized } : {};

    // Emit search text for any direct subscribers
    this.bestPracticesSearch$.next(normalized);

    // Also publish merged filters so BestPracticesTab can re-search with both.
    this.bestPracticeFilters = {
      ...(this.bestPracticeFilters ?? {}),
      ...(this.bestPracticeQuery ?? {})
    };

    // Ensure `name` is removed when search is cleared
    if (!normalized && Object.prototype.hasOwnProperty.call(this.bestPracticeFilters, 'name')) {
      delete this.bestPracticeFilters.name;
    }

    this.bestPracticesFilters$.next(this.bestPracticeFilters);
  }

  triggerBestPracticesUpload(): void {
    this.bestPracticesUpload$.next();
  }

  /**
   * Update a best practice by ID
   * @param id - Best practice ID
   * @param record - Updated best practice record
   * @returns Observable with response
   */
  updateBestPractice(id: string, record: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/updateBestPractices/${id}`, record);
  }

  /**
   * Delete a best practice by ID
   * @param id - Best practice ID
   * @returns Observable with response
   */
  deleteBestPractice(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/deleteBestPractices/${id}`);
  }

  /**
   * Delete multiple best practices
   * @param payload - Object containing array of documentIds {documentIds: []}
   * @returns Promise with response
   */
  async deleteBestPractices(payload: { documentId?: string; documentIds?: string[] }): Promise<any> {
    let params = new HttpParams();

    if (payload?.documentId) {
      params = params.set('documentId', payload.documentId);
    }

    if (payload?.documentIds?.length) {
      for (const id of payload.documentIds) {
        params = params.append('documentId', id);
      }
    }

    return await firstValueFrom(this.http.post<any>(`${this.apiUrl}/deleteBestPractices`, null, { params }));
  }

  /**
   * Delete one or more policies
   * @param payload - Object containing a documentId or documentIds
   * @returns Promise with response
   */
  async deletePolicy(payload: { documentId?: string; documentIds?: string[] }): Promise<any> {
    let params = new HttpParams();

    if (payload?.documentId) {
      params = params.set('documentId', payload.documentId);
    }

    if (payload?.documentIds?.length) {
      for (const id of payload.documentIds) {
        params = params.append('documentId', id);
      }
    }

    return await firstValueFrom(this.http.post<any>(`${this.apiUrl}/deletePolicy`, null, { params }));
  }

  /**
   * Upload a file
   * @param formData - FormData containing the file
   * @returns Promise with response
   */
  async uploadFile(formData: FormData): Promise<any> {
    return await firstValueFrom(this.http.post(`${this.apiUrl}/insertData`, formData));
  }

  /**
   * Delete a file by ID
   * @param id - File ID
   * @returns Observable with response
   */
  deleteFile(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/deleteFile/${id}`);
  }

  /**
   * Get summary data for all sectors (total resources count)
   * Used for sector overview chart
   * @returns Observable with array of sector summary data
   */
  getAllSectorsSummary(): Observable<{ name: string; color: string; total: number }[]> {
    const mockSectorDataMap: Map<string, SectorData> = new Map([
      ['Manufacturing', { bestPractices: 166, datasets: 66, policies: 431, starterKits: 5 }],
      ['MSME', { bestPractices: 142, datasets: 54, policies: 389, starterKits: 8 }],
      ['Skill Livelihoods and Labour Welfare', { bestPractices: 128, datasets: 48, policies: 356, starterKits: 6 }],
      ['Tourism', { bestPractices: 95, datasets: 42, policies: 278, starterKits: 4 }],
      ['Education', { bestPractices: 189, datasets: 78, policies: 512, starterKits: 12 }],
      ['Energy', { bestPractices: 152, datasets: 61, policies: 423, starterKits: 7 }],
      ['Urbanization', { bestPractices: 118, datasets: 55, policies: 334, starterKits: 5 }],
      ['Agriculture and Allied Services', { bestPractices: 174, datasets: 72, policies: 468, starterKits: 10 }],
      ['Health and Nutrition', { bestPractices: 156, datasets: 69, policies: 445, starterKits: 9 }],
      ['Water and Wash', { bestPractices: 134, datasets: 58, policies: 387, starterKits: 6 }]
    ]);

    const sectors = [
      { name: 'Manufacturing', color: '#2c3e7f' },
      { name: 'MSME', color: '#2c5aa0' },
      { name: 'Skill Livelihoods and Labour Welfare', color: '#8b4c7f' },
      { name: 'Tourism', color: '#6b5b99' },
      { name: 'Education', color: '#9d3c3c' },
      { name: 'Energy', color: '#b8a61a' },
      { name: 'Urbanization', color: '#a67c52' },
      { name: 'Agriculture and Allied Services', color: '#4a7d5f' },
      { name: 'Health and Nutrition', color: '#5a8b7f' },
      { name: 'Water and Wash', color: '#6ba0a0' }
    ];

    const sectorsSummary = sectors.map(sector => {
      const data = mockSectorDataMap.get(sector.name) || { bestPractices: 0, datasets: 0, policies: 0, starterKits: 0 };
      const total = data.bestPractices + data.datasets + data.policies + data.starterKits;
      return {
        name: sector.name,
        color: sector.color,
        total
      };
    });

    return of(sectorsSummary).pipe(delay(300));
  }

  initializeSectors(): void {
    // Map FILTER_OPTIONS.sectors to sector cards with images
    this.sectors = FILTER_OPTIONS.sectors.map((sector: any) => ({
      name: sector.label,
      count: 0, // Count can be fetched from API if needed
      image: this.getSectorImage(sector.label)
    }));
  }

  getSectorImage(sectorName: string): string {
    // Map sector names to images
    const sectorImages: { [key: string]: string } = {
      'Water & WASH': 'https://images.unsplash.com/photo-1559027615-cd2628902d4a?auto=format&fit=crop&w=600&q=80',
      'Energy': 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?auto=format&fit=crop&w=600&q=80',
      'Health': 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80',
      'Skilling & Livelihoods': 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80',
      'Agriculture': 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=600&q=80',
      'Tourism': 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80'
    };
    return sectorImages[sectorName] || 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80';
  }

  /**
 * Publish applied data filters to subscribers
 * @param filters - Filter payload for data tab
 */
  applyDataFilters(filters: any): void {
    this.dataFilters = { ...(filters ?? {}) };
    this.dataFilters$.next(this.dataFilters);
  }
}
