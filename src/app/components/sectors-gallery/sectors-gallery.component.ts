import { CommonModule } from '@angular/common';
import { Component, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CarouselModule } from 'primeng/carousel';
import { ADMIN_SECTORS } from '../../models/admin.constants';
import { SECTOR_ICON_MAP } from '../navbar/navbar.model';
import { SectorService } from '../../services/sector.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sectors-gallery',
  standalone: true,
  imports:[CommonModule,CarouselModule],
  templateUrl: './sectors-gallery.component.html',
  styleUrls: ['./sectors-gallery.component.scss']
})
export class SectorsGalleryComponent implements OnInit, OnDestroy {
  sectors = ADMIN_SECTORS;
  SECTOR_ICON_MAP = SECTOR_ICON_MAP;
  selectedSector: any = null;
  @Output() sectorCardClick = new EventEmitter<any>();
  @Output() sectorSelected = new EventEmitter<string>();
  @Output() sectorDeselected = new EventEmitter<string>();

  private clearSubscription: Subscription | undefined;

  catchyTitle: string = '🌟 Explore Key Sectors! 🌟';
  catchySubtitle: string = "Discover opportunities and insights across Tamil Nadu's most impactful sectors.";
  highlightIndex: number = Math.floor(Math.random() * 4); // Highlight one of the first 4 cards

  constructor(private sectorService: SectorService) {}

  ngOnInit() {
    this.clearSubscription = this.sectorService.clearSectorSelection$.subscribe(() => {
      this.clearSectorSelection();
    });
  }

  ngOnDestroy() {
    if (this.clearSubscription) {
      this.clearSubscription.unsubscribe();
    }
  }

  onSectorClick(sector: any) {
    if (this.selectedSector?.label === sector.label) {
      this.selectedSector = null;
      this.sectorDeselected.emit(sector.label);
    } else {
      this.selectedSector = sector;
      this.sectorSelected.emit(sector.label);
    }
    this.sectorCardClick.emit(sector);
  }

  clearSectorSelection() {
    if (this.selectedSector) {
      const label = this.selectedSector.label;
      this.selectedSector = null;
      this.sectorDeselected.emit(label);
    }
  }

  // scrollLeft and scrollRight are not needed with p-carousel
}
