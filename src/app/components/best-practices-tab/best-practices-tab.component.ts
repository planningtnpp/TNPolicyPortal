import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
  selectedPractices: BestPractice[] = [];
  searchQuery: string = '';
  records: BestPractice[] = [];
  showUploadForm: boolean = false;
  currentFormType: 'practice' | 'policy' | 'data' = 'practice';
  isLoading: boolean = false;
  dataLoaded: boolean = false;
  private refreshSubscription: Subscription | null = null;

  @Input() hideActionButtons: boolean = false;
  @Output() filteredPracticesChanged = new EventEmitter<BestPractice[]>();

  constructor(private sectorService: SectorService, private adminService: AdminService, private router: Router) {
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

  getLocationDisplay(practice: BestPractice): string {
    // Display district and state if district exists
    if (practice.district) {
      return `${practice.district}, ${practice.state}`;
    } 
    // Display state and country if state exists but no district
    else if (practice.state) {
      return `${practice.state}, ${practice.countries}`;
    } 
    // Display only country if neither district nor state
    else {
      return practice.countries || '';
    }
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
    return this.selectedPractices.some(p => p.documentId === practice.documentId);
  }

  isEditEnabled(): boolean {
    return this.selectedPractices.length === 1;
  }

  isDeleteEnabled(): boolean {
    return this.selectedPractices.length > 0;
  }

  onCheckboxChange(practice: BestPractice): void {
    // If array is empty, just push the practice
    if (this.selectedPractices.length === 0) {
      this.selectedPractices.push(practice);
      return;
    }

    const index = this.selectedPractices.findIndex(p => p.documentId === practice.documentId);
    if (index > -1) {
      // Remove from array if already selected
      this.selectedPractices.splice(index, 1);
    } else {
      // Add to array if not selected
      this.selectedPractices.push(practice);
    }
  }

  openUploadForm() {
    this.currentFormType = 'practice';
    this.showUploadForm = true;
  }

  onEditPractice() {
    if (this.selectedPractices.length > 0) {
      // For now, only edit the first selected practice
      // You can modify this logic to handle multiple selections
      const practice = this.selectedPractices[0];
      console.log('Editing practice:', practice);
      this.currentFormType = 'practice';
      this.showUploadForm = true;
    }
  }

  async onDeletePractice() {
    if (this.selectedPractices.length > 0) {
      // Collect documentIds from selected practices
      const documentIds = this.selectedPractices.map(p => p.documentId);
      console.log('Deleting practices with IDs:', documentIds);
      
      // Create payload with documentIds
      const payload = { documentIds };
      
      try {
        // Call service to delete practices
        const response = await this.sectorService.deleteBestPractices(payload);
        console.log('Delete response:', response);
        
        // Clear selected practices and refresh the list
        this.selectedPractices = [];
        this.searchPractices(this.searchQuery);
      } catch (error) {
        console.error('Error deleting practices:', error);
      }
    }
  }

  getSelectedPractice(): BestPractice  {
    // Return the first selected practice for edit form
    return  this.selectedPractices[0];
  }

  /**
   * Navigate to individual practice detail view
   * @param practice - The best practice object to display
   * @param event - The click event
   */
  openPracticeFile(practice: BestPractice, event: Event): void {
    // Check if the click target is the checkbox or its children
    const target = event.target as HTMLElement;
    if (target.closest('.practice-card-checkbox') || target.closest('.p-checkbox')) {
      return; // Don't navigate if clicking on checkbox
    }
    
    // Navigate to individual practice component with practice data
    this.router.navigate(['/individual-practice'], {
      state: { practice }
    });
  }

  closeUploadForm() {
    this.showUploadForm = false;
  }
}
