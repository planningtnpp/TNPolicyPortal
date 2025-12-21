import { Directive, ElementRef, HostListener, NgZone, OnDestroy, AfterViewInit } from '@angular/core';

@Directive({
  selector: '[appEllipsisTooltip]',
  standalone: true
})
export class EllipsisTooltipDirective implements AfterViewInit, OnDestroy {
  private rafId: number | null = null;

  constructor(private elRef: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    // Defer measurement until after layout.
    this.scheduleUpdate();
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.updateTitle();
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.scheduleUpdate();
  }

  private scheduleUpdate(): void {
    // Run outside Angular to avoid change detection churn on resize.
    this.zone.runOutsideAngular(() => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
      }
      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        this.updateTitle();
      });
    });
  }

  private updateTitle(): void {
    const el = this.elRef.nativeElement;

    // Only show tooltip if the rendered text is actually truncated.
    const isTruncated = el.scrollWidth > el.clientWidth + 1;
    const text = (el.textContent || '').trim();

    if (isTruncated && text) {
      el.setAttribute('title', text);
    } else {
      el.removeAttribute('title');
    }
  }
}
