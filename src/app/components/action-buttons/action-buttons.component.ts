import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { CrudFormComponent } from '../crud-form/crud-form.component';

@Component({
  selector: 'app-action-buttons',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, CrudFormComponent],
  templateUrl: './action-buttons.component.html',
  styleUrl: './action-buttons.component.scss'
})
export class ActionButtonsComponent {
  @Input() type: 'practice' | 'policy' | 'data' = 'practice';
  @Input() isEditDisabled: boolean = true;
  @Input() isDeleteDisabled: boolean = true;
  
  @Output() uploadClicked = new EventEmitter<void>();
  @Output() editClicked = new EventEmitter<void>();
  @Output() deleteClicked = new EventEmitter<void>();
  @Output() uploadFormSubmitted = new EventEmitter<{ name: string }>();

  showUploadForm: boolean = false;
  uploadFormName: string = '';

  onUploadClick(): void {
    this.showUploadForm = true;
    this.uploadFormName = '';
  }

  closeUploadForm(): void {
    this.showUploadForm = false;
    this.uploadFormName = '';
  }

  submitUploadForm(data: { name: string }): void {
    this.uploadFormSubmitted.emit(data);
    this.closeUploadForm();
  }

  onEditClick(): void {
    if (!this.isEditDisabled) {
      this.editClicked.emit();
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

