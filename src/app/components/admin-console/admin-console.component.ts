// ...existing imports...
import { debounceTime } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Component, OnDestroy, OnInit, Input, ViewChild } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { TabsModule } from 'primeng/tabs';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { Router } from '@angular/router';
import { SectorService } from '../../services/sector.service';
import { BestPractice } from '../../services/sector.service';
import { BestPracticesTabComponent } from '../best-practices-tab/best-practices-tab.component';
import { PoliciesTabComponent } from '../policies-tab/policies-tab.component';
import { DataTabComponent } from '../data-tab/data-tab.component';
import { FilterSidebarComponent } from '../filter-sidebar/filter-sidebar.component';
import { PoliciesFormComponent } from '../policies-form/policies-form.component';
import { ActionButtonsComponent } from '../action-buttons/action-buttons.component';
import { ADMIN_CONSOLE_TABS } from './admin-console.model';
import { CommonFormComponent } from '../common-form/common-form.component';

@Component({
  selector: 'app-admin-console',
  standalone: true,
  imports: [CommonModule, FormsModule, TabsModule, ButtonModule, CheckboxModule, BestPracticesTabComponent, PoliciesTabComponent, DataTabComponent, FilterSidebarComponent, PoliciesFormComponent, ActionButtonsComponent, CommonFormComponent],
  templateUrl: './admin-console.component.html',
  styleUrls: ['./admin-console.component.scss'],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(-100%)' }),
        animate('300ms ease-in', style({ transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-out', style({ transform: 'translateX(-100%)' }))
      ])
    ])
  ]
})
export class AdminConsoleComponent implements OnInit, OnDestroy {
  editData: any = null;

  // Called from template to trigger a data search (input event)
  searchData(query: string) {
    this.dataSearchQuery = query;
    if (this.sectorService.dataSearch$) {
      this.sectorService.dataSearch$.next(query);
    }
  }

  // Called from template to open the data upload form
  openUploadFormData() {
    this.openUploadForm('data');
  }


  @ViewChild('filterSidebar') filterSidebar!: FilterSidebarComponent;

  @Input() showTabs: boolean = true;
  @Input() showAdminButtons: boolean = true;
  @Input() set initialTab(value: number) {
    if (typeof value === 'number' && !isNaN(value)) {
      this.activeTab = value;
    }
  }
  activeTab: number = 0;

  readonly adminTabs = ADMIN_CONSOLE_TABS;
  records: BestPractice[] = [];
  filterPayload: any = null;
  lastBestPracticesFilterPayload: any = null;
  lastPolicyPayload: any = null;
  lastDataPayload: any = null;

  policies: Array<{ policy: string; count: number }> = [];
  dataStats: any = {};
  dataCatalog: Array<{ id: string; title: string; description: string; tags: string[]; owner: string; dataType: string; frequency: string; granularity: string; link: string }> = [];
  filteredDataCatalog: Array<any> = [];
  dataSearchQuery: string = '';
  policiesSearchInput: string = '';
  policiesSearchQuery: string = '';
  bestPracticesSearchQuery: string = '';
  sidebarCollapsed: boolean = false;
  selectedPolicies: Set<string> = new Set();
  selectedData: Set<string> = new Set();
  showUploadForm: boolean = false;
  currentFormType: 'practice' | 'policy' | 'data' = 'practice';

  private subscriptions = new Subscription();

  // Analytics Sidebar
  adminAnalyticsSectors = [
    { name: 'Agriculture', icon: 'pi-leaf', color: '#2ecc71', count: 24 },
    { name: 'Healthcare', icon: 'pi-heart', color: '#e74c3c', count: 18 },
    { name: 'Education', icon: 'pi-book', color: '#3498db', count: 32 },
    { name: 'Infrastructure', icon: 'pi-building', color: '#f39c12', count: 15 },
    { name: 'Water Resources', icon: 'pi-droplet', color: '#1abc9c', count: 22 },
    { name: 'Energy', icon: 'pi-bolt', color: '#f1c40f', count: 19 },
    { name: 'Finance', icon: 'pi-dollar', color: '#9b59b6', count: 28 },
    { name: 'Transportation', icon: 'pi-car', color: '#34495e', count: 21 }
  ];
  selectedAnalyticsSector: string = '';

