import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { CommonFormComponent } from '../common-form/common-form.component';
import { BestPractice } from '../../services/sector.service';
import { AdminService } from '../../services/admin.service';
import { SectorService } from '../../services/sector.service';
import { Subscription } from 'rxjs';
import { ToastService } from '../../services/toast.service';
import { CustomLoaderComponent } from '../custom-loader/custom-loader.component';

@Component({
  selector: 'app-best-practices-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, ConfirmDialogModule, CommonFormComponent],
  templateUrl: './best-practices-tab.component.html',
  styleUrls: ['./best-practices-tab.component.scss'],
  providers: [ConfirmationService]
})
export class BestPracticesTabComponent implements OnInit, OnDestroy {
  // Data properties
  bestPractices: BestPractice[] = [];
  filteredPractices: BestPractice[] = [];
  searchQuery: string = '';
  records: BestPractice[] = [];
  showUploadForm: boolean = false;
  currentFormType: 'practice' | 'policy' | 'data' = 'practice';
  showEditDialog: boolean = false;
  editingPractice: BestPractice | null = null;
  isLoading: boolean = false;
  dataLoaded: boolean = false;
  private refreshSubscription: Subscription | null = null;
  private filtersSubscription: Subscription | null = null;
  private searchSubscription: Subscription | null = null;
  private uploadSubscription: Subscription | null = null;
  private appliedFilters: any = {};

  @Input() hideActionButtons: boolean = false;
  @Output() filteredPracticesChanged = new EventEmitter<BestPractice[]>();

  constructor(
    private sectorService: SectorService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private toast: ToastService
  ) {
    // Initialize loading flags
    this.isLoading = true;
    this.dataLoaded = false;
    this.searchPractices('');
  }

  ngOnInit(): void {
    // Subscribe to refresh events from the service
    this.refreshSubscription = this.sectorService.bestPracticesRefresh$.subscribe(() => {
      this.searchPractices(this.searchQuery);
    });

    // Subscribe to applied filters from the service (published by FilterSidebar host components)
    this.filtersSubscription = this.sectorService.bestPracticesFilters$.subscribe((filters) => {
      this.appliedFilters = filters ?? {};
      this.searchPractices(this.searchQuery);
    });

    // Subscribe to AdminConsole search box
    this.searchSubscription = this.sectorService.bestPracticesSearch$.subscribe((query) => {
      this.searchQuery = query ?? '';
      this.searchPractices(this.searchQuery);
    });

    // Subscribe to AdminConsole upload action
    this.uploadSubscription = this.sectorService.bestPracticesUpload$.subscribe(() => {
      this.openUploadForm();
    });
  }

  ngOnDestroy(): void {
    // Unsubscribe from refresh events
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

  processData(rs: any) {
    this.records = rs;
    this.bestPractices = rs;
    this.filteredPractices = rs;
  }

  getPracticeImage(practice: BestPractice | string): string {
    // If it's a practice object with imageUrl, use it
    if (typeof practice === 'object' && practice.imageUrl) {
      // Return the URL as-is - the img tag will handle the onerror fallback
      return practice.imageUrl;
    }
    
    const practiceName = typeof practice === 'string' ? practice : practice.name;
    
    // If not found, generate a placeholder with practice name
    return 'https://via.placeholder.com/500x350?text=' + encodeURIComponent(practiceName.substring(0, 20));
  }

  /**
   * Handle image load errors with retry and fallback
   * This function is called when an image fails to load
   */
  onImageError(event: any) {
    // Set a placeholder image if the S3 image fails to load
    event.target.src = 'https://via.placeholder.com/500x350?text=Image+Unavailable';
    // Add a CSS class to indicate failed image
    event.target.classList.add('image-failed');
  }

  getLocationDisplay(practice: BestPractice): string {
    const district = (practice.district || '').trim();
    const state = (practice.state || '').trim();
    const country = (practice.countries || '').trim();

    if (district) {
      return [district, state, country].filter(Boolean).join(', ');
    }

    if (state) {
      return [state, country].filter(Boolean).join(', ');
    }

    return country;
  }

  async searchPractices(query: string) {
    this.searchQuery = query;
    this.isLoading = true;
    this.dataLoaded = false;

    const requestFilters: any = {
      ...(this.appliedFilters ?? {})
    };

    // Name comes from the search input; backend expects this as a string
    if (query && query.trim()) {
      requestFilters.name = query.trim();
    } else {
      delete requestFilters.name;
    }
    
    // Call API to search best practices
    await this.sectorService.searchBestPractices(requestFilters, 1, 100).then((results: any) => {
      // Handle response structure: { status, message, data: { bestPracticesData: [] } }
      if (results && results.data && Array.isArray(results.data.bestPracticesData)) {
        this.filteredPractices = results.data.bestPracticesData;
      } else if (Array.isArray(results)) {
        this.filteredPractices = results;
      } else {
        this.filteredPractices = [];
      }
      this.isLoading = false;
      this.dataLoaded = true;
      this.filteredPracticesChanged.emit(this.filteredPractices);
    }).catch((err) => {
      console.error('Search error:', err);
      // Fallback to local filtering if API fails
      const lowerQuery = query.toLowerCase();
      this.filteredPractices = this.bestPractices.filter(practice =>
        practice.name.toLowerCase().includes(lowerQuery) ||
        practice.sector?.toLowerCase().includes(lowerQuery) ||
        practice.district.toLowerCase().includes(lowerQuery)
      );
      this.isLoading = false;
      this.dataLoaded = true;
      this.filteredPracticesChanged.emit(this.filteredPractices);
    });
  }

  openUploadForm() {
    this.currentFormType = 'practice';
    this.showUploadForm = true;
  }

  onEditPractice(practice: BestPractice, event: Event): void {
    event.stopPropagation();
    this.editingPractice = practice;
    this.showEditDialog = true;
  }

  async onDeletePractice(practice: BestPractice, event: Event): Promise<void> {
    event.stopPropagation();

    if (!practice?.documentId) {
      console.warn('Cannot delete practice without documentId');
      return;
    }

    this.confirmationService.confirm({
      header: 'Confirm Delete',
      message: `Delete "${practice.name}"?`,
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          this.isLoading = true;
          await this.sectorService.deleteBestPractices({ documentId: practice.documentId });
          await this.searchPractices(this.searchQuery);
          this.toast.success('Successfully deleted', 'Success');
    this.isLoading = false;
        } catch (error) {
    this.isLoading = false;
          console.error('Error deleting practice:', error);
        }
      }
    });
  }

  onEditFormSubmitted(_: any): void {
    this.closeEditDialog();
    this.searchPractices(this.searchQuery);
  }

  closeEditDialog(): void {
    this.showEditDialog = false;
    this.editingPractice = null;
  }

  /**
   * Navigate to individual practice detail view
   * @param practice - The best practice object to display
   * @param event - The click event
   */
  openPracticeFile(practice: BestPractice): void {
    // Navigate to individual practice component with practice data
    this.router.navigate(['/individual-practice'], {
      state: { practice }
    });
  }

  closeUploadForm() {
    this.showUploadForm = false;
  }
}
