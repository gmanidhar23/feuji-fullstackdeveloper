import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthorizationService } from '../authorization.service';
import { DashboardStats, AuthorizationRequest, STATUS_CONFIG } from '../authorization-request.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p class="subtitle">Healthcare Authorization Workflow Overview</p>
        </div>
        <a routerLink="/requests/new" class="btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Authorization
        </a>
      </header>

      <!-- Stats Grid -->
      <div class="stats-grid" *ngIf="stats">
        <div class="stat-card stat-total">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">Total Requests</div>
          </div>
        </div>
        <div class="stat-card stat-pending">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">Pending Review</div>
          </div>
        </div>
        <div class="stat-card stat-approved">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.approved }}</div>
            <div class="stat-label">Approved</div>
          </div>
        </div>
        <div class="stat-card stat-rejected">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.rejected }}</div>
            <div class="stat-label">Rejected</div>
          </div>
        </div>
        <div class="stat-card stat-info">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.requiresInfo }}</div>
            <div class="stat-label">Requires Info</div>
          </div>
        </div>
      </div>

      <!-- Recent Requests -->
      <section class="section">
        <div class="section-header">
          <h2>Recent Requests</h2>
          <a routerLink="/requests" class="link">View all →</a>
        </div>

        <div class="table-wrapper" *ngIf="recentRequests.length > 0; else empty">
          <table class="table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Patient</th>
                <th>Service</th>
                <th>Provider → Payer</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let req of recentRequests">
                <td class="mono">{{ req.requestId }}</td>
                <td>
                  <div class="patient-cell">
                    <div class="patient-avatar">{{ getInitials(req.patientName) }}</div>
                    <span>{{ req.patientName }}</span>
                  </div>
                </td>
                <td><span class="service-badge">{{ req.serviceType }}</span></td>
                <td class="provider-payer">
                  <span>{{ req.providerName }}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="arrow-icon"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                  <span>{{ req.payerName }}</span>
                </td>
                <td>
                  <span class="status-pill"
                    [style.color]="getStatusConfig(req.status!).color"
                    [style.background]="getStatusConfig(req.status!).bg">
                    {{ getStatusConfig(req.status!).label }}
                  </span>
                </td>
                <td class="date-cell">{{ req.createdAt | date:'MMM d, y' }}</td>
                <td>
                  <a [routerLink]="['/requests', req.id]" class="action-link">View</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ng-template #empty>
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <p>No requests yet. <a routerLink="/requests/new">Create your first one.</a></p>
          </div>
        </ng-template>
      </section>
    </div>
  `,
  styles: [`
    .page { padding: 32px; min-height: 100vh; }

    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 32px;
    }

    h1 { font-size: 26px; font-weight: 700; color: #0f172a; margin: 0 0 4px; letter-spacing: -0.5px; }
    .subtitle { font-size: 14px; color: #64748b; margin: 0; }

    .btn-primary {
      display: flex; align-items: center; gap: 6px;
      padding: 10px 18px;
      background: #0a1628;
      color: white;
      border-radius: 8px;
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 600;
      transition: all 0.15s;
    }
    .btn-primary svg { width: 15px; height: 15px; }
    .btn-primary:hover { background: #1e3a5f; transform: translateY(-1px); }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 16px;
      margin-bottom: 32px;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 14px;
      border: 1px solid #e2e8f0;
      transition: transform 0.15s, box-shadow 0.15s;
    }

    .stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(0,0,0,0.08); }

    .stat-icon {
      width: 44px; height: 44px;
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .stat-icon svg { width: 20px; height: 20px; }

    .stat-total .stat-icon { background: #e0f2fe; color: #0284c7; }
    .stat-pending .stat-icon { background: #fef3c7; color: #d97706; }
    .stat-approved .stat-icon { background: #d1fae5; color: #059669; }
    .stat-rejected .stat-icon { background: #fee2e2; color: #dc2626; }
    .stat-info .stat-icon { background: #ede9fe; color: #7c3aed; }

    .stat-value { font-size: 28px; font-weight: 700; color: #0f172a; line-height: 1; }
    .stat-label { font-size: 12px; color: #64748b; font-weight: 500; margin-top: 4px; }

    .section { background: white; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; }

    .section-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 24px 16px;
      border-bottom: 1px solid #f1f5f9;
    }

    h2 { font-size: 16px; font-weight: 700; color: #0f172a; margin: 0; }
    .link { font-size: 13px; color: #0099ff; text-decoration: none; font-weight: 500; }
    .link:hover { text-decoration: underline; }

    .table-wrapper { overflow-x: auto; }
    .table { width: 100%; border-collapse: collapse; }
    .table th {
      padding: 11px 16px;
      text-align: left;
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
    }
    .table td {
      padding: 13px 16px;
      font-size: 13.5px;
      color: #334155;
      border-bottom: 1px solid #f1f5f9;
    }
    .table tr:last-child td { border-bottom: none; }
    .table tbody tr:hover td { background: #f8fafc; }

    .mono { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #64748b; }

    .patient-cell { display: flex; align-items: center; gap: 8px; }
    .patient-avatar {
      width: 28px; height: 28px;
      background: linear-gradient(135deg, #0099ff, #00d4aa);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 700; color: white;
    }

    .service-badge {
      padding: 3px 8px;
      background: #f1f5f9;
      color: #475569;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .provider-payer {
      display: flex; align-items: center; gap: 6px;
      font-size: 12.5px;
    }

    .arrow-icon { width: 14px; height: 14px; color: #94a3b8; flex-shrink: 0; }

    .status-pill {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }

    .date-cell { color: #94a3b8; font-size: 12.5px; }

    .action-link { color: #0099ff; text-decoration: none; font-size: 13px; font-weight: 500; }
    .action-link:hover { text-decoration: underline; }

    .empty-state {
      padding: 60px;
      text-align: center;
      color: #94a3b8;
    }
    .empty-state svg { width: 48px; height: 48px; margin-bottom: 12px; }
    .empty-state p { font-size: 14px; margin: 0; }
    .empty-state a { color: #0099ff; text-decoration: none; }
  `]
})
export class DashboardComponent implements OnInit {
  stats?: DashboardStats;
  recentRequests: AuthorizationRequest[] = [];
  statusConfig = STATUS_CONFIG;

  constructor(private service: AuthorizationService) {}

  ngOnInit(): void {
    this.service.getDashboardStats().subscribe(s => this.stats = s);
    this.service.getAllRequests().subscribe(r => this.recentRequests = r.slice(0, 8));
  }

  getInitials(name: string): string {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  }

  getStatusConfig(status: string) {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.DRAFT;
  }
}
