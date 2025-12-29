import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { ActionButtonsComponent } from '../action-buttons/action-buttons.component';
import { SectorService } from '../../services/sector.service';
import { CommonFormComponent } from '../common-form/common-form.component';

interface Policy {
  documentId: string;
  name: string;
  policyLabel: string;
  department: string;
  sectors: string;
  country: string;
  state: string;
  year: number;
  description?: string;
  imageUrl?: string;
  fileUrl?: string;
}

@Component({
  selector: 'app-policies-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, ConfirmDialogModule, CommonFormComponent, ActionButtonsComponent],
  templateUrl: './policies-tab.component.html',
  styleUrls: ['./policies-tab.component.scss'],
  providers: [ConfirmationService]
})
export class PoliciesTabComponent implements OnInit, OnDestroy {
  // Data properties with @Input decorators
  @Input() hideActionButtons: boolean = false;
  @Input() policies: Policy[] = [];
  @Input() policyImages: { [key: string]: string } = {};
  selectedPolicies: Policy[] = [];
  @Input() searchQuery: string = '';
  
  // Internal state properties
  filteredPolicies: Policy[] = [];
  private policiesFromApi: Policy[] = [];
  private subscriptions = new Subscription();
  private appliedPolicyFilters: any = {};
  showUploadForm: boolean = false;
  currentFormType: 'practice' | 'policy' | 'data' = 'policy';
  showEditDialog: boolean = false;
  editingPolicy: Policy | null = null;
  isLoading: boolean = false;
  dataLoaded: boolean = false;
  private refreshSubscription: Subscription | null = null;
  private filtersSubscription: Subscription | null = null;
  private searchSubscription: Subscription | null = null;
  private uploadSubscription: Subscription | null = null;
  @Input() set searchQueryInput(value: string) {
    this.searchQuery = value;
    this.searchPolicies(value ?? '');
  }
  @Output() openUploadFormEvent = new EventEmitter<'practice' | 'policy' | 'data'>();
  @Output() onEditPolicyEvent = new EventEmitter<void>();
  @Output() onDeletePolicyEvent = new EventEmitter<void>();

  constructor(
    private sectorService: SectorService,
    private confirmationService: ConfirmationService,
    private router: Router
  ) {
    // Initialize loading flags
    this.isLoading = true;
    this.dataLoaded = false;
    this.searchPolicies('');
  }

