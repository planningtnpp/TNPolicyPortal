import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { ActionButtonsComponent } from '../action-buttons/action-buttons.component';
import { BestPractice } from '../../services/admin.service';

@Component({
  selector: 'app-best-practices-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, CheckboxModule, ActionButtonsComponent],
  templateUrl: './best-practices-tab.component.html',
  styleUrls: ['./best-practices-tab.component.scss']
})
export class BestPracticesTabComponent {
  @Input() filteredPractices: BestPractice[] = [];
  @Input() bestPractices: BestPractice[] = [];
  @Input() practiceImages: { [key: string]: string } = {};
  @Input() searchQuery: string = '';
  @Input() selectedPractices: Set<string> = new Set();
  
  @Output() searchPracticesEvent = new EventEmitter<string>();
  @Output() togglePracticeSelectionEvent = new EventEmitter<{ practice: BestPractice; event: Event }>();
  @Output() openUploadFormEvent = new EventEmitter<'Best Practice' | 'policy' | 'data'>();
  @Output() onEditPracticeEvent = new EventEmitter<void>();
  @Output() onDeletePracticeEvent = new EventEmitter<void>();

  isEditEnabled(): boolean {
    return this.selectedPractices.size === 1;
  }

  isDeleteEnabled(): boolean {
    return this.selectedPractices.size > 0;
  }

  searchPractices(query: string) {
    this.searchPracticesEvent.emit(query);
  }

  isPracticeSelected(practice: BestPractice): boolean {
    return this.selectedPractices.has(practice.bestpractice);
  }

  togglePracticeSelection(practice: BestPractice, event: Event) {
    this.togglePracticeSelectionEvent.emit({ practice, event });
  }

  getPracticeImage(practiceName: string): string {
    if (this.practiceImages[practiceName]) {
      return this.practiceImages[practiceName];
    }
    return 'https://via.placeholder.com/500x350?text=' + encodeURIComponent(practiceName.substring(0, 20));
  }

  openUploadForm() {
    this.openUploadFormEvent.emit('Best Practice');
  }

  onEditPractice() {
    this.onEditPracticeEvent.emit();
  }

  onDeletePractice() {
    this.onDeletePracticeEvent.emit();
  }
}
