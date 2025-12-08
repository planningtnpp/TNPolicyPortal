import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExploreSectorComponent } from '../explore-sector/explore-sector.component';
import { NavigationService } from '../../services/navigation.service';
import { OverviewComponent } from '../overview/overview.component';

@Component({
  selector: 'app-section',
  standalone: true,
  imports: [CommonModule, OverviewComponent, ExploreSectorComponent],
  templateUrl: './section.component.html',
  styleUrl: './section.component.scss'
})
export class SectionComponent {
  constructor(public nav: NavigationService) {}
}

 
