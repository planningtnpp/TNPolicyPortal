
import { SimpleChanges, OnChanges } from '@angular/core';
 

import { Component, Input, Output, EventEmitter, OnInit, ViewChild, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FILTER_OPTIONS } from './filter-options.constants';
import { State } from 'country-state-city';
import { EllipsisTooltipDirective } from '../../directives/ellipsis-tooltip.directive';
import { SectorService } from '../../services/sector.service';

@Component({
  selector: 'app-filter-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule, EllipsisTooltipDirective],
  templateUrl: './filter-sidebar.component.html',
  styleUrls: ['./filter-sidebar.component.scss']
})
export class FilterSidebarComponent implements OnInit, OnChanges {
    ngOnChanges(changes: SimpleChanges): void {
      if (changes['pageSelected'] && changes['pageSelected'].currentValue === 'data') {
        this.initializeSectors();
        this.initializeFilteredOptions();
      }
    }
  @Input() sidebarCollapsed: boolean = false;
  @Input() pageSelected: 'Best Practice' | 'policy' | 'data' = 'Best Practice';
  @Output() clearFiltersEvent = new EventEmitter<void>();
  @Output() applyFiltersEvent = new EventEmitter<any>();

  expandedFilters: { [key: string]: boolean } = {
    implementation: false,
    countries: false,
    states: false,
    districts: false,
    sectors: false,
    themes: false,
    source: false,
    sdg: false,
    contentType: false,
    year: false,
    department: false,
    scope: false
  };

