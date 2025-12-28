
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExploreSectorComponent } from '../explore-sector/explore-sector.component';
import { NavigationService } from '../../services/navigation.service';
import { OverviewComponent } from '../overview/overview.component';
import { TnMapComponent } from '../tn-map/tn-map.component';
import { CustomLoaderComponent } from '../custom-loader/custom-loader.component';
import { StatsService } from '../../services/stats.service';

@Component({
  selector: 'app-section',
  standalone: true,
  imports: [CommonModule, OverviewComponent,TnMapComponent,CustomLoaderComponent],
  templateUrl: './section.component.html',
  styleUrl: './section.component.scss'
})
export class SectionComponent implements OnInit{
  mapReady = false;

  constructor(public nav: NavigationService,public statsService: StatsService) {}

  ngOnInit(): void {
    this.statsService.loading = true;
  }
  onDistrictSelect(districtId: string) {
  console.log('Selected District:', districtId);
}

}

 
