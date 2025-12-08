import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StatsService, Stat } from '../../services/stats.service';
import { SectorService } from '../../services/sector.service';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss'
})
export class OverviewComponent implements OnInit {
  stats: Stat[] = [];

  constructor(private statsService: StatsService, private sectorService: SectorService, private router: Router) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.statsService.getStats().subscribe({
      next: (data: Stat[]) => {
        this.stats = data;
        // Fetch best practices data to get total records count
        this.sectorService.searchBestPractices('', undefined, 1, 100).then((results: any) => {
          if (results && results.data) {
            const bestPracticesStat = this.stats.find(stat => stat.label === 'Best Practices');
            if (bestPracticesStat) {
              bestPracticesStat.number = results.data.totalRecords;;
            }
          }
        }).catch((error) => {
          console.error('Error fetching best practices:', error);
        });
      },
      error: (error) => {
        console.error('Error loading stats:', error);
      }
    });
  }

  onStatClick(stat: Stat): void {
    if (stat.label === 'Best Practices') {
      this.router.navigate(['/best-practices']);
    }
  }

}
