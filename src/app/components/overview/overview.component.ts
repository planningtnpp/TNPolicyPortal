import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StatsService, Stat } from '../../services/stats.service';
import { SectorService } from '../../services/sector.service';
import { TnMapComponent } from '../tn-map/tn-map.component';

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
  @ViewChild('heroBg') heroBg: ElementRef | undefined;
  
  get stats() {
    return this.statsService.stats;
  }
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

  constructor(public statsService: StatsService, private sectorService: SectorService, private router: Router) {}

  async ngOnInit(): Promise<void> {
    await this.loadGalleryImages();
  }


  loadGalleryImages(): void {
    // Shuffle and select 4 random images from the pool
    const shuffled = [...this.imagePool].sort(() => Math.random() - 0.5);
    this.galleryImages = shuffled.slice(0, 4);
  }

  navigateTo(path: string): void {
    this.router.navigate(['/' + path]);
  }
}
