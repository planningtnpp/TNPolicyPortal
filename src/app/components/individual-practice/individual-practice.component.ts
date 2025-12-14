import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-individual-practice',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './individual-practice.component.html',
  styleUrls: ['./individual-practice.component.scss']
})
export class IndividualPracticeComponent implements OnInit {
  practice: any;

  constructor(private route: ActivatedRoute, private router: Router, private location: Location) {
    this.practice = this.router.getCurrentNavigation()?.extras?.state?.['practice'] || {};
  }

  ngOnInit(): void {
    if (!this.practice || !this.practice.name) {
      this.router.navigate(['/admin-console']);
    }
  }

  goBack(): void {
    this.location.back();
  }

  openFile(): void {
    if (this.practice.fileUrl) {
      window.open(this.practice.fileUrl, '_blank');
    }
  }

  getPracticeImage(practice: any): string {
    return practice.imageUrl || 'https://via.placeholder.com/600x400?text=' + encodeURIComponent(practice.name || 'Practice');
  }
}
