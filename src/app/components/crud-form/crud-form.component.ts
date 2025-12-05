import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputText, InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { Select } from 'primeng/select';

@Component({
  selector: 'app-crud-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputText, RadioButtonModule, Select,InputTextModule],
  templateUrl: './crud-form.component.html',
  styleUrls: ['./crud-form.component.scss']
})
export class CrudFormComponent implements OnInit {
  @Input() itemType: 'practice' | 'policy' | 'data' = 'practice';
  
  @Output() onSubmit = new EventEmitter<any>();
  @Output() onCancel = new EventEmitter<void>();

  crudForm: FormGroup;

  implementationLevels = [
    { label: 'Domestic', value: 'domestic' },
    { label: 'International', value: 'international' }
  ];

  indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  sectors = [
    'Agriculture', 'Education', 'Energy', 'Health', 'Infrastructure',
    'Manufacturing', 'MSME', 'Skills & Livelihoods', 'Tourism', 'Water & WASH'
  ];

  crossCuttingThemes = [
    'Climate Action', 'Digital Transformation', 'Environmental Sustainability',
    'Gender Equality', 'Inclusive Growth', 'Innovation', 'Poverty Reduction',
    'Social Justice', 'Sustainable Development'
  ];

  stateOptions: any[] = [];
  sectorOptions: any[] = [];
  themeOptions: any[] = [];

  constructor(private fb: FormBuilder) {
    this.crudForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      levelOfImplementation: ['domestic', Validators.required],
      state: ['', Validators.required],
      sectors: ['', Validators.required],
      crossCuttingThemes: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.initializeDropdownOptions();
  }

  initializeDropdownOptions(): void {
    this.stateOptions = this.indianStates.map(state => ({
      label: state,
      value: state
    }));

    this.sectorOptions = this.sectors.map(sector => ({
      label: sector,
      value: sector
    }));

    this.themeOptions = this.crossCuttingThemes.map(theme => ({
      label: theme,
      value: theme
    }));
  }

  submitForm(): void {
    if (this.crudForm.valid) {
      this.onSubmit.emit(this.crudForm.value);
      this.resetForm();
    }
  }

  cancelForm(): void {
    this.resetForm();
    this.onCancel.emit();
  }

  resetForm(): void {
    this.crudForm.reset({
      levelOfImplementation: 'domestic'
    });
  }
}
