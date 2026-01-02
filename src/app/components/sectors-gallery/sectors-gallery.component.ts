import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-sectors-gallery',
  standalone: true,
  imports:[CommonModule],
  templateUrl: './sectors-gallery.component.html',
  styleUrls: ['./sectors-gallery.component.scss']
})
export class SectorsGalleryComponent {
  @Input() sectors: any[] = [];
  @Output() sectorCardClick = new EventEmitter<any>();

  onSectorClick(sector: any) {
    this.sectorCardClick.emit(sector);
  }
}
