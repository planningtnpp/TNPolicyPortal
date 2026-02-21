import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-building-block',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './building-block.component.html',
  styleUrls: ['./building-block.component.scss']
})
export class BuildingBlockComponent implements OnInit, OnDestroy {
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() icon: string = '';

  buildingImages = [
    'assets/building/block1.png',
    'assets/building/block2.png'
  ];
  currentImageIndex = 0;
  currentImage = this.buildingImages[0];
  isFading = false;
  private carouselInterval: any;

  ngOnInit(): void {
    this.startCarousel();
  }

  ngOnDestroy(): void {
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
    }
  }

  private startCarousel(): void {
    this.carouselInterval = setInterval(() => {
      this.isFading = true;
      // Fade out for 1s, then change image, then fade in
      setTimeout(() => {
        this.currentImageIndex = (this.currentImageIndex + 1) % this.buildingImages.length;
        this.currentImage = this.buildingImages[this.currentImageIndex];
        this.isFading = false;
      }, 1000); // 1s fade out
    }, 5000);
  }
}
