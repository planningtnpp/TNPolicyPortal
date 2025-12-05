// import { Component, OnInit, Output, EventEmitter } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';

// /* PrimeUI (PrimeUix) Components */
// import { Dialog } from '@primeuix/dialog';
// import { Button } from '@primeuix/button';
// import { InputText } from '@primeuix/inputtext';
// import { Dropdown } from '@primeuix/dropdown';
// import { MultiSelect } from '@primeuix/multiselect';
// import { Toast } from '@primeuix/toast';
// import { MessageService } from 'primeng/api';

// interface FormData {
//   levelOfImplementation: string;
//   country: string;
//   state: string;
//   district: string;
//   sector: string[];
//   themes: string[];
//   contentType: string;
//   image: File | null;
//   uploadFile: File | null;
// }

// @Component({
//   selector: 'app-common-form',
//   standalone: true,
//   imports: [
//     CommonModule,
//     FormsModule,

//     // PrimeUI Components
//     Dialog,
//     Button,
//     InputText,
//     Dropdown,
//     MultiSelect,
//     Toast
//   ],
//   templateUrl: './common-form.component.html',
//   styleUrl: './common-form.component.scss',
//   providers: [MessageService]
// })
// export class CommonFormComponent implements OnInit {
//   @Output() formSubmitted = new EventEmitter<FormData>();
//   @Output() formClosed = new EventEmitter<void>();

//   visible = true;

//   formData: FormData = {
//     levelOfImplementation: '',
//     country: '',
//     state: '',
//     district: '',
//     sector: [],
//     themes: [],
//     contentType: '',
//     image: null,
//     uploadFile: null
//   };

//   // Dropdown options
//   implementationLevels = [
//     { label: 'Pilot', value: 'pilot' },
//     { label: 'State-wide', value: 'statewide' },
//     { label: 'National', value: 'national' },
//     { label: 'International', value: 'international' }
//   ];

//   countries = [
//     { label: 'India', value: 'india' },
//     { label: 'Other', value: 'other' }
//   ];

//   states = [
//     { label: 'Tamil Nadu', value: 'tamil-nadu' },
//     { label: 'Karnataka', value: 'karnataka' },
//     { label: 'Andhra Pradesh', value: 'andhra-pradesh' },
//     { label: 'Telangana', value: 'telangana' }
//   ];

//   districts = [
//     { label: 'Chennai', value: 'chennai' },
//     { label: 'Coimbatore', value: 'coimbatore' },
//     { label: 'Madurai', value: 'madurai' },
//     { label: 'Trichy', value: 'trichy' }
//   ];

//   sectors = [
//     { label: 'Health', value: 'health' },
//     { label: 'Education', value: 'education' },
//     { label: 'Agriculture', value: 'agriculture' },
//     { label: 'Energy', value: 'energy' },
//     { label: 'Urban Development', value: 'urban' },
//     { label: 'Water & Sanitation', value: 'water' }
//   ];

//   themes = [
//     { label: 'Climate Action', value: 'climate' },
//     { label: 'Digital Innovation', value: 'digital' },
//     { label: 'Sustainable Development', value: 'sustainable' },
//     { label: 'Inclusivity', value: 'inclusivity' },
//     { label: 'Youth Empowerment', value: 'youth' }
//   ];

//   contentTypes = [
//     { label: 'Case Study', value: 'casestudy' },
//     { label: 'Best Practice', value: 'bestpractice' },
//     { label: 'Policy Brief', value: 'policy' },
//     { label: 'Research Paper', value: 'research' },
//     { label: 'Guide', value: 'guide' }
//   ];

//   imagePreview: string | null = null;
//   uploadedFileName: string | null = null;

//   constructor(private messageService: MessageService) {}

//   ngOnInit(): void {}

//   // ========= IMAGE SELECT ========= //
//   onImageSelect(event: any): void {
//     const file = event.target.files[0];
//     if (file) {
//       this.formData.image = file;
//       const reader = new FileReader();
//       reader.onload = (e: any) => (this.imagePreview = e.target.result);
//       reader.readAsDataURL(file);
//     }
//   }

//   // ========= FILE SELECT ========= //
//   onFileSelect(event: any): void {
//     const file = event.target.files[0];
//     if (file) {
//       this.formData.uploadFile = file;
//       this.uploadedFileName = file.name;
//     }
//   }

//   removeImage(): void {
//     this.formData.image = null;
//     this.imagePreview = null;
//   }

//   removeFile(): void {
//     this.formData.uploadFile = null;
//     this.uploadedFileName = null;
//   }

//   // ========= FORM SUBMIT ========= //
//   submitForm(): void {
//     if (!this.formData.levelOfImplementation) return this.warn('Please select Level of Implementation');
//     if (!this.formData.country) return this.warn('Please select Country');
//     if (!this.formData.state) return this.warn('Please select State');
//     if (!this.formData.district) return this.warn('Please select District');
//     if (this.formData.sector.length === 0) return this.warn('Please select at least one Sector');
//     if (!this.formData.contentType) return this.warn('Please select Content Type');

//     this.formSubmitted.emit(this.formData);
//     this.messageService.add({
//       severity: 'success',
//       summary: 'Success',
//       detail: 'Form submitted successfully!'
//     });

//     setTimeout(() => this.closeDialog(), 1500);
//   }

//   private warn(msg: string) {
//     this.messageService.add({ severity: 'warn', summary: 'Warning', detail: msg });
//   }

//   closeDialog(): void {
//     this.visible = false;
//     this.formClosed.emit();
//   }

//   resetForm(): void {
//     this.formData = {
//       levelOfImplementation: '',
//       country: '',
//       state: '',
//       district: '',
//       sector: [],
//       themes: [],
//       contentType: '',
//       image: null,
//       uploadFile: null
//     };
//     this.imagePreview = null;
//     this.uploadedFileName = null;
//   }
// }
