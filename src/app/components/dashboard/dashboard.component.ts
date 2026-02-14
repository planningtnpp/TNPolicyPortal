import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AGRICULTURE_POWERBI_URL,
  EDUCATION_POWERBI_URL,
  EMPLOYMENT_POWERBI_URL,
  HEALTH_POWERBI_URL,
  SOCIAL_POWERBI_URL,
  INDUSTRIES_POWERBI_URL,
  ENERGY_POWERBI_URL,
  URBAN_POWERBI_URL,
  ECONOMICS_POWERBI_URL,
  RURAL_POWERBI_URL,
  WATER_POWERBI_URL,
  TOURISM_POWERBI_URL,
  TRANSPORT_POWERBI_URL,
  IT_POWERBI_URL
} from '../../models/dashboard.model';
import { ADMIN_SECTORS } from '../../models/admin.constants';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  private readonly sectorImageMap: { [key: string]: string } = {
    'Agriculture & Allied Sectors': 'assets/img/agriculture.png',
    'Education and Youth Welfare': 'assets/img/education.png',
    'Employment and Labour': 'assets/img/skilling.jpg',
    'Health and Nutrition': 'assets/img/health.png',
    'Social Welfare': 'assets/img/social.png',
    Industries: 'assets/img/manufacturing.jpg',
    Energy: 'assets/img/power.png',
    'Urban Development & Land Use': 'assets/img/urbanization.jpg',
    'Economics and Public finance': 'assets/img/economics.png',
    'Rural Development and District Planning': 'assets/img/rural.png',
    Water: 'assets/img/water.png',
    'Tourism and Culture': 'assets/img/tourism.jpg',
    Transport: 'assets/img/transport.png',
    'IT & Electronics': 'assets/img/it.png'
  };
  
  onSectorCardClick(sector: any) {
    const urlMap: { [key: string]: string } = {
      'Agriculture & Allied Sectors': AGRICULTURE_POWERBI_URL,
      'Education and Youth Welfare': EDUCATION_POWERBI_URL,
      'Employment and Labour': EMPLOYMENT_POWERBI_URL,
      'Health and Nutrition': HEALTH_POWERBI_URL,
      'Social Welfare': SOCIAL_POWERBI_URL,
      'Industries': INDUSTRIES_POWERBI_URL,
      'Energy': ENERGY_POWERBI_URL,
      'Urban Development & Land Use': URBAN_POWERBI_URL,
      'Economics and Public finance': ECONOMICS_POWERBI_URL,
      'Rural Development and District Planning': RURAL_POWERBI_URL,
      'Water': WATER_POWERBI_URL,
      'Tourism and Culture': TOURISM_POWERBI_URL,
      'Transport': TRANSPORT_POWERBI_URL,
      'IT & Electronics': IT_POWERBI_URL
    };
    const url = urlMap[sector.label];
    if (url) {
      window.open(url, '_blank');
    }
  }

  sectors = ADMIN_SECTORS.map(sector => ({
    ...sector,
    image: this.sectorImageMap[sector.value] || ''
  }));

  constructor() {}

  ngOnInit(): void {}
}
