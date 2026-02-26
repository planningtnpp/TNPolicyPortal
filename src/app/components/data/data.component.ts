import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SectorsGalleryComponent } from '../sectors-gallery/sectors-gallery.component';
import { AdminConsoleComponent } from '../admin-console/admin-console.component';
import { SectorService } from '../../services/sector.service';

@Component({
  selector: 'app-data',
  standalone: true,
  imports: [CommonModule, SectorsGalleryComponent, AdminConsoleComponent],
  templateUrl: './data.component.html',
  styleUrls: ['./data.component.scss']
})
export class DataComponent implements OnInit {
  @ViewChild(AdminConsoleComponent) adminConsole!: AdminConsoleComponent;

  totalDataSets: number = 0;
  totalSectors: number = 0;
  totalSources: number = 0;
  stats = [
    { value: '0', label: 'Data Sets' },
    { value: '0', label: 'Sectors' },
  ];

  constructor(public sectorService: SectorService, private router: Router) {}
  navigateToPolicies() {
    this.router.navigate(['/policies']);
  }

  navigateToBestPractices() {
    this.router.navigate(['/best-practices']);
  }

  ngOnInit() {
    this.fetchDataStats();
  }

  async fetchDataStats() {
    try {
      // Fetch total data sets (records)
      const dataResult = await this.sectorService.searchData({}, 1, 1000);
      // Try to get total count from API response
      let total = 0;
      if (dataResult && dataResult.data && typeof dataResult.data.totalRecords === 'number') {
        total = dataResult.data.totalRecords;
      } else if (Array.isArray(dataResult.data?.dataResponse)) {
        total = dataResult.data.dataResponse.length;
      }
      this.totalDataSets = total;

      // Fetch sectors (from service)
      this.sectorService.getAllSectors().subscribe(sectors => {
        this.totalSectors = Array.isArray(sectors) ? sectors.length : 0;
        this.updateStats();
      });

      // For sources, you may need a separate API or count unique sources in dataResult
      // Here, we just set a placeholder or count unique 'source' fields if present
      let sources = 0;
      if (dataResult && dataResult.data && Array.isArray(dataResult.data.dataResponse)) {
        const uniqueSources = new Set(
          dataResult.data.dataResponse.map((item: any) => item.source).filter(Boolean)
        );
        sources = uniqueSources.size;
      }
      this.totalSources = sources;
      this.updateStats();
    } catch (err) {
      this.totalDataSets = 0;
      this.totalSectors = 0;
      this.totalSources = 0;
      this.updateStats();
    }
  }

  updateStats() {
    this.stats = [
      { value: this.totalDataSets.toLocaleString(), label: 'Data Sets' },
      { value: this.totalSectors.toLocaleString(), label: 'Sectors' },
      { value: this.totalSources.toLocaleString(), label: 'Sources' }
    ];
  }

  scrollToAdminConsole() {
    const el = document.querySelector('.admin-console-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

   onSectorCardClick(sector: any) {
        // Clear all sector filters, keep other filters as is, and apply only the selected sector
        if (!this.adminConsole) return;
        // Get the last applied best practices filter payload or start fresh
        const lastPayload = this.adminConsole.lastPolicyPayload || {};
        // Remove all sector filters
        const newPayload = { ...lastPayload, sectors: [sector.name] };
        // If sectors is plural in payload, update both
        newPayload.sector = [sector.name];
        newPayload.sectors = [sector.name];
        // Apply the new filter payload
        this.adminConsole.lastPolicyPayload = newPayload;
        if (typeof this.adminConsole.applyPolicyFilters === 'function') {
            this.adminConsole.applyPolicyFilters(newPayload);
        }
        // Uncheck all sector options in sidebar, then check only the selected one
        if (this.adminConsole.filterSidebar) {
            // Uncheck all sector options
            const sidebar = this.adminConsole.filterSidebar;
            if (Array.isArray(sidebar.sectorOptions)) {
                sidebar.sectorOptions.forEach(opt => opt.selected = false);
                const match = sidebar.sectorOptions.find(opt => opt.label === sector.label || opt.value === sector.label);
                if (match) match.selected = true;
            }
            sidebar.applyFilters();
        }
        this.scrollToAdminConsole()
    }

    onSectorSelected(sectorLabel: string) {
        // When a sector card is selected, update the filter in the sidebar
        if (!this.adminConsole || !this.adminConsole.filterSidebar) return;
        const sidebar = this.adminConsole.filterSidebar;
        if (Array.isArray(sidebar.sectorOptions)) {
            const match = sidebar.sectorOptions.find(opt => opt.label === sectorLabel || opt.value === sectorLabel);
            if (match) match.selected = true;
        }
    }

    onSectorDeselected(sectorLabel: string) {
        // When a sector card is deselected, update the filter in the sidebar
        if (!this.adminConsole || !this.adminConsole.filterSidebar) return;
        const sidebar = this.adminConsole.filterSidebar;
        if (Array.isArray(sidebar.sectorOptions)) {
            const match = sidebar.sectorOptions.find(opt => opt.label === sectorLabel || opt.value === sectorLabel);
            if (match) match.selected = false;
        }
    }
}
