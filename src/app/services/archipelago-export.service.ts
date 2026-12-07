import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ArchipelagoExportService {
  private readonly exportEndpoint = this.isLocalDevelopment()
    ? '/api/exports/code'
    : 'https://glumion-archipelago.foraygamedev.workers.dev/api/exports/code';

  constructor(private http: HttpClient) { }

  retrieveExport(code: string): Observable<HttpResponse<Blob>> {
    return this.http.get(`${this.exportEndpoint}/${encodeURIComponent(code)}`, {
      observe: 'response',
      responseType: 'blob'
    });
  }

  private isLocalDevelopment(): boolean {
    const hostname = window.location.hostname;
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  }
}
