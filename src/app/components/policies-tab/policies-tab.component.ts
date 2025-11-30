import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { ActionButtonsComponent } from '../action-buttons/action-buttons.component';

@Component({
  selector: 'app-policies-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, CheckboxModule, ActionButtonsComponent],
  templateUrl: './policies-tab.component.html',
  styleUrls: ['./policies-tab.component.scss']
})
export class PoliciesTabComponent {
  @Input() policies: Array<{ policy: string; count: number }> = [];
  @Input() policyImages: { [key: string]: string } = {};
  @Input() selectedPolicies: Set<string> = new Set();
  @Input() searchQuery: string = '';

  @Output() togglePolicySelectionEvent = new EventEmitter<{ policy: string; event: Event }>();
  @Output() openUploadFormEvent = new EventEmitter<'practice' | 'policy' | 'data'>();
  @Output() onEditPolicyEvent = new EventEmitter<void>();
  @Output() onDeletePolicyEvent = new EventEmitter<void>();

  isEditEnabledPolicies(): boolean {
    return this.selectedPolicies.size === 1;
  }

  isDeleteEnabledPolicies(): boolean {
    return this.selectedPolicies.size > 0;
  }

  isPolicySelected(policy: string): boolean {
    return this.selectedPolicies.has(policy);
  }

  togglePolicySelection(policy: string, event: Event) {
    this.togglePolicySelectionEvent.emit({ policy, event });
  }

  getPolicyImage(policyName: string): string {
    if (this.policyImages[policyName]) {
      return this.policyImages[policyName];
    }

    const lowerName = policyName.toLowerCase();
    for (const [key, url] of Object.entries(this.policyImages)) {
      if (lowerName.includes(key.toLowerCase())) {
        return url;
      }
    }
    
    return 'https://via.placeholder.com/500x350?text=' + encodeURIComponent(policyName.substring(0, 20));
  }

  getPolicyType(policyName: string): string {
    const types = ['Scheme', 'Bill', 'Act', 'Policy', 'Programme', 'Research Report'];
    for (const type of types) {
      if (policyName.toLowerCase().includes(type.toLowerCase())) {
        return type;
      }
    }
    return 'Policy';
  }

  openUploadForm() {
    this.openUploadFormEvent.emit('policy');
  }

  onEditPolicy() {
    this.onEditPolicyEvent.emit();
  }

  onDeletePolicy() {
    this.onDeletePolicyEvent.emit();
  }
}
