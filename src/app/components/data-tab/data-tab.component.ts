import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActionButtonsComponent } from '../action-buttons/action-buttons.component';
import { SectorService } from '../../services/sector.service';

@Component({
  selector: 'app-data-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, ActionButtonsComponent],
  templateUrl: './data-tab.component.html',
  styleUrls: ['./data-tab.component.scss']
})
export class DataTabComponent {
  @Input() filteredDataCatalog: Array<any> = [];
  @Input() dataCatalog: Array<any> = [];
  @Input() dataSearchQuery: string = '';
  @Input() selectedData: Set<string> = new Set();

  // Internal state (API-driven, like PoliciesTab)
  dataCatalogFromApi: Array<any> = [];
  filteredDataCatalogFromApi: Array<any> = [];
  isLoading: boolean = false;
  dataLoaded: boolean = false;

  @Output() searchDataCatalogEvent = new EventEmitter<string>();
  @Output() toggleDataSelectionEvent = new EventEmitter<{ dataId: string; event: Event }>();
  @Output() openUploadFormEvent = new EventEmitter<'practice' | 'policy' | 'data'>();
  @Output() onEditDataEvent = new EventEmitter<void>();
  @Output() onDeleteDataEvent = new EventEmitter<void>();
  @Output() dataUploadedEvent = new EventEmitter<any>();

  constructor(private sectorService: SectorService) {
    // Initialize loading flags
    this.isLoading = true;
    this.dataLoaded = false;
    this.searchData('');
  }

  isEditEnabledData(): boolean {
    return false;
  }

  isDeleteEnabledData(): boolean {
    return false;
  }

  isDataSelected(_dataId: string): boolean {
    return false;
  }

  toggleDataSelection(_dataId: string, _event: Event) {
    // selection removed
  }

  async searchData(query: string) {
    this.dataSearchQuery = query ?? '';
    this.isLoading = true;
    this.dataLoaded = false;

    const requestFilters: any = {};
    if (this.dataSearchQuery && this.dataSearchQuery.trim()) {
      requestFilters.name = this.dataSearchQuery.trim();
    } else {
      delete requestFilters.name;
    }

    const normalizeItem = (r: any) => {
      const fallbackId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      const id = String(r?.documentId ?? r?.id ?? r?.dataId ?? fallbackId);
      const title = String(r?.title ?? r?.name ?? '');
      const description = String(r?.description ?? '');
      const rawTags = r?.tags ?? r?.sectors ?? r?.sector;
      const tags: string[] = Array.isArray(rawTags)
        ? rawTags.map((t: any) => String(t)).filter(Boolean)
        : (rawTags ? [String(rawTags)] : []);

      return {
        id,
        title,
        description,
        tags,
        owner: String(r?.owner ?? r?.dataOwner ?? ''),
        dataType: String(r?.dataType ?? r?.type ?? ''),
        frequency: String(r?.frequency ?? ''),
        granularity: String(r?.granularity ?? ''),
        link: String(r?.link ?? r?.url ?? r?.fileUrl ?? '')
      };
    };

    await this.sectorService.searchData(requestFilters, 1, 100).then((results: any) => {
      const rows =
        (Array.isArray(results) ? results : null) ??
        (Array.isArray(results?.data) ? results.data : null) ??
        (Array.isArray(results?.data?.dataResponse) ? results.data.dataResponse : null) ??
        (Array.isArray(results?.data?.dataCatalog) ? results.data.dataCatalog : null) ??
        (Array.isArray(results?.data?.dataData) ? results.data.dataData : null) ??
        [];

      this.dataCatalogFromApi = rows.map(normalizeItem);
      this.filteredDataCatalogFromApi = this.dataCatalogFromApi;
      this.isLoading = false;
      this.dataLoaded = true;
    }).catch((err) => {
      console.error('Search data error:', err);
      // Fallback to local filtering using inputs
      const lowerQuery = (this.dataSearchQuery ?? '').toLowerCase();
      const base = Array.isArray(this.dataCatalog) ? this.dataCatalog : [];
      const filtered = !lowerQuery.trim()
        ? base
        : base.filter((data: any) =>
            String(data?.title ?? '').toLowerCase().includes(lowerQuery) ||
            String(data?.description ?? '').toLowerCase().includes(lowerQuery) ||
            Array.isArray(data?.tags) && data.tags.some((t: any) => String(t).toLowerCase().includes(lowerQuery)) ||
            String(data?.owner ?? '').toLowerCase().includes(lowerQuery)
          );

      this.dataCatalogFromApi = base;
      this.filteredDataCatalogFromApi = filtered;
      this.isLoading = false;
      this.dataLoaded = true;
    });
  }

  // Backward-compatible event emitter used by parent
  searchDataCatalog(query: string) {
    this.searchDataCatalogEvent.emit(query);
  }

  openUploadForm() {
    this.openUploadFormEvent.emit('data');
  }

  onDataUploaded(payload: any) {
    this.dataUploadedEvent.emit(payload);
    // After upload, fetch latest data and show it
    this.searchData(this.dataSearchQuery);
  }

  onEditData() {
    this.onEditDataEvent.emit();
  }

  onDeleteData() {
    this.onDeleteDataEvent.emit();
  }
}
