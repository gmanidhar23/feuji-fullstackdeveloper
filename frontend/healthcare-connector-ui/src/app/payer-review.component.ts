import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthorizationService } from '../authorization.service';
import { AuthorizationRequest } from '../authorization-request.model';

@Component({
  selector: 'app-payer-review',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Payer Review Portal</h1>
          <p class="subtitle">{{ pending.length }} requests awaiting decision</p>
        </div>
      </header>

      <div class="review-layout">
        <!-- Queue -->
        <div class="queue">
          <div class="queue-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Pending Queue
          </div>
          <div class="queue-list">
            <div *ngFor="let req of pending"
              class="queue-item"
              [class.selected]="selected?.id === req.id"
              (click)="select(req)">
              <div class="qi-top">
                <span class="qi-id">{{ req.requestId }}</span>
                <span class="qi-date">{{ req.createdAt | date:'MMM d' }}</span>
              </div>
              <div class="qi-patient">{{ req.patientName }}</div>
              <div class="qi-route">
                <span>{{ req.providerName }}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                <span>{{ req.payerName }}</span>
              </div>
              <div class="qi-service">{{ req.serviceType }}</div>
            </div>
          </div>
          <div *ngIf="pending.length === 0" class="queue-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg>
            <p>All caught up!</p>
          </div>
        </div>

        <!-- Detail Panel -->
        <div class="detail" *ngIf="selected; else noSelection">
          <div class="detail-header">
            <div class="detail-id">
              <span class="mono">{{ selected.requestId }}</span>
              <span class="status-chip pending">Pending Review</span>
            </div>
            <div class="detail-patient">
              <div class="patient-avatar-lg">{{ getInitials(selected.patientName) }}</div>
              <div>
                <div class="patient-name-lg">{{ selected.patientName }}</div>
                <div class="patient-id-lg">MRN: {{ selected.patientId }}</div>
              </div>
            </div>
          </div>

          <div class="detail-body">
            <div class="detail-grid">
              <div class="detail-section">
                <h3>Provider</h3>
                <div class="detail-field"><label>Name</label><span>{{ selected.providerName }}</span></div>
                <div class="detail-field"><label>ID</label><span class="mono-sm">{{ selected.providerId }}</span></div>
              </div>
              <div class="detail-section">
                <h3>Payer</h3>
                <div class="detail-field"><label>Name</label><span>{{ selected.payerName }}</span></div>
                <div class="detail-field"><label>ID</label><span class="mono-sm">{{ selected.payerId }}</span></div>
              </div>
              <div class="detail-section">
                <h3>Service</h3>
                <div class="detail-field"><label>Type</label><span>{{ selected.serviceType }}</span></div>
                <div class="detail-field"><label>ICD-10</label><span class="code-tag blue">{{ selected.diagnosisCode }}</span></div>
                <div class="detail-field"><label>CPT</label><span class="code-tag green">{{ selected.procedureCode }}</span></div>
              </div>
            </div>

            <div class="clinical-section">
              <h3>Clinical Notes</h3>
              <p class="clinical-text">{{ selected.clinicalNotes }}</p>
            </div>

            <div class="ai-section" *ngIf="selected.aiRecommendations">
              <div class="ai-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
                AI Copilot Analysis
              </div>
              <div class="ai-recs">
                <div *ngFor="let line of getAiLines(selected)" class="ai-line"
                  [class.warn]="line.includes('⚠️')"
                  [class.info]="line.includes('ℹ️')"
                  [class.ok]="line.includes('✅')">
                  {{ line }}
                </div>
              </div>
            </div>
          </div>

          <!-- Decision Panel -->
          <div class="decision-panel">
            <h3>Decision</h3>
            <div class="decision-buttons">
              <button class="btn-approve" (click)="approve()" [disabled]="processing">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Approve
              </button>
              <button class="btn-reject" (click)="showReject = !showReject" [disabled]="processing">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                Reject
              </button>
            </div>

            <div *ngIf="showReject" class="reject-form">
              <label>Rejection Reason *</label>
              <textarea [(ngModel)]="rejectionReason" placeholder="Provide a clear reason for rejection..." rows="3"></textarea>
              <button class="btn-confirm-reject" (click)="reject()" [disabled]="!rejectionReason.trim() || processing">
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>

        <div class="no-selection" *ngTemplateOutlet="noSelection"></div>
        <ng-template #noSelection>
          <div *ngIf="!selected" class="no-selection-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <p>Select a request from the queue to review</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px; }
    .page-header { margin-bottom: 24px; }
    h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin: 0 0 4px; letter-spacing: -0.5px; }
    .subtitle { font-size: 13px; color: #64748b; margin: 0; }

    .review-layout { display: grid; grid-template-columns: 300px 1fr; gap: 20px; align-items: start; }

    .queue {
      background: white; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;
    }

    .queue-header {
      display: flex; align-items: center; gap: 8px;
      padding: 16px 18px;
      font-size: 13px; font-weight: 700; color: #0f172a;
      background: #f8fafc; border-bottom: 1px solid #e2e8f0;
    }
    .queue-header svg { width: 16px; height: 16px; color: #d97706; }

    .queue-list { max-height: 70vh; overflow-y: auto; }

    .queue-item {
      padding: 14px 18px;
      border-bottom: 1px solid #f1f5f9;
      cursor: pointer;
      transition: background 0.1s;
    }
    .queue-item:hover { background: #f8fafc; }
    .queue-item.selected { background: #eff6ff; border-left: 3px solid #2563eb; }
    .queue-item:last-child { border-bottom: none; }

    .qi-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .qi-id { font-size: 11px; font-family: monospace; color: #64748b; }
    .qi-date { font-size: 11px; color: #94a3b8; }
    .qi-patient { font-size: 13px; font-weight: 600; color: #0f172a; margin-bottom: 4px; }
    .qi-route { display: flex; align-items: center; gap: 4px; font-size: 11px; color: #64748b; margin-bottom: 4px; }
    .qi-route svg { width: 12px; height: 12px; }
    .qi-service { font-size: 11px; background: #fef3c7; color: #d97706; padding: 2px 6px; border-radius: 3px; display: inline-block; font-weight: 500; }

    .queue-empty { padding: 40px; text-align: center; color: #94a3b8; }
    .queue-empty svg { width: 40px; height: 40px; color: #22c55e; margin-bottom: 8px; }
    .queue-empty p { font-size: 13px; margin: 0; }

    .detail {
      background: white; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;
    }

    .detail-header { padding: 24px; border-bottom: 1px solid #e2e8f0; }

    .detail-id { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
    .mono { font-family: monospace; font-size: 13px; color: #64748b; }
    .status-chip {
      padding: 3px 10px; border-radius: 20px; font-size: 11.5px; font-weight: 600;
    }
    .status-chip.pending { background: #fef3c7; color: #d97706; }

    .detail-patient { display: flex; align-items: center; gap: 14px; }
    .patient-avatar-lg {
      width: 52px; height: 52px;
      background: linear-gradient(135deg, #0099ff, #00d4aa);
      border-radius: 50%; display: flex; align-items: center; justify-content: center;
      font-size: 16px; font-weight: 700; color: white;
    }
    .patient-name-lg { font-size: 20px; font-weight: 700; color: #0f172a; }
    .patient-id-lg { font-size: 13px; color: #64748b; margin-top: 2px; }

    .detail-body { padding: 24px; }

    .detail-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 20px; }

    .detail-section { }
    .detail-section h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #94a3b8; font-weight: 600; margin: 0 0 10px; }

    .detail-field { display: flex; flex-direction: column; gap: 2px; margin-bottom: 8px; }
    .detail-field label { font-size: 11px; color: #94a3b8; font-weight: 500; }
    .detail-field span { font-size: 13.5px; color: #0f172a; font-weight: 500; }
    .mono-sm { font-family: monospace; font-size: 12px; }

    .code-tag { display: inline-block; padding: 2px 8px; border-radius: 4px; font-family: monospace; font-size: 12px; font-weight: 600; }
    .code-tag.blue { background: #eff6ff; color: #2563eb; }
    .code-tag.green { background: #f0fdf4; color: #059669; }

    .clinical-section { margin-bottom: 20px; }
    .clinical-section h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #94a3b8; font-weight: 600; margin: 0 0 10px; }
    .clinical-text {
      background: #f8fafc; border-radius: 8px; padding: 14px;
      font-size: 13.5px; color: #334155; line-height: 1.6; margin: 0;
      border: 1px solid #e2e8f0;
    }

    .ai-section { margin-bottom: 8px; }
    .ai-badge {
      display: flex; align-items: center; gap: 6px;
      font-size: 12px; font-weight: 700; color: #0f172a;
      margin-bottom: 10px;
    }
    .ai-badge svg { width: 16px; height: 16px; color: #00d4aa; }
    .ai-recs { display: flex; flex-direction: column; gap: 6px; }
    .ai-line {
      padding: 9px 12px; border-radius: 6px; font-size: 12.5px; line-height: 1.5;
      border-left: 3px solid #94a3b8; background: #f8fafc; color: #334155;
    }
    .ai-line.warn { background: #fffbeb; border-color: #f59e0b; color: #92400e; }
    .ai-line.info { background: #eff6ff; border-color: #3b82f6; color: #1e40af; }
    .ai-line.ok { background: #f0fdf4; border-color: #22c55e; color: #15803d; }

    .decision-panel {
      padding: 24px; background: #f8fafc; border-top: 1px solid #e2e8f0;
    }
    .decision-panel h3 { font-size: 13px; font-weight: 700; color: #0f172a; margin: 0 0 14px; }

    .decision-buttons { display: flex; gap: 10px; }

    .btn-approve {
      display: flex; align-items: center; gap: 6px;
      padding: 10px 22px; background: #059669; color: white;
      border: none; border-radius: 8px; font-size: 14px; font-weight: 700;
      cursor: pointer; transition: all 0.15s; font-family: inherit;
    }
    .btn-approve svg { width: 16px; height: 16px; }
    .btn-approve:hover { background: #047857; transform: translateY(-1px); }
    .btn-approve:disabled { opacity: 0.5; cursor: not-allowed; }

    .btn-reject {
      display: flex; align-items: center; gap: 6px;
      padding: 10px 22px; background: #fee2e2; color: #dc2626;
      border: none; border-radius: 8px; font-size: 14px; font-weight: 700;
      cursor: pointer; transition: all 0.15s; font-family: inherit;
    }
    .btn-reject svg { width: 16px; height: 16px; }
    .btn-reject:hover { background: #fecaca; }

    .reject-form { margin-top: 16px; }
    .reject-form label { display: block; font-size: 12px; font-weight: 600; color: #374151; margin-bottom: 6px; }
    .reject-form textarea {
      width: 100%; padding: 10px; border: 1.5px solid #e2e8f0; border-radius: 8px;
      font-size: 13.5px; font-family: inherit; outline: none; resize: vertical;
      transition: border-color 0.15s; box-sizing: border-box;
    }
    .reject-form textarea:focus { border-color: #dc2626; }

    .btn-confirm-reject {
      margin-top: 10px; padding: 9px 20px;
      background: #dc2626; color: white;
      border: none; border-radius: 8px; font-size: 13.5px; font-weight: 700;
      cursor: pointer; font-family: inherit; transition: all 0.15s;
    }
    .btn-confirm-reject:hover { background: #b91c1c; }
    .btn-confirm-reject:disabled { opacity: 0.5; cursor: not-allowed; }

    .no-selection-card {
      background: white; border-radius: 12px; border: 1px solid #e2e8f0;
      padding: 80px; text-align: center; color: #94a3b8;
      display: flex; flex-direction: column; align-items: center; gap: 16px;
    }
    .no-selection-card svg { width: 52px; height: 52px; }
    .no-selection-card p { font-size: 14px; margin: 0; }
  `]
})
export class PayerReviewComponent implements OnInit {
  pending: AuthorizationRequest[] = [];
  selected: AuthorizationRequest | null = null;
  showReject = false;
  rejectionReason = '';
  processing = false;

  constructor(private service: AuthorizationService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getPendingRequests().subscribe(r => this.pending = r);
  }

  select(req: AuthorizationRequest): void {
    this.selected = req;
    this.showReject = false;
    this.rejectionReason = '';
  }

  approve(): void {
    if (!this.selected?.id) return;
    this.processing = true;
    this.service.approveRequest(this.selected.id).subscribe(() => {
      this.pending = this.pending.filter(r => r.id !== this.selected!.id);
      this.selected = null;
      this.processing = false;
    });
  }

  reject(): void {
    if (!this.selected?.id || !this.rejectionReason.trim()) return;
    this.processing = true;
    this.service.rejectRequest(this.selected.id, this.rejectionReason).subscribe(() => {
      this.pending = this.pending.filter(r => r.id !== this.selected!.id);
      this.selected = null;
      this.showReject = false;
      this.rejectionReason = '';
      this.processing = false;
    });
  }

  getInitials(name: string): string {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  }

  getAiLines(req: AuthorizationRequest): string[] {
    return req.aiRecommendations?.split('\n').filter(l => l.trim()) ?? [];
  }
}
