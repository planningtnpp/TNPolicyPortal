import {
  Component,
  ElementRef,
  ViewChildren,
  QueryList,
  OnInit,
  AfterViewInit,
  OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MultiSelectModule } from 'primeng/multiselect';
import { Router } from '@angular/router';
import Chart, { registerables } from 'chart.js/auto';

Chart.register(...registerables);

type ChartType =
  | 'bar'
  | 'line'
  | 'pie'
  | 'doughnut'
  | 'scatter'
  | 'radar'
  | 'polarArea';

@Component({
  selector: 'app-graph-container',
  standalone: true,
  imports: [CommonModule, FormsModule, MultiSelectModule],
  templateUrl: './graph-container.component.html',
  styleUrls: ['./graph-container.component.scss']
})
export class GraphContainerComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChildren('chartCanvas')
  chartCanvases!: QueryList<ElementRef<HTMLCanvasElement>>;
  charts: Chart[] = [];

  chartTypes: { label: string; value: ChartType }[] = [
    { label: 'Bar', value: 'bar' },
    { label: 'Line', value: 'line' },
    { label: 'Pie', value: 'pie' },
    { label: 'Doughnut', value: 'doughnut' },
    { label: 'Scatter', value: 'scatter' },
    { label: 'Radar', value: 'radar' },
    { label: 'Polar Area', value: 'polarArea' }
  ];

  selectedChartTypes: ChartType[] = ['bar'];

  fields = ['year', 'value', 'district', 'sector'];

  selectedX: string = this.fields[0];
  selectedY: string = this.fields[1] ?? this.fields[0];

  chartAxisConfig: Map<number, { xAxis: string; yAxis: string }> = new Map();

  animationDuration = 800;

  data = [
    { year: '2018', value: 120, district: 'Chennai', sector: 'Health' },
    { year: '2019', value: 150, district: 'Coimbatore', sector: 'Education' },
    { year: '2020', value: 170, district: 'Madurai', sector: 'Agriculture' },
    { year: '2021', value: 140, district: 'Chennai', sector: 'Health' },
    { year: '2022', value: 190, district: 'Coimbatore', sector: 'Education' }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.initializeChartConfigs();
  }

  initializeChartConfigs(): void {
    this.selectedChartTypes.forEach((_, index) => {
      if (!this.chartAxisConfig.has(index)) {
        this.chartAxisConfig.set(index, {
          xAxis: this.selectedX,
          yAxis: this.selectedY
        });
      }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.renderCharts(), 0);
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  destroyCharts() {
    this.charts.forEach(chart => {
      try {
        chart.destroy();
      } catch {}
    });
    this.charts = [];
  }

  /** Get axis config for a specific chart */
  getChartAxisConfig(chartIndex: number) {
    if (!this.chartAxisConfig.has(chartIndex)) {
      this.chartAxisConfig.set(chartIndex, {
        xAxis: this.selectedX,
        yAxis: this.selectedY
      });
    }
    return this.chartAxisConfig.get(chartIndex)!;
  }

  /** Update specific chart's axis */
  updateChartAxis(chartIndex: number, axis: 'xAxis' | 'yAxis', value: string) {
    const config = this.getChartAxisConfig(chartIndex);
    config[axis] = value;
    this.updateCharts();
  }

  /** Safe field getter */
  getField(row: any, field: string) {
    return (row as Record<string, any>)[field];
  }

  /** Build dataset dynamically */
  getDataset(chartType: ChartType, chartIndex?: number) {
    const axisConfig = chartIndex !== undefined ? this.getChartAxisConfig(chartIndex) : { xAxis: this.selectedX, yAxis: this.selectedY };
    const xAxis = axisConfig.xAxis;
    const yAxis = axisConfig.yAxis;

    const labels = [
      ...new Set(this.data.map(row => String(this.getField(row, xAxis))))
    ];

    // Pie, Doughnut, Polar Area
    if (['pie', 'doughnut', 'polarArea'].includes(chartType)) {
      const map = new Map<string, number>();

      for (const row of this.data) {
        const key = String(this.getField(row, xAxis));
        const value = Number(this.getField(row, yAxis)) || 0;
        map.set(key, (map.get(key) || 0) + value);
      }

      return {
        labels: [...map.keys()],
        datasets: [{ data: [...map.values()], label: yAxis }]
      };
    }

    // Scatter
    if (chartType === 'scatter') {
      return {
        labels,
        datasets: [
          {
            label: `${yAxis} vs ${xAxis}`,
            data: this.data.map(row => ({
              x: this.getField(row, xAxis),
              y: Number(this.getField(row, yAxis))
            }))
          }
        ]
      };
    }

    // Default charts: Bar, Line, Radar
    return {
      labels,
      datasets: [
        {
          label: yAxis,
          data: labels.map(label =>
            this.data
              .filter(row => String(this.getField(row, xAxis)) === label)
              .reduce(
                (sum, row) =>
                  sum + Number(this.getField(row, yAxis)),
                0
              )
          )
        }
      ]
    };
  }

  /** Render all charts */
  renderCharts() {
    this.destroyCharts();

    this.chartCanvases.forEach((canvasRef, index) => {
      const chartType = this.selectedChartTypes[index];
      if (!chartType) return;

      const ctx = canvasRef.nativeElement;
      const axisConfig = this.getChartAxisConfig(index);

      const isAxisChart =
        !['pie', 'doughnut', 'polarArea'].includes(chartType);

      const config: any = {
        type: chartType,
        data: this.getDataset(chartType, index),
        options: {
          responsive: true,
          animation: { duration: this.animationDuration },

          // ADD AXIS TITLES FOR EACH CHART
          scales: isAxisChart
            ? {
                x: {
                  title: {
                    display: true,
                    text: `X: ${axisConfig.xAxis}`,
                    font: { size: 14, weight: 'bold' }
                  }
                },
                y: {
                  title: {
                    display: true,
                    text: `Y: ${axisConfig.yAxis}`,
                    font: { size: 14, weight: 'bold' }
                  }
                }
              }
            : {}
        }
      };

      this.charts.push(new Chart(ctx, config));
    });
  }

  /** Re-render charts on input changes */
  updateCharts() {
    setTimeout(() => this.renderCharts(), 20);
  }

  openChartGallery() {
    this.router.navigateByUrl('/charts');
  }
}
