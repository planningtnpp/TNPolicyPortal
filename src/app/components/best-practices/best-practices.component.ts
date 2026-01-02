import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SectorService } from '../../services/sector.service';
// import { BestPracticesTabComponent } from '../best-practices-tab/best-practices-tab.component';
// import { FilterSidebarComponent } from '../filter-sidebar/filter-sidebar.component';
import { AdminConsoleComponent } from '../admin-console/admin-console.component';
import { FILTER_OPTIONS } from '../filter-sidebar/filter-options.constants';
import { NAVBAR_ITEMS } from '../navbar/navbar.model';

@Component({
  selector: 'app-best-practices',
  standalone: true,
  imports: [CommonModule, AdminConsoleComponent],
  templateUrl: './best-practices.component.html',
  styleUrl: './best-practices.component.scss'
})
export class BestPracticesComponent implements OnInit {
  showAllCases = false;
  totalBestPractices = 7612;
  selectedSector = '';
  filteredResults: any[] = [];
  isLoadingSectors = false;
  sidebarCollapsed: boolean = false;
  appliedFilters: any = {};

  stats = [
    { value: '0', label: 'Best Practices' },
    { value: this.getSectorsCount().toString(), label: 'Sectors' }
  ];

  sectors: any[] = [];

  getSectorsCount(): number {
    // Find the Sectors item in NAVBAR_ITEMS and count its panelItems
    const sectorsItem = NAVBAR_ITEMS.find(item => item.label === 'Sectors');
    return sectorsItem?.panelItems?.length || 0;
  }

  featuredCases = [
    {
      image: 'https://images.unsplash.com/photo-1664207687959-138bc20d9a96?auto=format&fit=crop&w=400&q=80',
      title: 'Infrastructure Development'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Business Growth'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Community Services'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Innovation Hub'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Digital Transformation'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Sustainable Development'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Social Impact'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Healthcare Initiative'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Education Program'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Water Conservation'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Agricultural Innovation'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Energy Solutions'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Urban Planning'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Tourism Development'
    },
    {
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80',
      title: 'Manufacturing Excellence'
    }
  ];

  states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  districts: string[] = [];
  sectorFilters = [
    'Agriculture', 'Education', 'Energy', 'Health', 'Urbanization',
    'Water', 'MSME', 'Manufacturing', 'Skilling', 'Tourism'
  ];

  allResults = [
    {
      title: 'Global Best Practices on Protecting and Leveraging...',
      location: 'China, Asia',
      sector: 'Skilling Livelihoods...'
    },
    {
      title: 'Case Study: Global Best Practices on Protecting...',
      location: 'Multiple, Pan-India',
      sector: 'Skilling Livelihoods...'
    },
    {
      title: 'Best Practice Implementation in Rural Areas',
      location: 'Tamil Nadu',
      sector: 'Agriculture'
    },
    {
      title: 'Urban Development Initiative',
      location: 'Karnataka',
      sector: 'Urbanization'
    },
    {
      title: 'Healthcare System Reform',
      location: 'Kerala',
      sector: 'Health & Nutrition'
    }
  ];

  stateData = [
    { name: 'Andhra Pradesh', abbreviation: 'AP', count: 245 },
    { name: 'Arunachal Pradesh', abbreviation: 'AR', count: 45 },
    { name: 'Assam', abbreviation: 'AS', count: 156 },
    { name: 'Bihar', abbreviation: 'BR', count: 234 },
    { name: 'Chhattisgarh', abbreviation: 'CT', count: 189 },
    { name: 'Goa', abbreviation: 'GA', count: 78 },
    { name: 'Gujarat', abbreviation: 'GJ', count: 456 },
    { name: 'Haryana', abbreviation: 'HR', count: 198 },
    { name: 'Himachal Pradesh', abbreviation: 'HP', count: 123 },
    { name: 'Jharkhand', abbreviation: 'JH', count: 167 },
    { name: 'Karnataka', abbreviation: 'KA', count: 512 },
    { name: 'Kerala', abbreviation: 'KL', count: 289 },
    { name: 'Madhya Pradesh', abbreviation: 'MP', count: 378 },
    { name: 'Maharashtra', abbreviation: 'MH', count: 678 },
    { name: 'Manipur', abbreviation: 'MN', count: 34 },
    { name: 'Meghalaya', abbreviation: 'ML', count: 56 },
    { name: 'Mizoram', abbreviation: 'MZ', count: 28 },
    { name: 'Nagaland', abbreviation: 'NL', count: 42 },
    { name: 'Odisha', abbreviation: 'OD', count: 234 },
    { name: 'Punjab', abbreviation: 'PB', count: 201 },
    { name: 'Rajasthan', abbreviation: 'RJ', count: 345 },
    { name: 'Sikkim', abbreviation: 'SK', count: 31 },
    { name: 'Tamil Nadu', abbreviation: 'TN', count: 623 },
    { name: 'Telangana', abbreviation: 'TS', count: 298 },
    { name: 'Tripura', abbreviation: 'TR', count: 67 },
    { name: 'Uttar Pradesh', abbreviation: 'UP', count: 892 },
    { name: 'Uttarakhand', abbreviation: 'UK', count: 145 },
    { name: 'West Bengal', abbreviation: 'WB', count: 334 }
  ];

