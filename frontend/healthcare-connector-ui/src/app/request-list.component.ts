import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthorizationService } from '../authorization.service';
import { AuthorizationRequest, STATUS_CONFIG, RequestStatus } from '../authorization-request.model';

@Component({
  selector: 'app-request-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Authorization Requests</h1>
          <p class="subtitle">{{ filtered.length }} of {{ requests.length }} requests</p>
        </div>
        <a routerLink="/requests/new" class="btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Request
        </a>
      </header>

      <!-- Filters -->
      <div class="filter-bar">
        <div class="search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input [(ngModel)]="searchQuery" (ngModelChange)="applyFilters()" placeholder="Search patient, provider, payer..." class="search-input"/>
        </div>
        <div class="status-tabs">
          <button *ngFor="let tab of statusTabs"
            class="tab"
            [class.active]="activeTab === tab.value"
            (click)="setTab(tab.value)">
            {{ tab.label }}
            <span class="tab-count">{{ getCount(tab.value) }}</span>
          </button>
        </div>
      </div>

      <!-- Table -->
      <div class="card" *ngIf="filtered.length > 0; else empty">
        <table class="table">
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Patient</th>
              <th>Service</th>
              <th>Provider → Payer</th>
              <th>Codes</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let req of filtered">
              <td class="mono">{{ req.requestId }}</td>
              <td>
                <div class="patient-cell">
                  <div class="patient-avatar">{{ getInitials(req.patientName) }}</div>
                  <div>
                    <div class="patient-name">{{ req.patientName }}</div>
                    <div class="patient-id">{{ req.patientId }}</div>
                  </div>
                </div>
              </td>
              <td><span class="service-badge">{{ req.serviceType }}</span></td>
              <td>
                <div class="route-cell">
                  <span class="provider">{{ req.providerName }}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                  <span class="payer">{{ req.payerName }}</span>
                </div>
              </td>
              <td>
                <div class="codes">
                  <span class="code icd">{{ req.diagnosisCode }}</span>
                  <span class="code cpt">{{ req.procedureCode }}</span>
                </div>
              </td>
              <td>
                <span class="status-pill"
                  [style.color]="getStatusCfg(req.status!).color"
                  [style.background]="getStatusCfg(req.status!).bg">
                  {{ getStatusCfg(req.status!).label }}
                </span>
              </td>
              <td class="date-cell">{{ req.createdAt | date:'MMM d' }}</td>
              <td>
                <div class="actions">
                  <a [routerLink]="['/requests', req.id]" class="act-btn view">View</a>
                  <a [routerLink]="['/requests', req.id, 'edit']" class="act-btn edit">Edit</a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ng-template #empty>
        <div class="empty-card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg>
          <p>No requests found matching your filters.</p>
          <a routerLink="/requests/new" class="btn-primary">Create New Request</a>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page { padding: 32px; }

    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin: 0 0 4px; letter-spacing: -0.5px; }
    .subtitle { font-size: 13px; color: #64748b; margin: 0; }

    .btn-primary {
      display: flex; align-items: center; gap: 6px;
      padding: 10px 18px; background: #0a1628; color: white;
      border-radius: 8px; text-decoration: none;
      font-size: 13.5px; font-weight: 600; transition: all 0.15s;
    }
    .btn-primary svg { width: 15px; height: 15px; }
    .btn-primary:hover { background: #1e3a5f; transform: translateY(-1px); }

    .filter-bar {
      display: flex; align-items: center; gap: 16px;
      flex-wrap: wrap; margin-bottom: 20px;
    }

    .search-wrap { position: relative; flex: 1; min-width: 240px; }
    .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; color: #94a3b8; }
    .search-input {
      width: 100%; padding: 9px 12px 9px 38px;
      border: 1.5px solid #e2e8f0; border-radius: 8px;
      font-size: 13.5px; font-family: inherit; outline: none;
      transition: border-color 0.15s; box-sizing: border-box;
    }
    .search-input:focus { border-color: #0099ff; }

    .status-tabs { display: flex; gap: 6px; flex-wrap: wrap; }

    .tab {
      display: flex; align-items: center; gap: 6px;
      padding: 7px 13px;
      border: 1.5px solid #e2e8f0;
      background: white; border-radius: 8px;
      font-size: 12.5px; font-weight: 600; color: #64748b;
      cursor: pointer; transition: all 0.15s; font-family: inherit;
    }
    .tab:hover { background: #f8fafc; }
    .tab.active { background: #0a1628; border-color: #0a1628; color: white; }
    .tab-count { background: rgba(0,0,0,0.1); border-radius: 10px; padding: 1px 6px; font-size: 11px; }
    .tab.active .tab-count { background: rgba(255,255,255,0.2); }

    .card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; }

    .table { width: 100%; border-collapse: collapse; }
    .table th {
      padding: 11px 14px; text-align: left;
      font-size: 11px; font-weight: 600; color: #94a3b8;
      text-transform: uppercase; letter-spacing: 0.5px;
      background: #f8fafc; border-bottom: 1px solid #e2e8f0;
    }
    .table td {
      padding: 13px 14px; font-size: 13px; color: #334155;
      border-bottom: 1px solid #f1f5f9; vertical-align: middle;
    }
    .table tr:last-child td { border-bottom: none; }
    .table tbody tr:hover td { background: #f8fafc; }

    .mono { font-family: monospace; font-size: 12px; color: #64748b; }

    .patient-cell { display: flex; align-items: center; gap: 10px; }
    .patient-avatar {
      width: 32px; height: 32px;
      background: linear-gradient(135deg, #0099ff, #00d4aa);
      border-radius: 50%; display: flex; align-items: center;
      justify-content: center; font-size: 11px; font-weight: 700; color: white;
      flex-shrink: 0;
    }
    .patient-name { font-weight: 600; color: #0f172a; font-size: 13px; }
    .patient-id { font-size: 11px; color: #94a3b8; }

    .service-badge {
      padding: 3px 8px; background: #f1f5f9;
      color: #475569; border-radius: 4px; font-size: 11.5px; font-weight: 500;
    }

    .route-cell { display: flex; align-items: center; gap: 5px; font-size: 12px; }
    .route-cell svg { width: 14px; height: 14px; color: #94a3b8; flex-shrink: 0; }
    .provider { color: #2563eb; font-weight: 500; }
    .payer { color: #059669; font-weight: 500; }

    .codes { display: flex; flex-direction: column; gap: 3px; }
    .code { font-size: 11px; font-family: monospace; padding: 2px 6px; border-radius: 3px; }
    .code.icd { background: #eff6ff; color: #2563eb; }
    .code.cpt { background: #f0fdf4; color: #059669; }

    .status-pill {
      display: inline-block; padding: 3px 10px;
      border-radius: 20px; font-size: 11.5px; font-weight: 600;
    }

    .date-cell { color: #94a3b8; font-size: 12px; }

    .actions { display: flex; gap: 6px; }
    .act-btn {
      padding: 4px 10px; border-radius: 6px;
      font-size: 12px; font-weight: 600; text-decoration: none;
      transition: all 0.15s;
    }
    .act-btn.view { background: #eff6ff; color: #2563eb; }
    .act-btn.view:hover { background: #dbeafe; }
    .act-btn.edit { background: #f1f5f9; color: #475569; }
    .act-btn.edit:hover { background: #e2e8f0; }

    .empty-card {
      background: white; border-radius: 12px; border: 1px solid #e2e8f0;
      padding: 70px; text-align: center; color: #94a3b8;
      display: flex; flex-direction: column; align-items: center; gap: 16px;
    }
    .empty-card svg { width: 52px; height: 52px; }
    .empty-card p { font-size: 14px; margin: 0; }
  `]
})
export class RequestListComponent implements OnInit {
  requests: AuthorizationRequest[] = [];
  filtered: AuthorizationRequest[] = [];
  searchQuery = '';
  activeTab = 'ALL';

  statusTabs = [
    { label: 'All', value: 'ALL' },
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Pending', value: 'PENDING_REVIEW' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Rejected', value: 'REJECTED' },
    { label: 'Needs Info', value: 'REQUIRES_INFO' },
  ];

  constructor(private service: AuthorizationService) {}

  ngOnInit(): void {
    this.service.getAllRequests().subscribe(r => {
      this.requests = r;
      this.applyFilters();
    });
  }

  setTab(tab: string): void {
    this.activeTab = tab;
    this.applyFilters();
  }

  applyFilters(): void {
    let data = [...this.requests];
    if (this.activeTab !== 'ALL') {
      data = data.filter(r => r.status === this.activeTab);
    }
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      data = data.filter(r =>
        r.patientName.toLowerCase().includes(q) ||
        r.providerName.toLowerCase().includes(q) ||
        r.payerName.toLowerCase().includes(q) ||
        r.requestId?.toLowerCase().includes(q)
      );
    }
    this.filtered = data;
  }

  getCount(tab: string): number {
    if (tab === 'ALL') return this.requests.length;
    return this.requests.filter(r => r.status === tab).length;
  }

  getInitials(name: string): string {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  }

  getStatusCfg(status: string) {
    return STATUS_CONFIG[status as RequestStatus] || STATUS_CONFIG.DRAFT;
  }
}
