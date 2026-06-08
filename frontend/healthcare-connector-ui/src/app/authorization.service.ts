import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthorizationRequest, DashboardStats } from './authorization-request.model';

@Injectable({ providedIn: 'root' })
export class AuthorizationService {
  private readonly baseUrl = 'http://localhost:8080/api/v1/authorizations';

  constructor(private http: HttpClient) {}

  // ── CRUD ─────────────────────────────────────────────────────────────────

  createRequest(req: AuthorizationRequest): Observable<AuthorizationRequest> {
    return this.http.post<AuthorizationRequest>(this.baseUrl, req);
  }

  getAllRequests(status?: string): Observable<AuthorizationRequest[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<AuthorizationRequest[]>(this.baseUrl, { params });
  }

  getRequestById(id: number): Observable<AuthorizationRequest> {
    return this.http.get<AuthorizationRequest>(`${this.baseUrl}/${id}`);
  }

  updateRequest(id: number, req: AuthorizationRequest): Observable<AuthorizationRequest> {
    return this.http.put<AuthorizationRequest>(`${this.baseUrl}/${id}`, req);
  }

  // ── WORKFLOW ──────────────────────────────────────────────────────────────

  submitRequest(id: number): Observable<AuthorizationRequest> {
    return this.http.post<AuthorizationRequest>(`${this.baseUrl}/${id}/submit`, {});
  }

  approveRequest(id: number): Observable<AuthorizationRequest> {
    return this.http.post<AuthorizationRequest>(`${this.baseUrl}/${id}/approve`, {});
  }

  rejectRequest(id: number, reason: string): Observable<AuthorizationRequest> {
    return this.http.post<AuthorizationRequest>(`${this.baseUrl}/${id}/reject`, { reason });
  }

  // ── AI COPILOT ────────────────────────────────────────────────────────────

  runAiReview(id: number): Observable<AuthorizationRequest> {
    return this.http.post<AuthorizationRequest>(`${this.baseUrl}/${id}/ai-review`, {});
  }

  // ── DASHBOARD ─────────────────────────────────────────────────────────────

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`);
  }

  getPendingRequests(): Observable<AuthorizationRequest[]> {
    return this.http.get<AuthorizationRequest[]>(`${this.baseUrl}/pending`);
  }
}
