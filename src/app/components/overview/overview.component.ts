import { Component, OnInit, ChangeDetectionStrategy, EventEmitter, Output } from '@angular/core';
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
  styleUrl: './overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OverviewComponent implements OnInit {
  backgroundLoaded = false;
  @Output() imageLoaded = new EventEmitter<void>();
  
  get stats() {
    return this.statsService.stats;
  }
  galleryImages: GalleryImage[] = [];

  constructor(
    public statsService: StatsService,
    private sectorService: SectorService,
    private router: Router
  ) {}

  ngOnInit(): void {
  }


  navigateTo(path: string): void {
    this.router.navigate(['/' + path]);
  }

  onImageLoad(): void {
    this.backgroundLoaded = true;
    this.imageLoaded.emit();
  }
}