  constructor(public sectorService: SectorService) {
    this.filteredResults = this.allResults;
    this.loadDistricts('Tamil Nadu');
    this.initializeSectors();
  }

  ngOnInit() {
    this.loadBestPractices();
  }

  initializeSectors(): void {
    // Map FILTER_OPTIONS.sectors to sector cards with images
    this.sectors = FILTER_OPTIONS.sectors.map((sector: any) => ({
      name: sector.label,
      count: 0, // Count can be fetched from API if needed
      image: this.getSectorImage(sector.label)
    }));
  }

  getSectorImage(sectorName: string): string {
    // Map sector names to images
    const sectorImages: { [key: string]: string } = {
      'Water & WASH': 'https://images.unsplash.com/photo-1559027615-cd2628902d4a?auto=format&fit=crop&w=600&q=80',
      'Energy': 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?auto=format&fit=crop&w=600&q=80',
      'Health': 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80',
      'Skilling & Livelihoods': 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80',
      'Agriculture': 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=600&q=80',
      'Tourism': 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80'
    };
    return sectorImages[sectorName] || 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80';
  }

  loadBestPractices() {
    // Fetch best practices data to get total records count
    this.sectorService.searchBestPractices('', 1, 100).then((results: any) => {
      if (results && results.data) {
        const bestPracticesStat = this.stats.find(stat => stat.label === 'Best Practices');
        if (bestPracticesStat) {
          bestPracticesStat.value = results.data.totalRecords?.toString() || '0';
        }
      }
    }).catch((error) => {
      console.error('Error fetching best practices:', error);
    });
  }

  toggleViewMore() {
    this.showAllCases = !this.showAllCases;
  }

  onStateChange(event: any) {
    const state = event.target.value;
    this.loadDistricts(state);
    this.filterResults();
  }

  onDistrictChange(event: any) {
    this.filterResults();
  }

  onSectorFilterChange(event: any) {
    this.selectedSector = event.target.value;
    this.filterResults();
  }

  loadDistricts(state: string) {
    const stateDistricts: { [key: string]: string[] } = {
      'Tamil Nadu': ['All', 'Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Trichy'],
      'Karnataka': ['All', 'Bangalore', 'Mysore', 'Mangalore', 'Hubli'],
      'Kerala': ['All', 'Kochi', 'Thiruvananthapuram', 'Kozhikode'],
      'Andhra Pradesh': ['All', 'Hyderabad', 'Vijayawada', 'Visakhapatnam']
    };
    this.districts = stateDistricts[state] || [];
  }

  filterResults() {
    this.filteredResults = this.allResults;
  }

  onClearFilters() {
    this.appliedFilters = {};
    this.selectedSector = '';
    this.filterResults();
  }

  onApplyFilters(filters: any) {
    this.appliedFilters = filters;
    this.filterResults();
  }

  getStateColor(count: number): string {
    if (count >= 500) {
      return '#1c5aa0'; // Dark blue - High
    } else if (count >= 250) {
      return '#3498db'; // Medium blue - Medium
    } else {
      return '#e8f4f8'; // Light blue - Low
    }
  }

  scrollToAdminConsole() {
    const el = document.querySelector('.admin-console-section');
    if (el) {
      (el as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Optionally, set focus if needed:
      (el as HTMLElement).focus?.();
    }
  }
}