  implementationOptions = [...FILTER_OPTIONS.implementation];
  countriesOptions: any[] = [];
  stateOptions: any[] = [];
  districtOptions: any[] = [...FILTER_OPTIONS.districts];
  sectorOptions: any[] = [];
  subSectorOptions: any[] = [];
  themeOptions = [...FILTER_OPTIONS.themes];
  sourceOptions: any[] = [
    { label: 'District', value: 'District', selected: false },
    { label: 'Published (News/Media)', value: 'Published (News/Media)', selected: false },
    { label: 'NGO', value: 'NGO', selected: false },
    { label: 'Organisation', value: 'Organisation', selected: false },
    { label: 'Institution', value: 'Institution', selected: false },
    { label: 'Startup', value: 'Startup', selected: false },
    { label: 'Other', value: 'Other', selected: false }
  ];
  sdgOptions: any[] = [];
  contentTypeOptions = [...FILTER_OPTIONS.contentType];
  yearOptions: any[] = [];
  // ministryOptions removed
  departmentOptions: any[] = [
    { label: 'Adi Dravidar and Tribal Welfare Department', value: 'Adi Dravidar and Tribal Welfare Department' },
    { label: 'Agriculture – Farmers Welfare Department', value: 'Agriculture – Farmers Welfare Department' },
    { label: 'Animal Husbandry, Dairying, Fisheries and Fishermen Welfare Department', value: 'Animal Husbandry, Dairying, Fisheries and Fishermen Welfare Department' },
    { label: 'BC, MBC & Minorities Welfare Department', value: 'BC, MBC & Minorities Welfare Department' },
    { label: 'Commercial Taxes and Registration Department', value: 'Commercial Taxes and Registration Department' },
    { label: 'Co-operation, Food and Consumer Protection Department', value: 'Co-operation, Food and Consumer Protection Department' },
    { label: 'Energy Department', value: 'Energy Department' },
    { label: 'Environment, Climate Change and Forests Department', value: 'Environment, Climate Change and Forests Department' },
    { label: 'Finance Department', value: 'Finance Department' },
    { label: 'Handlooms, Handicrafts, Textiles and Khadi Department', value: 'Handlooms, Handicrafts, Textiles and Khadi Department' },
    { label: 'Health and Family Welfare Department', value: 'Health and Family Welfare Department' },
    { label: 'Higher Education Department', value: 'Higher Education Department' },
    { label: 'Highways and Minor Ports Department', value: 'Highways and Minor Ports Department' },
    { label: 'Home, Prohibition and Excise Department', value: 'Home, Prohibition and Excise Department' },
    { label: 'Housing and Urban Development Department', value: 'Housing and Urban Development Department' },
    { label: 'Human Resources Management Department', value: 'Human Resources Management Department' },
    { label: 'Industries, Investment Promotion & Commerce Department', value: 'Industries, Investment Promotion & Commerce Department' },
    { label: 'Information Technology and Digital Services Department', value: 'Information Technology and Digital Services Department' },
    { label: 'Labour Welfare and Skill Development Department', value: 'Labour Welfare and Skill Development Department' },
    { label: 'Law Department', value: 'Law Department' },
    { label: 'Legislative Assembly Department', value: 'Legislative Assembly Department' },
    { label: 'Micro, Small and Medium Enterprises Department', value: 'Micro, Small and Medium Enterprises Department' },
    { label: 'Mudalvarin Mugavari Department', value: 'Mudalvarin Mugavari Department' },
    { label: 'Municipal Administration and Water Supply Department', value: 'Municipal Administration and Water Supply Department' },
    { label: 'Natural Resources Department', value: 'Natural Resources Department' },
    { label: 'Planning, Development and Special Initiatives Department', value: 'Planning, Development and Special Initiatives Department' },
    { label: 'Public Department', value: 'Public Department' },
    { label: 'Public (Elections) Department', value: 'Public (Elections) Department' },
    { label: 'Public Works Department', value: 'Public Works Department' },
    { label: 'Revenue and Disaster Management Department', value: 'Revenue and Disaster Management Department' },
    { label: 'Rural Development and Panchayat Raj Department', value: 'Rural Development and Panchayat Raj Department' },
    { label: 'School Education Department', value: 'School Education Department' },
    { label: 'Social Reforms Department', value: 'Social Reforms Department' },
    { label: 'Social Welfare and Women Empowerment Department', value: 'Social Welfare and Women Empowerment Department' },
    { label: 'Special Programme Implementation Department', value: 'Special Programme Implementation Department' },
    { label: 'Tamil Development and Information Department', value: 'Tamil Development and Information Department' },
    { label: 'Tourism, Culture and Religious Endowments Department', value: 'Tourism, Culture and Religious Endowments Department' },
    { label: 'Transport Department', value: 'Transport Department' },
    { label: 'Water Resources Department', value: 'Water Resources Department' },
    { label: 'Welfare of Differently Abled Persons Department', value: 'Welfare of Differently Abled Persons Department' },
    { label: 'Youth Welfare and Sports Development Department', value: 'Youth Welfare and Sports Development Department' }
  ];
  scopeOptions: any[] = [
    { label: 'National', value: 'National', selected: false },
    { label: 'State', value: 'State', selected: false },
    { label: 'International', value: 'International', selected: false }
  ];

  policyTypeOptions: any[] = [
    { label: 'Policy', value: 'policy', selected: false },
    { label: 'Policy Note', value: 'policy-note', selected: false }
  ];
  selectedStateCode: string | null = null;
  selectedImplementationLevel: string | null = null;
  isIndiaSelected: boolean = false;
  enableDistrictFilter = FILTER_OPTIONS.enableDistrictFilter;
  tamilNaduDistrictsOnly = FILTER_OPTIONS.tamilNaduDistrictsOnly;
  
  // Nested sector structure (kept for subsectors in future)
  nestedSectors: any[] = [];
  expandedSectors: { [key: string]: boolean } = {};

  // Search properties
  implementationSearch = '';
  countriesSearch = '';
  statesSearch = '';
  districtsSearch = '';
  sectorsSearch = '';
  subSectorsSearch = '';
  themesSearch = '';
  sourceSearch = '';
  sdgSearch = '';
  contentTypeSearch = '';
  yearSearch = '';
  ministrySearch = '';
  departmentSearch = '';
  scopeSearch = '';
  policyTypeSearch = '';

  // Filtered options for display
  filteredImplementationOptions: any[] = [];
  filteredCountriesOptions: any[] = [];
  filteredStateOptions: any[] = [];
  filteredDistrictOptions: any[] = [];
  filteredSectorOptions: any[] = [];
  filteredSubSectorOptions: any[] = [];
  filteredThemeOptions: any[] = [];
  filteredSourceOptions: any[] = [];
  filteredSdgOptions: any[] = [];
  filteredContentTypeOptions: any[] = [];
  filteredYearOptions: any[] = [];
    // filteredMinistryOptions removed
  filteredDepartmentOptions: any[] = [];
  filteredScopeOptions: any[] = [];
  filteredPolicyTypeOptions: any[] = [];

