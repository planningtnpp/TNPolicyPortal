
import { Component, OnInit } from '@angular/core';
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
import { CarouselModule } from 'primeng/carousel';
import { SdggoalsComponent } from '../sdggoals/sdggoals.component';
import { StateLeveldetailsComponent } from '../state-leveldetails/state-leveldetails.component';
import { BestPracticesStoriesComponent } from '../best-practices-stories/best-practices-stories.component';
import { StoriesComponent } from '../stories/stories.component';

@Component({
  selector: 'app-section',
  standalone: true,
  imports: [
    CommonModule,
    CarouselModule,
    OverviewComponent,
    TnMapComponent,
    CustomLoaderComponent,
    GraphsComponent,
    BuildingBlockComponent,
    SdggoalsComponent,
    StateLeveldetailsComponent,
    // BestPracticesStoriesComponent,
    StoriesComponent
  ],
  templateUrl: './section.component.html',
  styleUrl: './section.component.scss'
})
export class SectionComponent implements OnInit{
  mapReady = false;
  slides: string[] = ['overview', 'building'];
  overviewImageLoaded = false;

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
  }

  onOverviewImageLoaded(): void {
    this.overviewImageLoaded = true;
  }

}

 
