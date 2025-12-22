import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

/* PrimeNG v20 Components */
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { ToastModule } from 'primeng/toast';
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
  description: string;
  isPrivate: boolean;
  scope?: string;
  policyLabel?: string;
  year?: number;
  ministry?: string;
  department?: string;
}

interface PolicyFormData {
  documentId?: string;
  name: string;
  policyLabel: string;
  department: string;
  sectors: string;
  year: string;
  description: string;
  image: File | null;
  file: File | null;
  policyBrief: File | null;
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
    ToastModule
  ],
  templateUrl: './common-form.component.html',
  styleUrl: './common-form.component.scss',
  providers: [MessageService]
})
export class CommonFormComponent implements OnInit, OnChanges {
  @Input() editData?: any;
  @Input() pageSelected: 'Best Practice' | 'policy' | 'data' = 'Best Practice';
  @Output() formSubmitted = new EventEmitter<FormData>();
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
    description: '',
    isPrivate: false,
    scope: 'national',
    year: new Date().getFullYear()
  };

  policyFormData: PolicyFormData = {
    name: '',
    policyLabel: '',
    department: '',
    sectors: '',
    year: `${new Date().getFullYear()} - ${new Date().getFullYear() + 1}`,
    description: '',
    image: null,
    file: null,
    policyBrief: null
  };

  // Dropdown options - Using centralized FILTER_OPTIONS
  implementationLevels: Array<{ label: string; value: string }> = [];
  countries: Array<{ label: string; value: string }> = [];
  states: Array<{ label: string; value: string }> = [];
  districts: Array<{ label: string; value: string }> = [];
  sectors: Array<{ label: string; value: string }> = [];
  subSectors: Array<{ label: string; value: string }> = [];
  themes: Array<{ label: string; value: string }> = [];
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
    { label: 'Department of Agriculture & Cooperation', value: 'dac' },
    { label: 'Department of School Education', value: 'dse' },
    { label: 'Department of Higher Education', value: 'dhe' },
    { label: 'Department of Health Services', value: 'dhs' },
    { label: 'Department of Public Health Engineering', value: 'dphe' },
    { label: 'Department of Industrial Policy & Promotion', value: 'dipp' },
    { label: 'Department of Commerce', value: 'commerce' },
    { label: 'Department of Urban Development', value: 'dud' },
    { label: 'Department of Municipal Administration', value: 'dma' },
    { label: 'Department of Economic Affairs', value: 'dea' },
    { label: 'Department of Expenditure', value: 'doe' },
    { label: 'Department of Rural Development', value: 'drd' },
    { label: 'Department of Land Resources', value: 'dlr' },
    { label: 'Department of IT', value: 'dit' },
    { label: 'Department of Telecommunications', value: 'dot' },
    { label: 'Department of Forests & Wildlife', value: 'dfw' },
    { label: 'Department of Pollution Control', value: 'dpc' },
    { label: 'Department of Roads & Highways', value: 'drh' },
    { label: 'Department of Shipping', value: 'dos' },
    { label: 'Department of Railways', value: 'dor' },
    { label: 'Department of Social Welfare', value: 'dsw' },
    { label: 'Department of Persons with Disabilities', value: 'dpd' }
  ];
  private subSectorsMap: any = {};

  imagePreview: string | null = null;
  uploadedFileName: string | null = null;
  uploadedPolicyBriefFileName: string | null = null;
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
    
    // If editData is provided, populate the form with existing data
    if (this.editData) {
      this.populateFormWithEditData();
    }
  }

  /**
   * Initialize all dropdown options from centralized FILTER_OPTIONS
   */
  initializeFilterOptions(): void {
    // Implementation Levels - already in correct format with label/value
    this.implementationLevels = FILTER_OPTIONS.implementation;

    // States - Extract name and create label/value pairs
    this.states = FILTER_OPTIONS.states.map(state => ({
      label: state.name,
      value: state.name
    }));

    // Districts - already in correct format with label/value
    this.districts = FILTER_OPTIONS.districts;

    // Sectors - already in correct format with label/value
    this.sectors = FILTER_OPTIONS.sectors;

    // Sub-Sectors mapping
    this.subSectorsMap = FILTER_OPTIONS.subSectors;

    // Themes - already in correct format with label/value
    this.themes = FILTER_OPTIONS.themes;

    // Content Types - already in correct format with label/value
    this.contentTypes = FILTER_OPTIONS.contentType;
  }

  /**
   * Fetch countries from Countries Now API
   */
  fetchCountries(): void {
    this.http.get<{ data: any[] }>('https://countriesnow.space/api/v0.1/countries').subscribe(
      (response) => {
        // Transform the API response to our label/value format
        this.countries = response.data
          .map(country => ({
            label: country.country || '',
            value: country.country || ''
          }))
          .filter(item => item.label && item.value) // Filter out entries with missing data
          .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically
        
        // Set India as default selected country
        this.formData.countries = 'India';
      },
      (error) => {
        console.error('Error fetching countries:', error);
        // Fallback to empty array if API fails
        this.countries = [];
      }
    );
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
      !this.formData.crossCuttingThemes ||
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
      // Allowed file types
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const allowedExtensions = ['.pdf', '.doc', '.docx'];
      
      // Check file type
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        this.messageService.add({
          severity: 'error',
          summary: 'Invalid File Type',
          detail: 'Only PDF and Document files (PDF, DOC, DOCX) are allowed.'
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
    if (this.formData.levelOfImplementation === 'international') {
      // Clear state and district when International is selected
      this.formData.state = '';
      this.formData.district = '';
    } else if (this.formData.levelOfImplementation === 'domestic') {
      // Set India as selected when Domestic is selected
      this.formData.countries = 'India';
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
    const isCountriesEnabled = this.formData.levelOfImplementation === 'international';
    
    // Check if state dropdown is enabled (when level of implementation is 'domestic')
    const isStateEnabled = this.formData.levelOfImplementation === 'domestic';
    
    // Check if district dropdown is enabled (when state is 'Tamil Nadu' and not international)
    const isDistrictEnabled = this.formData.state === 'Tamil Nadu' && this.formData.levelOfImplementation !== 'international';
    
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
    
    // Validate Cross-cutting Themes
    if (!this.formData.crossCuttingThemes) {
      this.validationErrors.set('crossCuttingThemes', 'Cross-cutting Themes is required');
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

  async submitForm(): Promise<void> {
    // Validate form before submission
    if (!this.validateForm()) {
      return;
    }
    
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
    formData.append('description', this.formData.description);
    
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
      setTimeout(() => this.closeDialog(), 1500);
    } catch (error) {
      console.error('Error adding best practice:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to add best practice. Please try again.'
      });
    }
  }

  async submitPolicyForm(): Promise<void> {
    // Build FormData to handle file uploads
    const formData = new FormData();
    
    // Add documentId if editing
    if (this.policyFormData.documentId) {
      formData.append('documentId', this.policyFormData.documentId);
    }
    
    // Add string/non-file fields
    formData.append('name', this.policyFormData.name);
    formData.append('policyLabel', this.policyFormData.policyLabel || '');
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
      this.sectorService.refreshBestPractices();
      this.formSubmitted.emit(this.formData);
      setTimeout(() => this.closeDialog(), 1500);
    } catch (error) {
      console.error('Error adding policy:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to add policy. Please try again.'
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
      levelOfImplementation: 'domestic',
      countries: 'India',
      state: '',
      district: '',
      sectors: '',
      subSectors: '',
      crossCuttingThemes: '',
      description: '',
      isPrivate: false
    };
    this.policyFormData = {
      name: '',
      policyLabel: '',
      department: '',
      sectors: '',
      year: `${new Date().getFullYear()} - ${new Date().getFullYear() + 1}`,
      description: '',
      image: null,
      file: null,
      policyBrief: null
    };
    this.subSectors = [];
    this.imagePreview = null;
    this.uploadedFileName = null;
    this.uploadedPolicyBriefFileName = null;
    this.isCrossCuttingSector = false;
    this.cdr.markForCheck();
  }
}