  // Template references for focus management
  searchInputRefs: { [key: string]: any } = {};

  constructor(private sectorService: SectorService) {}

  ngOnInit() {
    this.fetchCountries();
    this.fetchStates();
    this.initializeSectors();
    this.generateYearOptions();
    this.fetchSdgGoals();
    this.initializeFilteredOptions();
  }

  private readonly SDG_SHORT_TITLES: Record<string, string> = {
    '1': 'No Poverty',
    '2': 'Zero Hunger',
    '3': 'Good Health and Well-being',
    '4': 'Quality Education',
    '5': 'Gender Equality',
    '6': 'Clean Water and Sanitation',
    '7': 'Affordable and Clean Energy',
    '8': 'Decent Work and Economic Growth',
    '9': 'Industry, Innovation and Infrastructure',
    '10': 'Reduced Inequalities',
    '11': 'Sustainable Cities and Communities',
    '12': 'Responsible Consumption and Production',
    '13': 'Climate Action',
    '14': 'Life Below Water',
    '15': 'Life on Land',
    '16': 'Peace, Justice and Strong Institutions',
    '17': 'Partnerships for the Goals'
  };

  fetchSdgGoals() {
    const directUrl = 'https://unstats.un.org/SDGAPI/v1/sdg/Goal/List';
    const proxyUrl = '/sdgapi/SDGAPI/v1/sdg/Goal/List';

    const mapToOptions = (items: any[]) => {
      this.sdgOptions = (items || [])
        .filter((g: any) => !!g?.code)
        .map((g: any) => {
          const code = String(g.code);
          const title = this.SDG_SHORT_TITLES[code] ?? g.title ?? '';
          return {
            label: `Goal ${code}: ${title}`,
            value: code,
            selected: false
          };
        })
        .sort((a: any, b: any) => Number(a.value) - Number(b.value));

      this.filteredSdgOptions = [...this.sdgOptions];
    };

    try {
      fetch(directUrl)
        .then((r) => r.json())
        .then((data) => mapToOptions(data))
        .catch((err) => {
          console.error('Error fetching SDG goals (direct):', err);
          fetch(proxyUrl)
            .then((r) => r.json())
            .then((data) => mapToOptions(data))
            .catch((proxyErr) => {
              console.error('Error fetching SDG goals (proxy):', proxyErr);
              this.sdgOptions = [];
              this.filteredSdgOptions = [];
            });
        });
    } catch (error) {
      console.error('Error fetching SDG goals:', error);
      this.sdgOptions = [];
      this.filteredSdgOptions = [];
    }
  }

  private updateIndiaSelectedState(): void {
    // In domestic mode, India is implicitly selected and states should be enabled.
    if (this.selectedImplementationLevel === 'domestic') {
      this.isIndiaSelected = true;
      return;
    }

    const selectedCountries = (this.countriesOptions || []).filter((opt: any) => opt.selected);
    const indiaSelected = selectedCountries.some((opt: any) => opt?.label === 'India' || opt?.value === 'india');
    const enableStates = indiaSelected && selectedCountries.length === 1;

    this.isIndiaSelected = enableStates;

    // Do not clear state/district selections when changing country selection
  }

  initializeSectors() {
    // Build nested sectors with subsectors from FILTER_OPTIONS
    this.nestedSectors = FILTER_OPTIONS.sectors.map((sector: any) => ({
      label: sector.label,
      value: sector.value,
      selected: false,
      expanded: false,
      subsectors: (FILTER_OPTIONS.subSectors as any)[sector.value] ? 
        [...(FILTER_OPTIONS.subSectors as any)[sector.value]] : 
        []
    }));

    // Flat sector list for checkbox UI (same UX as themes)
    this.sectorOptions = FILTER_OPTIONS.sectors.map((sector: any) => ({
      label: sector.label,
      value: sector.value,
      selected: false
    }));
  }

