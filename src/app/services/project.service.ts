import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, finalize, map, timeout, TimeoutError } from 'rxjs';
import { Project } from '../models/project.interface';
import { ApiResponse } from '../models/api-response.interface';
import { environment } from '../../environments/environment';
import { EnvironmentService } from '../shared/services/environment.service';
import { APP_CONSTANTS } from '../shared/constants/app.constants';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private readonly API_BASE_URL = `${environment.apiUrl}/projects`;

  private readonly CACHE_TTL_MS = 10 * 60 * 1000;
  private readonly REQUEST_TIMEOUT_MS = APP_CONSTANTS.API.PAGE_DATA_TIMEOUT_MS;

  private http = inject(HttpClient);
  private environmentService = inject(EnvironmentService);

  private loadingSignal = signal<boolean>(false);
  private projectsSignal = signal<Project[]>([]);
  private errorSignal = signal<string | null>(null);

  private hasFetched = false;
  private hasFetchedDetail = false;
  private lastFetchedAt: number | null = null;

  error = this.errorSignal.asReadonly();
  loading = this.loadingSignal.asReadonly();
  projects = this.projectsSignal.asReadonly();

  get hasDataLoaded(): boolean {
    return this.hasFetched && this.projectsSignal().length > 0;
  }

  get hasCompletedFetch(): boolean {
    return this.hasFetched;
  }

  get hasCompletedDetailFetch(): boolean {
    return this.hasFetchedDetail;
  }

  private isCacheFresh(): boolean {
    if (!this.lastFetchedAt) return false;
    return Date.now() - this.lastFetchedAt < this.CACHE_TTL_MS;
  }

  fetchProjects(options: { forceRefresh?: boolean } = {}): Observable<Project[]> {
    const shouldUseCache = !options.forceRefresh && this.hasFetched && this.isCacheFresh();
    if (shouldUseCache) {
      return of(this.projectsSignal());
    }
    this.errorSignal.set(null);
    this.loadingSignal.set(true);
    return this.http.get<ApiResponse<Project[]>>(`${this.API_BASE_URL}`).pipe(
      timeout(this.REQUEST_TIMEOUT_MS),
      map((response) => {
        const projects = response.data || [];
        const sortedProjects = projects.sort(
          (a, b) => (b.displayOrder ?? 0) - (a.displayOrder ?? 0),
        );
        this.projectsSignal.set(sortedProjects);
        this.errorSignal.set(null);
        this.hasFetched = true;
        this.lastFetchedAt = Date.now();
        return sortedProjects;
      }),
      catchError((error) => {
        const hasExistingData = this.projectsSignal().length > 0;
        if (error instanceof TimeoutError) {
          this.environmentService.warn(
            'Project request timed out after',
            this.REQUEST_TIMEOUT_MS,
            'ms',
          );
        } else {
          this.environmentService.warn('Error fetching projects:', error);
        }
        if (!hasExistingData) {
          this.errorSignal.set('Project data is temporarily unavailable. Please try again later.');
        } else {
          this.errorSignal.set(null);
        }
        return of(this.projectsSignal());
      }),
      finalize(() => {
        this.loadingSignal.set(false);
      }),
    );
  }

  fetchProjectById(id: string): Observable<Project | null> {
    const cached = this.projectsSignal().find((project) => project.id === id);
    if (cached) {
      this.hasFetchedDetail = true;
      return of(cached);
    }
    this.loadingSignal.set(true);
    return this.http.get<ApiResponse<Project>>(`${this.API_BASE_URL}/${id}`).pipe(
      timeout(this.REQUEST_TIMEOUT_MS),
      map((response) => {
        const project = response.data ?? null;
        if (project) {
          this.hasFetchedDetail = true;
        }
        return project;
      }),
      catchError((error) => {
        if (error instanceof TimeoutError) {
          this.environmentService.warn(
            'Project detail request timed out after',
            this.REQUEST_TIMEOUT_MS,
            'ms',
          );
        } else {
          this.environmentService.warn('Error fetching project detail:', error);
        }
        return of(null);
      }),
      finalize(() => {
        this.loadingSignal.set(false);
      }),
    );
  }
}
