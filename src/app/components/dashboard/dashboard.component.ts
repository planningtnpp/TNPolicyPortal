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

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  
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
sectors = [
  { label: 'Agriculture & Allied Sectors', value: 'Agriculture & Allied Sectors', selected: false, image: 'assets/img/agriculture.png' },
  { label: 'Education and Youth Welfare', value: 'Education and Youth Welfare', selected: false, image: 'assets/img/education.png' },
  { label: 'Employment and Labour', value: 'Employment and Labour', selected: false, image: 'assets/img/skilling.jpg' },
  { label: 'Health and Nutrition', value: 'Health and Nutrition', selected: false, image: 'assets/img/health.png' },
  { label: 'Social Welfare', value: 'Social Welfare', selected: false, image: 'assets/img/social.png' },
  { label: 'Industries', value: 'Industries', selected: false, image: 'assets/img/manufacturing.jpg' },
  { label: 'Energy', value: 'Energy', selected: false, image: 'assets/img/power.png' },
  { label: 'Urban Development & Land Use', value: 'Urban Development & Land Use', selected: false, image: 'assets/img/urbanization.jpg' },
  { label: 'Economics and Public finance', value: 'Economics and Public finance', selected: false, image: 'assets/img/economics.png' },
  { label: 'Rural Development and District Planning', value: 'Rural Development and District Planning', selected: false, image: 'assets/img/rural.png' },
  { label: 'Water', value: 'Water', selected: false, image: 'assets/img/water.png' },
  { label: 'Tourism and Culture', value: 'Tourism and Culture', selected: false, image: 'assets/img/tourism.jpg' },
  { label: 'Transport', value: 'Transport', selected: false, image: 'assets/img/transport.png' },
  { label: 'IT & Electronics', value: 'IT & Electronics', selected: false, image: 'assets/img/it.png' }
];

  constructor() {}

  ngOnInit(): void {}
}
