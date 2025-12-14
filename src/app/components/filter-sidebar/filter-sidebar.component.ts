import { Component, Input, Output, EventEmitter, OnInit, ViewChild, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FILTER_OPTIONS } from './filter-options.constants';
import { State, City } from 'country-state-city';

@Component({
  selector: 'app-filter-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './filter-sidebar.component.html',
  styleUrls: ['./filter-sidebar.component.scss']
})
export class FilterSidebarComponent implements OnInit {
  @Input() sidebarCollapsed: boolean = false;
  @Output() clearFiltersEvent = new EventEmitter<void>();
  @Output() applyFiltersEvent = new EventEmitter<any>();

  expandedFilters: { [key: string]: boolean } = {
    implementation: false,
    countries: false,
    states: false,
    districts: false,
    sectors: false,
    themes: false,
    contentType: false
  };

  implementationOptions = [...FILTER_OPTIONS.implementation];
  countriesOptions: any[] = [];
  stateOptions: any[] = [];
  districtOptions: any[] = [...FILTER_OPTIONS.districts];
  sectorOptions = [...FILTER_OPTIONS.sectors];
  themeOptions = [...FILTER_OPTIONS.themes];
  contentTypeOptions = [...FILTER_OPTIONS.contentType];
  selectedStateCode: string | null = null;
  selectedImplementationLevel: string | null = null;
  enableDistrictFilter = FILTER_OPTIONS.enableDistrictFilter;
  tamilNaduDistrictsOnly = FILTER_OPTIONS.tamilNaduDistrictsOnly;

  // Search properties
  implementationSearch = '';
  countriesSearch = '';
  statesSearch = '';
  districtsSearch = '';
  sectorsSearch = '';
  themesSearch = '';
  contentTypeSearch = '';

  // Filtered options for display
  filteredImplementationOptions: any[] = [];
  filteredCountriesOptions: any[] = [];
  filteredStateOptions: any[] = [];
  filteredDistrictOptions: any[] = [];
  filteredSectorOptions: any[] = [];
  filteredThemeOptions: any[] = [];
  filteredContentTypeOptions: any[] = [];

  // Template references for focus management
  searchInputRefs: { [key: string]: any } = {};

  ngOnInit() {
    this.fetchCountries();
    this.fetchStates();
    this.initializeFilteredOptions();
  }

  initializeFilteredOptions() {
    this.filteredImplementationOptions = [...this.implementationOptions];
    this.filteredCountriesOptions = [...this.countriesOptions];
    this.filteredStateOptions = [...this.stateOptions];
    this.filteredDistrictOptions = [...this.districtOptions];
    this.filteredSectorOptions = [...this.sectorOptions];
    this.filteredThemeOptions = [...this.themeOptions];
    this.filteredContentTypeOptions = [...this.contentTypeOptions];
  }

  filterOptions(searchTerm: string, options: any[]): any[] {
    if (!searchTerm.trim()) {
      return [...options];
    }
    return options.filter(option => 
      option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  onSearchChange(filterKey: string, searchTerm: string) {
    const optionMap: { [key: string]: { options: any[], filteredKey: string } } = {
      implementation: { options: this.implementationOptions, filteredKey: 'filteredImplementationOptions' },
      countries: { options: this.countriesOptions, filteredKey: 'filteredCountriesOptions' },
      states: { options: this.stateOptions, filteredKey: 'filteredStateOptions' },
      districts: { options: this.districtOptions, filteredKey: 'filteredDistrictOptions' },
      sectors: { options: this.sectorOptions, filteredKey: 'filteredSectorOptions' },
      themes: { options: this.themeOptions, filteredKey: 'filteredThemeOptions' },
      contentType: { options: this.contentTypeOptions, filteredKey: 'filteredContentTypeOptions' }
    };

    if (optionMap[filterKey]) {
      const { options, filteredKey } = optionMap[filterKey];
      (this as any)[filteredKey] = this.filterOptions(searchTerm, options);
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
              value: country.country.toLowerCase().replace(/\s+/g, '_'),
              selected: false
            }));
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
          value: state.isoCode || state.name.toLowerCase().replace(/\s+/g, '_'),
          selected: false
        }));
      } else {
        this.stateOptions = [...FILTER_OPTIONS.states].map((state: any) => ({
          label: state.name,
          value: state.isoCode || state.name.toLowerCase().replace(/\s+/g, '_'),
          selected: false
        }));
      }
      this.filteredStateOptions = [...this.stateOptions];
    } catch (error) {
      console.error('Error fetching states:', error);
      // Fallback to default states if library fails
      this.stateOptions = [...FILTER_OPTIONS.states];
      this.filteredStateOptions = [...this.stateOptions];
    }
  }

  toggleFilter(filterKey: string) {
    this.expandedFilters[filterKey] = !this.expandedFilters[filterKey];
    
    // Focus search input when filter opens
    if (this.expandedFilters[filterKey]) {
      setTimeout(() => {
        const searchInput = this.searchInputRefs[filterKey];
        if (searchInput) {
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
        const indiaOption = this.countriesOptions.find(opt => opt.label === 'India');
        if (indiaOption) {
          indiaOption.selected = true;
        }
      } else {
        // For international: clear countries, states, and districts
        this.countriesOptions.forEach(opt => opt.selected = false);
        this.stateOptions.forEach(opt => opt.selected = false);
        this.districtOptions.forEach(opt => opt.selected = false);
        this.selectedStateCode = null;
        this.stateOptions = [];
        this.districtOptions = [];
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

  clearAllFilters() {
    this.implementationOptions.forEach(opt => opt.selected = false);
    this.stateOptions.forEach(opt => opt.selected = false);
    this.districtOptions = [...FILTER_OPTIONS.districts];
    this.districtOptions.forEach(opt => opt.selected = false);
    this.sectorOptions.forEach(opt => opt.selected = false);
    this.themeOptions.forEach(opt => opt.selected = false);
    this.contentTypeOptions.forEach(opt => opt.selected = false);
    this.selectedStateCode = null;
    
    // Clear all search terms
    this.implementationSearch = '';
    this.statesSearch = '';
    this.districtsSearch = '';
    this.sectorsSearch = '';
    this.themesSearch = '';
    this.contentTypeSearch = '';
    
    // Reinitialize filtered options
    this.initializeFilteredOptions();
  }

  applyFilters() {
    // Collect selected filters
    const selectedImplementation = this.implementationOptions.find(opt => opt.selected);
    const selectedState = this.stateOptions.find(opt => opt.selected);
    const selectedDistrict = this.districtOptions.find(opt => opt.selected);
    const selectedSector = this.sectorOptions.find(opt => opt.selected);
    const selectedTheme = this.themeOptions.find(opt => opt.selected);

    // Build filter payload
    const filterPayload = {
      levelOfImplementation: selectedImplementation?.value || null,
      state: selectedState?.value || null,
      district: selectedDistrict?.value || null,
      sector: selectedSector?.value || null,
      theme: selectedTheme?.value || null
    };

    // Emit the filters event
    this.applyFiltersEvent.emit(filterPayload);
  }
}
