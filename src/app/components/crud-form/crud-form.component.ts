import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-crud-form',
  standalone: true,
  imports: [CommonModule, FormsModule, InputTextModule],
  templateUrl: './crud-form.component.html',
  styleUrls: ['./crud-form.component.scss']
})
export class CrudFormComponent {
  @Input() itemName: string = '';
  @Output() itemNameChange = new EventEmitter<string>();
  @Input() itemType: 'practice' | 'policy' | 'data' = 'practice';
  
  @Output() onSubmit = new EventEmitter<{ name: string }>();
  @Output() onCancel = new EventEmitter<void>();

  onItemNameChange(value: string): void {
    this.itemName = value;
    this.itemNameChange.emit(value);
  }

  submitForm(): void {
    if (this.itemName.trim()) {
      this.onSubmit.emit({ name: this.itemName });
      this.resetForm();
    }
  }

  cancelForm(): void {
    this.resetForm();
    this.onCancel.emit();
  }

  resetForm(): void {
    this.itemName = '';
    this.itemNameChange.emit('');
  }
}
