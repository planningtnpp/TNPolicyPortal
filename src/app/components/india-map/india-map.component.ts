import { Component, AfterViewInit, NgZone, Output, EventEmitter } from '@angular/core';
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

  @Output() stateSelected = new EventEmitter<string>();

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
    '36': 'Telangana',
    '37': 'Ladakh',
    '38': 'Goa'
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

      let tamilNaduPath: SVGPathElement | null = null;
      const defaultStateName = 'Tamil Nadu';
      let selectedPath: SVGPathElement | null = null;

      paths.forEach((path: SVGPathElement) => {
        path.classList.add('district'); // add common class

        const stateName = this.getStateName(path);
        if (stateName) {
          path.setAttribute('name', stateName);
        }

        if (stateName === defaultStateName) {
          tamilNaduPath = path;
        }

        // Hover
        path.addEventListener('mouseenter', (event: MouseEvent) => {
          // Temporarily remove highlight from selected state while hovering another
          if (selectedPath && selectedPath !== path) {
            selectedPath.classList.remove('hovered');
          }

          path.classList.add('hovered');
          this.zone.run(() => this.showTooltip(stateName, event));
        });

        path.addEventListener('mouseleave', () => {
          // If this is not the selected state, remove its hover and restore selected
          if (selectedPath && selectedPath !== path) {
            path.classList.remove('hovered');
            selectedPath.classList.add('hovered');

            // Show tooltip again for the selected state when leaving another state
            const selectedName =
              selectedPath.getAttribute('name') || this.getStateName(selectedPath as SVGPathElement);
            this.zone.run(() => this.showTooltipAtPath(selectedPath as SVGPathElement, selectedName));
          }

          // If nothing is selected yet, hide the tooltip on leave
          if (!selectedPath) {
            this.zone.run(() => this.hideTooltip());
          }
        });

        path.addEventListener('mousemove', (event: MouseEvent) => {
          this.zone.run(() => this.updateTooltipPosition(event));
        });

        // Click - select and emit state name, keep tooltip visible for selected state
        path.addEventListener('click', () => {
          const nameToEmit = stateName || this.getStateName(path);
          this.zone.run(() => {
            // Clear previous selection highlight
            if (selectedPath && selectedPath !== path) {
              selectedPath.classList.remove('hovered');
            }
            // Mark this path as selected
            selectedPath = path;
            path.classList.add('hovered');

            // Show persistent tooltip for the selected state
            this.showTooltipAtPath(path, nameToEmit);

            this.stateSelected.emit(nameToEmit);
          });
        });
      });

      // Default select Tamil Nadu once SVG is ready
      if (tamilNaduPath) {
        selectedPath = tamilNaduPath as SVGPathElement;
        selectedPath.classList.add('hovered');
        this.zone.run(() => {
          this.showTooltipAtPath(selectedPath as SVGPathElement, defaultStateName);
          this.stateSelected.emit(defaultStateName);
        });
      }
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

  private showTooltipAtPath(path: SVGPathElement, text: string): void {
    if (!text) {
      this.tooltipVisible = false;
      return;
    }

    const wrapper = document.querySelector('.india-map-wrapper') as HTMLElement | null;
    const rect = path.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    if (wrapper) {
      const wrapperRect = wrapper.getBoundingClientRect();
      this.tooltipX = centerX ;
      this.tooltipY = centerY ;
    } else {
      this.tooltipX = centerX + 15;
      this.tooltipY = centerY + 15;
    }

    this.tooltipVisible = true;
    this.tooltipText = text;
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
