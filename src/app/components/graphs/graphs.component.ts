import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { SectorService } from '../../services/sector.service';
import { StatsService } from '../../services/stats.service';
import { FormsModule } from '@angular/forms';
import Chart from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';

Chart.register(ChartDataLabels);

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
  bestPracticesChartData: any;
  policiesChartData: any;
  options: any;


  constructor(public sectorService: SectorService, public statsService: StatsService) {}

  ngOnInit(): void {
    this.loadBestPracticesChartData();
    this.loadPoliciesChartData();
  }

  loadBestPracticesChartData(): void {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color') || '#495057';
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary') || '#6c757d';
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border') || '#dee2e6';

    const bestPracticesData = this.stats.bestPractices.data.bestPracticesData;
    import('../../components/filter-sidebar/filter-options.constants').then(module => {
      const sectors = module.FILTER_OPTIONS.sectors.map((s: any) => s.label || s.name);
      // Create a horizontal linear gradient for the bars
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 40;
      const ctx = canvas.getContext('2d');
      let gradient: CanvasGradient | string = '#6C63FF';
      if (ctx) {
        const tnPrimary = getComputedStyle(document.documentElement).getPropertyValue('--tn-primary') || '#6C63FF';
        const tnPrimaryLight = getComputedStyle(document.documentElement).getPropertyValue('--tn-primary-light') || '#A7C7E7';
        gradient = ctx.createLinearGradient(0, 0, 400, 0);
        gradient.addColorStop(0, tnPrimary.trim());
        gradient.addColorStop(1, tnPrimaryLight.trim());
      }
      const colorPalette = Array(sectors.length).fill(gradient);
      // Count best practices per sector
      const sectorCounts: { [key: string]: number } = {};
      sectors.forEach((sector: string) => { sectorCounts[sector] = 0; });
      bestPracticesData.forEach((bp: any) => {
        if (bp.sectors && sectorCounts.hasOwnProperty(bp.sectors)) {
          sectorCounts[bp.sectors]++;
        }
      });
      const counts = sectors.map((sector: string) => sectorCounts[sector]);
      this.bestPracticesChartData = {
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
                plugins: {
                  legend: {
                    labels: {
                      color: textColor
                    }
                  },
                  datalabels: {
                    anchor: 'center',
                    align: 'center',
                    color: '#ffffff',
                    font: {
                      weight: 'bold',
                      size: 14
                    },
                    formatter: function(value: any) {
                      return value === 0 ? '' : value;
                    }
                  }
                },
        indexAxis: 'y',
        maintainAspectRatio: false,
        aspectRatio: 0.8,
        scales: {
          x: {
            ticks: {
              display: false
            },
            grid: {
              display: false,
              drawBorder: false
            },
            title: {
              display: false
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
              display: false,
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

    loadPoliciesChartData(): void {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color') || '#495057';
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary') || '#6c757d';
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border') || '#dee2e6';

    const policiesData = this.stats.policies.data.policyData;
    import('../../components/filter-sidebar/filter-options.constants').then(module => {
      const sectors = module.FILTER_OPTIONS.sectors.map((s: any) => s.label || s.name);
      // Create a horizontal linear gradient for the bars
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 40;
      const ctx = canvas.getContext('2d');
      let gradient: CanvasGradient | string = '#6C63FF';
      if (ctx) {
        const tnPrimary = getComputedStyle(document.documentElement).getPropertyValue('--tn-primary') || '#6C63FF';
        const tnPrimaryLight = getComputedStyle(document.documentElement).getPropertyValue('--tn-primary-light') || '#A7C7E7';
        gradient = ctx.createLinearGradient(0, 0, 400, 0);
        gradient.addColorStop(0, tnPrimary.trim());
        gradient.addColorStop(1, tnPrimaryLight.trim());
      }
      const colorPalette = Array(sectors.length).fill(gradient);
      // Count policies per sector
      const sectorCounts: { [key: string]: number } = {};
      sectors.forEach((sector: string) => { sectorCounts[sector] = 0; });
      policiesData.forEach((policy: any) => {
        if (policy.sectors && sectorCounts.hasOwnProperty(policy.sectors)) {
          sectorCounts[policy.sectors]++;
        }
      });
      const counts = sectors.map((sector: string) => sectorCounts[sector]);
      this.policiesChartData = {
        labels: sectors,
        datasets: [
          {
            label: 'Policies by Sector',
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
          datalabels: {
            anchor: 'center',
            align: 'center',
            color: '#ffffff',
            font: {
              weight: 'bold',
              size: 14
            },
            formatter: function(value: any) {
              return value === 0 ? '' : value;
            }
          }
        },
        scales: {
          x: {
            ticks: {
              display: false
            },
            grid: {
              display: false,
              drawBorder: false
            },
            title: {
              display: false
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
              display: false,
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

