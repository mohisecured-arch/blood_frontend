import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiEnvelope } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  private get baseUrl(): string {
    if (isPlatformBrowser(this.platformId)) {
      return '/api/v1';
    }
    const nodeEnv = (
      globalThis as { process?: { env?: Record<string, string | undefined> } }
    ).process?.env;
    const internalUrl = nodeEnv?.['API_INTERNAL_URL'];
    if (internalUrl) {
      return internalUrl.replace(/\/$/, '');
    }
    const proxyOrigin = nodeEnv?.['API_PROXY_ORIGIN'];
    if (proxyOrigin) {
      const normalized = proxyOrigin.startsWith('http')
        ? proxyOrigin
        : `http://${proxyOrigin}`;
      return `${normalized.replace(/\/$/, '')}/api/v1`;
    }
    return 'http://localhost:3000/api/v1';
  }

  private buildParams(query?: Record<string, unknown>): HttpParams {
    let params = new HttpParams();
    if (!query) return params;
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') {
        params = params.set(k, String(v));
      }
    }
    return params;
  }

  get<T>(path: string, query?: Record<string, unknown>): Observable<T> {
    return this.http
      .get<ApiEnvelope<T>>(`${this.baseUrl}${path}`, {
        params: this.buildParams(query),
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  getPaged<T>(
    path: string,
    query?: Record<string, unknown>,
  ): Observable<{ items: T; meta: NonNullable<ApiEnvelope<T>['meta']> }> {
    return this.http
      .get<ApiEnvelope<T>>(`${this.baseUrl}${path}`, {
        params: this.buildParams(query),
        withCredentials: true,
      })
      .pipe(
        map((res) => ({
          items: res.data,
          meta: res.meta ?? {
            page: 1,
            limit: 12,
            total: 0,
            totalPages: 1,
            hasNext: false,
            hasPrev: false,
          },
        })),
      );
  }

  post<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http
      .post<ApiEnvelope<T>>(`${this.baseUrl}${path}`, body, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  put<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http
      .put<ApiEnvelope<T>>(`${this.baseUrl}${path}`, body, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  patch<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http
      .patch<ApiEnvelope<T>>(`${this.baseUrl}${path}`, body, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  delete<T>(path: string, body?: unknown): Observable<T> {
    return this.http
      .delete<ApiEnvelope<T>>(`${this.baseUrl}${path}`, {
        withCredentials: true,
        ...(body !== undefined ? { body } : {}),
      })
      .pipe(map((res) => res.data));
  }

  uploadFile<T>(path: string, file: File, fieldName = 'file'): Observable<T> {
    const formData = new FormData();
    formData.append(fieldName, file);
    return this.http
      .post<ApiEnvelope<T>>(`${this.baseUrl}${path}`, formData, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  downloadBlob(path: string, query?: Record<string, unknown>): Observable<Blob> {
    return this.http.get(`${this.baseUrl}${path}`, {
      params: this.buildParams(query),
      withCredentials: true,
      responseType: 'blob',
    });
  }
}
