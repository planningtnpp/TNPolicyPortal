import { Component, Output, EventEmitter, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { CommonFormComponent } from '../common-form/common-form.component';
import { BestPractice } from '../../services/sector.service';

@Component({
  selector: 'app-action-buttons',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, CommonFormComponent],
  templateUrl: './action-buttons.component.html',
  styleUrl: './action-buttons.component.scss'
})
export class ActionButtonsComponent {
  @Input() type: 'Best Practice' | 'policy' | 'data' = 'Best Practice';
  @Input() isEditDisabled: boolean = true;
  @Input() isDeleteDisabled: boolean = true;
  @Input() selectedPractice: BestPractice | undefined;
  
  @Output() uploadClicked = new EventEmitter<void>();
  @Output() editClicked = new EventEmitter<void>();
  @Output() deleteClicked = new EventEmitter<void>();
  @Output() uploadFormSubmitted = new EventEmitter<{ name: string }>();

  @ViewChild(CommonFormComponent) commonForm!: CommonFormComponent;

  showUploadForm: boolean = false;
  uploadFormName: string = '';

  onUploadClick(): void {
    // Reset form before opening the upload dialog
    if (this.commonForm) {
      this.commonForm.resetForm();
    }
    this.showUploadForm = true;
  }

  closeUploadForm(): void {
    this.showUploadForm = false;
    // Only reset form if we're not in edit mode (no selectedPractice)
    if (!this.selectedPractice && this.commonForm) {
      this.commonForm.resetForm();
    }
  }

  submitUploadForm(data: any): void {
    this.uploadFormSubmitted.emit(data);
    this.closeUploadForm();
  }

  onEditClick(): void {
    if (!this.isEditDisabled) {
      this.editClicked.emit();
      // Force repopulation of form with selected practice data
      if (this.commonForm && this.selectedPractice) {
        this.commonForm.populateFormWithEditData();
      }
      this.showUploadForm = true;
    }
  }

  onDeleteClick(): void {
    if (!this.isDeleteDisabled) {
      this.deleteClicked.emit();
    }
  }

  getUploadTitle(): string {
    return `Upload ${this.type.charAt(0).toUpperCase() + this.type.slice(1)}`;
  }

  getEditTitle(): string {
    return `Edit ${this.type.charAt(0).toUpperCase() + this.type.slice(1)}`;
  }

  getDeleteTitle(): string {
    return `Delete ${this.type.charAt(0).toUpperCase() + this.type.slice(1)}`;
  }
}

