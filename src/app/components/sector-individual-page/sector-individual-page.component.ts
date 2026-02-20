import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ADMIN_SECTORS } from '../../models/admin.constants';
import { SECTOR_DESCRIPTION_MAP, SECTOR_ICON_MAP } from '../navbar/navbar.model';
import { StatsService } from '../../services/stats.service';

interface SectorCard {
  label: string;
  icon: string;
  description: string;
}

interface BestPractice {
  id: string;
  name: string;
  sectors: string;
  image: string;
  location: string;
  country: string;
}

@Component({
  selector: 'app-sector-individual-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sector-individual-page.component.html',
  styleUrls: ['./sector-individual-page.component.scss']
})
export class SectorIndividualPageComponent implements OnInit {
  sectorName: string | null = null;
  allSectors: SectorCard[] = [];
  bestPractices: BestPractice[] = [];
  filteredBestPractices: BestPractice[] = [];
  filteredPractices: any[] = [];
  policies: any[] = [];
  filteredPolicies: any[] = [];
  dataLoaded: boolean = false;
  bestPracticesLoading: boolean = true;
  policiesLoading: boolean = true;
  fileUrl?: string;

  constructor(private route: ActivatedRoute, private router: Router, private statsService: StatsService) {}

  ngOnInit(): void {
    // Load all sectors for sidebar
    this.loadAllSectors();
    
    // Subscribe to route params first
    this.route.params.subscribe(params => {
      const sectorParam = params['sectorName'];
      if (sectorParam) {
        this.sectorName = decodeURIComponent(sectorParam);
        // Filter immediately when sector changes
        this.filterBestPracticesBySector();
        this.filterPoliciesBySector();
      }
    });
    
    // Load best practices and policies from stats service
    this.loadBestPractices();
    this.loadPolicies();
  }

  async loadBestPractices(): Promise<void> {
    // Load best practices from API via stats service
    this.bestPracticesLoading = true;
    this.bestPractices = await this.statsService.getBestPractices();
    this.bestPracticesLoading = false;
    this.filterBestPracticesBySector();
  }

  filterBestPracticesBySector(): void {
    if (this.sectorName && this.bestPractices.length > 0) {
      const sectorNameLower = this.sectorName.toLowerCase().trim();
      
      this.filteredPractices = this.bestPractices.filter(practice => {
        // Check the sectors field
        const sectors = (practice.sectors || '').toLowerCase();
        
        return sectors.includes(sectorNameLower) || 
               sectorNameLower.includes(sectors);
      });
    } else {
      this.filteredPractices = this.bestPractices;
    }
    this.dataLoaded = true;
  }

  async loadPolicies(): Promise<void> {
    // Load policies from API via stats service
    this.policiesLoading = true;
    this.policies = await this.statsService.getPolicies();
    this.policiesLoading = false;
    this.filterPoliciesBySector();
  }

  filterPoliciesBySector(): void {
    if (this.sectorName && this.policies.length > 0) {
      const sectorNameLower = this.sectorName.toLowerCase().trim();
      
      this.filteredPolicies = this.policies.filter(policy => {
        // Check the sectors field
        const sectors = (policy.sectors || '').toLowerCase();
        
        return sectors.includes(sectorNameLower) || 
               sectorNameLower.includes(sectors);
      });
    } else {
      this.filteredPolicies = this.policies;
    }
  }

  loadAllSectors(): void {
    this.allSectors = ADMIN_SECTORS.map(sector => ({
      label: sector.label,
      icon: SECTOR_ICON_MAP[sector.label] || 'assets/sectors/default.webp',
      description: SECTOR_DESCRIPTION_MAP[sector.label] || sector.value
    }));
  }

  navigateToSector(sectorLabel: string): void {
    // Set the sector name immediately for filtering
    this.sectorName = sectorLabel;
    // Filter best practices and policies immediately
    this.filterBestPracticesBySector();
    this.filterPoliciesBySector();
    // Navigate to the sector route
    const encodedLabel = encodeURIComponent(sectorLabel);
    this.router.navigate(['/sector', encodedLabel]);
    window.scrollTo(0, 0);
  }

  onImageError(event: any): void {
    event.target.classList.add('image-failed');
  }

  getPracticeImage(practice: any): string {
    if (typeof practice === 'object' && practice.imageUrl) {
      return practice.imageUrl;
    }
    const practiceName = typeof practice === 'string' ? practice : practice.name;
    return 'https://via.placeholder.com/500x350?text=' + encodeURIComponent(practiceName.substring(0, 20));
  }

  getLocationDisplay(practice: any): string {
    const district = (practice.district || '').trim();
    const state = (practice.state || '').trim();
    const country = (practice.countries || '').trim();

    if (district) {
      return [district, state, country].filter(Boolean).join(', ');
    }

    if (state) {
      return [state, country].filter(Boolean).join(', ');
    }

    return country;
  }

  openPracticeFile(practice: any): void {
    this.router.navigate(['/individual-practice'], {
      state: { practice }
    });
  }

  getPolicyImage(policy: any): string {
    if (typeof policy === 'object' && policy.imageUrl) {
      return policy.imageUrl;
    }
    const policyName = typeof policy === 'string' ? policy : policy.name;
    return 'https://via.placeholder.com/500x350?text=' + encodeURIComponent(policyName.substring(0, 20));
  }

  openPolicyFile(policy: any): void {
    this.router.navigate(['/individual-policy'], {
      state: { policy }
    });
  }
}


