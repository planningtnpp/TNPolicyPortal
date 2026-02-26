import { Component, Input, Output, EventEmitter, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { FilterSidebarComponent } from '../filter-sidebar/filter-sidebar.component';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SectorService } from '../../services/sector.service';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { CommonFormComponent } from '../common-form/common-form.component';

@Component({
  selector: 'app-data-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, ConfirmDialogModule, CommonFormComponent],
  templateUrl: './data-tab.component.html',
  styleUrls: ['./data-tab.component.scss'],
  providers: [ConfirmationService]
})
export class DataTabComponent implements OnInit, OnDestroy {
  @Input() showAdminButtons: boolean = true;
  private refreshSubscription: any;
  private filtersSubscription: any;
  private searchSubscription: any;
  private uploadSubscription: any;
  private appliedDataFilters: any = {};

  ngOnInit(): void {

       this.refreshSubscription = this.sectorService.dataRefresh$.subscribe(() => {
      this.searchData(this.dataSearchQuery);
    });

    // Subscribe to applied filters from the service (published by FilterSidebar host components)
    this.filtersSubscription = this.sectorService.dataFilters$.subscribe((filters) => {
      this.appliedDataFilters = filters ?? {};
      // Use the last search query from the service if available, otherwise local
      let query = this.dataSearchQuery;
      if (this.sectorService.dataSearchQuery !== undefined) {
        query = this.sectorService.dataSearchQuery;
      }
      this.searchData(query);
    });

    // Subscribe to AdminConsole search box (if you have a dataSearch$ Subject, otherwise skip)
    if (this.sectorService.dataSearch$) {
      this.searchSubscription = this.sectorService.dataSearch$.subscribe((query: string) => {
        this.dataSearchQuery = query ?? '';
        this.searchData(this.dataSearchQuery);
      });
    }

    // Subscribe to AdminConsole upload action (if you have a dataUpload$ Subject, otherwise skip)
    if (this.sectorService.dataUpload$) {
      this.uploadSubscription = this.sectorService.dataUpload$.subscribe(() => {
        this.openUploadForm();
      });
    }
  }

  ngOnDestroy(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
    if (this.filtersSubscription) {
      this.filtersSubscription.unsubscribe();
    }
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
    if (this.uploadSubscription) {
      this.uploadSubscription.unsubscribe();
    }
  }
  @Input() filteredDataCatalog: Array<any> = [];
  @Input() dataCatalog: Array<any> = [];
  @Input() dataSearchQuery: string = '';
  @Input() selectedData: Set<string> = new Set();

  // Internal state (API-driven, like PoliciesTab)
  filteredData: Array<any> = [];
  filteredDataCatalogFromApi: Array<any> = [];
  isLoading: boolean = false;
  dataLoaded: boolean = false;

  @Output() searchDataCatalogEvent = new EventEmitter<string>();
  @Output() filteredDataChanged = new EventEmitter<any>();
  @Output() toggleDataSelectionEvent = new EventEmitter<{ dataId: string; event: Event }>();
  @Output() openUploadFormEvent = new EventEmitter<'practice' | 'policy' | 'data'>();
  @Output() onEditDataEvent = new EventEmitter<any>();
  @Output() onDeleteDataEvent = new EventEmitter<any>();
  @Output() dataUploadedEvent = new EventEmitter<any>();
  @ViewChild('filterSidebar') filterSidebar!: FilterSidebarComponent;

  constructor(private sectorService: SectorService, private confirmationService: ConfirmationService) {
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
    this.filteredData = [];
    this.dataSearchQuery = query ?? '';
    this.isLoading = true;
    this.dataLoaded = false;

    const requestFilters: any = {
      ...(this.appliedDataFilters ?? {})
    };

    if (query && query.trim()) {
      requestFilters.name = query.trim();
    } else {
      delete requestFilters.name;
    }

    await this.sectorService.searchData(requestFilters, 1, 100).then((results: any) => {
      // Handle response structure: { status, message, data: { bestPracticesData: [] } }
      if (results && results.data && Array.isArray(results.data.dataResponse)) {
        this.filteredData = results.data.dataResponse;
      } else if (Array.isArray(results)) {
        this.filteredData = results;
      } else {
        this.filteredData = [];
      }
      this.isLoading = false;
      this.dataLoaded = true;
      this.filteredDataChanged.emit(this.filteredData);
    }).catch((err) => {
      console.error('Search error:', err);
      // Fallback to local filtering if API fails
      // const lowerQuery = query.toLowerCase();
      // this.filteredData = this.bestPractices.filter(practice =>
      //   practice.name.toLowerCase().includes(lowerQuery) ||
      //   practice.sector?.toLowerCase().includes(lowerQuery) ||
      //   practice.district.toLowerCase().includes(lowerQuery)
      // );
      // this.isLoading = false;
      // this.dataLoaded = true;
      // this.filteredPracticesChanged.emit(this.filteredPractices);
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

  editingData: any = null;
  showEditDialog: boolean = false;
  
  onEditData(item: any, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.editingData = item;
    this.showEditDialog = true;
  }

  closeEditDialog() {
    this.showEditDialog = false;
    this.editingData = null;
  }

  onDeleteData(item: any, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    
    if (!item || !item.documentId) {
      console.warn('Cannot delete data without documentId');
      return;
    }

    this.confirmationService.confirm({
      header: 'Confirm Delete',
      message: `Delete "${item.name}"?`,
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.sectorService.deleteData({ documentId: item.documentId });
          await this.searchData(this.dataSearchQuery);
        } catch (error) {
          console.error('Error deleting data:', error);
        }
      }
    });
  }

  openFileInNewWindow(fileUrl: string): void {
    if (!fileUrl) {
      return;
    }
    // Use Microsoft Office Online viewer for Excel files
    const officeViewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`;
    window.open(officeViewerUrl, '_blank');
  }

  downloadFile(fileUrl: string, fileName: string): void {
    if (!fileUrl) {
      return;
    }
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
 * Deselect a filter option in the sidebar for the data tab
 */
  deselectDataFilterOption(key: string, value: string): void {
    if (this.filterSidebar && this.filterSidebar.deselectDataFilterOption) {
      this.filterSidebar.deselectDataFilterOption(key, value);
    }
  }
}
