import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, tap, throwError, timeout } from 'rxjs';

import { AnalyzePayload, AnalyzeResponse, PreviewResponse } from '../models/types';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly baseUrl = 'http://127.0.0.1:8000/api';

  constructor(private readonly http: HttpClient) {}

  uploadFile(file: File): Observable<PreviewResponse> {
    const formData = new FormData();
    formData.append('file', file);
    console.log('[API] Upload request started', {
      fileName: file.name,
      fileSize: file.size,
      endpoint: `${this.baseUrl}/upload`,
    });

    return this.http
      .post<PreviewResponse>(`${this.baseUrl}/upload`, formData)
      .pipe(
        timeout(60000),
        tap((response) => console.log('[API] Upload response received', response)),
        catchError((error) => {
          console.error('[API] Upload request failed', error);
          return throwError(() => error);
        })
      );
  }

  analyze(payload: AnalyzePayload): Observable<AnalyzeResponse> {
    console.log('[API] Analyze request started', {
      payload,
      endpoint: `${this.baseUrl}/analyze`,
    });

    return this.http
      .post<AnalyzeResponse>(`${this.baseUrl}/analyze`, payload)
      .pipe(
        timeout(180000),
        tap((response) => console.log('[API] Analyze response received', response)),
        catchError((error) => {
          console.error('[API] Analyze request failed', error);
          return throwError(() => error);
        })
      );
  }
}
