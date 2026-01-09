import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

/* PrimeNG v20 Components */
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { SectorService, BestPractice } from '../../services/sector.service';
import { FILTER_OPTIONS } from '../filter-sidebar/filter-options.constants';

interface FormData {
  documentId?: string;
  name: string;
  image: File | null;
  file: File | null;
  levelOfImplementation: string;
  countries: string;
  state: string;
  district: string;
  sectors: string;
  subSectors: string;
  crossCuttingThemes: string;
  sdg: string[];
  description: string;
  isPrivate: boolean;
  scope?: string;
  policyLabel?: string;
  year?: number;
  ministry?: string;
  department?: string;
  youtubeUrl?: string;
}

interface SdgGoalApiItem {
  code: string;
  title: string;
  description?: string;
  uri?: string;
}

const SDG_SHORT_TITLES: Record<string, string> = {
  '1': 'No Poverty',
  '2': 'Zero Hunger',
  '3': 'Good Health and Well-being',
  '4': 'Quality Education',
  '5': 'Gender Equality',
  '6': 'Clean Water and Sanitation',
  '7': 'Affordable and Clean Energy',
  '8': 'Decent Work and Economic Growth',
  '9': 'Industry, Innovation and Infrastructure',
  '10': 'Reduced Inequalities',
  '11': 'Sustainable Cities and Communities',
  '12': 'Responsible Consumption and Production',
  '13': 'Climate Action',
  '14': 'Life Below Water',
  '15': 'Life on Land',
  '16': 'Peace, Justice and Strong Institutions',
  '17': 'Partnerships for the Goals'
};

interface PolicyFormData {
  documentId?: string;
  name: string;
  policyLabel: string;
  scope: string;
  country: string;
  state: string;
  department: string;
  sectors: string;
  year: string;
  description: string;
  image: File | null;
  file: File | null;
  policyBrief: File | null;
}

interface DataUploadFormData {
  documentId?: string;
  name: string;
  sectors: string;
  description: string;
  file: File | null;
}

