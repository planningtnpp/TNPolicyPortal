import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import * as d3 from 'd3';

import { StatsService } from '../../services/stats.service';
import { SectorService } from '../../services/sector.service';


@Component({
  selector: 'app-tn-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tn-map.component.html',
  styleUrls: ['./tn-map.component.scss']
})


export class TnMapComponent {
  svgContent!: SafeHtml;
  private geoJsonCache: any = null;

  districts: any[] = [];
  sectors: any[] = [];
  selectedDistrict: string = 'All';
  selectedSector: string = 'All';

  filteredBestPracticesCount: number = 0;
  filteredPoliciesCount: number = 0;

  @Output() districtSelected = new EventEmitter<string>();
  @Output() dropdownChanged = new EventEmitter<{district: string, sector: string}>();


  constructor(
    private http: HttpClient,
    private sanitizer: DomSanitizer,
    public statsService: StatsService,
    private sectorService: SectorService
  ) {
    this.selectedDistrict = 'All';
    this.selectedSector = 'All';
    this.loadGeoJson();
    this.loadDropdowns();
    // Listen for stats changes and update counts
    const statsInterval = setInterval(() => {
      if (this.stats && this.stats.bestPractices && this.stats.bestPractices.data && Array.isArray(this.stats.bestPractices.data.bestPracticesData)) {
        this.updateFilteredCounts();
        clearInterval(statsInterval);
      }
    }, 100);
  }

  /**
   * Returns the count of best practices for the selected district and sector combination.
   * If 'All' is selected for either, it does not filter by that field.
   */
  getFilteredBestPracticesCount(): number {
    return this.filteredBestPracticesCount;
  }

  get stats() {
    return this.statsService.stats;
  }

  loadDropdowns() {
    this.sectorService.getAllDistricts().subscribe(districts => {
      this.districts = districts;
      this.updateFilteredCounts();
    });
    this.sectorService.getAllSectors().subscribe(sectors => {
      this.sectors = [{ label: 'All',value:'All' }, ...sectors];
      this.updateFilteredCounts();
    });
  }

  onDistrictChange(event: any) {
    this.selectedDistrict = event.target.value;
    this.updateFilteredCounts();
    this.dropdownChanged.emit({ district: this.selectedDistrict, sector: this.selectedSector });
  }

  onSectorChange(event: any) {
    this.selectedSector = event.target?.value ?? event.value ?? event;
    this.updateFilteredCounts();
    this.dropdownChanged.emit({ district: this.selectedDistrict, sector: this.selectedSector });
  }


loadGeoJson() {
  if (this.geoJsonCache) {
    this.renderMap(this.geoJsonCache);
    this.statsService.loading = false;
    return;
  }
  this.http.get<any>('assets/TamilNadu1.geojson').subscribe(geojson => {
    this.geoJsonCache = geojson;
    this.renderMap(geojson);
    this.statsService.loading = false;
  });
}

private renderMap(geojson: any) {
  const width = 600;
  const height = 600;
  const projection = d3.geoMercator().fitSize([width, height], geojson);
  const pathGenerator = d3.geoPath().projection(projection);
  const glossyGradients = [
    { id: 'glossy0', stops: [
      { offset: '0%', color: '#1f77b4', opacity: 0.7 },
      { offset: '100%', color: '#08306b' }
    ] },
    { id: 'glossy1', stops: [
      { offset: '0%', color: '#ff7f0e', opacity: 0.7 },
      { offset: '100%', color: '#b34700' }
    ] },
    { id: 'glossy2', stops: [
      { offset: '0%', color: '#2ca02c', opacity: 0.7 },
      { offset: '100%', color: '#145a14' }
    ] },
    { id: 'glossy3', stops: [
      { offset: '0%', color: '#d62728', opacity: 0.7 },
      { offset: '100%', color: '#7f1d1d' }
    ] },
    { id: 'glossy4', stops: [
      { offset: '0%', color: '#9467bd', opacity: 0.7 },
      { offset: '100%', color: '#4b296b' }
    ] },
    { id: 'glossy5', stops: [
      { offset: '0%', color: '#8c564b', opacity: 0.7 },
      { offset: '100%', color: '#3e2723' }
    ] },
    { id: 'glossy6', stops: [
      { offset: '0%', color: '#e377c2', opacity: 0.7 },
      { offset: '100%', color: '#6d216d' }
    ] },
    { id: 'glossy7', stops: [
      { offset: '0%', color: '#7f7f7f', opacity: 0.7 },
      { offset: '100%', color: '#222' }
    ] },
    { id: 'glossy8', stops: [
      { offset: '0%', color: '#bcbd22', opacity: 0.7 },
      { offset: '100%', color: '#666600' }
    ] },
    { id: 'glossy9', stops: [
      { offset: '0%', color: '#17becf', opacity: 0.7 },
      { offset: '100%', color: '#005a6b' }
    ] }
  ];

  let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;
  svg += '<defs>';
  glossyGradients.forEach(g => {
    svg += `<linearGradient id="${g.id}" x1="0" y1="0" x2="0" y2="1">`;
    g.stops.forEach(s => {
      svg += `<stop offset="${s.offset}" stop-color="${s.color}"${s.opacity !== undefined ? ` stop-opacity="${s.opacity}"` : ''}/>`;
    });
    svg += '</linearGradient>';
  });
  // Add a glossy gold gradient for hover
  svg += `<linearGradient id="glossyGold" x1="0" y1="0" x2="0" y2="1">`;
  svg += `<stop offset="0%" stop-color="#fff8e1" stop-opacity="0.8"/>`;
  svg += `<stop offset="40%" stop-color="#FFD700"/>`;
  svg += `<stop offset="100%" stop-color="#bfa800"/>`;
  svg += '</linearGradient>';
  // Add a filter for box shadow
  svg += `<filter id="districtShadow" x="-20%" y="-20%" width="140%" height="140%">`;
  svg += `<feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.4"/>`;
  svg += `</filter>`;
  svg += '</defs>';

  // Use a D3 color scale for distinct district colors
  const color = d3.scaleOrdinal(d3.schemeCategory10);

  geojson.features.forEach((feature: any, i: number) => {
    const d = pathGenerator(feature);
    const id = feature.properties.NAME_2 ?? '';
    const gradientId = `glossy${i % 10}`;
    svg += `
      <path
        d="${d}"
        id="${id}"
        fill="url(#${gradientId})"
        stroke="#333"
        stroke-width="0.5"
        class="district"
        filter=""
        onmouseover="this.setAttribute('fill', 'url(#glossyGold)'); this.setAttribute('stroke', '#fff'); this.setAttribute('stroke-width', '1'); this.setAttribute('filter', 'url(#districtShadow)');"
        onmouseout="this.setAttribute('fill', 'url(#${gradientId})'); this.setAttribute('stroke', '#fff'); this.setAttribute('stroke-width', '0.5'); this.setAttribute('filter', '');"
      />
    `;

    // Add district name at centroid
    const centroid = pathGenerator.centroid(feature);
    if (centroid && isFinite(centroid[0]) && isFinite(centroid[1])) {
      svg += `
        <text
          x="${centroid[0]}"
          y="${centroid[1]}"
          text-anchor="middle"
          alignment-baseline="central"
          font-size="10"
          fill="#222"
          pointer-events="none"
          style="user-select:none; font-family: 'Poppins', sans-serif;"
        >${id}</text>
      `;
    }
  });

  svg += `</svg>`;
  this.svgContent = this.sanitizer.bypassSecurityTrustHtml(svg);
}


