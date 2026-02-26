import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SectorService } from '../../services/sector.service';
import { AdminConsoleComponent } from '../admin-console/admin-console.component';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SectorsGalleryComponent } from '../sectors-gallery/sectors-gallery.component';

@Component({
    selector: 'app-policies',
    standalone: true,
    imports: [CommonModule, AdminConsoleComponent,SectorsGalleryComponent],
    templateUrl: './policies.component.html',
    styleUrls: ['./policies.component.scss']
})

export class PoliciesComponent {
    @ViewChild(AdminConsoleComponent) adminConsole!: AdminConsoleComponent;
    @ViewChild(SectorsGalleryComponent) sectorsGalleryRef!: SectorsGalleryComponent;

    sidebarCollapsed = false;
    onClearFilters() { }
    onApplyFilters($event: any) { }

    constructor(public sectorService: SectorService,
        private router: Router,
        private auth: AuthService
    ) {
        this.sectorService.initializeSectors();
    }

    stats = [
        { value: '0', label: 'Policies' },
        { value: this.getSectorsCount().toString(), label: 'Sectors' }
    ];

    ngOnInit() {
        this.loadPolicies();
    }

    getSectorsCount(): number {
        // TODO: Replace with actual logic to count sectors
        return 0;
    }

    loadPolicies() {
        this.sectorService.searchPolicies('', 1, 1000).then((results: any) => {
            if (results && results.data) {
                const policiesStat = this.stats.find(stat => stat.label === 'Policies');
                if (policiesStat) {
                    policiesStat.value = results.data.totalRecords?.toString() || '0';
                }
            }
        }).catch((error) => {
            console.error('Error fetching policies:', error);
        });
    }

    onSectorCardClick(sector: any) {
        // Clear all sector filters, keep other filters as is, and apply only the selected sector
        if (!this.adminConsole) return;
        // Get the last applied best practices filter payload or start fresh
        const lastPayload = this.adminConsole.lastPolicyPayload || {};
        // Remove all sector filters
        const newPayload = { ...lastPayload, sectors: [sector.name] };
        // If sectors is plural in payload, update both
        newPayload.sector = [sector.name];
        newPayload.sectors = [sector.name];
        // Apply the new filter payload
        this.adminConsole.lastPolicyPayload = newPayload;
        if (typeof this.adminConsole.applyPolicyFilters === 'function') {
            this.adminConsole.applyPolicyFilters(newPayload);
        }
        // Uncheck all sector options in sidebar, then check only the selected one
        if (this.adminConsole.filterSidebar) {
            // Uncheck all sector options
            const sidebar = this.adminConsole.filterSidebar;
            if (Array.isArray(sidebar.sectorOptions)) {
                sidebar.sectorOptions.forEach(opt => opt.selected = false);
                const match = sidebar.sectorOptions.find(opt => opt.label === sector.label || opt.value === sector.label);
                if (match) match.selected = true;
            }
            sidebar.applyFilters();
        }
        this.scrollToAdminConsole()
    }

    onSectorSelected(sectorLabel: string) {
        // When a sector card is selected, update the filter in the sidebar
        if (!this.adminConsole || !this.adminConsole.filterSidebar) return;
        const sidebar = this.adminConsole.filterSidebar;
        if (Array.isArray(sidebar.sectorOptions)) {
            const match = sidebar.sectorOptions.find(opt => opt.label === sectorLabel || opt.value === sectorLabel);
            if (match) match.selected = true;
        }
    }

    onSectorDeselected(sectorLabel: string) {
        // When a sector card is deselected, update the filter in the sidebar
        if (!this.adminConsole || !this.adminConsole.filterSidebar) return;
        const sidebar = this.adminConsole.filterSidebar;
        if (Array.isArray(sidebar.sectorOptions)) {
            const match = sidebar.sectorOptions.find(opt => opt.label === sectorLabel || opt.value === sectorLabel);
            if (match) match.selected = false;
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

        navigateToBestPractices() {
        this.router.navigate(['/best-practices']);
    }

     navigateToData() {
    this.router.navigate(['/data']);
  }
}


