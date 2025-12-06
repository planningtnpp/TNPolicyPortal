import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { ActionButtonsComponent } from '../action-buttons/action-buttons.component';
import { BestPractice } from '../../services/sector.service';
import { AdminService } from '../../services/admin.service';
import { SectorService } from '../../services/sector.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-best-practices-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, CheckboxModule, ActionButtonsComponent],
  templateUrl: './best-practices-tab.component.html',
  styleUrls: ['./best-practices-tab.component.scss']
})
export class BestPracticesTabComponent implements OnInit, OnDestroy {
  // Data properties
  bestPractices: BestPractice[] = [];
  filteredPractices: BestPractice[] = [];
  selectedPractice: string = '';
  searchQuery: string = '';
  records: BestPractice[] = [];
  showUploadForm: boolean = false;
  currentFormType: 'practice' | 'policy' | 'data' = 'practice';
  isLoading: boolean = false;
  dataLoaded: boolean = false;
  private refreshSubscription: Subscription | null = null;

  @Input() hideActionButtons: boolean = false;
  @Output() filteredPracticesChanged = new EventEmitter<BestPractice[]>();

  constructor(private sectorService: SectorService, private adminService: AdminService) {
    // Initialize loading flags
    this.isLoading = true;
    this.dataLoaded = false;
    // Use setTimeout to defer the API call until after Angular initialization completes
    setTimeout(() => {
      this.searchPractices('');
    }, 0);
  }

  ngOnInit(): void {
    // Subscribe to refresh events from the service
    this.refreshSubscription = this.sectorService.bestPracticesRefresh$.subscribe(() => {
      this.searchPractices(this.searchQuery);
    });
  }

  ngOnDestroy(): void {
    // Unsubscribe from refresh events
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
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

  searchPractices(query: string) {
    this.searchQuery = query;
    this.isLoading = true;
    this.dataLoaded = false;
    
    // Call API to search best practices
    this.sectorService.searchBestPractices(query, undefined, 1, 100).then((results: any) => {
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

  isPracticeSelected(practice: BestPractice): boolean {
    const practiceId = practice.documentId;
    return this.selectedPractice === practiceId;
  }

isEditEnabled(): boolean {
    return this.selectedPractice.length > 0;
  }

  isDeleteEnabled(): boolean {
    return this.selectedPractice.length > 0;
  }

  onCheckboxChange(practice: BestPractice): void {
    const practiceId = practice.documentId;
    // Toggle selection: if already selected, deselect; otherwise select this one
    if (this.selectedPractice === practiceId) {
      this.selectedPractice = '';
    } else {
      this.selectedPractice = practiceId;
    }
  }

  openUploadForm() {
    this.currentFormType = 'practice';
    this.showUploadForm = true;
  }

  onEditPractice() {
    if (this.selectedPractice.length > 0) {
      console.log('Editing practice:', this.selectedPractice);
      this.currentFormType = 'practice';
      this.showUploadForm = true;
    }
  }

  onDeletePractice() {
    if (this.selectedPractice.length > 0) {
      console.log('Deleting practice:', this.selectedPractice);
      // Show confirmation and delete
    }
  }

  /**
   * Open PDF file - only if click is not on the checkbox
   * @param practice - The best practice object containing the fileUrl
   * @param event - The click event
   */
  openPracticeFile(practice: BestPractice, event: Event): void {
    // Check if the click target is the checkbox or its children
    const target = event.target as HTMLElement;
    if (target.closest('.practice-card-checkbox') || target.closest('.p-checkbox')) {
      return; // Don't open PDF if clicking on checkbox
    }
    
    if (practice.fileUrl) {
      window.open(practice.fileUrl, '_blank');
    } else {
      console.warn('No file URL available for this practice');
    }
  }

  closeUploadForm() {
    this.showUploadForm = false;
  }
}
