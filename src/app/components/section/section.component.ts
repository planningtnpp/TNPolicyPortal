
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationService } from '../../services/navigation.service';
import { SectorService } from '../../services/sector.service';
import { OverviewComponent } from '../overview/overview.component';
import { TnMapComponent } from '../tn-map/tn-map.component';
import { IndiaMapComponent } from '../india-map/india-map.component';
import { CustomLoaderComponent } from '../custom-loader/custom-loader.component';
import { StatsService } from '../../services/stats.service';
import { GraphsComponent } from '../graphs/graphs.component';
import { BuildingBlockComponent } from '../building-block/building-block.component';
import { SdggoalsComponent } from '../sdggoals/sdggoals.component';
import { StateLeveldetailsComponent } from '../state-leveldetails/state-leveldetails.component';
import { BestPracticesStoriesComponent } from '../best-practices-stories/best-practices-stories.component';
import { StoriesComponent } from '../stories/stories.component';

@Component({
  selector: 'app-section',
  standalone: true,
  imports: [
    CommonModule,
    OverviewComponent,
    TnMapComponent,
    CustomLoaderComponent,
    GraphsComponent,
    BuildingBlockComponent,
    SdggoalsComponent,
    StateLeveldetailsComponent,
    StoriesComponent
  ],
  templateUrl: './section.component.html',
  styleUrl: './section.component.scss'
})
export class SectionComponent implements OnInit, OnDestroy {
  mapReady = false;
  slides: string[] = ['overview', 'building'];
  overviewImageLoaded = false;
  activeSlideIndex = 0;
  autoSlideTimer: any;

  constructor(public nav: NavigationService, public statsService: StatsService,
     public sectorService: SectorService) {}

  async ngOnInit(): Promise<void> {
    this.statsService.loading = true;
    try {
      await this.statsService.initializeStats();
    } catch (error) {
      console.error('Failed to initialize stats:', error);
    }
    console.log('Section Component Initialized', this.statsService.stats);
    this.startHeroAutoSlide();
  }

  ngOnDestroy(): void {
    this.stopHeroAutoSlide();
  }

  startHeroAutoSlide(): void {
    this.autoSlideTimer = setInterval(() => {
      this.nextHeroSlide();
    }, 100000);
  }

  stopHeroAutoSlide(): void {
    if (this.autoSlideTimer) {
      clearInterval(this.autoSlideTimer);
    }
  }

  nextHeroSlide(): void {
    this.activeSlideIndex = (this.activeSlideIndex + 1) % this.slides.length;
  }

  prevHeroSlide(): void {
    this.activeSlideIndex = (this.activeSlideIndex - 1 + this.slides.length) % this.slides.length;
  }

  goToHeroSlide(index: number): void {
    this.activeSlideIndex = index;
  }

  get activeSlide(): string {
    return this.slides[this.activeSlideIndex];
  }

  onOverviewImageLoaded(): void {
    this.overviewImageLoaded = true;
  }

}