  ngOnInit(): void {

    this.refreshSubscription = this.sectorService.policiesRefresh$.subscribe(() => {
      this.searchPolicies(this.searchQuery);
    });

    // Subscribe to applied filters from the service (published by FilterSidebar host components)
    this.filtersSubscription = this.sectorService.policyFilters$.subscribe((filters) => {
      this.appliedPolicyFilters = filters ?? {};
      this.searchPolicies(this.searchQuery);
    });

    // Subscribe to AdminConsole search box
    this.searchSubscription = this.sectorService.policiesSearch$.subscribe((query) => {
      this.searchQuery = query ?? '';
      this.searchPolicies(this.searchQuery);
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

    getLocationDisplay(policy: Policy): string {
      const state = (policy.state || '').trim();
      const country = (policy.country || '').trim();
  
      if (state) {
        return [state, country].filter(Boolean).join(', ');
      }
  
      return country;
    }

  async searchPolicies(query: string) {
    this.searchQuery = query;
    this.isLoading = true;
    this.dataLoaded = false;

    const requestFilters: any = {
      ...(this.appliedPolicyFilters ?? {})
    };

    if (query && query.trim()) {
      requestFilters.name = query.trim();
    } else {
      delete requestFilters.name;
    }
    
    // Call API to search policies
    await this.sectorService.searchPolicy(requestFilters, 1, 100).then((results: any) => {
      // Handle response structure
      if (results && results.data && Array.isArray(results.data.policyData)) {
        this.policiesFromApi = results.data.policyData;
      } else if (Array.isArray(results)) {
        this.policiesFromApi = results;
      } else {
        this.policiesFromApi = [];
      }

      // Server already filtered; keep list as-is
      this.filteredPolicies = this.policiesFromApi;
      this.isLoading = false;
      this.dataLoaded = true;
    }).catch((err) => {
      console.error('Search error:', err);
      // Fallback to local filtering if API fails
      const lowerQuery = query.toLowerCase();
      this.policiesFromApi = this.policies.filter(policy =>
        policy.name.toLowerCase().includes(lowerQuery) ||
        policy.policyLabel?.toLowerCase().includes(lowerQuery) ||
        policy.department.toLowerCase().includes(lowerQuery)
      );
      this.filteredPolicies = this.policiesFromApi;
      this.isLoading = false;
      this.dataLoaded = true;
    });
  }

  isEditEnabled(): boolean {
    return this.selectedPolicies.length === 1;
  }

  isDeleteEnabled(): boolean {
    return this.selectedPolicies.length > 0;
  }

  getPolicyImage(policy: Policy | string): string {
    if (typeof policy === 'object' && policy.imageUrl) {
      return policy.imageUrl;
    }
    
    const policyName = typeof policy === 'string' ? policy : policy.name;
    return 'https://via.placeholder.com/500x350?text=' + encodeURIComponent(policyName.substring(0, 20));
  }

  onImageError(event: any) {
    event.target.src = 'https://via.placeholder.com/500x350?text=Image+Unavailable';
    event.target.classList.add('image-failed');
  }

  getPolicyType(policyName: string): string {
    const types = ['Scheme', 'Bill', 'Act', 'Policy', 'Programme', 'Research Report'];
    for (const type of types) {
      if (policyName.toLowerCase().includes(type.toLowerCase())) {
        return type;
      }
    }
    return 'Policy';
  }

  openPolicy(policy: Policy): void {
    this.router.navigate(['/individual-policy'], {
      state: { policy }
    });
  }

  openUploadForm() {
    this.openUploadFormEvent.emit('policy');
  }

  onEditPolicy() {
    if (this.selectedPolicies.length !== 1) {
      return;
    }
    this.editingPolicy = this.selectedPolicies[0];
    this.showEditDialog = true;
  }

  async onDeletePolicy() {
    if (!this.selectedPolicies.length) {
      return;
    }

    const documentIds = this.selectedPolicies
      .map(p => p?.documentId)
      .filter((id): id is string => !!id);

    if (!documentIds.length) {
      console.warn('Cannot delete policy without documentId');
      return;
    }

    this.confirmationService.confirm({
      header: 'Confirm Delete',
      message: documentIds.length === 1
        ? `Delete "${this.selectedPolicies[0]?.name}"?`
        : `Delete ${documentIds.length} policies?`,
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          if (documentIds.length === 1) {
            await this.sectorService.deletePolicy({ documentId: documentIds[0] });
          } else {
            await this.sectorService.deletePolicy({ documentIds });
          }
          this.selectedPolicies = [];
          await this.searchPolicies(this.searchQuery);
        } catch (error) {
          console.error('Error deleting policy:', error);
        }
      }
    });
  }

  onEditPractice(policy: Policy, event?: Event) {
    event?.stopPropagation();
    this.selectedPolicies.splice(0, this.selectedPolicies.length, policy);
    this.editingPolicy = policy;
    this.showEditDialog = true;
  }

  onEditFormSubmitted(_: any): void {
    this.closeEditDialog();
    this.searchPolicies(this.searchQuery);
  }

  closeEditDialog(): void {
    this.showEditDialog = false;
    this.editingPolicy = null;
  }

  async onDeletePractice(policy: Policy, event?: Event) {
    event?.stopPropagation();

    if (!policy?.documentId) {
      console.warn('Cannot delete policy without documentId');
      return;
    }

    this.confirmationService.confirm({
      header: 'Confirm Delete',
      message: `Delete "${policy.name}"?`,
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await this.sectorService.deletePolicy({ documentId: policy.documentId });
          this.selectedPolicies = [];
          await this.searchPolicies(this.searchQuery);
        } catch (error) {
          console.error('Error deleting policy:', error);
        }
      }
    });
  }
}
