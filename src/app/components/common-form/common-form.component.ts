import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

/* PrimeNG v20 Components */
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { SectorService, BestPractice } from '../../services/sector.service';
import { FILTER_OPTIONS } from '../filter-sidebar/filter-options.constants';

interface FormData {
  name: string;
  image: File | null;
  file: File | null;
  levelOfImplementation: string;
  state: string;
  district: string;
  sectors: string[];
  crossCuttingThemes: string[];
  isPrivate:boolean;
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
    SelectModule,
    MultiSelectModule,
    ToastModule
  ],
  templateUrl: './common-form.component.html',
  styleUrl: './common-form.component.scss',
  providers: [MessageService]
})
export class CommonFormComponent implements OnInit, OnChanges {
  @Input() editData: BestPractice | undefined;
  @Output() formSubmitted = new EventEmitter<FormData>();
  @Output() formClosed = new EventEmitter<void>();

  formData: FormData = {
    name: '',
  image: null,
  file: null,
  levelOfImplementation: '',
  state: '',
  district: '',
  sectors: [],
  crossCuttingThemes: [],
  isPrivate: false
  };

  // Dropdown options - Using centralized FILTER_OPTIONS
  implementationLevels: Array<{ label: string; value: string }> = [];
  states: Array<{ label: string; value: string }> = [];
  districts: Array<{ label: string; value: string }> = [];
  sectors: Array<{ label: string; value: string }> = [];
  themes: Array<{ label: string; value: string }> = [];
  contentTypes: Array<{ label: string; value: string }> = [];

  imagePreview: string | null = null;
  uploadedFileName: string | null = null;

  constructor(private messageService: MessageService, private sectorService: SectorService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // Initialize dropdown options from centralized FILTER_OPTIONS
    this.initializeFilterOptions();
    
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
      value: state.isoCode
    }));

    // Districts - already in correct format with label/value
    this.districts = FILTER_OPTIONS.districts;

    // Sectors - already in correct format with label/value
    this.sectors = FILTER_OPTIONS.sectors;

    // Themes - already in correct format with label/value
    this.themes = FILTER_OPTIONS.themes;

    // Content Types - already in correct format with label/value
    this.contentTypes = FILTER_OPTIONS.contentType;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editData'] && !changes['editData'].firstChange) {
      // Reset form when editData changes
      this.resetForm();
      if (this.editData) {
        this.populateFormWithEditData();
      }
    }
  }

  isSubmitDisabled(): boolean {
    return (
      !this.formData.name ||
      !this.formData.levelOfImplementation ||
      !this.formData.state ||
      (this.formData.state === 'TN' && !this.formData.district) ||
      this.formData.sectors.length === 0
    );
  }

  populateFormWithEditData(): void {
    if (this.editData) {
      this.formData.name = this.editData.name || '';
      this.formData.levelOfImplementation = this.editData.levelOfImplementation || '';
      this.formData.state = this.editData.state || '';
      this.formData.district = this.editData.district || '';
      
      // Handle sectors - if it's a string, split by comma or wrap as array
      if (this.editData.sectors) {
        // If it contains commas, split it; otherwise treat as single value
        this.formData.sectors = this.editData.sectors.includes(',') 
          ? this.editData.sectors.split(',').map(s => s.trim())
          : [this.editData.sectors];
      } else {
        this.formData.sectors = [];
      }
      
      // Handle cross-cutting themes - if it's a string, split by comma or wrap as array
      if (this.editData.crossCuttingThemes) {
        // If it contains commas, split it; otherwise treat as single value
        this.formData.crossCuttingThemes = this.editData.crossCuttingThemes.includes(',')
          ? this.editData.crossCuttingThemes.split(',').map(t => t.trim())
          : [this.editData.crossCuttingThemes];
      } else {
        this.formData.crossCuttingThemes = [];
      }
      
      this.formData.isPrivate = this.editData.private || false;
      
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
      this.formData.image = file;
      const reader = new FileReader();
      reader.onload = (e: any) => (this.imagePreview = e.target.result);
      reader.readAsDataURL(file);
    }
  }

  // ========= FILE SELECT ========= //
  onFileSelect(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.formData.file = file;
      this.uploadedFileName = file.name;
    }
  }

  removeImage(): void {
    this.formData.image = null;
    this.imagePreview = null;
    this.cdr.markForCheck();
  }

  removeFile(): void {
    this.formData.file = null;
    this.uploadedFileName = null;
    this.cdr.markForCheck();
  }

  // ========= FORM SUBMIT ========= //
  async submitForm(): Promise<void> {
    // Build FormData to handle file uploads
    const formData = new FormData();
    
    // Determine action based on whether we're editing or creating
    const action = this.editData ? 'UPDATE' : 'INSERT';
    
    // Add string/non-file fields
    formData.append('name', this.formData.name);
    formData.append('levelOfImplementation', this.formData.levelOfImplementation);
    formData.append('state', this.formData.state);
    formData.append('district', this.formData.district);
    formData.append('isPrivate', String(this.formData.isPrivate));
    formData.append('action', action);
    
    // Add array fields as JSON strings
    formData.append('sectors', JSON.stringify(this.formData.sectors));
    formData.append('crossCuttingThemes', JSON.stringify(this.formData.crossCuttingThemes));
    
    // Add file fields (only if they exist)
    if (this.formData.image) {
      formData.append('image', this.formData.image);
    }
    if (this.formData.file) {
      formData.append('file', this.formData.file);
    }

    try {
      // Direct API call - addBestPractice now returns a Promise
      const response = await this.sectorService.addBestPractice(formData);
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

  private warn(msg: string) {
    this.messageService.add({ severity: 'warn', summary: 'Warning', detail: msg });
  }

  closeDialog(): void {
    this.formClosed.emit();
  }

  resetForm(): void {
    this.formData = {
      name: '',
      image: null,
      file: null,
      levelOfImplementation: '',
      state: '',
      district: '',
      sectors: [],
      crossCuttingThemes: [],
      isPrivate: false
    };
    this.imagePreview = null;
    this.uploadedFileName = null;
    this.cdr.markForCheck();
  }
}
