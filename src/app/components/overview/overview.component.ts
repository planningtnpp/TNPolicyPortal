import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StatsService, Stat } from '../../services/stats.service';
import { SectorService } from '../../services/sector.service';

interface GalleryImage {
  url: string;
  alt: string;
  title?: string;
}

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss'
})
export class OverviewComponent implements OnInit {
  stats: Stat[] = [];
  galleryImages: GalleryImage[] = [];

  // Array of random images for the gallery
  private imagePool: GalleryImage[] = [
    {
      url: '/assets/img/agriculture.png',
      alt: 'Agriculture',
      title: 'Agriculture'
    },
   {
      url: '/assets/img/education.png',
      alt: 'Education',
      title: 'Education'
    },
    {
         url: '/assets/img/health.png',
      alt: 'Health',
      title: 'Health'
    },
        {
         url: '/assets/img/power.png',
      alt: 'Power',
      title: 'Power'
    }
   ];

  constructor(private statsService: StatsService, private sectorService: SectorService, private router: Router) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadGalleryImages();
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

  loadGalleryImages(): void {
    // Shuffle and select 4 random images from the pool
    const shuffled = [...this.imagePool].sort(() => Math.random() - 0.5);
    this.galleryImages = shuffled.slice(0, 4);
  }

  onStatClick(stat: Stat): void {
    if (stat.label === 'Best Practices') {
      this.router.navigate(['/best-practices']);
    }
  }


}
