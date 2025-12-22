import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-individual-practice',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './individual-practice.component.html',
  styleUrls: ['./individual-practice.component.scss']
})
export class IndividualPracticeComponent implements OnInit, OnDestroy {
  practice: any;
  pdfUrl: SafeResourceUrl | null = null;
  private pdfBlob: Blob | null = null;
  private pdfObjectUrl: string | null = null;

  constructor(
    private router: Router,
    private location: Location,
    private sanitizer: DomSanitizer
  ) {
    const navigation = this.router.getCurrentNavigation();
    const navigationPractice = navigation?.extras?.state?.['practice'];
    const locationStatePractice = (this.location.getState() as any)?.practice;
    this.practice = navigationPractice || locationStatePractice || {};
  }

  ngOnInit(): void {
    if (!this.practice || !this.practice.name) {
      this.router.navigate(['/admin-console']);
      return;
    }

    if (this.practice.fileUrl) {
      void this.loadPdf(this.practice.fileUrl);
    }
  }

  ngOnDestroy(): void {
    if (this.pdfObjectUrl) {
      URL.revokeObjectURL(this.pdfObjectUrl);
      this.pdfObjectUrl = null;
    }
    this.pdfBlob = null;
  }

  goBack(): void {
    this.location.back();
  }

  downloadPdf(): void {
    const fileUrl = this.practice?.fileUrl;
    if (!fileUrl) return;

    const downloadName = this.getPdfDownloadName();

    // If we already loaded the PDF as a blob for preview, reuse it for download.
    if (this.pdfBlob) {
      const objectUrl = URL.createObjectURL(this.pdfBlob);
      this.triggerBrowserDownload(objectUrl, downloadName);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
      return;
    }

    void this.downloadViaFetch(fileUrl, downloadName);
  }

  openPdfInNewTab(): void {
    const fileUrl = this.practice?.fileUrl;
    if (!fileUrl) return;
    window.open(fileUrl, '_blank', 'noopener');
  }

  private async loadPdf(fileUrl: string): Promise<void> {
    try {
      const response = await fetch(fileUrl, { credentials: 'include' });
      if (!response.ok) throw new Error(`Failed to load PDF: ${response.status}`);

      const blob = await response.blob();
      const pdfBlob = blob.type ? blob : new Blob([blob], { type: 'application/pdf' });

      this.pdfBlob = pdfBlob;

      this.pdfObjectUrl = URL.createObjectURL(pdfBlob);
      this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.toEmbeddedViewerUrl(this.pdfObjectUrl));
    } catch {
      // Fallback: try direct embed (works when server allows inline rendering)
      this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.toEmbeddedViewerUrl(fileUrl));
    }
  }

  private toEmbeddedViewerUrl(url: string): string {
    const flags = 'toolbar=0&navpanes=0&scrollbar=0';
    if (url.includes('#')) {
      return `${url}&${flags}`;
    }
    return `${url}#${flags}`;
  }

  private async downloadViaFetch(fileUrl: string, downloadName: string): Promise<void> {
    try {
      const response = await fetch(fileUrl, { credentials: 'include' });
      if (!response.ok) throw new Error(`Failed to download PDF: ${response.status}`);

      const blob = await response.blob();
      const pdfBlob = blob.type ? blob : new Blob([blob], { type: 'application/pdf' });

      // Cache for future downloads.
      this.pdfBlob = pdfBlob;

      const objectUrl = URL.createObjectURL(pdfBlob);
      this.triggerBrowserDownload(objectUrl, downloadName);

      setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
    } catch {
      // No direct-URL fallback here: browsers may open the PDF instead of downloading.
      // If fetch is blocked (CORS/auth), we cannot force a download safely from the client.
      console.warn('PDF download failed (fetch blocked). Falling back to opening in new tab.');
      window.open(fileUrl, '_blank', 'noopener');
    }
  }

  private triggerBrowserDownload(href: string, fileName: string): void {
    const a = document.createElement('a');
    a.href = href;
    a.download = fileName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  private getPdfDownloadName(): string {
    const rawName = (this.practice?.name || 'practice').toString();
    const safe = rawName.replace(/[\\/:*?"<>|]+/g, '-').trim();
    return `${safe || 'practice'}.pdf`;
  }

  getLocationDisplay(practice: any): string {
    if (!practice) return '';
    const district = (practice.district || '').toString().trim();
    const state = (practice.state || '').toString().trim();
    const country = (practice.country || '').toString().trim();

    if (district) return [district, state, country].filter(Boolean).join(', ');
    if (state) return [state, country].filter(Boolean).join(', ');
    return [country].filter(Boolean).join(', ');
  }
}
