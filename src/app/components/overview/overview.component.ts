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

  constructor(private statsService: StatsService, private sectorService: SectorService, private router: Router) {
    this.loadStats();
  }

  ngOnInit(): void {
    this.loadGalleryImages();
  }

  async loadStats(): Promise<void> {
    // Use cached stats from service (initialized in app constructor)
    await (await this.statsService.getStats()).subscribe({
      next: (data: Stat[]) => {
        this.stats = data;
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
