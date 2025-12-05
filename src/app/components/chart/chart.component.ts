import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartModule } from 'primeng/chart';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule, FormsModule, ChartModule],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.scss'
})
export class ChartComponent implements OnInit {
  selectedCharts: string[] = ['bar', 'line'];
  
  chartOptions: { label: string; value: string }[] = [
    { label: 'Bar Chart', value: 'bar' },
    { label: 'Line Chart', value: 'line' },
    { label: 'Pie Chart', value: 'pie' },
    { label: 'Doughnut Chart', value: 'doughnut' },
    { label: 'Scatter Chart', value: 'scatter' },
    { label: 'Radar Chart', value: 'radar' },
    { label: 'Polar Area Chart', value: 'polarArea' },
    { label: 'Bubble Chart', value: 'bubble' }
  ];

  // Sample data for charts
  chartData: any;
  barChartOptions: any;
  lineChartOptions: any;
  pieChartOptions: any;
  doughnutChartOptions: any;
  scatterChartOptions: any;
  radarChartOptions: any;
  polarAreaChartOptions: any;
  bubbleChartOptions: any;

  ngOnInit() {
    this.initializeCharts();
  }

  initializeCharts() {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color');
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
    const surfaceColor = documentStyle.getPropertyValue('--surface-color');

    // Common chart data
    const commonData = {
      labels: ['2018', '2019', '2020', '2021', '2022'],
      datasets: [
        {
          label: 'Sales',
          data: [120, 150, 170, 140, 190],
          fill: false,
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          tension: 0.4,
          pointRadius: 6,
          pointBackgroundColor: '#667eea',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }
      ]
    };

    // Bar Chart
    this.barChartOptions = {
      indexAxis: 'x',
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: textColor, font: { size: 12, weight: 600 } }
        },
        title: {
          display: true,
          text: 'Sales Performance - Bar View',
          color: textColor,
          font: { size: 16, weight: 'bold' }
        }
      },
      scales: {
        x: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        },
        y: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        }
      }
    };

    // Line Chart
    this.lineChartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: textColor, font: { size: 12, weight: 600 } }
        },
        title: {
          display: true,
          text: 'Sales Trend - Line View',
          color: textColor,
          font: { size: 16, weight: 'bold' }
        }
      },
      scales: {
        x: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        },
        y: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        }
      }
    };

    // Pie Chart
    this.pieChartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: textColor, font: { size: 12, weight: 600 } }
        },
        title: {
          display: true,
          text: 'Distribution - Pie View',
          color: textColor,
          font: { size: 16, weight: 'bold' }
        }
      }
    };

    // Doughnut Chart
    this.doughnutChartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: textColor, font: { size: 12, weight: 600 } }
        },
        title: {
          display: true,
          text: 'Distribution - Doughnut View',
          color: textColor,
          font: { size: 16, weight: 'bold' }
        }
      }
    };

    // Area Chart
    this.scatterChartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: textColor, font: { size: 12, weight: 600 } }
        },
        title: {
          display: true,
          text: 'Data Points - Scatter View',
          color: textColor,
          font: { size: 16, weight: 'bold' }
        }
      },
      scales: {
        x: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        },
        y: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        }
      }
    };

    // Radar Chart
    this.radarChartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: textColor, font: { size: 12, weight: 600 } }
        },
        title: {
          display: true,
          text: 'Performance Metrics - Radar View',
          color: textColor,
          font: { size: 16, weight: 'bold' }
        }
      },
      scales: {
        r: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        }
      }
    };

    // Polar Area Chart
    this.polarAreaChartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: textColor, font: { size: 12, weight: 600 } }
        },
        title: {
          display: true,
          text: 'Performance Areas - Polar View',
          color: textColor,
          font: { size: 16, weight: 'bold' }
        }
      },
      scales: {
        r: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        }
      }
    };

    // Bubble Chart
    this.bubbleChartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: textColor, font: { size: 12, weight: 600 } }
        },
        title: {
          display: true,
          text: 'Correlation Analysis - Bubble View',
          color: textColor,
          font: { size: 16, weight: 'bold' }
        }
      },
      scales: {
        x: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        },
        y: {
          ticks: { color: textColorSecondary },
          grid: { color: '#e2e8f0' }
        }
      }
    };

    // Set chart data
    this.chartData = {
      labels: ['2018', '2019', '2020', '2021', '2022'],
      datasets: [
        {
          label: 'Dataset 1',
          data: [120, 150, 170, 140, 190],
          fill: true,
          backgroundColor: 'rgba(102, 126, 234, 0.2)',
          borderColor: '#667eea',
          borderWidth: 2
        },
        {
          label: 'Dataset 2',
          data: [100, 130, 150, 160, 180],
          fill: true,
          backgroundColor: 'rgba(118, 75, 162, 0.2)',
          borderColor: '#764ba2',
          borderWidth: 2
        }
      ]
    };
  }

  toggleChart(chartType: string) {
    const index = this.selectedCharts.indexOf(chartType);
    if (index > -1) {
      this.selectedCharts.splice(index, 1);
    } else {
      this.selectedCharts.push(chartType);
    }
  }

  isChartSelected(chartType: string): boolean {
    return this.selectedCharts.includes(chartType);
  }

  getChartLabel(chartType: string): string {
    return this.chartOptions.find(c => c.value === chartType)?.label || chartType;
  }
}
