import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { CheckboxModule } from 'primeng/checkbox';
import { ActionButtonsComponent } from '../action-buttons/action-buttons.component';
import { SectorService } from '../../services/sector.service';

interface Policy {
  documentId: string;
  name: string;
  policyLabel: string;
  department: string;
  sectors: string;
  year: number;
  description?: string;
  imageUrl?: string;
  fileUrl?: string;
}

@Component({
  selector: 'app-policies-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, CheckboxModule, ActionButtonsComponent],
  templateUrl: './policies-tab.component.html',
  styleUrls: ['./policies-tab.component.scss']
})
export class PoliciesTabComponent implements OnInit, OnDestroy {
  // Data properties with @Input decorators
  @Input() hideActionButtons: boolean = false;
  @Input() policies: Policy[] = [];
  @Input() policyImages: { [key: string]: string } = {};
  @Input() selectedPolicies: Policy[] = [];
  @Input() searchQuery: string = '';
  
  // Internal state properties
  filteredPolicies: Policy[] = [];
  private policiesFromApi: Policy[] = [];
  private subscriptions = new Subscription();
  private appliedPolicyFilters: any = {};
  showUploadForm: boolean = false;
  currentFormType: 'practice' | 'policy' | 'data' = 'policy';
  isLoading: boolean = false;
  dataLoaded: boolean = false;

  @Input() set searchQueryInput(value: string) {
    this.searchQuery = value;
    if (value) {
      this.searchPolicies(value);
    }
  }
  @Output() togglePolicySelectionEvent = new EventEmitter<{ policy: string; event: Event }>();
  @Output() openUploadFormEvent = new EventEmitter<'practice' | 'policy' | 'data'>();
  @Output() onEditPolicyEvent = new EventEmitter<void>();
  @Output() onDeletePolicyEvent = new EventEmitter<void>();

  constructor(private sectorService: SectorService) {
    // Initialize loading flags
    this.isLoading = true;
    this.dataLoaded = false;
    this.searchPolicies('');
  }

  ngOnInit(): void {
    this.subscriptions.add(
      this.sectorService.policyFilters$.subscribe((filters: any) => {
        this.appliedPolicyFilters = filters ?? {};
        this.filteredPolicies = this.applyPolicyFiltersToList(this.policiesFromApi);
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  async searchPolicies(query: string) {
    this.searchQuery = query;
    this.isLoading = true;
    this.dataLoaded = false;
    
    // Call API to search policies
    await this.sectorService.searchPolicies(query, 1, 100).then((results: any) => {
      // Handle response structure
      if (results && results.data && Array.isArray(results.data.policyData)) {
        this.policiesFromApi = results.data.policyData;
      } else if (Array.isArray(results)) {
        this.policiesFromApi = results;
      } else {
        this.policiesFromApi = [];
      }

      this.filteredPolicies = this.applyPolicyFiltersToList(this.policiesFromApi);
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
      this.filteredPolicies = this.applyPolicyFiltersToList(this.policiesFromApi);
      this.isLoading = false;
      this.dataLoaded = true;
    });
  }

  private applyPolicyFiltersToList(list: Policy[]): Policy[] {
    const filters = this.appliedPolicyFilters ?? {};

    const years: any[] = Array.isArray(filters.year) ? filters.year : [];
    const departments: any[] = Array.isArray(filters.department) ? filters.department : [];
    const sectors: any[] = Array.isArray(filters.sectors) ? filters.sectors : [];
    const policyLabels: any[] = Array.isArray(filters.policyLabel) ? filters.policyLabel : [];

    return (list ?? []).filter((p: Policy) => {
      if (years.length > 0) {
        const py = (p.year as any);
        if (!years.includes(py) && !years.includes(Number(py))) {
          return false;
        }
      }

      if (departments.length > 0) {
        const dep = (p.department ?? '').toString().toLowerCase();
        if (!departments.some(d => dep === (d ?? '').toString().toLowerCase())) {
          return false;
        }
      }

      if (policyLabels.length > 0) {
        const pl = (p.policyLabel ?? '').toString().toLowerCase();
        if (!policyLabels.some(v => pl === (v ?? '').toString().toLowerCase())) {
          return false;
        }
      }

      if (sectors.length > 0) {
        const ps = (p.sectors ?? '').toString().toLowerCase();
        if (!sectors.some(s => ps.includes((s ?? '').toString().toLowerCase()))) {
          return false;
        }
      }

      return true;
    });
  }

  isPolicySelected(policy: Policy): boolean {
    return this.selectedPolicies.some(p => p.documentId === policy.documentId);
  }

  isEditEnabled(): boolean {
    return this.selectedPolicies.length === 1;
  }

  isDeleteEnabled(): boolean {
    return this.selectedPolicies.length > 0;
  }

  onCheckboxChange(policy: Policy): void {
    if (this.selectedPolicies.length === 0) {
      this.selectedPolicies.push(policy);
      return;
    }

    const index = this.selectedPolicies.findIndex(p => p.documentId === policy.documentId);
    if (index > -1) {
      this.selectedPolicies.splice(index, 1);
    } else {
      this.selectedPolicies.push(policy);
    }
  }

  getSelectedPoliciesCount(): number {
    return this.selectedPolicies.length;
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

  togglePolicySelection(policy: string, event: Event) {
    this.togglePolicySelectionEvent.emit({ policy, event });
  }

  openUploadForm() {
    this.openUploadFormEvent.emit('policy');
  }

  onEditPolicy() {
    this.onEditPolicyEvent.emit();
  }

  onDeletePolicy() {
    this.onDeletePolicyEvent.emit();
  }
}
