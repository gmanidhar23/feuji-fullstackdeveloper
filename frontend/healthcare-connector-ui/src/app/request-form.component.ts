import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { AuthorizationService } from '../authorization.service';
import { AuthorizationRequest } from '../authorization-request.model';

@Component({
  selector: 'app-request-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <div class="breadcrumb">
            <a routerLink="/requests">All Requests</a>
            <span>/</span>
            <span>{{ isEditMode ? 'Edit Request' : 'New Authorization Request' }}</span>
          </div>
          <h1>{{ isEditMode ? 'Edit Authorization Request' : 'New Authorization Request' }}</h1>
        </div>
      </header>

      <div class="form-layout">
        <!-- Main Form -->
        <div class="form-main">

          <!-- Patient & Provider Info -->
          <div class="card">
            <div class="card-header">
              <div class="card-icon blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              Patient & Provider Information
            </div>
            <div class="form-grid">
              <div class="field">
                <label>Patient Full Name *</label>
                <input [(ngModel)]="request.patientName" placeholder="e.g. John Smith" type="text"/>
              </div>
              <div class="field">
                <label>Patient ID / MRN *</label>
                <input [(ngModel)]="request.patientId" placeholder="e.g. MRN-123456" type="text"/>
              </div>
              <div class="field">
                <label>Provider Name *</label>
                <input [(ngModel)]="request.providerName" placeholder="e.g. City Medical Center" type="text"/>
              </div>
              <div class="field">
                <label>Provider NPI / ID *</label>
                <input [(ngModel)]="request.providerId" placeholder="e.g. NPI-1234567890" type="text"/>
              </div>
            </div>
          </div>

          <!-- Payer Info -->
          <div class="card">
            <div class="card-header">
              <div class="card-icon green">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </div>
              Payer Information
            </div>
            <div class="form-grid">
              <div class="field">
                <label>Payer Name *</label>
                <input [(ngModel)]="request.payerName" placeholder="e.g. BlueCross BlueShield" type="text"/>
              </div>
              <div class="field">
                <label>Payer ID *</label>
                <input [(ngModel)]="request.payerId" placeholder="e.g. BCBS-TX" type="text"/>
              </div>
            </div>
          </div>

          <!-- Clinical Details -->
          <div class="card">
            <div class="card-header">
              <div class="card-icon orange">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>
              Clinical Details (FHIR)
            </div>
            <div class="form-grid">
              <div class="field">
                <label>Service Type *</label>
                <select [(ngModel)]="request.serviceType">
                  <option value="">Select service type...</option>
                  <option value="INPATIENT">Inpatient Admission</option>
                  <option value="OUTPATIENT">Outpatient Procedure</option>
                  <option value="SURGERY">Surgery</option>
                  <option value="MRI">MRI Imaging</option>
                  <option value="CT_SCAN">CT Scan</option>
                  <option value="PHYSICAL_THERAPY">Physical Therapy</option>
                  <option value="SPECIALIST_REFERRAL">Specialist Referral</option>
                  <option value="HOME_HEALTH">Home Health Services</option>
                  <option value="DURABLE_EQUIPMENT">Durable Medical Equipment</option>
                </select>
              </div>
              <div class="field">
                <label>ICD-10 Diagnosis Code *</label>
                <input [(ngModel)]="request.diagnosisCode" placeholder="e.g. M54.5" type="text"/>
              </div>
              <div class="field">
                <label>CPT Procedure Code *</label>
                <input [(ngModel)]="request.procedureCode" placeholder="e.g. 99213" type="text"/>
              </div>
            </div>
            <div class="field field-full">
              <label>Clinical Notes & Medical Necessity *</label>
              <textarea
                [(ngModel)]="request.clinicalNotes"
                placeholder="Describe the medical necessity, patient history, and clinical justification for this service. Include relevant test results, prior treatment attempts, and expected outcomes..."
                rows="5">
              </textarea>
              <span class="field-hint">Minimum 50 characters required for payer review</span>
            </div>
          </div>

          <!-- Form Actions -->
          <div class="form-actions">
            <button class="btn-outline" (click)="saveDraft()" [disabled]="saving">
              Save Draft
            </button>
            <button class="btn-secondary" (click)="runAiReview()" [disabled]="!request.id || aiLoading">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
              {{ aiLoading ? 'Analyzing...' : 'AI Review' }}
            </button>
            <button class="btn-primary" (click)="submitRequest()" [disabled]="saving || !canSubmit()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              Submit for Authorization
            </button>
          </div>
        </div>

        <!-- AI Copilot Panel -->
        <aside class="ai-panel">
          <div class="ai-header">
            <div class="ai-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
            </div>
            <div>
              <div class="ai-title">AI Copilot</div>
              <div class="ai-subtitle">Powered by FHIR validation</div>
            </div>
          </div>

          <div class="ai-body">
            <div *ngIf="aiLoading" class="ai-loading">
              <div class="spinner"></div>
              <span>Analyzing request...</span>
            </div>

            <div *ngIf="!aiLoading && !request.aiRecommendations" class="ai-idle">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 8v4l3 3"/></svg>
              <p>Save your request and click <strong>AI Review</strong> to get intelligent recommendations before submission.</p>
            </div>

            <div *ngIf="!aiLoading && request.aiRecommendations" class="ai-recommendations">
              <div *ngFor="let line of getAiLines()" class="ai-rec-item" [class.warning]="line.includes('⚠️')" [class.info]="line.includes('ℹ️')" [class.ok]="line.includes('✅')">
                {{ line }}
              </div>
            </div>
          </div>

          <div class="ai-footer" *ngIf="approvalScore !== null">
            <div class="score-label">Approval Likelihood</div>
            <div class="score-bar-wrap">
              <div class="score-bar">
                <div class="score-fill"
                  [style.width.%]="approvalScore"
                  [class.low]="approvalScore < 40"
                  [class.medium]="approvalScore >= 40 && approvalScore < 70"
                  [class.high]="approvalScore >= 70">
                </div>
              </div>
              <span class="score-value">{{ approvalScore }}%</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px; }

    .page-header { margin-bottom: 28px; }

    .breadcrumb {
      display: flex; align-items: center; gap: 6px;
      font-size: 12.5px; color: #94a3b8; margin-bottom: 8px;
    }
    .breadcrumb a { color: #0099ff; text-decoration: none; }
    .breadcrumb a:hover { text-decoration: underline; }

    h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin: 0; letter-spacing: -0.5px; }

    .form-layout {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 24px;
      align-items: start;
    }

    .form-main { display: flex; flex-direction: column; gap: 20px; }

    .card {
      background: white;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      padding: 24px;
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 20px;
    }

    .card-icon {
      width: 32px; height: 32px;
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
    }
    .card-icon svg { width: 16px; height: 16px; }
    .card-icon.blue { background: #dbeafe; color: #2563eb; }
    .card-icon.green { background: #d1fae5; color: #059669; }
    .card-icon.orange { background: #fef3c7; color: #d97706; }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .field { display: flex; flex-direction: column; gap: 6px; }
    .field-full { margin-top: 16px; }

    label {
      font-size: 12px;
      font-weight: 600;
      color: #374151;
      letter-spacing: 0.2px;
    }

    input, select, textarea {
      padding: 9px 12px;
      border: 1.5px solid #e2e8f0;
      border-radius: 8px;
      font-size: 13.5px;
      color: #0f172a;
      font-family: inherit;
      background: white;
      transition: border-color 0.15s, box-shadow 0.15s;
      outline: none;
      width: 100%;
      box-sizing: border-box;
    }

    input:focus, select:focus, textarea:focus {
      border-color: #0099ff;
      box-shadow: 0 0 0 3px rgba(0, 153, 255, 0.1);
    }

    textarea { resize: vertical; }
    .field-hint { font-size: 11px; color: #94a3b8; }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding: 20px 0 8px;
    }

    .btn-outline {
      padding: 10px 18px;
      border: 1.5px solid #e2e8f0;
      background: white;
      color: #475569;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s;
      font-family: inherit;
    }
    .btn-outline:hover { background: #f8fafc; border-color: #cbd5e1; }

    .btn-secondary {
      padding: 10px 18px;
      border: none;
      background: #f1f5f9;
      color: #334155;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      display: flex; align-items: center; gap: 6px;
      transition: all 0.15s;
      font-family: inherit;
    }
    .btn-secondary svg { width: 15px; height: 15px; }
    .btn-secondary:hover { background: #e2e8f0; }

    .btn-primary {
      padding: 10px 20px;
      border: none;
      background: #0a1628;
      color: white;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      display: flex; align-items: center; gap: 6px;
      transition: all 0.15s;
      font-family: inherit;
    }
    .btn-primary svg { width: 15px; height: 15px; }
    .btn-primary:hover { background: #1e3a5f; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

    /* AI Panel */
    .ai-panel {
      background: white;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      overflow: hidden;
      position: sticky;
      top: 24px;
    }

    .ai-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 18px 20px;
      background: linear-gradient(135deg, #0a1628 0%, #1e3a5f 100%);
    }

    .ai-icon {
      width: 40px; height: 40px;
      background: linear-gradient(135deg, #00d4aa, #0099ff);
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
    }
    .ai-icon svg { width: 20px; height: 20px; color: white; }

    .ai-title { font-size: 14px; font-weight: 700; color: white; }
    .ai-subtitle { font-size: 11px; color: rgba(255,255,255,0.5); }

    .ai-body { padding: 20px; min-height: 200px; }

    .ai-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 30px 0;
      color: #64748b;
      font-size: 13px;
    }

    .spinner {
      width: 28px; height: 28px;
      border: 2px solid #e2e8f0;
      border-top-color: #0099ff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .ai-idle {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 12px;
      padding: 20px 10px;
      color: #94a3b8;
    }
    .ai-idle svg { width: 44px; height: 44px; }
    .ai-idle p { font-size: 13px; line-height: 1.6; margin: 0; }

    .ai-recommendations { display: flex; flex-direction: column; gap: 8px; }

    .ai-rec-item {
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 12.5px;
      line-height: 1.5;
      background: #f8fafc;
      border-left: 3px solid #94a3b8;
      color: #334155;
    }
    .ai-rec-item.warning { background: #fffbeb; border-color: #f59e0b; color: #92400e; }
    .ai-rec-item.info { background: #eff6ff; border-color: #3b82f6; color: #1e40af; }
    .ai-rec-item.ok { background: #f0fdf4; border-color: #22c55e; color: #15803d; }

    .ai-footer {
      padding: 16px 20px;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
    }

    .score-label { font-size: 11px; font-weight: 600; color: #64748b; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }

    .score-bar-wrap { display: flex; align-items: center; gap: 10px; }

    .score-bar {
      flex: 1; height: 8px;
      background: #e2e8f0;
      border-radius: 4px;
      overflow: hidden;
    }

    .score-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.5s ease;
    }
    .score-fill.low { background: #ef4444; }
    .score-fill.medium { background: #f59e0b; }
    .score-fill.high { background: #22c55e; }

    .score-value { font-size: 14px; font-weight: 700; color: #0f172a; }
  `]
})
export class RequestFormComponent implements OnInit {
  request: AuthorizationRequest = {
    patientName: '', patientId: '', providerName: '', providerId: '',
    payerName: '', payerId: '', serviceType: '', diagnosisCode: '',
    procedureCode: '', clinicalNotes: ''
  };

  isEditMode = false;
  saving = false;
  aiLoading = false;
  approvalScore: number | null = null;

  constructor(
    private service: AuthorizationService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEditMode = true;
      this.service.getRequestById(+id).subscribe(r => {
        this.request = r;
      });
    }
  }

  canSubmit(): boolean {
    return !!(this.request.patientName && this.request.patientId &&
      this.request.providerName && this.request.payerName &&
      this.request.serviceType && this.request.diagnosisCode &&
      this.request.procedureCode);
  }

  saveDraft(): void {
    this.saving = true;
    const op = this.request.id
      ? this.service.updateRequest(this.request.id, this.request)
      : this.service.createRequest(this.request);
    op.subscribe({
      next: r => { this.request = r; this.saving = false; },
      error: () => this.saving = false
    });
  }

  runAiReview(): void {
    if (!this.request.id) return;
    this.aiLoading = true;
    this.service.runAiReview(this.request.id).subscribe({
      next: r => { this.request = r; this.aiLoading = false; this.approvalScore = 75; },
      error: () => this.aiLoading = false
    });
  }

  submitRequest(): void {
    if (!this.canSubmit()) return;
    this.saving = true;

    const save$ = this.request.id
      ? this.service.updateRequest(this.request.id, this.request)
      : this.service.createRequest(this.request);

    save$.subscribe({
      next: r => {
        this.service.submitRequest(r.id!).subscribe({
          next: () => this.router.navigate(['/requests']),
          error: () => this.saving = false
        });
      },
      error: () => this.saving = false
    });
  }

  getAiLines(): string[] {
    return this.request.aiRecommendations?.split('\n').filter(l => l.trim()) ?? [];
  }
}
