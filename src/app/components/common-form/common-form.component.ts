import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

/* PrimeNG v20 Components */
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { SectorService } from '../../services/sector.service';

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
  action:string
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
export class CommonFormComponent implements OnInit {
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
  isPrivate: false,
  action: ''
  };

  // Dropdown options
  implementationLevels: Array<{ label: string; value: string }> = [
    { label: 'Domestic', value: 'domestic' },
    { label: 'International', value: 'international' }
  ];

  countries: Array<{ label: string; value: string }> = [
    { label: 'India', value: 'india' },
    { label: 'Other', value: 'other' }
  ];

  states: Array<{ label: string; value: string }> = [
    { label: 'Tamil Nadu', value: 'tamil-nadu' },
    { label: 'Karnataka', value: 'karnataka' },
    { label: 'Andhra Pradesh', value: 'andhra-pradesh' },
    { label: 'Telangana', value: 'telangana' }
  ];

  districts: Array<{ label: string; value: string }> = [
    { label: 'Chennai', value: 'chennai' },
    { label: 'Coimbatore', value: 'coimbatore' },
    { label: 'Madurai', value: 'madurai' },
    { label: 'Trichy', value: 'trichy' }
  ];

  sectors: Array<{ label: string; value: string }> = [
    { label: 'Health', value: 'health' },
    { label: 'Education', value: 'education' },
    { label: 'Agriculture', value: 'agriculture' },
    { label: 'Energy', value: 'energy' },
    { label: 'Urban Development', value: 'urban' },
    { label: 'Water & Sanitation', value: 'water' }
  ];

  themes: Array<{ label: string; value: string }> = [
    { label: 'Climate Action', value: 'climate' },
    { label: 'Digital Innovation', value: 'digital' },
    { label: 'Sustainable Development', value: 'sustainable' },
    { label: 'Inclusivity', value: 'inclusivity' },
    { label: 'Youth Empowerment', value: 'youth' }
  ];

  contentTypes: Array<{ label: string; value: string }> = [
    { label: 'Case Study', value: 'casestudy' },
    { label: 'Best Practice', value: 'bestpractice' },
    { label: 'Policy Brief', value: 'policy' },
    { label: 'Research Paper', value: 'research' },
    { label: 'Guide', value: 'guide' }
  ];

  imagePreview: string | null = null;
  uploadedFileName: string | null = null;

  constructor(private messageService: MessageService, private sectorService: SectorService) {}

  ngOnInit(): void {}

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
  }

  removeFile(): void {
    this.formData.file = null;
    this.uploadedFileName = null;
  }

  // ========= FORM SUBMIT ========= //
  async submitForm(): Promise<void> {
    // Build FormData to handle file uploads
    const formData = new FormData();
    
    // Add string/non-file fields
    formData.append('name', this.formData.name);
    formData.append('levelOfImplementation', this.formData.levelOfImplementation);
    formData.append('state', this.formData.state);
    formData.append('district', this.formData.district);
    formData.append('isPrivate', String(this.formData.isPrivate));
    formData.append('action', this.formData.action);
    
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
      isPrivate: false,
      action: ''
    };
    this.imagePreview = null;
    this.uploadedFileName = null;
  }
}
