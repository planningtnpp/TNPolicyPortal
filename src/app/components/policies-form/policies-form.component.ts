import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-policies-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './policies-form.component.html',
  styleUrls: ['./policies-form.component.scss']
})
export class PoliciesFormComponent {
  @Output() formSubmitted = new EventEmitter<{ name: string; referenceUrl?: string; department?: string }>();
  @Output() formClosed = new EventEmitter<void>();

  policyForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.policyForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      referenceUrl: ['', []],
      department: ['', []]
    });
  }

  submit(): void {
    if (this.policyForm.invalid) {
      this.policyForm.markAllAsTouched();
      return;
    }
    this.formSubmitted.emit(this.policyForm.value);
  }

  close(): void {
    this.formClosed.emit();
  }
}
