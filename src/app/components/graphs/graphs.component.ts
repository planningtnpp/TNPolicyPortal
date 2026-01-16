import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { SectorService } from '../../services/sector.service';
import { StatsService } from '../../services/stats.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-graphs',
  standalone: true,
  imports: [CommonModule, FormsModule, ChartModule],
  templateUrl: './graphs.component.html',
  styleUrls: ['./graphs.component.css']
})
export class GraphsComponent implements OnInit {
@Input() stats: any;

  selectedGraphType: string = 'bestPractices';
  data: any;
  options: any;


  constructor(public sectorService: SectorService, public statsService: StatsService) {}

  ngOnInit(): void {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color') || '#495057';
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary') || '#6c757d';
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border') || '#dee2e6';

    // Get best practices data from StatsService
    const bestPracticesData = this.stats.bestPractices.data.bestPracticesData
    import('../../components/filter-sidebar/filter-options.constants').then(module => {
      const sectors = module.FILTER_OPTIONS.sectors.map((s: any) => s.label || s.name);
      const colorPalette = [
        '#F76C6C', '#FFD166', '#FFE066', '#06D6A0', '#A7C7E7', '#6C63FF', '#118AB2', '#EF476F', '#FFD166', '#06D6A0', '#A7C7E7', '#6C63FF', '#118AB2', '#F76C6C'
      ];
      // Count best practices per sector
      const sectorCounts: { [key: string]: number } = {};
      sectors.forEach((sector: string) => { sectorCounts[sector] = 0; });
      bestPracticesData.forEach((bp: any) => {
        if (bp.sectors && sectorCounts.hasOwnProperty(bp.sectors)) {
          sectorCounts[bp.sectors]++;
        }
      });
      const counts = sectors.map((sector: string) => sectorCounts[sector]);
      this.data = {
        labels: sectors,
        datasets: [
          {
            label: 'Best Practices by Sector',
            backgroundColor: colorPalette.slice(0, sectors.length),
            borderColor: colorPalette.slice(0, sectors.length),
            data: counts
          }
        ]
      };
      this.options = {
        indexAxis: 'y',
        maintainAspectRatio: false,
        aspectRatio: 0.8,
        plugins: {
          legend: {
            labels: {
              color: textColor
            }
          },
     
        },
        scales: {
          x: {
            ticks: {
              color: textColorSecondary,
              font: {
                weight: 500
              }
            },
            grid: {
              color: surfaceBorder,
              drawBorder: false
            },
            title: {
              display: true,
              text: 'Count',
              color: textColor
            }
          },
          y: {
            ticks: {
              color: textColorSecondary,
              font: {
                weight: 500
              }
            },
            grid: {
              color: surfaceBorder,
              drawBorder: false
            },
            title: {
              display: true,
              text: 'Sector',
              color: textColor
            }
          }
        }
      };
    });
  }

}

