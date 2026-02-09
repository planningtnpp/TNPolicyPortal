import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface SDGGoal {
  id: number;
  title: string;
  description: string;
  color: string;
  image: string;
}

@Component({
  selector: 'app-sdggoals',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sdggoals.component.html',
  styleUrls: ['./sdggoals.component.scss']
})
export class SdggoalsComponent {
  sdgGoals: SDGGoal[] = [
    { id: 1, title: 'No Poverty', description: 'End poverty in all its forms everywhere', color: '#E5243B', image: 'assets/sdggoals/E_WEB_01.png' },
    { id: 2, title: 'Zero Hunger', description: 'End hunger, achieve food security and improved nutrition', color: '#DDA250', image: 'assets/sdggoals/E_WEB_02.png' },
    { id: 3, title: 'Good Health and Well-Being', description: 'Ensure healthy lives and promote well-being for all', color: '#4C9F38', image: 'assets/sdggoals/E_WEB_03.png' },
    { id: 4, title: 'Quality Education', description: 'Ensure inclusive and equitable quality education', color: '#C6192B', image: 'assets/sdggoals/E_WEB_04.png' },
    { id: 5, title: 'Gender Equality', description: 'Achieve gender equality and empower all women and girls', color: '#E5243B', image: 'assets/sdggoals/E_WEB_05.png' },
    { id: 6, title: 'Clean Water and Sanitation', description: 'Ensure availability and sustainable management of water', color: '#26BDE2', image: 'assets/sdggoals/E_WEB_06.png' },
    { id: 7, title: 'Affordable and Clean Energy', description: 'Ensure access to affordable, reliable, sustainable energy', color: '#FCC30B', image: 'assets/sdggoals/E_WEB_07.png' },
    { id: 8, title: 'Decent Work and Economic Growth', description: 'Promote sustained, inclusive economic growth', color: '#A21942', image: 'assets/sdggoals/E_WEB_08.png' },
    { id: 9, title: 'Industry, Innovation and Infrastructure', description: 'Build resilient infrastructure and foster innovation', color: '#DD1C3B', image: 'assets/sdggoals/E_WEB_09.png' },
    { id: 10, title: 'Reduced Inequalities', description: 'Reduce inequality within and among countries', color: '#DD1C3B', image: 'assets/sdggoals/E_WEB_10.png' },
    { id: 11, title: 'Sustainable Cities and Communities', description: 'Make cities inclusive, safe, resilient and sustainable', color: '#F0AB44', image: 'assets/sdggoals/E_WEB_11.png' },
    { id: 12, title: 'Responsible Consumption and Production', description: 'Ensure sustainable consumption and production patterns', color: '#BF8B2E', image: 'assets/sdggoals/E_WEB_12.png' },
    { id: 13, title: 'Climate Action', description: 'Take urgent action to combat climate change', color: '#407D52', image: 'assets/sdggoals/E_WEB_13.png' },
    { id: 14, title: 'Life Below Water', description: 'Conserve and sustainably use oceans, seas and marine resources', color: '#0A97D9', image: 'assets/sdggoals/E_WEB_14.png' },
    { id: 15, title: 'Life on Land', description: 'Protect, restore and promote sustainable use of terrestrial ecosystems', color: '#56C596', image: 'assets/sdggoals/E_WEB_15.png' },
    { id: 16, title: 'Peace, Justice and Strong Institutions', description: 'Promote peaceful and inclusive societies', color: '#00689D', image: 'assets/sdggoals/E_WEB_16.png' },
    { id: 17, title: 'Partnerships for the Goals', description: 'Strengthen the means of implementation and global partnership', color: '#1F4788', image: 'assets/sdggoals/E_WEB_17.png' }
  ];

  constructor() { }
}
