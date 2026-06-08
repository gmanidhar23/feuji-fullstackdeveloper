export type RequestStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'REQUIRES_INFO';

export interface AuthorizationRequest {
  id?: number;
  requestId?: string;
  patientName: string;
  patientId: string;
  providerId: string;
  providerName: string;
  payerId: string;
  payerName: string;
  serviceType: string;
  diagnosisCode: string;
  procedureCode: string;
  clinicalNotes: string;
  status?: RequestStatus;
  aiRecommendations?: string;
  createdAt?: string;
  updatedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface DashboardStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  draft: number;
  requiresInfo: number;
}

export const STATUS_CONFIG: Record<RequestStatus, { label: string; color: string; bg: string }> = {
  DRAFT:         { label: 'Draft',          color: '#64748b', bg: '#f1f5f9' },
  PENDING_REVIEW:{ label: 'Pending Review', color: '#d97706', bg: '#fef3c7' },
  SUBMITTED:     { label: 'Submitted',      color: '#2563eb', bg: '#dbeafe' },
  APPROVED:      { label: 'Approved',       color: '#059669', bg: '#d1fae5' },
  REJECTED:      { label: 'Rejected',       color: '#dc2626', bg: '#fee2e2' },
  REQUIRES_INFO: { label: 'Requires Info',  color: '#7c3aed', bg: '#ede9fe' },
};