  generateYearOptions() {
    const currentYear = new Date().getFullYear();
    const startYear = 1980;
    this.yearOptions = [];
    for (let year = currentYear; year >= startYear; year--) {
      const yearRange = `${year} - ${year + 1}`;
      this.yearOptions.push({
        label: yearRange,
        value: yearRange,
        selected: false
      });
    }
  }

  initializeFilteredOptions() {
    this.filteredImplementationOptions = [...this.implementationOptions];
    this.filteredCountriesOptions = [...this.countriesOptions];
    this.filteredStateOptions = [...this.stateOptions];
    this.filteredDistrictOptions = [...this.districtOptions];
    this.filteredSectorOptions = [...this.sectorOptions];
    this.filteredSubSectorOptions = [...this.subSectorOptions];
    this.filteredThemeOptions = [...this.themeOptions];
    this.filteredSourceOptions = [...this.sourceOptions];
    this.filteredSdgOptions = [...this.sdgOptions];
    this.filteredContentTypeOptions = [...this.contentTypeOptions];
    this.filteredYearOptions = [...this.yearOptions];
    this.filteredDepartmentOptions = [...this.departmentOptions];
    this.filteredScopeOptions = [...this.scopeOptions];
    this.filteredPolicyTypeOptions = [...this.policyTypeOptions];
  }

