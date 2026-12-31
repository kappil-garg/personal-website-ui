import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationSkipped,
  NavigationStart,
  Router,
} from '@angular/router';
import { filter } from 'rxjs/operators';
import { PortfolioService } from '../../services/portfolio.service';
import { ExperienceService } from '../../services/experience.service';
import { ProjectService } from '../../services/project.service';
import { BlogService } from '../../services/blog.service';

@Injectable({
  providedIn: 'root',
})
export class PageLoadingService {
  private readonly COPY_DELAY_MS = 2500;
  private readonly LOADING_MESSAGE =
    'First load might take a little longer. This site is on a free server, so the first boot can be slow. Thanks for waiting.';
  private readonly PATIENCE_QUOTES = [
    'Patience is the companion of wisdom.',
    'Adopt the pace of nature: her secret is patience.',
    'Have patience. All things are difficult before they become easy.',
    'The two most powerful warriors are patience and time.',
    'Patience and perseverance have a magical effect before which difficulties disappear.',
    'Genius is eternal patience.',
  ];

  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly portfolioService = inject(PortfolioService);
  private readonly experienceService = inject(ExperienceService);
  private readonly projectService = inject(ProjectService);
  private readonly blogService = inject(BlogService);

  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly isNavigatingSignal = signal(false);
  private readonly currentPathSignal = signal(this.normalizePath(this.router.url));
  private readonly showDelayedCopySignal = signal(false);
  private readonly selectedQuoteSignal = signal(this.PATIENCE_QUOTES[0]);

  private delayTimer: ReturnType<typeof setTimeout> | null = null;
  private lastQuoteIndex = -1;
  private activeNavigationId: number | null = null;

  readonly isOverlayVisible = computed(
    () => this.isNavigatingSignal() || this.isCurrentPageDataPending(),
  );

  readonly overlayCopyVisible = computed(
    () => this.isOverlayVisible() && this.showDelayedCopySignal(),
  );

  readonly overlayMessage = computed(() => {
    if (!this.isOverlayVisible()) {
      return undefined;
    }
    return this.LOADING_MESSAGE;
  });

  readonly overlayQuote = computed(() => {
    if (!this.isOverlayVisible()) {
      return undefined;
    }
    return this.selectedQuoteSignal();
  });

  constructor() {
    this.router.events
      .pipe(
        filter(
          (event) =>
            event instanceof NavigationStart ||
            event instanceof NavigationEnd ||
            event instanceof NavigationCancel ||
            event instanceof NavigationError ||
            event instanceof NavigationSkipped,
        ),
      )
      .subscribe((event) => {
        if (event instanceof NavigationStart) {
          this.activeNavigationId = event.id;
          this.isNavigatingSignal.set(true);
          this.currentPathSignal.set(this.normalizePath(event.url));
          return;
        }
        if (this.activeNavigationId !== null && event.id !== this.activeNavigationId) {
          return;
        }
        this.activeNavigationId = null;
        this.isNavigatingSignal.set(false);
        if (event instanceof NavigationEnd) {
          this.currentPathSignal.set(this.normalizePath(event.urlAfterRedirects || event.url));
          return;
        }
        this.currentPathSignal.set(this.normalizePath(this.router.url));
      });
    effect(() => {
      const visible = this.isOverlayVisible();
      if (!visible) {
        this.clearDelayTimer();
        this.showDelayedCopySignal.set(false);
        return;
      }
      if (!this.isBrowser || this.delayTimer || this.showDelayedCopySignal()) {
        return;
      }
      this.pickQuote();
      this.delayTimer = setTimeout(() => {
        this.showDelayedCopySignal.set(true);
        this.delayTimer = null;
      }, this.COPY_DELAY_MS);
    });
  }

  private isCurrentPageDataPending(): boolean {
    const path = this.currentPathSignal();

    if (path === '/home' || path === '/') {
      return (
        this.portfolioService.loading() ||
        (!this.portfolioService.personalInfo() && !this.portfolioService.error())
      );
    }

    if (path === '/contact') {
      return (
        !this.portfolioService.personalInfo() &&
        (this.portfolioService.loading() || !this.portfolioService.hasDataLoaded) &&
        !this.portfolioService.error()
      );
    }

    if (path === '/experience') {
      return (
        this.experienceService.loading() ||
        (!this.experienceService.hasCompletedFetch &&
          this.experienceService.experiences().length === 0 &&
          !this.experienceService.error())
      );
    }

    if (path === '/projects') {
      return (
        this.projectService.loading() ||
        (!this.projectService.hasCompletedFetch &&
          this.projectService.projects().length === 0 &&
          !this.projectService.error())
      );
    }

    if (/^\/projects\/[^/]+$/.test(path)) {
      return this.projectService.loading();
    }

    if (path === '/blogs') {
      return (
        this.blogService.loading() ||
        (!this.blogService.hasFullListLoaded && !this.blogService.error())
      );
    }

    if (path.startsWith('/blogs/')) {
      return this.blogService.loading();
    }

    return false;
  }

  private normalizePath(url: string): string {
    const path = url.split('?')[0].split('#')[0];
    return path || '/';
  }

  private pickQuote(): void {
    if (this.PATIENCE_QUOTES.length === 1) {
      this.selectedQuoteSignal.set(this.PATIENCE_QUOTES[0]);
      return;
    }
    let index = Math.floor(Math.random() * this.PATIENCE_QUOTES.length);
    if (index === this.lastQuoteIndex) {
      index = (index + 1) % this.PATIENCE_QUOTES.length;
    }
    this.lastQuoteIndex = index;
    this.selectedQuoteSignal.set(this.PATIENCE_QUOTES[index]);
  }

  private clearDelayTimer(): void {
    if (this.delayTimer) {
      clearTimeout(this.delayTimer);
      this.delayTimer = null;
    }
  }
}
