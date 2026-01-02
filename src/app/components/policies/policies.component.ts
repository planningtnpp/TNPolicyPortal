import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SectorService } from '../../services/sector.service';
import { AdminConsoleComponent } from '../admin-console/admin-console.component';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-policies',
  standalone: true,
  imports: [CommonModule, AdminConsoleComponent],
  templateUrl: './policies.component.html',
  styleUrls: ['./policies.component.scss']
})

export class PoliciesComponent {
  sidebarCollapsed = false;
  onClearFilters() {}
  onApplyFilters($event: any) {}

  constructor(public sectorService: SectorService,
    private router: Router,
    private auth: AuthService
  ) {}

  stats = [
    { value: '0', label: 'Policies' },
    { value: this.getSectorsCount().toString(), label: 'Sectors' }
  ];

  ngOnInit() {
    this.loadPolicies();
  }

  getSectorsCount(): number {
    // TODO: Replace with actual logic to count sectors
    return 0;
  }

  loadPolicies() {
    this.sectorService.searchPolicies('', 1, 100).then((results: any) => {
      if (results && results.data) {
        const policiesStat = this.stats.find(stat => stat.label === 'Policies');
        if (policiesStat) {
          policiesStat.value = results.data.totalRecords?.toString() || '0';
        }
      }
    }).catch((error) => {
      console.error('Error fetching policies:', error);
    });
  }
}