  filterOptions(searchTerm: string, options: any[]): any[] {
    if (!searchTerm.trim()) {
      return this.sortSelectedToTop([...options]);
    }
    const filtered = options.filter(option => 
      option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return this.sortSelectedToTop(filtered);
  }

  onSearchChange(filterKey: string, searchTerm: string) {
    const optionMap: { [key: string]: { options: any[], filteredKey: string } } = {
      implementation: { options: this.implementationOptions, filteredKey: 'filteredImplementationOptions' },
      countries: { options: this.countriesOptions, filteredKey: 'filteredCountriesOptions' },
      states: { options: this.stateOptions, filteredKey: 'filteredStateOptions' },
      districts: { options: this.districtOptions, filteredKey: 'filteredDistrictOptions' },
      sectors: { options: this.sectorOptions, filteredKey: 'filteredSectorOptions' },
      themes: { options: this.themeOptions, filteredKey: 'filteredThemeOptions' },
      source: { options: this.sourceOptions, filteredKey: 'filteredSourceOptions' },
      sdg: { options: this.sdgOptions, filteredKey: 'filteredSdgOptions' },
      contentType: { options: this.contentTypeOptions, filteredKey: 'filteredContentTypeOptions' },
      year: { options: this.yearOptions, filteredKey: 'filteredYearOptions' },
      department: { options: this.departmentOptions, filteredKey: 'filteredDepartmentOptions' },
      scope: { options: this.scopeOptions, filteredKey: 'filteredScopeOptions' },
      policyType: { options: this.policyTypeOptions, filteredKey: 'filteredPolicyTypeOptions' }
    };
  // this.filteredMinistryOptions removed

    if (optionMap[filterKey]) {
      const { options, filteredKey } = optionMap[filterKey];
       // Match only if the search term matches the start of the label (case-insensitive)
       // e.g., 'And' matches 'Andaman and Nicobar', but 'Nico' does not
       const startsWithLabelFilter = (term: string, opts: any[]) => {
         if (!term.trim()) {
           return this.sortSelectedToTop([...opts]);
         }
         const lowerTerm = term.trim().toLowerCase();
         return this.sortSelectedToTop(
           opts.filter(option => {
             if (!option.label) return false;
             return option.label.toLowerCase().startsWith(lowerTerm);
           })
         );
       };
       (this as any)[filteredKey] = startsWithLabelFilter(searchTerm, options);
    }
  }

  fetchCountries() {
    try {
      // Fetch countries from Countries Now API
      fetch('https://countriesnow.space/api/v0.1/countries')
        .then(response => response.json())
        .then(data => {
          if (data.data && data.data.length > 0) {
            this.countriesOptions = data.data.map((country: any) => ({
              label: country.country,
              value: country.country,
              selected: false
            }));

            // If domestic implementation is selected, force-select India.
            if (this.selectedImplementationLevel === 'domestic') {
              const indiaOption = this.countriesOptions.find(opt => opt.label === 'India' || opt.value === 'india');
              if (indiaOption) {
                indiaOption.selected = true;
              }
              this.updateIndiaSelectedState();
            }

            this.filteredCountriesOptions = [...this.countriesOptions];
          }
        })
        .catch(error => {
          console.error('Error fetching countries:', error);
          // Fallback to empty if API fails
          this.countriesOptions = [];
          this.filteredCountriesOptions = [];
        });
    } catch (error) {
      console.error('Error fetching countries:', error);
      this.countriesOptions = [];
      this.filteredCountriesOptions = [];
    }
  }

  fetchStates() {
    try {
      // Get all states from India using country-state-city library
      const states = State.getStatesOfCountry('IN'); // 'IN' is the ISO code for India
      
      if (states && states.length > 0) {
        this.stateOptions = states.map((state: any) => ({
          label: state.name,
          value: state.isoCode || state.name,
          selected: false
        }));
      } else {
        this.stateOptions = [...FILTER_OPTIONS.states].map((state: any) => ({
          label: state.name,
          value: state.isoCode || state.name,
          selected: false
        }));
      }
      this.filteredStateOptions = [...this.stateOptions];
    } catch (error) {
      console.error('Error fetching states:', error);
      // Fallback to default states if library fails
      this.stateOptions = [...FILTER_OPTIONS.states].map((state: any) => {
        const name = state?.name ?? '';
        const value = name === 'Tamil Nadu' ? 'TN' : String(name);
        return {
          label: name,
          value,
          selected: false
        };
      });
      this.filteredStateOptions = [...this.stateOptions];
    }
  }

  toggleFilter(filterKey: string) {
    const isCurrentlyOpen = this.expandedFilters[filterKey];
    // Close all filters
    Object.keys(this.expandedFilters).forEach(key => {
      this.expandedFilters[key] = false;
    });
    // If it was not open, open it; if it was open, leave all closed
    if (!isCurrentlyOpen) {
      this.expandedFilters[filterKey] = true;
      setTimeout(() => {
        const searchInput = this.searchInputRefs[filterKey];
        if (searchInput && this.expandedFilters[filterKey]) {
          searchInput.focus();
        }
      }, 50);
    }
  }

  registerSearchInput(filterKey: string, inputRef: any) {
    this.searchInputRefs[filterKey] = inputRef;
  }

  toggleOptionSingleSelect(filterKey: string, selectedOption: any) {
    // Clear all options in this filter
    const filterMap: { [key: string]: any[] } = {
      implementation: this.implementationOptions,
      countries: this.countriesOptions,
      states: this.stateOptions,
      districts: this.districtOptions,
      sectors: this.sectorOptions,
      themes: this.themeOptions,
      contentType: this.contentTypeOptions
    };

    const options = filterMap[filterKey];
    if (options) {
      options.forEach(opt => opt.selected = false);
      selectedOption.selected = true;
    }

    // If implementation level is selected, handle countries and states accordingly
    if (filterKey === 'implementation') {
      this.selectedImplementationLevel = selectedOption.value;
      if (selectedOption.value === 'domestic') {
        // Auto-select India for domestic implementation
        this.countriesOptions.forEach(opt => opt.selected = false);
        const indiaOption = this.countriesOptions.find(opt => opt.label === 'India' || opt.value === 'india');
        if (indiaOption) {
          indiaOption.selected = true;
        }
        this.updateIndiaSelectedState();

        // Ensure states are available (they may have been cleared in international mode)
        if (!this.stateOptions || this.stateOptions.length === 0) {
          this.fetchStates();
        }
      } else {
        // For international: clear selections and disable dependent filters
        this.countriesOptions.forEach(opt => opt.selected = false);
        this.stateOptions.forEach(opt => opt.selected = false);
        this.districtOptions.forEach(opt => opt.selected = false);
        this.selectedStateCode = null;
        this.isIndiaSelected = false;

        // Keep option arrays intact so switching back to domestic works without a refresh
        this.filteredStateOptions = [...this.stateOptions];
        this.filteredDistrictOptions = [...this.districtOptions];
      }
    }

    // If state is selected, load its districts (based on flag settings)
    if (filterKey === 'states') {
      this.selectedStateCode = selectedOption.value;
      
      // If tamilNaduDistrictsOnly flag is true, only allow district selection for Tamil Nadu (TN)
      if (this.tamilNaduDistrictsOnly) {
        if (selectedOption.value === 'TN') {
          this.fetchDistrictsByState(selectedOption.value);
        } else {
          this.districtOptions = [];
          this.selectedStateCode = null; // Disable if not TN
        }
      } else {
        // If flag is false, disable districts dropdown entirely
        this.districtOptions = [];
        this.selectedStateCode = null;
      }
      
      // Clear district selection when state changes
      this.districtOptions.forEach(opt => opt.selected = false);
    }
    // Apply filters after any single select change
    this.applyFilters();
  }

  // Handle country selection to enable/disable states
  handleCountryMultiSelect(selectedOption: any) {
    // Enable states offer ONLY if India is the sole selected country.
    this.updateIndiaSelectedState();
  }

  // Handle state selection in multiselect mode
  handleStateMultiSelect(selectedOption: any) {
    // If Tamil Nadu (TN) is selected, enable districts
    if (selectedOption.value === 'TN' && selectedOption.selected) {
      this.selectedStateCode = 'TN';
      this.fetchDistrictsByState('TN');
    } else if (selectedOption.value === 'TN' && !selectedOption.selected) {
      // If Tamil Nadu is deselected, disable districts
      this.selectedStateCode = null;
      this.districtOptions = [];
      this.districtOptions.forEach((opt: any) => opt.selected = false);
    }
  }

  // Toggle multiselect options without clearing others (used for countries, states, and districts)
  toggleOptionMultiSelect(filterKey: string, option: any) {
    const filterMap: { [key: string]: any[] } = {
      countries: this.countriesOptions,
      states: this.stateOptions,
      districts: this.districtOptions,
      sectors: this.sectorOptions,
      sector: this.sectorOptions, // alias for single/plural
      themes: this.themeOptions,
      source: this.sourceOptions,
      sdg: this.sdgOptions,
      contentType: this.contentTypeOptions,
      year: this.yearOptions,
      department: this.departmentOptions,
      scope: this.scopeOptions,
      policyType: this.policyTypeOptions
    };

    const options = filterMap[filterKey];
    if (!options) {
      return;
    }

    option.selected = !option.selected;
    
    // Handle special logic for countries (India)
    if (filterKey === 'countries') {
      this.handleCountryMultiSelect(option);
    }
    
    // Handle special logic for states (Tamil Nadu)
    if (filterKey === 'states') {
      this.handleStateMultiSelect(option);
    }
    
    // Move selected options to top of the array
    this.sortSelectedToTop(options);
    
    // Also update the filtered view
    const filteredMap: { [key: string]: string } = {
      countries: 'filteredCountriesOptions',
      states: 'filteredStateOptions',
      districts: 'filteredDistrictOptions',
      sectors: 'filteredSectorOptions',
      sector: 'filteredSectorOptions', // alias for single/plural
      themes: 'filteredThemeOptions',
      source: 'filteredSourceOptions',
      sdg: 'filteredSdgOptions',
      contentType: 'filteredContentTypeOptions',
      year: 'filteredYearOptions',
      ministry: 'filteredMinistryOptions',
      department: 'filteredDepartmentOptions',
      scope: 'filteredScopeOptions',
      policyType: 'filteredPolicyTypeOptions'
    };

    if (filteredMap[filterKey]) {
      const filteredKey = filteredMap[filterKey];
      (this as any)[filteredKey] = this.sortSelectedToTop([...(this as any)[filteredKey]]);
    }
    // Apply filters after any multi select change
    this.applyFilters();
  }

  // Helper method to move selected items to top
  private sortSelectedToTop(options: any[]): any[] {
    const selected = options.filter(opt => opt.selected);
    const unselected = options.filter(opt => !opt.selected);
    return [...selected, ...unselected];
  }

  fetchDistrictsByState(stateCode: string) {
    try {
      const districts = [...FILTER_OPTIONS.districts];
      // Sort districts alphabetically by label
      const sortedDistricts = districts.sort((a, b) => a.label.localeCompare(b.label));
      
      // Preserve selected state from previous districtOptions if it exists
      if (this.districtOptions.length > 0) {
        const previousSelected = this.districtOptions.find(opt => opt.selected);
        if (previousSelected) {
          sortedDistricts.forEach(opt => {
            opt.selected = opt.value === previousSelected.value;
          });
        }
      }
      
      this.districtOptions = sortedDistricts;
    } catch (error) {
      console.error('Error fetching districts:', error);
      this.districtOptions = [];
    }
  }

  toggleOption(option: any) {
    option.selected = !option.selected;
  }

  // Toggle sector expansion in nested view
  toggleSectorExpanded(sectorValue: string) {
    this.expandedSectors[sectorValue] = !this.expandedSectors[sectorValue];
  }

  // Toggle sector selection
  toggleSectorSelection(sector: any) {
    sector.selected = !sector.selected;
    // When selecting/deselecting sector, update all subsectors to match
    sector.subsectors?.forEach((sub: any) => sub.selected = sector.selected);
  }

  // Toggle subsector selection
  toggleSubSectorSelection(sector: any, subsector: any) {
    subsector.selected = !subsector.selected;
  }

  clearAllFilters() {
    this.implementationOptions?.forEach((opt: any) => opt.selected = false);
    this.selectedImplementationLevel = null;
    this.countriesOptions?.forEach((opt: any) => opt.selected = false);
    this.stateOptions?.forEach((opt: any) => opt.selected = false);
    this.districtOptions = [...FILTER_OPTIONS.districts];
    this.districtOptions?.forEach((opt: any) => opt.selected = false);
    this.sectorOptions?.forEach((opt: any) => opt.selected = false);
    this.nestedSectors?.forEach((sector: any) => {
      sector.selected = false;
      sector.expanded = false;
      sector.subsectors?.forEach((sub: any) => sub.selected = false);
    });
    this.themeOptions?.forEach((opt: any) => opt.selected = false);
    this.sourceOptions?.forEach((opt: any) => opt.selected = false);
    this.sdgOptions?.forEach((opt: any) => (opt.selected = false));
    this.contentTypeOptions?.forEach((opt: any) => opt.selected = false);
    this.yearOptions?.forEach((opt: any) => (opt.selected = false));
    this.departmentOptions?.forEach((opt: any) => (opt.selected = false));
    this.scopeOptions?.forEach((opt: any) => (opt.selected = false));
    this.policyTypeOptions?.forEach((opt: any) => (opt.selected = false));
    this.selectedStateCode = null;
    this.isIndiaSelected = false;
    
    // Clear all search terms
    this.implementationSearch = '';
    this.countriesSearch = '';
    this.statesSearch = '';
    this.districtsSearch = '';
    this.sectorsSearch = '';
    this.subSectorsSearch = '';
    this.themesSearch = '';
    this.sourceSearch = '';
    this.sdgSearch = '';
    this.contentTypeSearch = '';
    this.yearSearch = '';
    this.ministrySearch = '';
    this.departmentSearch = '';
    this.scopeSearch = '';
    this.policyTypeSearch = '';
    
    // Clear expanded sectors
    this.expandedSectors = {};
    
    // Reinitialize filtered options
    this.initializeFilteredOptions();

    // Clear the applied payload and trigger API refresh.
    if (this.pageSelected === 'Best Practice') {
      this.sectorService.clearBestPracticesPayload();
    } else if (this.pageSelected === 'policy') {
      this.sectorService.clearPolicyFilters();
    } 
      this.clearFiltersEvent.emit();

  }

  applyFilters() {
    if (this.pageSelected === 'policy') {
      const selectedYears = this.yearOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
      const selectedDepartments = this.departmentOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
      const selectedPolicyTypes = this.policyTypeOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
      const selectedSectors = this.sectorOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
      const selectedCountries = this.countriesOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
      const selectedStates = this.stateOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.label) || [];
      const selectedScope = this.scopeOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];

      const filterPayload = {
        years: selectedYears,
        departments: selectedDepartments,
        policyLabel: selectedPolicyTypes,
        sectors: selectedSectors,
        countries: selectedCountries,
        state: selectedStates,
        scope: selectedScope,
        page: 1,
        count: 100
      };

      this.applyFiltersEvent.emit(filterPayload);
      return;
    }

