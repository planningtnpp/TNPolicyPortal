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

  leftSourceUrl: string | null = null;
  rightSourceUrl: string | null = null;

  private leftTab: Window | null = null;
  private rightTab: Window | null = null;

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
    if (!this.leftSourceUrl) return;
    this.leftTab = window.open('about:blank', '_blank', 'noopener');
    void this.openSlotInNewTab('left');
  }

    openRightInNewTab(): void {
        const fileUrl = this.policy?.fileUrl;
        if (!this.rightSourceUrl) return;
        if (fileUrl) {
            window.open(fileUrl, '_blank', 'noopener');
            return;
        }
        else {
            this.rightTab = window.open('about:blank', '_blank', 'noopener');
            void this.openSlotInNewTab('right');
        }
    }

  private async openSlotInNewTab(slot: 'left' | 'right'): Promise<void> {
    const tab = slot === 'left' ? this.leftTab : this.rightTab;
    const objectUrl = slot === 'left' ? this.leftObjectUrl : this.rightObjectUrl;
    const sourceUrl = slot === 'left' ? this.leftSourceUrl : this.rightSourceUrl;

    if (objectUrl) {
      if (tab && !tab.closed) {
        tab.location.href = objectUrl;
      } else {
        window.open(objectUrl, '_blank', 'noopener');
      }
      return;
    }

    if (!sourceUrl) return;

    try {
      const response = await fetch(sourceUrl, { credentials: 'include' });
      if (!response.ok) throw new Error(`Failed to load file: ${response.status}`);

      const blob = await response.blob();
      const newObjectUrl = URL.createObjectURL(blob);

      const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.toEmbeddedViewerUrl(newObjectUrl));

      if (slot === 'left') {
        this.leftBlob = blob;
        if (this.leftObjectUrl) URL.revokeObjectURL(this.leftObjectUrl);
        this.leftObjectUrl = newObjectUrl;
        this.leftUrl = safeUrl;
      } else {
        this.rightBlob = blob;
        if (this.rightObjectUrl) URL.revokeObjectURL(this.rightObjectUrl);
        this.rightObjectUrl = newObjectUrl;
        this.rightUrl = safeUrl;
      }

      if (tab && !tab.closed) {
        tab.location.href = newObjectUrl;
      } else {
        window.open(newObjectUrl, '_blank', 'noopener');
      }
    } catch {
      // Avoid falling back to direct URL because some servers force download via Content-Disposition.
      if (tab && !tab.closed) {
        try {
          tab.document.title = 'Unable to open document';
          tab.document.body.innerHTML = `
            <div style="font-family: 'Poppins', sans-serif; padding: 16px; line-height: 1.5;">
              <h2 style="margin: 0 0 12px;">Unable to open the document</h2>
              <p style="margin: 0 0 8px;">The document could not be opened in a new tab (it may require authentication or be blocked by browser/network rules).</p>
              <p style="margin: 0;">Use the <strong>Download</strong> button to get the file.</p>
            </div>
          `;
        } catch {
          // ignore
        }
      }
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
    const url = policy?.policyBriefUrl ?? policy?.policyBriefUrl ?? policy?.documentUrl ?? policy?.documentURL;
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
    // Keep default browser PDF viewer UI (toolbar visible).
    return url;
  }
}
