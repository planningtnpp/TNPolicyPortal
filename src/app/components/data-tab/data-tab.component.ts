import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { ActionButtonsComponent } from '../action-buttons/action-buttons.component';

@Component({
  selector: 'app-data-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, CheckboxModule, ActionButtonsComponent],
  templateUrl: './data-tab.component.html',
  styleUrls: ['./data-tab.component.scss']
})
export class DataTabComponent {
  @Input() filteredDataCatalog: Array<any> = [];
  @Input() dataCatalog: Array<any> = [];
  @Input() dataSearchQuery: string = '';
  @Input() selectedData: Set<string> = new Set();

  @Output() searchDataCatalogEvent = new EventEmitter<string>();
  @Output() toggleDataSelectionEvent = new EventEmitter<{ dataId: string; event: Event }>();
  @Output() openUploadFormEvent = new EventEmitter<'practice' | 'policy' | 'data'>();
  @Output() onEditDataEvent = new EventEmitter<void>();
  @Output() onDeleteDataEvent = new EventEmitter<void>();

  isEditEnabledData(): boolean {
    return this.selectedData.size === 1;
  }

  isDeleteEnabledData(): boolean {
    return this.selectedData.size > 0;
  }

  isDataSelected(dataId: string): boolean {
    return this.selectedData.has(dataId);
  }

  toggleDataSelection(dataId: string, event: Event) {
    this.toggleDataSelectionEvent.emit({ dataId, event });
  }

  searchDataCatalog(query: string) {
    this.searchDataCatalogEvent.emit(query);
  }

  openUploadForm() {
    this.openUploadFormEvent.emit('data');
  }

  onEditData() {
    this.onEditDataEvent.emit();
  }

  onDeleteData() {
    this.onDeleteDataEvent.emit();
  }
}