    // Data tab filters
    if (this.pageSelected === 'data') {
      const selectedSectors = this.sectorOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
      // Add more filters as needed for data tab
      const filterPayload: any = {
        sectors: selectedSectors,
        page: 1,
        count: 10
      };
      this.applyFiltersEvent.emit(filterPayload);
      return;
    }

    // Collect selected filters
    const selectedImplementation = this.implementationOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
    const selectedCountries = this.countriesOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
    // Send full state name (label) instead of shorthand code (value)
    const selectedState = this.stateOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.label) || [];
    const selectedDistrict = this.districtOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
    
    // Sectors come from checkbox list (same UX as themes)
    const selectedSectors = this.sectorOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
    
    const selectedThemes = this.themeOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
    const selectedSources = this.sourceOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.value) || [];
    const selectedSdgGoals = this.sdgOptions?.filter((opt: any) => opt.selected).map((opt: any) => opt.label) || [];

    // Build filter payload
    const filterPayload: any = {
      // Backend expects arrays for filters (name is handled separately by search input)
      levelOfImplementation: selectedImplementation,
      countries: selectedCountries,
      state: selectedState,
      district: selectedDistrict,
      sectors: selectedSectors,
      crossCuttingThemes: selectedThemes,
      source: selectedSources,
      page: 1,
      count: 10
    };

    // Only Best Practices should receive SDG filters.
    if (this.pageSelected === 'Best Practice') {
      filterPayload.sdg = selectedSdgGoals;
    }

    // Emit the filters event
    this.applyFiltersEvent.emit(filterPayload);
  }

   /**
   * Unchecks a filter option by key and value, then triggers filter update.
   */
  public deselectBestPracticesFilterOption(key: string, value: string): void {
    // Map filter keys to their corresponding options arrays
    const optionMap: { [k: string]: any[] } = {
      levelOfImplementation: this.implementationOptions,
      countries: this.countriesOptions,
      state: this.stateOptions,
      district: this.districtOptions,
      sector: this.sectorOptions,
      crossCuttingThemes: this.themeOptions,
      sdg: this.sdgOptions
    };
    const options = optionMap[key];
    if (options) {
      options.forEach(opt => {
        if (opt.value === value || opt.label === value) {
          opt.selected = false;
        }
      });
      // After unchecking, trigger filter update
      this.applyFilters();
    }
  }

  /**
   * Unchecks a policy filter option by key and value, then triggers filter update (for policies tab).
   */
  public deselectPolicyFilterOption(key: string, value: string): void {
    // Map policy filter keys to their corresponding options arrays
    const optionMap: { [k: string]: any[] } = {
      year: this.yearOptions,
      department: this.departmentOptions,
      policyLabel: this.policyTypeOptions,
      sectors: this.sectorOptions,
      countries: this.countriesOptions,
      state: this.stateOptions,
      scope: this.scopeOptions
    };
    const options = optionMap[key];
    if (options) {
      options.forEach(opt => {
        if (opt.value === value || opt.label === value) {
          opt.selected = false;
        }
      });
      // After unchecking, trigger filter update
      this.applyFilters();
    }
  }

    /**
   * Deselect a filter option for the Data tab and re-apply filters
   */
  public deselectDataFilterOption(key: string, value: string): void {
    // Map filter keys to their corresponding options arrays for data tab
    const optionMap: { [k: string]: any[] } = {
      sectors: this.sectorOptions
      // Add more keys if more filters are added for data tab
    };
    const options = optionMap[key];
    if (options) {
      options.forEach(opt => {
        if (opt.value === value || opt.label === value) {
          opt.selected = false;
        }
      });
      // After unchecking, trigger filter update
      this.applyFilters();
    }
  }
}
