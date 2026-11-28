export type NavModule = 'dashboard' | 'alerts' | 'interventions' | 'analytics' | 'settings';

export type SeverityLevel = 'critical' | 'warning' | 'watchlist';

export type AlertCategory = 'attendance' | 'academic' | 'sdq' | 'cct' | 'behavior';

export type AlertFilter = 'all' | 'critical' | 'attendance' | 'academic' | 'sdq';

export interface AlertActionItem {
  id: string;
  label: string;
  icon: string;
  variant: 'error' | 'tertiary' | 'primary' | 'secondary';
  actionType: 'home_visit' | 'call_advisor' | 'assign_social_worker' | 'counseling_referral' | 'academic_clinic' | 'observation_note' | 'cct_emergency_fund' | 'eef_referral' | 'youth_counselor' | 'individual_talk';
}

export interface StudentAlert {
  id: string;
  studentId: string;
  studentName: string;
  classroom: string;
  avatarUrl?: string;
  advisorOrTrack: string;
  severity: SeverityLevel;
  category: AlertCategory;
  badgeIcon: string;
  badgeText: string;
  timestampLabel: string;
  createdAt: string;
  reasonIcon: string;
  reasonTitle: string;
  reasonDescription: string;
  attendanceRate?: number;
  attendanceDelta?: string;
  parentContactStatus?: string;
  dropoutRiskPercent?: number;
  gpaxCurrent?: number;
  gpaxPrevious?: number;
  gpaxSparkline?: number[];
  sdqScore?: number;
  sdqPercent?: number;
  cctStatus?: string;
  pmtScore?: string;
  supportStatus?: string;
  lateCountMonth?: number;
  statusText?: string;
  footerNote?: string;
  isRead: boolean;
  actions: AlertActionItem[];
  guardianPhone: string;
  advisorName: string;
  advisorPhone: string;
  addressSummary: string;
}

export type InterventionStatus = 'pending' | 'in_progress' | 'monitoring' | 'completed';

export interface InterventionCase {
  id: string;
  studentId: string;
  studentName: string;
  classroom: string;
  actionTitle: string;
  category: AlertCategory;
  severity: SeverityLevel;
  assignee: string;
  status: InterventionStatus;
  createdAt: string;
  updatedAt: string;
  notes: string[];
  budgetAllocated?: number;
}

export interface RiskThresholds {
  consecutiveAbsenceDays: number;
  monthlyLateLimit: number;
  gpaxDropPercent: number;
  sdqEmotionalScore: number;
  cctPmtThreshold: number;
  autoNotifyAdvisor: boolean;
  autoNotifyCommittee: boolean;
  realtimeBiometricSync: boolean;
  sdqAiScannerEnabled: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}