@Component({
  selector: 'app-common-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    // PrimeNG v20 Modules
    ButtonModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
    MultiSelectModule,
    ToastModule,
    TooltipModule
  ],
  templateUrl: './common-form.component.html',
  styleUrl: './common-form.component.scss',
  providers: [MessageService]
})
export class CommonFormComponent implements OnInit, OnChanges {
    private validatePolicyForm(): boolean {
      this.validationErrors.clear();

      const isEditMode = !!(this.editData?.documentId || this.policyFormData.documentId);
      const hasExistingImage = !!this.editData?.imageUrl;
      const hasExistingFile = !!this.editData?.fileUrl;

      // Validate Policy Name
      if (!this.policyFormData.name) {
        this.validationErrors.set('policyName', 'Policy Name is required');
      }
      // Validate Policy Label
      if (!this.policyFormData.policyLabel) {
        this.validationErrors.set('policyLabel', 'Type is required');
      }
      // Validate Scope
      if (!this.policyFormData.scope) {
        this.validationErrors.set('scope', 'Scope is required');
      }
      // Validate Country (should always be India for State/National, but check for International)
      if (this.policyFormData.scope === 'International' && !this.policyFormData.country) {
        this.validationErrors.set('country', 'Country is required for International scope');
      }
      // Validate State (only if enabled)
      if (this.policyFormData.scope === 'State' && !this.policyFormData.state) {
        this.validationErrors.set('state', 'State is required for State scope');
      }
      // Validate Department
      if (!this.policyFormData.department) {
        this.validationErrors.set('department', 'Department is required');
      }
      // Validate Sectors
      if (!this.policyFormData.sectors) {
        this.validationErrors.set('sectors', 'Sector is required');
      }
      // Validate Year
      if (!this.policyFormData.year) {
        this.validationErrors.set('year', 'Year is required');
      }
      // Validate Description
      if (!this.policyFormData.description) {
        this.validationErrors.set('description', 'Description is required');
      }
      // Validate Image
      if (!this.policyFormData.image && !(isEditMode && hasExistingImage)) {
        this.validationErrors.set('image', 'Image upload is required');
      }
      // Validate File
      if (!this.policyFormData.file && !(isEditMode && hasExistingFile)) {
        this.validationErrors.set('file', 'File upload is required');
      }

      // Show error messages if validation fails
      if (this.validationErrors.size > 0) {
        this.validationErrors.forEach((message, field) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Validation Error',
            detail: message
          });
        });
        return false;
      }
      return true;
    }
  stateError: string = '';
 
  @Input() editData?: any;
  @Input() pageSelected: 'Best Practice' | 'policy' | 'data' = 'Best Practice';
  @Output() formSubmitted = new EventEmitter<any>();
  @Output() formClosed = new EventEmitter<void>();

  formData: FormData = {
    name: '',
    image: null,
    file: null,
    levelOfImplementation: 'domestic',
    countries: '',
    state: '',
    district: '',
    sectors: '',
    subSectors: '',
    crossCuttingThemes: '',
    sdg: [],
    description: '',
    isPrivate: false,
    scope: 'national',
    year: new Date().getFullYear(),
    youtubeUrl: ''
  };

  policyFormData: PolicyFormData = {
    name: '',
    policyLabel: '',
    scope: '',
    country: '',
    state: '',
    department: '',
    sectors: '',
    year: `${new Date().getFullYear()} - ${new Date().getFullYear() + 1}`,
    description: '',
    image: null,
    file: null,
    policyBrief: null
  };

  dataFormData: DataUploadFormData = {
    name: '',
    sectors: '',
    description: '',
    file: null
  };

  // Dropdown options - Using centralized FILTER_OPTIONS
  implementationLevels: Array<{ label: string; value: string }> = [];
  countries: Array<{ label: string; value: string }> = [];
  states: Array<{ label: string; value: string }> = [];
  districts: Array<{ label: string; value: string }> = [];
  sectors: Array<{ label: string; value: string }> = [];
  subSectors: Array<{ label: string; value: string }> = [];
  themes: Array<{ label: string; value: string }> = [];
  sdgGoalOptions: Array<{ label: string; value: string }> = [];
  contentTypes: Array<{ label: string; value: string }> = [];
  yearOptions: Array<{ label: string; value: string }> = [];
  ministryOptions: Array<{ label: string; value: string }> = [
    { label: 'Ministry of Agriculture & Farmers Welfare', value: 'agriculture' },
    { label: 'Ministry of Education', value: 'education' },
    { label: 'Ministry of Health & Family Welfare', value: 'health' },
    { label: 'Ministry of Industry & Commerce', value: 'industry' },
    { label: 'Ministry of Urban Development', value: 'urban' },
    { label: 'Ministry of Finance', value: 'finance' },
    { label: 'Ministry of Rural Development', value: 'rural' },
    { label: 'Ministry of Information Technology', value: 'it' },
    { label: 'Ministry of Water Resources', value: 'water' },
    { label: 'Ministry of Environment & Forests', value: 'environment' },
    { label: 'Ministry of Transport', value: 'transport' },
    { label: 'Ministry of Social Justice & Empowerment', value: 'social_justice' }
  ];
  departmentOptions: Array<{ label: string; value: string }> = [
    { label: 'Adi Dravidar and Tribal Welfare Department abd Tribal Welfare Department Tribal Welfare Department', value: 'Adi Dravidar and Tribal Welfare Department' },
    { label: 'Agriculture – Farmers Welfare Department', value: 'Agriculture – Farmers Welfare Department' },
    { label: 'Animal Husbandry, Dairying, Fisheries and Fishermen Welfare Department', value: 'Animal Husbandry, Dairying, Fisheries and Fishermen Welfare Department' },
    { label: 'BC, MBC & Minorities Welfare Department', value: 'BC, MBC & Minorities Welfare Department' },
    { label: 'Commercial Taxes and Registration Department', value: 'Commercial Taxes and Registration Department' },
    { label: 'Co-operation, Food and Consumer Protection Department', value: 'Co-operation, Food and Consumer Protection Department' },
    { label: 'Energy Department', value: 'Energy Department' },
    { label: 'Environment, Climate Change and Forests Department', value: 'Environment, Climate Change and Forests Department' },
    { label: 'Finance Department', value: 'Finance Department' },
    { label: 'Handlooms, Handicrafts, Textiles and Khadi Department', value: 'Handlooms, Handicrafts, Textiles and Khadi Department' },
    { label: 'Health and Family Welfare Department', value: 'Health and Family Welfare Department' },
    { label: 'Higher Education Department', value: 'Higher Education Department' },
    { label: 'Highways and Minor Ports Department', value: 'Highways and Minor Ports Department' },
    { label: 'Home, Prohibition and Excise Department', value: 'Home, Prohibition and Excise Department' },
    { label: 'Housing and Urban Development Department', value: 'Housing and Urban Development Department' },
    { label: 'Human Resources Management Department', value: 'Human Resources Management Department' },
    { label: 'Industries, Investment Promotion & Commerce Department', value: 'Industries, Investment Promotion & Commerce Department' },
    { label: 'Information Technology and Digital Services Department', value: 'Information Technology and Digital Services Department' },
    { label: 'Labour Welfare and Skill Development Department', value: 'Labour Welfare and Skill Development Department' },
    { label: 'Law Department', value: 'Law Department' },
    { label: 'Legislative Assembly Department', value: 'Legislative Assembly Department' },
    { label: 'Micro, Small and Medium Enterprises Department', value: 'Micro, Small and Medium Enterprises Department' },
    { label: 'Mudalvarin Mugavari Department', value: 'Mudalvarin Mugavari Department' },
    { label: 'Municipal Administration and Water Supply Department', value: 'Municipal Administration and Water Supply Department' },
    { label: 'Natural Resources Department', value: 'Natural Resources Department' },
    { label: 'Planning, Development and Special Initiatives Department', value: 'Planning, Development and Special Initiatives Department' },
    { label: 'Public Department', value: 'Public Department' },
    { label: 'Public (Elections) Department', value: 'Public (Elections) Department' },
    { label: 'Public Works Department', value: 'Public Works Department' },
    { label: 'Revenue and Disaster Management Department', value: 'Revenue and Disaster Management Department' },
    { label: 'Rural Development and Panchayat Raj Department', value: 'Rural Development and Panchayat Raj Department' },
    { label: 'School Education Department', value: 'School Education Department' },
    { label: 'Social Reforms Department', value: 'Social Reforms Department' },
    { label: 'Social Welfare and Women Empowerment Department', value: 'Social Welfare and Women Empowerment Department' },
    { label: 'Special Programme Implementation Department', value: 'Special Programme Implementation Department' },
    { label: 'Tamil Development and Information Department', value: 'Tamil Development and Information Department' },
    { label: 'Tourism, Culture and Religious Endowments Department', value: 'Tourism, Culture and Religious Endowments Department' },
    { label: 'Transport Department', value: 'Transport Department' },
    { label: 'Water Resources Department', value: 'Water Resources Department' },
    { label: 'Welfare of Differently Abled Persons Department', value: 'Welfare of Differently Abled Persons Department' },
    { label: 'Youth Welfare and Sports Development Department', value: 'Youth Welfare and Sports Development Department' }
  ];
  private subSectorsMap: any = {};

  imagePreview: string | null = null;
  uploadedFileName: string | null = null;
  uploadedPolicyBriefFileName: string | null = null;
  uploadedDataFileName: string | null = null;
  isCrossCuttingSector: boolean = false;
  imageInputRef: any; // Reference to image input element
  
  // Form validation tracking
  validationErrors: Map<string, string> = new Map();

  constructor(private messageService: MessageService, private sectorService: SectorService, private cdr: ChangeDetectorRef, private http: HttpClient) {}

  ngOnInit(): void {
    // Initialize dropdown options from centralized FILTER_OPTIONS
    this.initializeFilterOptions();
    
    // Generate year options from 1980 to current year
    this.generateYearOptions();
    
    // Fetch countries from REST Countries API
    this.fetchCountries();

    // Ensure country is set to India if scope is State
    this.handleScopeCountryDefaults();

    // Fetch SDG goal list from UN Stats API
    this.fetchSdgGoals();
    
    // If editData is provided, populate the form with existing data
    if (this.editData) {
      this.populateFormWithEditData();
    }
  }

    /**
   * Validates if the given URL is a valid YouTube link.
   */
  isValidYoutubeUrl(url: string): boolean {
    if (!url) return true; // Allow empty (optional field)
    // Accepts youtube.com/watch?v=, youtu.be/, with or without protocol
    const pattern = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}([&?].*)?$/;
    return pattern.test(url.trim());
  }
  
  /**
   * Initialize all dropdown options from centralized FILTER_OPTIONS
   */
  initializeFilterOptions(): void {
    // Implementation Levels - already in correct format with label/value
    this.implementationLevels = Array.isArray(FILTER_OPTIONS.implementation) ? FILTER_OPTIONS.implementation : [];

    // States - Extract name and create label/value pairs
    this.states = Array.isArray(FILTER_OPTIONS.states)
      ? FILTER_OPTIONS.states.map(state => ({
          label: state.name,
          value: state.name
        }))
      : [];

    // Districts - already in correct format with label/value
    this.districts = Array.isArray(FILTER_OPTIONS.districts) ? FILTER_OPTIONS.districts : [];

    // Sectors - already in correct format with label/value
    this.sectors = Array.isArray(FILTER_OPTIONS.sectors) ? FILTER_OPTIONS.sectors : [];

    // Sub-Sectors mapping
    this.subSectorsMap = FILTER_OPTIONS.subSectors || {};
    this.subSectors = Array.isArray(this.subSectors) ? this.subSectors : [];

    // Themes - already in correct format with label/value
    this.themes = Array.isArray(FILTER_OPTIONS.themes) ? FILTER_OPTIONS.themes : [];

    // Content Types - already in correct format with label/value
    this.contentTypes = Array.isArray(FILTER_OPTIONS.contentType) ? FILTER_OPTIONS.contentType : [];
  }

  handleScopeCountryDefaults(): void {
    if (this.policyFormData.scope === 'State') {
      this.policyFormData.country = 'India';
    }
    if (this.policyFormData.scope === 'National') {
      this.policyFormData.country = 'India';
    }
  }

  onPolicyScopeChange(): void {
    if (this.policyFormData.scope === 'State' || this.policyFormData.scope === 'National') {
      this.policyFormData.country = 'India';
    } 
  }

  /**
   * Fetch countries from Countries Now API
   */
  private static countriesCache: Array<{ label: string; value: string }> | null = null;
  private static countriesRequest: Promise<any> | null = null;

  fetchCountries(): void {
    // If already cached, use it
    if (CommonFormComponent.countriesCache) {
      this.countries = CommonFormComponent.countriesCache;
      this.formData.countries = 'India';
      return;
    }

    // If a request is in progress, wait for it
    if (CommonFormComponent.countriesRequest) {
      CommonFormComponent.countriesRequest.then((countries) => {
        this.countries = countries;
        this.formData.countries = 'India';
      }).catch(() => {
        this.countries = [];
      });
      return;
    }

    // Otherwise, fetch and cache
    const req = firstValueFrom(this.http.get<{ data: any[] }>('https://countriesnow.space/api/v0.1/countries'));
    CommonFormComponent.countriesRequest = req;
    req.then((response) => {
      if (!response || !response.data) {
        CommonFormComponent.countriesCache = [];
        this.countries = [];
        return;
      }
      const countries = (response.data)
        .map(country => ({
          label: country.country || '',
          value: country.country || ''
        }))
        .filter(item => item.label && item.value)
        .sort((a, b) => a.label.localeCompare(b.label));
      CommonFormComponent.countriesCache = countries;
      this.countries = countries;
      this.formData.countries = 'India';
    }).catch((error) => {
      console.error('Error fetching countries:', error);
      this.countries = [];
      CommonFormComponent.countriesCache = [];
    }).finally(() => {
      CommonFormComponent.countriesRequest = null;
    });
  }

  /**
   * Fetch SDG goals from UN Stats API and map to PrimeNG MultiSelect options.
   * Tries direct URL first, then falls back to dev proxy (if CORS blocks).
   */
  fetchSdgGoals(): void {
    const directUrl = 'https://unstats.un.org/SDGAPI/v1/sdg/Goal/List';
    const proxyUrl = '/sdgapi/SDGAPI/v1/sdg/Goal/List';

    const mapToOptions = (items: SdgGoalApiItem[]) => {
      this.sdgGoalOptions = (items || [])
        .filter((g) => !!g?.code && !!g?.title)
        .map((g) => ({
          label: `Goal ${g.code}: ${SDG_SHORT_TITLES[String(g.code)] ?? g.title}`,
          value: String(g.code)
        }))
        .sort((a, b) => {
          const aNum = Number(a.value);
          const bNum = Number(b.value);
          if (Number.isFinite(aNum) && Number.isFinite(bNum)) {
            return aNum - bNum;
          }
          return a.label.localeCompare(b.label);
        });

      // Ensure the multiselect re-renders selected items after options arrive.
      this.cdr.markForCheck();
    };

    this.http.get<SdgGoalApiItem[]>(directUrl).subscribe({
      next: (items) => mapToOptions(items),
      error: (err) => {
        console.error('Error fetching SDG goals (direct):', err);
        this.http.get<SdgGoalApiItem[]>(proxyUrl).subscribe({
          next: (items) => mapToOptions(items),
          error: (proxyErr) => {
            console.error('Error fetching SDG goals (proxy):', proxyErr);
            this.sdgGoalOptions = [];
          }
        });
      }
    });
  }

  /**
   * Generate year options from 1980 to current year with year range format (e.g., 2024 - 2025)
   */
  generateYearOptions(): void {
    const currentYear = new Date().getFullYear();
    const startYear = 1980;
    this.yearOptions = [];
    
    // Generate years in descending order (current year first) with range format
    for (let year = currentYear; year >= startYear; year--) {
      const yearRange = `${year} - ${year + 1}`;
      this.yearOptions.push({
        label: yearRange,
        value: yearRange
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editData']) {
      // Reset form when editData changes
      if (this.editData) {
        this.populateFormWithEditData();
      } else {
        this.resetForm();
      }
    }
    // Ensure country is set to India if scope is State
    this.handleScopeCountryDefaults();
  }

  isSubmitDisabled(): boolean {
    // Check if countries dropdown is enabled (when level of implementation is 'international')
    const isCountriesEnabled = this.formData.levelOfImplementation === 'international';
    
    // Check if state dropdown is enabled (when level of implementation is 'domestic')
    const isStateEnabled = this.formData.levelOfImplementation === 'domestic';
    
    // Check if district dropdown is enabled (when state is 'Tamil Nadu' and not international)
    const isDistrictEnabled = this.formData.state === 'Tamil Nadu' && this.formData.levelOfImplementation !== 'international';
    
    const isEditMode = !!(this.editData?.documentId || this.formData.documentId);
    const hasExistingImage = !!this.editData?.imageUrl;
    const hasExistingFile = !!this.editData?.fileUrl;

    return (
      !this.formData.name ||
      !this.formData.levelOfImplementation ||
      (isCountriesEnabled && !this.formData.countries) || // Countries mandatory only when enabled (international)
      (isStateEnabled && !this.formData.state) || // State mandatory only when enabled (domestic)
      (isDistrictEnabled && !this.formData.district) || // District mandatory only when enabled
      !this.formData.sectors ||
      (this.formData.sectors && !this.formData.subSectors) || // Sub-Sectors mandatory when sector is selected
      !this.formData.crossCuttingThemes ||
      !this.formData.sdg || this.formData.sdg.length === 0 || // SDG mandatory
      !this.formData.description ||
      (!this.formData.image && !(isEditMode && hasExistingImage)) ||
      (!this.formData.file && !(isEditMode && hasExistingFile))
    );
  }

  populateFormWithEditData(): void {
    if (this.editData) {
      if (this.pageSelected === 'policy') {
        const d: any = this.editData as any;
        this.policyFormData.documentId = d.documentId;
        this.policyFormData.name = d.name || '';
        this.policyFormData.policyLabel = d.policyLabel || '';
        this.policyFormData.department = d.department || '';
        this.policyFormData.sectors = d.sectors || '';
        this.policyFormData.state = d.state || '';
        this.policyFormData.scope = d.scope || '';
        this.policyFormData.country = d.country || '';
        const yearValue = d.year as any;
        if (typeof yearValue === 'string' && yearValue.includes('-')) {
          this.policyFormData.year = yearValue.trim();
        } else {
          const normalizedYear = typeof yearValue === 'number' ? yearValue : Number(yearValue);
          const yearNumber = Number.isFinite(normalizedYear) ? normalizedYear : new Date().getFullYear();
          this.policyFormData.year = `${yearNumber} - ${yearNumber + 1}`;
        }
        this.policyFormData.description = d.description || '';
        if (d.imageUrl) {
          this.imagePreview = d.imageUrl;
        }
        if (d.fileUrl) {
          this.uploadedFileName = String(d.fileUrl).split('/').pop() || 'document';
        }
        const policyBriefUrl =
          d.policyBriefUrl ??
          d.policyBriefURL ??
          d.policyBriefFileUrl ??
          d.briefUrl ??
          d.policyBrief;
        if (typeof policyBriefUrl === 'string' && policyBriefUrl.trim()) {
          this.uploadedPolicyBriefFileName = policyBriefUrl.split('/').pop() || 'policy-brief.pdf';
        }
        this.cdr.markForCheck();
        return;
      }
      if (this.pageSelected === 'data') {
        const d: any = this.editData as any;
        this.dataFormData.documentId = d.documentId || '';
        this.dataFormData.name = d.name || '';
        // Sectors: support string or array, and match to available options
        let sectorValue = '';
        if (Array.isArray(d.sectors)) {
          sectorValue = d.sectors.length > 0 ? String(d.sectors[0]) : '';
        } else if (typeof d.sectors === 'string') {
          sectorValue = d.sectors;
        }
        // Try to match sector value to available options (by value or label)
        if (sectorValue && Array.isArray(this.safeSectors)) {
          const found = this.safeSectors.find(
            (opt: any) => opt.value === sectorValue || opt.label === sectorValue
          );
          this.dataFormData.sectors = found ? found.value : sectorValue;
        } else {
          this.dataFormData.sectors = sectorValue;
        }
        this.dataFormData.description = d.description || '';
        // File name for display (not the file object)
        if (d.fileUrl) {
          this.uploadedDataFileName = String(d.fileUrl).split('/').pop() || 'data-file';
        }
        this.cdr.markForCheck();
        return;
      }

      this.formData.name = this.editData.name || '';
      this.formData.levelOfImplementation = this.editData.levelOfImplementation || '';
      this.formData.countries = (this.editData.countries === 'IN' ? 'India' : (this.editData.countries || 'India'));
      this.formData.state = (this.editData.state === 'TN' ? 'Tamil Nadu' : (this.editData.state || ''));
      this.formData.district = this.editData.district || '';

      const sectorsValue = this.editData.sectors as unknown;
      if (Array.isArray(sectorsValue)) {
        this.formData.sectors = sectorsValue.length > 0 ? String(sectorsValue[0]) : '';
      } else if (typeof sectorsValue === 'string') {
        this.formData.sectors = sectorsValue;
      } else {
        this.formData.sectors = '';
      }

      const subSectorsValue = this.editData.subSectors as unknown;
      if (Array.isArray(subSectorsValue)) {
        this.formData.subSectors = subSectorsValue.length > 0 ? String(subSectorsValue[0]) : '';
      } else if (typeof subSectorsValue === 'string') {
        this.formData.subSectors = subSectorsValue;
      } else {
        this.formData.subSectors = '';
      }

      this.formData.crossCuttingThemes = this.editData.crossCuttingThemes || '';
      this.formData.description = this.editData.description || '';
      this.formData.isPrivate = this.editData.private || false;
      // Add youtubeUrl for best practice
      this.formData.youtubeUrl = this.editData.youtubeUrl || '';

      const sdgValue = (this.editData as any)?.sdg ?? (this.editData as any)?.sdgGoals ?? (this.editData as any)?.sdgs;
      const normalizedSdgGoals: string[] = [];

      const pushCode = (value: any) => {
        if (value === null || value === undefined) {
          return;
        }
        const str = String(value).trim();
        if (!str) {
          return;
        }
        normalizedSdgGoals.push(str);
      };

      if (Array.isArray(sdgValue)) {
        for (const item of sdgValue) {
          if (item && typeof item === 'object') {
            pushCode((item as any).code ?? (item as any).value ?? (item as any).id);
          } else {
            pushCode(item);
          }
        }
      } else if (typeof sdgValue === 'string') {
        const raw = sdgValue.trim();

        // Support JSON string payloads like "['1','2']" or "[{code:'1'}]".
        if ((raw.startsWith('[') && raw.endsWith(']')) || (raw.startsWith('{') && raw.endsWith('}'))) {
          try {
            const parsed: any = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              for (const item of parsed) {
                if (item && typeof item === 'object') {
                  pushCode(item.code ?? item.value ?? item.id);
                } else {
                  pushCode(item);
                }
              }
            } else if (parsed && typeof parsed === 'object') {
              const arr = parsed.sdg ?? parsed.sdgGoals ?? parsed.sdgs;
              if (Array.isArray(arr)) {
                for (const item of arr) {
                  if (item && typeof item === 'object') {
                    pushCode(item.code ?? item.value ?? item.id);
                  } else {
                    pushCode(item);
                  }
                }
              }
            }
          } catch {
            // Fall back to comma parsing below.
          }
        }

        if (normalizedSdgGoals.length === 0) {
          for (const part of raw.split(',')) {
            pushCode(part);
          }
        }
      } else if (sdgValue && typeof sdgValue === 'object') {
        const arr = (sdgValue as any).sdg ?? (sdgValue as any).sdgGoals ?? (sdgValue as any).sdgs;
        if (Array.isArray(arr)) {
          for (const item of arr) {
            if (item && typeof item === 'object') {
              pushCode((item as any).code ?? (item as any).value ?? (item as any).id);
            } else {
              pushCode(item);
            }
          }
        } else {
          pushCode((sdgValue as any).code ?? (sdgValue as any).value ?? (sdgValue as any).id);
        }
      }

      this.formData.sdg = Array.from(new Set(normalizedSdgGoals));  

      if(this.editData.documentId )
      {
     this.formData.documentId = this.editData.documentId;
      }
      // Update sub-sectors dropdown based on selected sector
      if (this.formData.sectors) {
        this.onSectorsChange();
      }

      // Load image preview if available
      if (this.editData.imageUrl) {
        this.imagePreview = this.editData.imageUrl;
      }

      // Set file name if available
      if (this.editData.fileUrl) {
        this.uploadedFileName = this.editData.fileUrl.split('/').pop() || 'document';
      }

      // Trigger change detection to update the form display
      this.cdr.markForCheck();
    }
  }

  // ========= IMAGE SELECT ========= //
  onImageSelect(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Check if an image is already attached
      const existingImage = this.pageSelected === 'policy' ? this.policyFormData.image : this.formData.image;
      if (existingImage) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Image Already Attached',
          detail: 'Only one image can be attached at a time. Please remove the current image before attaching a new one.'
        });
        event.target.value = ''; // Clear the input
        return;
      }
      
      // Validate file size: 10 MB = 10485760 bytes
      const maxFileSize = 10 * 1024 * 1024; // 10 MB
      
      if (file.size > maxFileSize) {
        this.messageService.add({
          severity: 'error',
          summary: 'File Too Large',
          detail: `Image size exceeds 10 MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)} MB`
        });
        event.target.value = ''; // Clear the input
        return;
      }
      
      if (this.pageSelected === 'policy') {
        this.policyFormData.image = file;
      } else {
        this.formData.image = file;
      }
      const reader = new FileReader();
      reader.onload = (e: any) => (this.imagePreview = e.target.result);
      reader.readAsDataURL(file);
    }
  }

  // ========= FILE SELECT ========= //
  onFileSelect(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Allowed file types - PDF only
      const allowedTypes = ['application/pdf'];
      const allowedExtensions = ['.pdf'];
      
      // Check file type
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        this.messageService.add({
          severity: 'error',
          summary: 'Invalid File Type',
          detail: 'Only PDF files are allowed.'
        });
        event.target.value = ''; // Clear the input
        return;
      }
      
      // Check file size: 50 MB = 52428800 bytes
      const maxFileSize = 50 * 1024 * 1024; // 50 MB
      if (file.size > maxFileSize) {
        this.messageService.add({
          severity: 'error',
          summary: 'File Too Large',
          detail: `File size exceeds 50 MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)} MB`
        });
        event.target.value = ''; // Clear the input
        return;
      }
      
      if (this.pageSelected === 'policy') {
        this.policyFormData.file = file;
      } else {
        this.formData.file = file;
      }
      this.uploadedFileName = file.name;
    }
  }

  onDataFileSelect(event: any): void {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    const allowedTypes = [
      'text/csv',
      'application/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    const allowedExtensions = ['.csv', '.xls', '.xlsx'];

    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
      this.messageService.add({
        severity: 'error',
        summary: 'Invalid File Type',
        detail: 'Only CSV and Excel files (CSV, XLS, XLSX) are allowed.'
      });
      event.target.value = '';
      return;
    }

    const maxFileSize = 50 * 1024 * 1024; // 50 MB
    if (file.size > maxFileSize) {
      this.messageService.add({
        severity: 'error',
        summary: 'File Too Large',
        detail: `File size exceeds 50 MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)} MB`
      });
      event.target.value = '';
      return;
    }

    this.dataFormData.file = file;
    this.uploadedDataFileName = file.name;
    this.cdr.markForCheck();
  }

  removeImage(): void {
    if (this.pageSelected === 'policy') {
      this.policyFormData.image = null;
    } else {
      this.formData.image = null;
    }
    this.imagePreview = null;
    if (this.imageInputRef) {
      this.imageInputRef.value = '';
    }
    this.cdr.markForCheck();
  }

  removeFile(): void {
    if (this.pageSelected === 'policy') {
      this.policyFormData.file = null;
    } else {
      this.formData.file = null;
    }
    this.uploadedFileName = null;
    this.cdr.markForCheck();
  }

  removeDataFile(): void {
    this.dataFormData.file = null;
    this.uploadedDataFileName = null;
    this.cdr.markForCheck();
  }

  onPolicyBriefSelect(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Policy Brief should be PDF only
      const allowedTypes = ['application/pdf'];
      const allowedExtensions = ['.pdf'];
      
      // Check file type
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        this.messageService.add({
          severity: 'error',
          summary: 'Invalid File Type',
          detail: 'Policy Brief must be a PDF file.'
        });
        event.target.value = ''; // Clear the input
        return;
      }
      
      // Check file size: 50 MB = 52428800 bytes
      const maxFileSize = 50 * 1024 * 1024; // 50 MB
      if (file.size > maxFileSize) {
        this.messageService.add({
          severity: 'error',
          summary: 'File Too Large',
          detail: `File size exceeds 50 MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)} MB`
        });
        event.target.value = ''; // Clear the input
        return;
      }
      
      this.policyFormData.policyBrief = file;
      this.uploadedPolicyBriefFileName = file.name;
    }
  }

  removePolicyBrief(): void {
    this.policyFormData.policyBrief = null;
    this.uploadedPolicyBriefFileName = null;
    this.cdr.markForCheck();
  }

  // ========= SECTOR CHANGE ========= //
  onSectorsChange(): void {
    // Update available sub-sectors based on selected sector
    if (this.formData.sectors && this.subSectorsMap[this.formData.sectors]) {
      this.subSectors = this.subSectorsMap[this.formData.sectors];
    } else {
      this.subSectors = [];
      this.formData.subSectors = '';
    }
    
    this.cdr.markForCheck();
  }

  // ========= LEVEL OF IMPLEMENTATION CHANGE ========= //
  onLevelOfImplementationChange(): void {
    if (this.formData.levelOfImplementation?.toLowerCase() === 'international') {
      // Clear state and district when International is selected
      this.formData.state = '';
      this.formData.district = '';
    } else if (this.formData.levelOfImplementation?.toLowerCase() === 'domestic') {
      // Set India as selected and clear state/district when Domestic is selected
      this.formData.countries = 'India';
      this.formData.state = '';
      this.formData.district = '';
    }
    this.cdr.markForCheck();
  }

  // ========= FORM SUBMIT ========= //
  validateForm(): boolean {
    this.validationErrors.clear();

    const isEditMode = !!(this.editData?.documentId || this.formData.documentId);
    const hasExistingImage = !!this.editData?.imageUrl;
    const hasExistingFile = !!this.editData?.fileUrl;
    
    // Check if countries dropdown is enabled (when level of implementation is 'international')
    const isCountriesEnabled = this.formData.levelOfImplementation?.toLowerCase() === 'international';
    
    // Check if state dropdown is enabled (when level of implementation is 'domestic')
    const isStateEnabled = this.formData.levelOfImplementation?.toLowerCase() === 'domestic';
    
    // Check if district dropdown is enabled (when state is 'Tamil Nadu' and not international)
    const isDistrictEnabled = this.formData.state === 'Tamil Nadu' && this.formData.levelOfImplementation?.toLowerCase() !== 'international';
    
    // Validate Name
    if (!this.formData.name) {
      this.validationErrors.set('name', 'Name is required');
    }
    
    // Validate Level of Implementation
    if (!this.formData.levelOfImplementation) {
      this.validationErrors.set('levelOfImplementation', 'Level of Implementation is required');
    }
    
    // Validate Countries (only if enabled)
    if (isCountriesEnabled && !this.formData.countries) {
      this.validationErrors.set('countries', 'Countries is required for International implementation');
    }
    
    // Validate State (only if enabled)
    if (isStateEnabled && !this.formData.state) {
      this.validationErrors.set('state', 'State is required for Domestic implementation');
    }
    
    // Validate District (only if enabled)
    if (isDistrictEnabled && !this.formData.district) {
      this.validationErrors.set('district', 'District is required');
    }
    
    // Validate Sectors
    if (!this.formData.sectors) {
      this.validationErrors.set('sectors', 'Sector is required');
    }
    
    // Validate Sub-Sectors (only if a sector is selected)
    if (this.formData.sectors && !this.formData.subSectors) {
      this.validationErrors.set('subSectors', 'Sub-Sectors is required');
    }
    
    // Validate Cross-cutting Themes
    if (!this.formData.crossCuttingThemes) {
      this.validationErrors.set('crossCuttingThemes', 'Cross-cutting Themes is required');
    }
    
    // Validate SDG
    if (!this.formData.sdg || this.formData.sdg.length === 0) {
      this.validationErrors.set('sdg', 'SDG is required');
    }
    
    // Validate Description
    if (!this.formData.description) {
      this.validationErrors.set('description', 'Description is required');
    }
    
    // Validate Image
    if (!this.formData.image && !(isEditMode && hasExistingImage)) {
      this.validationErrors.set('image', 'Image upload is required');
    }
    
    // Validate File
    if (!this.formData.file && !(isEditMode && hasExistingFile)) {
      this.validationErrors.set('file', 'File upload is required');
    }
    
    // Show error messages if validation fails
    if (this.validationErrors.size > 0) {
      this.validationErrors.forEach((message, field) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Validation Error',
          detail: message
        });
      });
      return false;
    }
    
    return true;
  }

  isSubmitting: boolean = false;

  async submitForm(): Promise<void> {
    // Validate form before submission
    if (!this.validateForm()) {
      return;
    }
    this.isSubmitting = true;
    
    // Build FormData to handle file uploads
    const formData = new FormData();
    
    // Add documentId if editing
    if (this.formData.documentId) {
      formData.append('documentId', this.formData.documentId);
    }
    
    // Add string/non-file fields
    formData.append('name', this.formData.name);
    formData.append('levelOfImplementation', this.formData.levelOfImplementation);
    formData.append('countries', this.formData.countries);
    formData.append('state', this.formData.state);
    formData.append('district', this.formData.district);
    formData.append('isPrivate', String(this.formData.isPrivate));
    
    // Add array fields as JSON strings
    formData.append('sectors', this.formData.sectors);
    formData.append('subSectors', this.formData.subSectors);
    formData.append('crossCuttingThemes',this.formData.crossCuttingThemes);
    if (Array.isArray(this.formData.sdg) && this.formData.sdg.length > 0) {
      formData.append('sdg', this.formData.sdg.join(','));
    }
    formData.append('description', this.formData.description);
    if (this.formData.youtubeUrl) {
      formData.append('youtubeUrl', this.formData.youtubeUrl);
    }
    
    // Add file fields (only if they exist)
    if (this.formData.image) {
      formData.append('image', this.formData.image);
    }
    if (this.formData.file) {
      formData.append('file', this.formData.file);
    }

    // If editing and user didn't re-upload, pass existing URLs so backend can retain attachments
    if (this.formData.documentId) {
      if (!this.formData.image && this.editData?.imageUrl) {
        formData.append('imageUrl', this.editData.imageUrl);
      }
      if (!this.formData.file && this.editData?.fileUrl) {
        formData.append('fileUrl', this.editData.fileUrl);
      }
    }

    try {
      // Direct API call - addBestPractice now returns a Promise
      const response = await this.sectorService.addBestPractice(formData,this.editData);
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Best practice added successfully!'
      });
      // Trigger refresh of best practices data in all components
      this.sectorService.refreshBestPractices();
      this.formSubmitted.emit(this.formData);
      setTimeout(() => {
        this.closeDialog();
        this.isSubmitting = false;
      }, 1500);
    } catch (error) {
      console.error('Error adding best practice:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to add best practice. Please try again.'
      });
      this.isSubmitting = false;
    }
  }

  async submitPolicyForm(): Promise<void> {
    // Validate policy form before submission
    if (!this.validatePolicyForm()) {
      return;
    }
    this.isSubmitting = true;
    this.stateError = '';
    // Build FormData to handle file uploads
    const formData = new FormData();
    
    // Add documentId if editing
    if (this.policyFormData.documentId) {
      formData.append('documentId', this.policyFormData.documentId);
    }
    
    // Add string/non-file fields
    formData.append('name', this.policyFormData.name);
    formData.append('policyLabel', this.policyFormData.policyLabel || '');
    formData.append('scope', this.policyFormData.scope);
    formData.append('country', this.policyFormData.country);
    formData.append('state', this.policyFormData.state);
    formData.append('department', this.policyFormData.department);
    formData.append('sectors', this.policyFormData.sectors);
    formData.append('year', String(this.policyFormData.year));
    formData.append('description', this.policyFormData.description);
    
    // Add file fields (only if they exist)
    if (this.policyFormData.image) {
      formData.append('image', this.policyFormData.image);
    }
    if (this.policyFormData.file) {
      formData.append('file', this.policyFormData.file);
    }
    if (this.policyFormData.policyBrief) {
      formData.append('policyBrief', this.policyFormData.policyBrief);
    }

    // Preserve existing file URLs when editing and user didn't re-upload
    if (!this.policyFormData.image && this.editData?.imageUrl) {
      formData.append('imageUrl', this.editData.imageUrl);
    }
    if (!this.policyFormData.file && this.editData?.fileUrl) {
      formData.append('fileUrl', this.editData.fileUrl);
    }

    const existingPolicyBriefUrl =
      this.editData?.policyBriefUrl ??
      this.editData?.policyBriefURL ??
      this.editData?.policyBriefFileUrl ??
      this.editData?.briefUrl ??
      this.editData?.policyBrief;

    if (!this.policyFormData.policyBrief && typeof existingPolicyBriefUrl === 'string' && existingPolicyBriefUrl.trim()) {
      formData.append('policyBriefUrl', existingPolicyBriefUrl);
    }

    try {
      // Direct API call - addPolicy now returns a Promise
      const response = await this.sectorService.addPolicy(formData, this.editData);
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Policy added successfully!'
      });
      // Trigger refresh of best practices data in all components
      this.sectorService.refreshPolicies();
      this.formSubmitted.emit(this.formData);
      setTimeout(() => {
        this.closeDialog();
        this.isSubmitting = false;
      }, 1500);
    } catch (error) {
      console.error('Error adding policy:', error);
        this.isSubmitting = false;
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to add policy. Please try again.'
      });
      this.isSubmitting = false;
    }
  }

  private validateDataForm(): boolean {
    this.validationErrors.clear();

    if (!this.dataFormData.name?.trim()) {
      this.validationErrors.set('data-name', 'Name is required');
    }

    if (!this.dataFormData.sectors?.trim()) {
      this.validationErrors.set('data-sectors', 'Sector is required');
    }

    if (!this.dataFormData.description?.trim()) {
      this.validationErrors.set('data-description', 'Description is required');
    }

    if (!this.dataFormData.file) {
      this.validationErrors.set('data-file', 'CSV/Excel upload is required');
    }

    if (this.validationErrors.size > 0) {
      this.validationErrors.forEach((message) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Validation Error',
          detail: message
        });
      });
      return false;
    }

    return true;
  }

  async submitDataForm(): Promise<void> {
    if (!this.validateDataForm()) {
      return;
    }

    const formData = new FormData();
    formData.append('name', this.dataFormData.name);
    // Keep payload format consistent with previous multi-select: JSON array of sectors
    formData.append('sectors', this.dataFormData.sectors?? '');
    formData.append('description', this.dataFormData.description);

    if (this.dataFormData.file) {
      // Use the standard 'file' field to match existing /uploadFile usage
      formData.append('file', this.dataFormData.file);
    }

    try {
      const response = await this.sectorService.uploadFile(formData);
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Data uploaded successfully!'
      });

      this.formSubmitted.emit({
        ...this.dataFormData,
        response,
        file: undefined
      });
      this.sectorService.refreshData();
      setTimeout(() => {
        this.closeDialog();
        this.isSubmitting = false;
      }, 1500);
    } catch (error) {
      console.error('Error uploading data:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to upload data. Please try again.'
      });
    }
  }

  private warn(msg: string) {
    this.messageService.add({ severity: 'warn', summary: 'Warning', detail: msg });
  }

  getWordCount(): number {
    if (!this.formData.description) {
      return 0;
    }
    return this.formData.description.split(/\s+/).filter(word => word.length > 0).length;
  }

  closeDialog(): void {
    this.resetForm();
    this.formClosed.emit();
  }

  resetForm(): void {
    this.formData = {
      name: '',
      image: null,
      file: null,
      levelOfImplementation: 'Domestic',
      countries: 'India',
      state: '',
      district: '',
      sectors: '',
      subSectors: '',
      crossCuttingThemes: '',
      sdg: [],
      description: '',
      isPrivate: false
    };
    this.policyFormData = {
      name: '',
      policyLabel: '',
      department: '',
      sectors: '',
      scope: '',
      country: '',
      state: '',
      year: '',
      description: '',
      image: null,
      file: null,
      policyBrief: null
    };
    this.dataFormData = {
      name: '',
      sectors: '',
      description: '',
      file: null
    };
    this.subSectors = [];
    this.imagePreview = null;
    this.uploadedFileName = null;
    this.uploadedPolicyBriefFileName = null;
    this.uploadedDataFileName = null;
    this.isCrossCuttingSector = false;
    this.cdr.markForCheck();
  }

  // Defensive: ensure options are always arrays before use in template
  get safeSectors() {
    return Array.isArray(this.sectors) ? this.sectors : [];
  }
  get safeSubSectors() {
    return Array.isArray(this.subSectors) ? this.subSectors : [];
  }
  get safeThemes() {
    return Array.isArray(this.themes) ? this.themes : [];
  }
  get safeCountries() {
    return Array.isArray(this.countries) ? this.countries : [];
  }
  get safeStates() {
    return Array.isArray(this.states) ? this.states : [];
  }
  get safeDistricts() {
    return Array.isArray(this.districts) ? this.districts : [];
  }
  get safeSdgGoalOptions() {
    return Array.isArray(this.sdgGoalOptions) ? this.sdgGoalOptions : [];
  }
  get safeContentTypes() {
    return Array.isArray(this.contentTypes) ? this.contentTypes : [];
  }
  get safeYearOptions() {
    return Array.isArray(this.yearOptions) ? this.yearOptions : [];
  }
}
