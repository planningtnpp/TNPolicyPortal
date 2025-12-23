import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-individual-practice',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './individual-practice.component.html',
  styleUrls: ['./individual-practice.component.scss']
})
export class IndividualPracticeComponent implements OnInit, OnDestroy {
  practice: any;
  private pdfObjectUrl: string | null = null;

  constructor(
    private router: Router,
    private location: Location,
    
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
  }

  ngOnDestroy(): void {
    if (this.pdfObjectUrl) {
      URL.revokeObjectURL(this.pdfObjectUrl);
      this.pdfObjectUrl = null;
    }
  }

  goBack(): void {
    this.location.back();
  }

  downloadPdf(): void {
    const fileUrl = this.practice?.fileUrl;
    if (!fileUrl) return;

    const downloadName = this.getPdfDownloadName();

    void this.downloadViaFetch(fileUrl, downloadName);
  }

  openPdfInNewTab(): void {
    const fileUrl = this.practice?.fileUrl;
    if (!fileUrl) return;

    if (this.pdfObjectUrl) {
      window.open(this.pdfObjectUrl, '_blank', 'noopener');
      return;
    }

    const newTab = window.open('about:blank', '_blank', 'noopener');
    void this.openPdfViaFetchInNewTab(fileUrl, newTab);
  }

  private async openPdfViaFetchInNewTab(fileUrl: string, newTab: Window | null): Promise<void> {
    try {
      const response = await fetch(fileUrl, { credentials: 'include' });
      if (!response.ok) throw new Error(`Failed to load PDF: ${response.status}`);

      const blob = await response.blob();
      const pdfBlob = blob.type ? blob : new Blob([blob], { type: 'application/pdf' });

      this.pdfObjectUrl = URL.createObjectURL(pdfBlob);

      if (newTab && !newTab.closed) {
        newTab.location.href = this.pdfObjectUrl;
      } else {
        window.open(this.pdfObjectUrl, '_blank', 'noopener');
      }
    } catch {
      // If the server forces downloads (Content-Disposition: attachment) and fetch is blocked,
      // we cannot guarantee in-browser viewing. Intentionally avoid falling back to direct URL.
      console.warn('Open in new tab failed (fetch blocked or unavailable).');

      if (newTab && !newTab.closed) {
        try {
          newTab.document.title = 'Unable to open document';
          newTab.document.body.innerHTML = `
            <div style="font-family: Arial, sans-serif; padding: 16px; line-height: 1.5;">
              <h2 style="margin: 0 0 12px;">Unable to open the document</h2>
              <p style="margin: 0 0 8px;">The document could not be opened in a new tab (it may require authentication or be blocked by browser/network rules).</p>
              <p style="margin: 0;">Use the <strong>Download</strong> button to get the file.</p>
            </div>
          `;
        } catch {
          // Ignore if we can't write to the tab for any reason.
        }
      }
    }
  }

  private async downloadViaFetch(fileUrl: string, downloadName: string): Promise<void> {
    try {
      const response = await fetch(fileUrl, { credentials: 'include' });
      if (!response.ok) throw new Error(`Failed to download PDF: ${response.status}`);

      const blob = await response.blob();
      const pdfBlob = blob.type ? blob : new Blob([blob], { type: 'application/pdf' });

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
