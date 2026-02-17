import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarouselModule } from 'primeng/carousel';
import { Router } from '@angular/router';
import { StatsService } from '../../services/stats.service';

@Component({
  selector: 'app-stories',
  standalone: true,
  imports: [CommonModule, CarouselModule],
  templateUrl: './stories.component.html',
  styleUrl: './stories.component.scss'
})
export class StoriesComponent implements OnInit {
  constructor(public statsService: StatsService, private router: Router) {}
  
  stories: any[] = [];
  
  ngOnInit(): void {
    this.loadStories();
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
          return { id, title, description, image, ...stat };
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
