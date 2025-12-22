import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-individual-policy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './individual-policy.component.html',
  styleUrls: ['./individual-policy.component.scss']
})
export class IndividualPolicyComponent implements OnInit, OnDestroy {
  policy: any;

  leftUrl: SafeResourceUrl | null = null;
  rightUrl: SafeResourceUrl | null = null;

  private leftObjectUrl: string | null = null;
  private rightObjectUrl: string | null = null;

  private leftBlob: Blob | null = null;
  private rightBlob: Blob | null = null;

  private leftSourceUrl: string | null = null;
  private rightSourceUrl: string | null = null;

  constructor(
    private router: Router,
    private location: Location,
    private sanitizer: DomSanitizer
  ) {
    const navigation = this.router.getCurrentNavigation();
    const navigationPolicy = navigation?.extras?.state?.['policy'];
    const locationStatePolicy = (this.location.getState() as any)?.policy;
    this.policy = navigationPolicy || locationStatePolicy || {};
  }

  ngOnInit(): void {
    if (!this.policy || !this.policy.name) {
      // If the user refreshed the page, router state may be empty.
      this.router.navigateByUrl('/admin');
      return;
    }

    const leftFileUrl = this.getPrimaryDocumentUrl(this.policy);
    const rightFileUrl = this.getPolicyBriefUrl(this.policy);

    this.leftSourceUrl = leftFileUrl;
    this.rightSourceUrl = rightFileUrl;

    if (leftFileUrl) {
      void this.loadIntoSlot('left', leftFileUrl);
    }

    if (rightFileUrl) {
      void this.loadIntoSlot('right', rightFileUrl);
    }
  }

  ngOnDestroy(): void {
    if (this.leftObjectUrl) {
      URL.revokeObjectURL(this.leftObjectUrl);
      this.leftObjectUrl = null;
    }
    if (this.rightObjectUrl) {
      URL.revokeObjectURL(this.rightObjectUrl);
      this.rightObjectUrl = null;
    }

    this.leftBlob = null;
    this.rightBlob = null;
  }

  goBack(): void {
    this.location.back();
  }

  openLeftInNewTab(): void {
    if (this.leftSourceUrl) {
      window.open(this.leftSourceUrl, '_blank', 'noopener');
    }
  }

  openRightInNewTab(): void {
    if (this.rightSourceUrl) {
      window.open(this.rightSourceUrl, '_blank', 'noopener');
    }
  }

  downloadLeft(): void {
    const name = this.getDownloadName('document');
    if (this.leftBlob) {
      this.downloadBlob(this.leftBlob, name);
      return;
    }
    if (this.leftSourceUrl) {
      void this.downloadViaFetch(this.leftSourceUrl, name);
    }
  }

  downloadRight(): void {
    const name = this.getDownloadName('policy-brief');
    if (this.rightBlob) {
      this.downloadBlob(this.rightBlob, name);
      return;
    }
    if (this.rightSourceUrl) {
      void this.downloadViaFetch(this.rightSourceUrl, name);
    }
  }

  private getPrimaryDocumentUrl(policy: any): string | null {
    const url = policy?.fileUrl ?? policy?.fileURL ?? policy?.documentUrl ?? policy?.documentURL;
    return typeof url === 'string' && url.trim() ? url.trim() : null;
  }

  private getPolicyBriefUrl(policy: any): string | null {
    const url =
      policy?.policyBriefUrl ??
      policy?.policyBriefURL ??
      policy?.policyBriefFileUrl ??
      policy?.briefUrl ??
      policy?.policyBrief;

    return typeof url === 'string' && url.trim() ? url.trim() : null;
  }

  private async loadIntoSlot(slot: 'left' | 'right', fileUrl: string): Promise<void> {
    try {
      const response = await fetch(fileUrl, { credentials: 'include' });
      if (!response.ok) throw new Error(`Failed to load file: ${response.status}`);

      const blob = await response.blob();

      if (slot === 'left') {
        this.leftBlob = blob;
      } else {
        this.rightBlob = blob;
      }

      const objectUrl = URL.createObjectURL(blob);
      const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.toEmbeddedViewerUrl(objectUrl));

      if (slot === 'left') {
        if (this.leftObjectUrl) URL.revokeObjectURL(this.leftObjectUrl);
        this.leftObjectUrl = objectUrl;
        this.leftUrl = safeUrl;
      } else {
        if (this.rightObjectUrl) URL.revokeObjectURL(this.rightObjectUrl);
        this.rightObjectUrl = objectUrl;
        this.rightUrl = safeUrl;
      }
    } catch {
      // Fallback: try direct embed (works if server allows inline rendering)
      const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.toEmbeddedViewerUrl(fileUrl));
      if (slot === 'left') {
        this.leftUrl = safeUrl;
      } else {
        this.rightUrl = safeUrl;
      }
    }
  }

  private async downloadViaFetch(fileUrl: string, downloadName: string): Promise<void> {
    try {
      const response = await fetch(fileUrl, { credentials: 'include' });
      if (!response.ok) throw new Error(`Failed to download file: ${response.status}`);

      const blob = await response.blob();
      this.downloadBlob(blob, downloadName);
    } catch {
      // If fetch is blocked (CORS/auth), fall back to a direct navigation.
      // If the server sends Content-Disposition: attachment, the browser will download it.
      this.openDirectDownload(fileUrl);
    }
  }

  private downloadBlob(blob: Blob, downloadName: string): void {
    const objectUrl = URL.createObjectURL(blob);
    this.triggerBrowserDownload(objectUrl, downloadName);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
  }

  private openDirectDownload(fileUrl: string): void {
    const a = document.createElement('a');
    a.href = fileUrl;
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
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

  private getDownloadName(kind: 'document' | 'policy-brief'): string {
    const rawName = (this.policy?.name || 'policy').toString();
    const safe = rawName.replace(/[\\/:*?"<>|]+/g, '-').trim();
    const suffix = kind === 'document' ? 'document' : 'policy-brief';
    return `${safe || 'policy'}-${suffix}.pdf`;
  }

  private toEmbeddedViewerUrl(url: string): string {
    const flags = 'toolbar=0&navpanes=0&scrollbar=0';
    if (url.includes('#')) {
      return `${url}&${flags}`;
    }
    return `${url}#${flags}`;
  }
}
