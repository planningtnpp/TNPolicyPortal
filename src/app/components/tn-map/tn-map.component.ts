import { Component, EventEmitter, Output, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import * as d3 from 'd3';
import * as XLSX from 'xlsx';

import { StatsService } from '../../services/stats.service';
import { SectorService } from '../../services/sector.service';
import { ADMIN_TN_DISTRICTS } from '../../models/admin.constants';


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

  private activeDistrictPath: SVGElement | null = null;

  @ViewChild('mapContainer', { static: false })
  mapContainer!: ElementRef<HTMLElement>;

  districts: any[] = [];
  sectors: any[] = [];
  selectedDistrict: string = 'All Districts';
  selectedSector: string = 'All';

  filteredBestPracticesCount: number = 0;
  filteredPoliciesCount: number = 0;

  districtDataMap: Map<string, any[]> = new Map();
  selectedDistrictData: any[] = [];
  districtTableColumns: string[] = [];

  @Output() districtSelected = new EventEmitter<string>();
  @Output() dropdownChanged = new EventEmitter<{district: string, sector: string}>();


  constructor(
    private http: HttpClient,
    private sanitizer: DomSanitizer,
    public statsService: StatsService,
    private sectorService: SectorService
  ) {
    this.selectedDistrict = 'All Districts';
    this.selectedSector = 'All';
    this.loadGeoJson();
    this.loadDropdowns();
    this.loadDistrictExcelData();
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

  get selectedDistrictLabel(): string {
    const match = this.districts.find(d => d.value === this.selectedDistrict);
    if (match && match.label) {
      return match.label;
    }
    return this.selectedDistrict || 'All Districts';
  }

  private isAllDistrictSelected(): boolean {
    return this.selectedDistrict === 'All' || this.selectedDistrict === 'All Districts';
  }

  private findDistrictPathByName(name: string): SVGElement | null {
    if (!this.mapContainer) {
      return null;
    }
    const svgEl = this.mapContainer.nativeElement.querySelector('svg');
    if (!svgEl) {
      return null;
    }

    const target = (name || '').toLowerCase();
    const paths = svgEl.querySelectorAll<SVGElement>('path.district');
    for (const p of Array.from(paths)) {
      const id = (p.id || '').toLowerCase();
      if (id === target) {
        return p;
      }
    }
    return null;
  }

  private syncMapSelectionWithSelectedDistrict(): void {
    if (this.isAllDistrictSelected()) {
      if (this.activeDistrictPath) {
        this.clearDistrictSelection(this.activeDistrictPath);
        this.activeDistrictPath = null;
      }
      return;
    }

    const path = this.findDistrictPathByName(this.selectedDistrict);
    if (!path) {
      return;
    }

    if (this.activeDistrictPath && this.activeDistrictPath !== path) {
      this.clearDistrictSelection(this.activeDistrictPath);
    }

    this.setDistrictSelected(path);
    this.activeDistrictPath = path;
  }

  loadDropdowns() {
    // Use static admin constant for district list
    this.districts = ADMIN_TN_DISTRICTS;
    this.updateFilteredCounts();
    this.sectorService.getAllSectors().subscribe(sectors => {
      this.sectors = [{ label: 'All',value:'All' }, ...sectors];
      this.updateFilteredCounts();
    });
  }

  onDistrictChange(event: any) {
    this.selectedDistrict = event.target.value;
    this.syncMapSelectionWithSelectedDistrict();
    this.updateFilteredCounts();
    this.updateSelectedDistrictData();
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
  this.http.get<any>('assets/TamilNadu.geojson').subscribe(geojson => {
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

  // Linear gradient fill for all districts
  const districtGradientId = 'districtFill';

  let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;
  svg += '<defs>';
  // Professional blue gradient (light to dark blue)
  svg += `<linearGradient id="${districtGradientId}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${width}" y2="${height}">`;
  svg += `<stop offset="0%" stop-color="#2d5a7d"/>`;      // light blue highlight
  svg += `<stop offset="35%" stop-color="#4a90b8"/>`;     // soft blue band
  svg += `<stop offset="70%" stop-color="#4a90b8"/>`;     // main professional blue
  svg += `<stop offset="100%" stop-color="#2d5a7d"/>`;    // deeper blue edge
  svg += `</linearGradient>`;
  // Add a filter for box shadow
  svg += `<filter id="districtShadow" x="-20%" y="-20%" width="140%" height="140%">`;
  svg += `<feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.4"/>`;
  svg += `</filter>`;
  svg += '</defs>';

  geojson.features.forEach((feature: any, i: number) => {
    const d = pathGenerator(feature);
    // Use new GeoJSON properties: English name in `district_n`, Tamil in `district_1`
    const id = feature.properties.district_n ?? '';
    svg += `
      <path
        d="${d}"
        id="${id}"
        fill="url(#${districtGradientId})"
        stroke="#ffffff"
        stroke-width="1.5"
        class="district"
        filter=""
        onmouseover="this.setAttribute('fill', '#1f3b4d'); this.setAttribute('stroke', '#fff'); this.setAttribute('stroke-width', '2'); this.setAttribute('filter', 'url(#districtShadow)');"
        onmouseout="if (this.getAttribute('data-selected') !== 'true') { this.setAttribute('fill', 'url(#${districtGradientId})'); this.setAttribute('stroke', '#ffffff'); this.setAttribute('stroke-width', '1.5'); this.setAttribute('filter', ''); }"
      >
        <title>${id}</title>
      </path>
    `;
  });

  svg += `</svg>`;
  this.svgContent = this.sanitizer.bypassSecurityTrustHtml(svg);
}


  onMapClick(event: MouseEvent) {
    const target = event.target as SVGElement;
    if (target?.tagName === 'path' && target.id) {
      // Clear previous selection highlight
      if (this.activeDistrictPath && this.activeDistrictPath !== target) {
        this.clearDistrictSelection(this.activeDistrictPath);
      }

      // Apply selection highlight to the clicked district
      this.setDistrictSelected(target);
      this.activeDistrictPath = target;

      // Sync selected district with dropdown when a map district is clicked
      const clickedName = target.id;
      const matched = this.districts.find(d =>
        (d.value && typeof d.value === 'string' && d.value.toLowerCase() === clickedName.toLowerCase()) ||
        (d.label && typeof d.label === 'string' && d.label.toLowerCase() === clickedName.toLowerCase())
      );
      this.selectedDistrict = matched ? matched.value : clickedName;
      this.updateFilteredCounts();
      this.updateSelectedDistrictData();
      this.dropdownChanged.emit({ district: this.selectedDistrict, sector: this.selectedSector });
      this.districtSelected.emit(this.selectedDistrict);
    }
  }

  private clearDistrictSelection(el: SVGElement) {
    el.removeAttribute('data-selected');
    el.setAttribute('fill', 'url(#districtFill)');
    el.setAttribute('stroke', '#ffffff');
    el.setAttribute('stroke-width', '1.5');
    el.setAttribute('filter', '');
  }

  private setDistrictSelected(el: SVGElement) {
    el.setAttribute('data-selected', 'true');
    el.setAttribute('fill', '#1f3b4d');
    el.setAttribute('stroke', '#fff');
    el.setAttribute('stroke-width', '2');
    el.setAttribute('filter', 'url(#districtShadow)');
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
      if (this.isAllDistrictSelected() && this.selectedSector === 'All') {
        filtered = this.stats.bestPractices.data.bestPracticesData;
      } else {
        filtered = this.stats.bestPractices.data.bestPracticesData.filter((bp: any) => {
          const districtMatch = this.isAllDistrictSelected() || (bp.district && bp.district.toLowerCase() === this.selectedDistrict.toLowerCase());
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
      if (this.isAllDistrictSelected() && this.selectedSector === 'All') {
        filteredPolicies = this.stats.policies.data.policiesData;
      } else {
        filteredPolicies = this.stats.policies.data.policiesData.filter((policy: any) => {
          const districtMatch = this.isAllDistrictSelected() || (policy.district && policy.district.toLowerCase() === this.selectedDistrict.toLowerCase());
          // If sector is 'All', always match
          const sectorMatch = this.selectedSector === 'All' ? true : (policy.sectors && typeof policy.sectors === 'string' && policy.sectors.toLowerCase() === this.selectedSector.toLowerCase());
          return districtMatch && sectorMatch;
        });
      }
      this.filteredPoliciesCount = filteredPolicies.length;
    } else {
      this.filteredPoliciesCount = 0;
    }
  }

  // Load district data from Excel file
  private loadDistrictExcelData(): void {
    this.http.get('assets/districtData.xlsx', { responseType: 'arraybuffer' }).subscribe(
      (data: ArrayBuffer) => {
        try {
          const workbook = XLSX.read(new Uint8Array(data), { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          // Organize data by district
          if (Array.isArray(jsonData)) {
            jsonData.forEach((row: any) => {
              const districtName = row['District'] || row['district'] || '';
              if (districtName) {
                if (!this.districtDataMap.has(districtName)) {
                  this.districtDataMap.set(districtName, []);
                }
                this.districtDataMap.get(districtName)!.push(row);
              }
            });

            // Get column names from first row, excluding S.No and District
            if (jsonData.length > 0) {
              const allColumns = Object.keys(jsonData[0] as Record<string, any>);
              this.districtTableColumns = allColumns.filter(col => 
                col.toLowerCase() !== 's.no.' && 
                col.toLowerCase() !== 'district'
              );
            }

            // Update data for currently selected district
            this.updateSelectedDistrictData();
          }
        } catch (error) {
          console.error('Error parsing Excel file:', error);
        }
      },
      (error) => {
        console.error('Error loading Excel file:', error);
      }
    );
  }

  // Update the table data for the selected district
  private updateSelectedDistrictData(): void {
    if (this.selectedDistrict === 'All Districts' || this.selectedDistrict === 'All') {
      this.selectedDistrictData = [];
    } else {
      this.selectedDistrictData = this.districtDataMap.get(this.selectedDistrict) || [];
    }
  }

  // Map column names to their corresponding image paths
  getCardImagePath(columnName: string): string {
    const cleanedName = columnName.trim();
    const imageMap: { [key: string]: string } = {
      'Area': 'assets/tnmap/area.webp',
      'GDDP 2022-2023': 'assets/tnmap/gddp.webp',
      'GI Tagged Product': 'assets/tnmap/gitaggedproduct.webp',
      'Heritrage Landmark': 'assets/tnmap/heritagelandmark.webp',
      'Literacy Rate': 'assets/tnmap/literacyrate.webp',
      'Major Crops': 'assets/tnmap/majorcrops.webp',
      'Major Industries': 'assets/tnmap/majorindustries.webp',
      'Population': 'assets/tnmap/population.webp',
      'Sex Ratio': 'assets/tnmap/sexratio.webp'
    };
    
    return imageMap[cleanedName] || 'assets/tnmap/area.webp';
  }
}