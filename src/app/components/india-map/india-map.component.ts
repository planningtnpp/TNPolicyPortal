import { Component, AfterViewInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-india-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './india-map.component.html',
  styleUrls: ['./india-map.component.scss']
})
export class IndiaMapComponent implements AfterViewInit {

  tooltipVisible = false;
  tooltipText = '';
  tooltipX = 0;
  tooltipY = 0;

  private readonly stateNameByCode: { [code: string]: string } = {
    '1': 'Jammu and Kashmir',
    '2': 'Himachal Pradesh',
    '3': 'Punjab',
    '4': 'Chandigarh',
    '5': 'Uttarakhand',
    '6': 'Haryana',
    '7': 'Delhi',
    '8': 'Rajasthan',
    '9': 'Uttar Pradesh',
    '10': 'Bihar',
    '11': 'Sikkim',
    '12': 'Arunachal Pradesh',
    '13': 'Nagaland',
    '14': 'Manipur',
    '15': 'Mizoram',
    '16': 'Tripura',
    '17': 'Meghalaya',
    '18': 'Assam',
    '19': 'West Bengal',
    '20': 'Jharkhand',
    '21': 'Odisha',
    '22': 'Chhattisgarh',
    '23': 'Madhya Pradesh',
    '24': 'Gujarat',
    '25': 'Daman and Diu',
    '26': 'Dadra and Nagar Haveli',
    '27': 'Maharashtra',
    '28': 'Andhra Pradesh',
    '29': 'Karnataka',
    '30': 'Goa',
    '31': 'Lakshadweep',
    '32': 'Kerala',
    '33': 'Tamil Nadu',
    '34': 'Puducherry',
    '35': 'Andaman and Nicobar Islands',
    '36': 'Telangana'
  };

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    const svgObject = document.getElementById('indiaSvg') as HTMLObjectElement;

    if (!svgObject) {
      return;
    }

    svgObject.addEventListener('load', () => {
      const svgDoc = svgObject.contentDocument;
      if (!svgDoc) return;

      // Select all paths (states/districts)
      const paths = svgDoc.querySelectorAll('path');

      paths.forEach((path: SVGPathElement) => {
        path.classList.add('district'); // add common class

        const stateName = this.getStateName(path);
        if (stateName) {
          path.setAttribute('name', stateName);
        }

        // Hover
        path.addEventListener('mouseenter', (event: MouseEvent) => {
          path.classList.add('hovered');
          this.zone.run(() => this.showTooltip(stateName, event));
        });

        path.addEventListener('mouseleave', () => {
          path.classList.remove('hovered');
          this.zone.run(() => this.hideTooltip());
        });

        path.addEventListener('mousemove', (event: MouseEvent) => {
          this.zone.run(() => this.updateTooltipPosition(event));
        });

        // Click
        path.addEventListener('click', () => {
          const stateId = path.id; // e.g. st33
          console.log('Clicked:', stateId);
        });
      });
    });
  }

  private getStateName(path: SVGPathElement): string {
    const id = path.id || '';
    const codeMatch = id.match(/\d+/);
    const code = codeMatch ? codeMatch[0] : '';

    if (code && this.stateNameByCode[code]) {
      return this.stateNameByCode[code];
    }

    return id;
  }

  private showTooltip(text: string, event: MouseEvent): void {
    if (!text) {
      this.tooltipVisible = false;
      return;
    }

    this.tooltipVisible = true;
    this.tooltipText = text;
    this.updateTooltipPosition(event);
  }

  private updateTooltipPosition(event: MouseEvent): void {
    const wrapper = document.querySelector('.india-map-wrapper') as HTMLElement | null;

    if (wrapper) {
      const rect = wrapper.getBoundingClientRect();
      this.tooltipX = event.clientX +15;
      this.tooltipY = event.clientY +15;
    } else {
      // Fallback to viewport-based positioning
      this.tooltipX = event.clientX ;
      this.tooltipY = event.clientY ;
    }
  }

  private hideTooltip(): void {
    this.tooltipVisible = false;
  }
}
