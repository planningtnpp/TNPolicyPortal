import { Component, OnInit } from '@angular/core';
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

  onSectorCardClick(event: any) {
    // Implement sector card click logic for data if needed
  }
}
