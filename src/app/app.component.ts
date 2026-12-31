import {
  Component,
  OnInit,
  OnDestroy,
  WritableSignal,
  inject,
  PLATFORM_ID,
  signal,
  effect,
} from '@angular/core';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';
import { NavigationComponent } from './shared/navigation/navigation.component';
import { FooterComponent } from './shared/footer/footer.component';
import { PortfolioChatWidgetComponent } from './shared/components/portfolio-chat-widget/portfolio-chat-widget.component';
import { LoadingSpinnerComponent } from './shared/components/loading-spinner/loading-spinner.component';
import { PageLoadingService } from './shared/services/page-loading.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavigationComponent,
    FooterComponent,
    PortfolioChatWidgetComponent,
    LoadingSpinnerComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  readonly pageLoading = inject(PageLoadingService);
  isBlogDetailRoute: WritableSignal<boolean> = signal(false);
  isProjectDetailRoute: WritableSignal<boolean> = signal(false);
  private overlayScrollLocked = false;

  constructor() {
    effect(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }
      if (this.pageLoading.isOverlayVisible()) {
        this.lockBodyScroll();
      } else {
        this.unlockBodyScroll();
      }
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe((event) => {
          window.scrollTo(0, 0);
          const navEnd = event as NavigationEnd;
          const url = navEnd.urlAfterRedirects || navEnd.url;
          const path = url.split('?')[0];
          this.isBlogDetailRoute.set(path.startsWith('/blogs/'));
          this.isProjectDetailRoute.set(/^\/projects\/[^/]+$/.test(path));
        });
      // Initialize route flag for first load
      const currentUrl = this.router.url.split('?')[0];
      this.isBlogDetailRoute.set(currentUrl.startsWith('/blogs/'));
      this.isProjectDetailRoute.set(/^\/projects\/[^/]+$/.test(currentUrl));
    }
  }

  ngOnDestroy(): void {
    this.unlockBodyScroll();
  }

  private lockBodyScroll(): void {
    if (this.overlayScrollLocked) {
      return;
    }
    const body = document.body;
    body.style.overflow = 'hidden';
    this.overlayScrollLocked = true;
  }

  private unlockBodyScroll(): void {
    if (!this.overlayScrollLocked) {
      return;
    }
    const body = document.body;
    body.style.overflow = '';
    this.overlayScrollLocked = false;
  }
}