  // Filter state
  expandedFilters: { [key: string]: boolean } = {
    implementation: false,
    districts: false,
    sectors: false,
    themes: false,
    contentType: false,
    caseStudy: false
  };

  implementationOptions = [
    { label: 'Domestic', value: 'domestic', selected: false },
    { label: 'International', value: 'international', selected: false }
  ];

  districtOptions = [
    { label: 'Coimbatore', value: 'coimbatore', selected: false },
    { label: 'Tiruppur', value: 'tiruppur', selected: false },
    { label: 'Salem', value: 'salem', selected: false },
    { label: 'Chennai', value: 'chennai', selected: false },
    { label: 'Madurai', value: 'madurai', selected: false },
    { label: 'Thanjavur', value: 'thanjavur', selected: false }
  ];

  sectorOptions = [
    { label: 'Water & WASH', value: 'water', selected: false },
    { label: 'Energy', value: 'energy', selected: false },
    { label: 'Health', value: 'health', selected: false },
    { label: 'Skilling & Livelihoods', value: 'skilling', selected: false },
    { label: 'Agriculture', value: 'agriculture', selected: false },
    { label: 'Tourism', value: 'tourism', selected: false }
  ];

  constructor(
    private router: Router,
    public sectorService: SectorService
  ) { }

  ngOnInit(): void {
    // Check for navigation state (activeTab)
    const nav = this.router.getCurrentNavigation();
    const stateTab = nav?.extras?.state?.['activeTab'] ?? history.state?.activeTab;
    if (typeof stateTab === 'number' && !isNaN(stateTab)) {
      this.activeTab = stateTab;
    }

    // Initialize with empty data - practices will be loaded via search in best-practices-tab
    this.processData([]);
    this.bestPracticesSearchSubject.pipe(debounceTime(600)).subscribe(() => {
      this.onBestPracticesSearchEnter();
    });
     this.policiesSearchSubject.pipe(debounceTime(600)).subscribe(() => {
      this.onPoliciesSearchEnter();
    });
    // Keep search textbox synced when other components clear the search.
    this.subscriptions.add(
      this.sectorService.bestPracticesSearch$.subscribe((q: string) => {
        this.bestPracticesSearchQuery = q ?? '';
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.lastBestPracticesFilterPayload = null;
  }

  onPoliciesSearchEnter(): void {
    this.policiesSearchQuery = this.policiesSearchInput ?? '';
  }

  processData(rs: any) {
    this.records = rs;

    // Process policies
    const policyMap = new Map<string, number>();
    rs?.forEach((r: any) => {
      (r.policies || []).forEach((p: string) => {
        policyMap.set(p, (policyMap.get(p) || 0) + 1);
      });
    });
    this.policies = Array.from(policyMap.entries())
      .map(([policy, count]: [string, number]) => ({ policy, count }))
      .sort((a, b) => b.count - a.count);

    this.filteredDataCatalog = this.dataCatalog;
  }


  // Policy images mapping
  policyImages: { [key: string]: string } = {
    'Scheme': 'https://images.unsplash.com/photo-1559027615-cd2628902d4a?w=500&h=350&fit=crop&q=80',
    'Research Report': 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&h=350&fit=crop&q=80',
    'Bill': 'https://images.unsplash.com/photo-1554080221-cbf9f696e8d5?w=500&h=350&fit=crop&q=80',
    'Policy': 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80',
    'Programme': 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80',
    'Act': 'https://images.unsplash.com/photo-1554080221-cbf9f696e8d5?w=500&h=350&fit=crop&q=80',
    'Agriculture': 'https://images.unsplash.com/photo-1625246333195-78d9c38ad576?w=500&h=350&fit=crop&q=80',
    'Energy': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=350&fit=crop&q=80',
    'Health': 'https://images.unsplash.com/photo-1631217314831-dc64e773ce08?w=500&h=350&fit=crop&q=80',
    'Education': 'https://images.unsplash.com/photo-1427504494785-cddd56f45601?w=500&h=350&fit=crop&q=80',
    'Water': 'https://images.unsplash.com/photo-1559027615-cd2628902d4a?w=500&h=350&fit=crop&q=80',
    'WASH': 'https://images.unsplash.com/photo-1559027615-cd2628902d4a?w=500&h=350&fit=crop&q=80',
    'Tourism': 'https://images.unsplash.com/photo-1548013146-72f785f38dca?w=500&h=350&fit=crop&q=80',
    'Renewable': 'https://images.unsplash.com/photo-1509391366360-2e938d440dbb?w=500&h=350&fit=crop&q=80',
    'Solar': 'https://images.unsplash.com/photo-1509391366360-2e938d440dbb?w=500&h=350&fit=crop&q=80',
    'Manufacturing': 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=500&h=350&fit=crop&q=80',
    'MSME': 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80',
    'Skill': 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80',
    'Livelihood': 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80',
    'Urban': 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=500&h=350&fit=crop&q=80',
    'Infrastructure': 'https://images.unsplash.com/photo-1486399172035-001fdf4c9b5f?w=500&h=350&fit=crop&q=80',
    'Environment': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500&h=350&fit=crop&q=80',
    'Farming': 'https://images.unsplash.com/photo-1625246333195-78d9c38ad576?w=500&h=350&fit=crop&q=80',
    'Conservation': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500&h=350&fit=crop&q=80'
  };

  getPolicyImage(policyName: string): string {
    // Try exact match first
    if (this.policyImages[policyName]) {
      return this.policyImages[policyName];
    }

    // Try partial matches for common keywords
    const lowerName = policyName.toLowerCase();
    for (const [key, url] of Object.entries(this.policyImages)) {
      if (lowerName.includes(key.toLowerCase())) {
        return url;
      }
    }

    // Default placeholder
    return 'https://via.placeholder.com/500x350?text=' + encodeURIComponent(policyName.substring(0, 20));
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

  toggleFilter(filterKey: string) {
    this.expandedFilters[filterKey] = !this.expandedFilters[filterKey];
  }

  toggleOption(option: any) {
    option.selected = !option.selected;
  }

  clearAllFilters() {
    this.implementationOptions.forEach(opt => opt.selected = false);
    this.districtOptions.forEach(opt => opt.selected = false);
    this.sectorOptions.forEach(opt => opt.selected = false);
    this.lastBestPracticesFilterPayload = null;
    this.lastPolicyPayload = null;
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  togglePolicySelection(policy: string, event: Event) {
    event.stopPropagation();
    if (this.selectedPolicies.has(policy)) {
      this.selectedPolicies.delete(policy);
    } else {
      this.selectedPolicies.add(policy);
    }
  }

  isPolicySelected(policy: string): boolean {
    return this.selectedPolicies.has(policy);
  }

  getSelectedPoliciesCount(): number {
    return this.selectedPolicies.size;
  }

  isEditEnabledPolicies(): boolean {
    return this.selectedPolicies.size === 1;
  }

  isDeleteEnabledPolicies(): boolean {
    return this.selectedPolicies.size > 0;
  }

  searchDataCatalog(query: string) {
    this.dataSearchQuery = query;
    if (!query.trim()) {
      this.filteredDataCatalog = this.dataCatalog;
    } else {
      const lowerQuery = query.toLowerCase();
      this.filteredDataCatalog = this.dataCatalog.filter(data =>
        data.title.toLowerCase().includes(lowerQuery) ||
        data.description.toLowerCase().includes(lowerQuery) ||
        data.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
        data.owner.toLowerCase().includes(lowerQuery)
      );
    }
  }

  toggleDataSelection(dataId: string, event: Event) {
    event.stopPropagation();
    if (this.selectedData.has(dataId)) {
      this.selectedData.delete(dataId);
    } else {
      this.selectedData.add(dataId);
    }
  }

  isDataSelected(dataId: string): boolean {
    return this.selectedData.has(dataId);
  }

  getSelectedDataCount(): number {
    return this.selectedData.size;
  }

  isEditEnabledData(): boolean {
    return this.selectedData.size === 1;
  }

  isDeleteEnabledData(): boolean {
    return this.selectedData.size > 0;
  }

  onAnalyticsSectorSelect(sector: string) {
    this.selectedAnalyticsSector = sector;
  }

  // Placeholder for future AI assistance integration
  onAskAi(): void {
    // Integrate Ask AI workflow here (e.g., open modal)
  }

  // Navigate to main analytics dashboard route
  goToAnalytics(): void {
    this.router.navigateByUrl('/analytics');
  }

  openUploadForm(formType: 'practice' | 'policy' | 'data') {
    this.currentFormType = formType;
    this.showUploadForm = true;
  }

  closeUploadForm() {
    this.showUploadForm = false;
    this.editData = null;
  }

  setActiveTab(i: number): void {
    this.activeTab = i;
    this.filterSidebar.clearAllFilters();
  }

  onFormSubmitted(formData: any) {
    // Handle form submission based on formType
    switch (this.currentFormType) {
      case 'practice':
        break;
      case 'policy':
        break;
      case 'data':
        break;
    }
  }

  onDataUploaded(payload: any): void {
    // Prefer server response if it contains the updated catalog.
    const response = payload?.response;

    const normalizeItem = (r: any) => {
      const fallbackId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      const id = String(r?.documentId ?? r?.id ?? r?.dataId ?? fallbackId);
      const title = String(r?.title ?? r?.name ?? payload?.name ?? '');
      const description = String(r?.description ?? payload?.description ?? '');

      const rawTags = r?.tags ?? r?.sectors ?? payload?.sectors;
      const tags: string[] = Array.isArray(rawTags)
        ? rawTags.map((t: any) => String(t)).filter(Boolean)
        : (rawTags ? [String(rawTags)] : []);

      return {
        id,
        title,
        description,
        tags,
        owner: String(r?.owner ?? r?.dataOwner ?? 'Admin'),
        dataType: String(r?.dataType ?? r?.type ?? ''),
        frequency: String(r?.frequency ?? ''),
        granularity: String(r?.granularity ?? ''),
        link: String(r?.link ?? r?.url ?? '')
      };
    };

    let nextCatalog: Array<{ id: string; title: string; description: string; tags: string[]; owner: string; dataType: string; frequency: string; granularity: string; link: string }> = [];

    if (Array.isArray(response)) {
      nextCatalog = response.map(normalizeItem);
    } else if (Array.isArray(response?.data)) {
      nextCatalog = response.data.map(normalizeItem);
    } else if (response && typeof response === 'object' && (response.documentId || response.id || response.dataId)) {
      // Single inserted record returned
      nextCatalog = [normalizeItem(response), ...this.dataCatalog];
    } else {
      // Fallback: create a local item from submitted form values
      nextCatalog = [normalizeItem({}), ...this.dataCatalog];
    }

    this.dataCatalog = nextCatalog;
    this.selectedData.clear();
    this.searchDataCatalog(this.dataSearchQuery);
  }

  onEditPolicy(): void {
    if (this.selectedPolicies.size === 1) {
      const policyName = Array.from(this.selectedPolicies)[0];
      // Open edit form or modal
    }
  }

  onDeletePolicy(): void {
    if (this.selectedPolicies.size > 0) {
      // Show confirmation and delete
    }
  }

  onEditData(item?: any): void {
    // If called from card, item is provided; if from bulk, use selectedData
    if (item) {
      this.editData = item;
      this.currentFormType = 'data';
      this.showUploadForm = true;
    } else if (this.selectedData && this.selectedData.size === 1) {
      const dataId = Array.from(this.selectedData)[0];
      const found = this.dataCatalog.find((d: any) => d.id === dataId);
      if (found) {
        this.editData = found;
        this.currentFormType = 'data';
        this.showUploadForm = true;
      }
    }
  }

  onDeleteData(): void {
    if (this.selectedData.size > 0) {
    }
  }

  onClearFilters(): void {
    this.lastBestPracticesFilterPayload = null;
    this.lastPolicyPayload = null;
    this.lastDataPayload = null;
    this.clearAllFilters();

    // Call the respective tab's search API to refresh data after clearing filters
    if (this.activeTab === 0) {
      // Best Practices tab
      if (typeof this.sectorService.applyBestPracticesFilters === 'function') {
        this.sectorService.applyBestPracticesFilters(null);
      }
    } else if (this.activeTab === 1) {
      // Policies tab
      if (typeof this.sectorService.applyPolicyFilters === 'function') {
        this.sectorService.applyPolicyFilters(null);
      }
    } else if (this.activeTab === 2) {
      // Data tab
      if (typeof this.sectorService.applyDataFilters === 'function') {
        this.sectorService.applyDataFilters(null);
      }
    }
  }


  onApplyFilters(filterPayload: any): void {
    if (this.activeTab === 0) {
      this.lastBestPracticesFilterPayload = filterPayload;
      this.sectorService.applyBestPracticesFilters(filterPayload);
      return;
    }
    if (this.activeTab === 1) {
      this.lastPolicyPayload = filterPayload;
      this.sectorService.applyPolicyFilters(filterPayload);
      return;
    }
    if (this.activeTab === 2) {
      this.lastDataPayload = filterPayload;
      if (typeof this.sectorService.applyDataFilters === 'function') {
        this.sectorService.applyDataFilters(filterPayload);
      }
      return;
    }
  }
    /**
     * Call data search with filter payload from sidebar
     */
    searchDataCatalogWithFilters(filterPayload: any): void {
      // For now, just filter locally using sectors
      if (filterPayload && filterPayload.sectors) {
        this.filteredDataCatalog = this.dataCatalog.filter(data =>
          filterPayload.sectors.length === 0 ||
          (Array.isArray(data.tags) && data.tags.some(tag => filterPayload.sectors.includes(tag)))
        );
      } else {
        this.filteredDataCatalog = this.dataCatalog;
      }
    }
    /**
     * Call data search API with filter payload from sidebar
     */
    searchDataWithFilters(filterPayload: any): void {
      // You may want to merge with current search query
      // For now, just call the data tab's searchData method if available
      const dataTabComponent = (this as any).dataTabComponent;
      if (dataTabComponent && typeof dataTabComponent.searchData === 'function') {
        dataTabComponent.searchData('', filterPayload);
      }
      // If using a template reference, you may need to use @ViewChild
      // Or emit an event to the data tab
    }

  onBestPracticesSearchEnter(): void {
    this.sectorService.publishBestPracticesSearch(this.bestPracticesSearchQuery);
  }

  onBestPracticesUploadClicked(): void {
    this.sectorService.triggerBestPracticesUpload();
  }

  getAllFilterValues(payload: any, key?: string): string[] {
    if (!payload) return [];
    if (key) {
      // Try plural and singular
      return (
        payload[key + 's'] || payload[key] || []
      ).filter((v: any) => typeof v === 'string');
    }
    const values: string[] = [];
    Object.values(payload).forEach(val => {
      if (Array.isArray(val)) {
        val.forEach(v => typeof v === 'string' && values.push(v));
      } else if (typeof val === 'string') {
        values.push(val);
      }
    });
    return values;
  }

  removeBestPracticeFilter(key: string, value: string): void {
    if (!this.lastBestPracticesFilterPayload) return;
    const payload = { ...this.lastBestPracticesFilterPayload };
    const arr = Array.isArray(payload[key]) ? payload[key] : (payload[key + 's'] || []);
    if (Array.isArray(arr)) {
      payload[key] = arr.filter((v: any) => v !== value);
      payload[key + 's'] = arr.filter((v: any) => v !== value);
    }
    this.lastBestPracticesFilterPayload = payload;
    // Uncheck the respective dropdown option in the sidebar
    if (this.filterSidebar && typeof this.filterSidebar.deselectBestPracticesFilterOption === 'function') {
      this.filterSidebar.deselectBestPracticesFilterOption(key, value);
    }
    this.sectorService.applyBestPracticesFilters(payload);
  }

  removePolicyFilter(key: string, value: string): void {
    if (!this.lastPolicyPayload) return;
    const payload = { ...this.lastPolicyPayload };
    // Determine the correct key (singular/plural) in the payload
    let arrKey = key;
    if (!Array.isArray(payload[key]) && Array.isArray(payload[key + 's'])) {
      arrKey = key + 's';
    }
    if (Array.isArray(payload[arrKey])) {
      payload[arrKey] = payload[arrKey].filter((v: any) => v !== value);
    }
    this.lastPolicyPayload = payload;
    // Uncheck the respective dropdown option in the sidebar (support both singular and plural)
    if (this.filterSidebar && typeof this.filterSidebar.deselectPolicyFilterOption === 'function') {
      this.filterSidebar.deselectPolicyFilterOption(arrKey, value);
    }
    this.sectorService.applyPolicyFilters(payload);
    // Clear sector card selection if sector filter is removed
    if ((key === 'sectors' || key === 'sector') && arrKey === 'sectors') {
      // Notify all active tab components to clear sector selection
      if (payload[arrKey].length === 0) {
        // Emit event or call method to clear sector selection
        this.sectorService.clearSectorSelection$.next(true);
      }
    }
  }

  removeDataFilter(key: string, value: string): void {
    if (!this.lastDataPayload) return;
    const payload = { ...this.lastDataPayload };
    // Determine the correct key (singular/plural) in the payload
    let arrKey = key;
    if (!Array.isArray(payload[key]) && Array.isArray(payload[key + 's'])) {
      arrKey = key + 's';
    }
    if (Array.isArray(payload[arrKey])) {
      payload[arrKey] = payload[arrKey].filter((v: any) => v !== value);
    }
    this.lastDataPayload = payload;
    // Uncheck the respective dropdown option in the sidebar (support both singular and plural)
    if (this.filterSidebar && typeof this.filterSidebar.deselectDataFilterOption === 'function') {
      this.filterSidebar.deselectDataFilterOption(arrKey, value);
    }
    this.sectorService.applyDataFilters(payload);
  }

      /**
     * Public method to apply best practices filters from parent components
     */
    public applyBestPracticesFilters(payload: any): void {
      this.lastBestPracticesFilterPayload = payload;
      this.sectorService.applyBestPracticesFilters(payload);
    }

    /**
     * Public method to apply policy filters from parent components
     */
    public applyPolicyFilters(payload: any): void {
      this.lastPolicyPayload = payload;
      this.sectorService.applyPolicyFilters(payload);
    }


      private bestPracticesSearchSubject = new Subject<void>();
      private policiesSearchSubject = new Subject<void>();
  onPoliciesSearchEnterDebounced(): void {
    this.policiesSearchSubject.next();
  }



  onBestPracticesSearchDebounced(): void {
    this.bestPracticesSearchSubject.next();
  }

}