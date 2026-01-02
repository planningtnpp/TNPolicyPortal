import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CarouselModule } from 'primeng/carousel';
@Component({
  selector: 'app-sectors-gallery',
  standalone: true,
  imports:[CommonModule,CarouselModule],
  templateUrl: './sectors-gallery.component.html',
  styleUrls: ['./sectors-gallery.component.scss']
})
export class SectorsGalleryComponent {
  @Input() sectors: any[] = [];
  @Output() sectorCardClick = new EventEmitter<any>();

  catchyTitle: string = '🌟 Explore Key Sectors! 🌟';
  catchySubtitle: string = 'Discover opportunities and insights across Tamil Nadu’s most impactful sectors.';
  highlightIndex: number = Math.floor(Math.random() * 4); // Highlight one of the first 4 cards

  onSectorClick(sector: any) {
    this.sectorCardClick.emit(sector);
  }

  // scrollLeft and scrollRight are not needed with p-carousel
}
