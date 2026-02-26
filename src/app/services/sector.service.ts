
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
  clearSectorSelection$ = new Subject<boolean>();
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
   * Get all sectors
   * @returns Observable with list of sectors
   */
  getAllSectors(): Observable<any[]> {
    const sectors = Array.isArray(FILTER_OPTIONS.sectors) ? FILTER_OPTIONS.sectors : [];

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
   * Search best practices with pagination
   * @param name - Sector/practice name (optional)
   * @param district - District name (optional)
   * @param page - Page number (required, starts from 1)
   * @param count - Number of records per page (required)
   * @returns Promise with array of best practice results
   */
  async searchBestPractices(filters: any, page: number = 1, count: number = 1000): Promise<any> {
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
  async searchPolicies(name?: string, page: number = 1, count: number = 1000): Promise<any> {
    return this.searchPolicy(name ?? '', page, count);
  }

  /**
   * Search policies with server-side filters (payload-based, like searchBestPractices)
   * @param filters - Filter payload object or a string (treated as name)
   * @param page - Page number
   * @param count - Page size
   */
  async searchPolicy(filters: any, page: number = 1, count: number = 1000): Promise<any> {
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
  async searchData(filters: any, page: number = 1, count: number = 1000): Promise<any> {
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
    // Clear sector card selection when filters are applied from sidebar
    this.clearSectorSelection$.next(true);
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
    // Clear sector card selection when filters are applied from sidebar
    this.clearSectorSelection$.next(true);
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
   * Delete one or more data records
   * @param payload - Object containing a documentId or documentIds
   * @returns Promise with response
   */
  async deleteData(payload: { documentId?: string; documentIds?: string[] }): Promise<any> {
    let params = new HttpParams();

    if (payload?.documentId) {
      params = params.set('documentId', payload.documentId);
    }

    if (payload?.documentIds?.length) {
      for (const id of payload.documentIds) {
        params = params.append('documentId', id);
      }
    }

    return await firstValueFrom(this.http.post<any>(`${this.apiUrl}/deleteData`, null, { params }));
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
    // Clear sector card selection when filters are applied from sidebar
    this.clearSectorSelection$.next(true);
  }
}