  onMapClick(event: MouseEvent) {
    const target = event.target as SVGElement;
    if (target?.tagName === 'path' && target.id) {
      this.districtSelected.emit(target.id);
    }
  }
    /**
   * Returns the count of policies for the selected district and sector combination.
   * If 'All' is selected for either, it does not filter by that field.
   */
  getFilteredPoliciesCount(): number {
    return this.filteredPoliciesCount;
  }

  updateFilteredCounts(): void {
    // Best Practices
    if (this.stats && this.stats.bestPractices && this.stats.bestPractices.data && Array.isArray(this.stats.bestPractices.data.bestPracticesData)) {
      let filtered;
      if (this.selectedDistrict === 'All' && this.selectedSector === 'All') {
        filtered = this.stats.bestPractices.data.bestPracticesData;
      } else {
        filtered = this.stats.bestPractices.data.bestPracticesData.filter((bp: any) => {
          const districtMatch = this.selectedDistrict === 'All' || (bp.district && bp.district.toLowerCase() === this.selectedDistrict.toLowerCase());
          // If sector is 'All', always match
          const sectorMatch = this.selectedSector === 'All' ? true : (bp.sectors && typeof bp.sectors === 'string' && bp.sectors.toLowerCase() === this.selectedSector.toLowerCase());
          return districtMatch && sectorMatch;
        });
      }
      this.filteredBestPracticesCount = filtered.length;
    } else {
      this.filteredBestPracticesCount = 0;
    }

    // Policies
    if (this.stats && this.stats.policies && this.stats.policies.data && Array.isArray(this.stats.policies.data.policiesData)) {
      let filteredPolicies;
      if (this.selectedDistrict === 'All' && this.selectedSector === 'All') {
        filteredPolicies = this.stats.policies.data.policiesData;
      } else {
        filteredPolicies = this.stats.policies.data.policiesData.filter((policy: any) => {
          const districtMatch = this.selectedDistrict === 'All' || (policy.district && policy.district.toLowerCase() === this.selectedDistrict.toLowerCase());
          // If sector is 'All', always match
          const sectorMatch = this.selectedSector === 'All' ? true : (policy.sectors && typeof policy.sectors === 'string' && policy.sectors.toLowerCase() === this.selectedSector.toLowerCase());
          console.log('[Policy] District:', policy.district, '| Selected:', this.selectedDistrict, '| Match:', districtMatch);
          console.log('[Policy] Sector:', policy.sectors, '| Selected:', this.selectedSector, '| Match:', sectorMatch);
          return districtMatch && sectorMatch;
        });
      }
      this.filteredPoliciesCount = filteredPolicies.length;
    } else {
      this.filteredPoliciesCount = 0;
    }
  }
}