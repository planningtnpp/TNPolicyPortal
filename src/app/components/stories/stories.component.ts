import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StatsService } from '../../services/stats.service';

@Component({
  selector: 'app-stories',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stories.component.html',
  styleUrl: './stories.component.scss'
})
export class StoriesComponent implements OnInit, OnDestroy {
  constructor(public statsService: StatsService, private router: Router) {}
  
  stories: any[] = [];
  activeSlideIndex = 0;
  autoSlideTimer: any;
  
  ngOnInit(): void {
    this.loadStories();
    this.startAutoSlide();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  startAutoSlide(): void {
    this.autoSlideTimer = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  stopAutoSlide(): void {
    if (this.autoSlideTimer) {
      clearInterval(this.autoSlideTimer);
    }
  }

  nextSlide(): void {
    this.activeSlideIndex = (this.activeSlideIndex + 1) % this.stories.length;
  }

  prevSlide(): void {
    this.activeSlideIndex = (this.activeSlideIndex - 1 + this.stories.length) % this.stories.length;
  }

  goToSlide(index: number): void {
    this.activeSlideIndex = index;
  }

  get activeStory(): any {
    return this.stories[this.activeSlideIndex];
  }

  loadStories(): void {
    const data = this.statsService.stats.bestPractices.data.bestPracticesData;
   
    if (data && Array.isArray(data)) {
      this.stories = data
        .map((stat: any) => {
          const id = stat.documentId;
          const title = stat.name;
          const description = stat.description;
          const image = stat.imageUrl;
          const sector = stat.sector || stat.Sector || stat.SECTOR || stat.sectorName || stat.SectorName;
          const district = stat.district || stat.District || stat.DISTRICT || stat.districtName || stat.DistrictName;
          return { id, title, description, image, sector, district, ...stat };
        })
        .filter((item: any) => item.image !== undefined && item.image !== null)
        .slice(0, 12);
      
      // Prefetch all images
      this.prefetchImages();
    }
  }

  prefetchImages(): void {
    this.stories.forEach((story) => {
      const img = new Image();
      img.src = story.image;
    });
  }

  /**
   * Navigate to individual practice detail view
   * @param story - The story object to display
   * @param event - The click event
   */
  openStory(story: any, event: Event): void {
    event.preventDefault();
    // Navigate to individual practice component with story data as practice
    this.router.navigate(['/individual-practice'], {
      state: { practice: story }
    });
  }
  
  responsiveOptions = [
    {
      breakpoint: '1024px',
      numVisible: 1,
      numScroll: 1
    },
    {
      breakpoint: '768px',
      numVisible: 1,
      numScroll: 1
    },
    {
      breakpoint: '480px',
      numVisible: 1,
      numScroll: 1
    }
  ];

  get stats() {
    return this.statsService.stats;
  }

}
