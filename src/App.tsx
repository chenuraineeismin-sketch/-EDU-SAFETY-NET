import { useEffect, useState } from 'react';
import { AlertsView } from './components/AlertsView';
import { AnalyticsView } from './components/AnalyticsView';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { InterventionsView } from './components/InterventionsView';
import {
  ActionDispatchModal,
  SosProtocolModal,
  StudentProfileDrawer,
} from './components/Modals';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import {
  DEFAULT_THRESHOLDS,
  INITIAL_ALERTS,
  INITIAL_INTERVENTIONS,
} from './data/mockData';
import {
  AlertActionItem,
  AlertCategory,
  AlertFilter,
  InterventionCase,
  InterventionStatus,
  NavModule,
  RiskThresholds,
  StudentAlert,
  ToastMessage,
} from './types';

const STORAGE_KEYS = {
  alerts: 'educare_alerts_v1',
  interventions: 'educare_interventions_v1',
  thresholds: 'educare_thresholds_v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeModule, setActiveModule] = useState<NavModule>('alerts');
  const [alerts, setAlerts] = useState<StudentAlert[]>(() =>
    loadStored(STORAGE_KEYS.alerts, INITIAL_ALERTS)
  );
  const [interventions, setInterventions] = useState<InterventionCase[]>(() =>
    loadStored(STORAGE_KEYS.interventions, INITIAL_INTERVENTIONS)
  );
  const [thresholds, setThresholds] = useState<RiskThresholds>(() =>
    loadStored(STORAGE_KEYS.thresholds, DEFAULT_THRESHOLDS)
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<AlertFilter>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedProfileAlert, setSelectedProfileAlert] = useState<StudentAlert | null>(null);
  const [dispatchPayload, setDispatchPayload] = useState<{
    alert: StudentAlert;
    action: AlertActionItem;
  } | null>(null);
  const [sosModalState, setSosModalState] = useState<{
    open: boolean;
    code?: '1323' | '1300' | '191';
  }>({ open: false });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts));
    } catch {
      // Ignore storage quota errors
    }
  }, [alerts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.interventions, JSON.stringify(interventions));
    } catch {
      // Ignore storage quota errors
    }
  }, [interventions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.thresholds, JSON.stringify(thresholds));
    } catch {
      // Ignore storage quota errors
    }
  }, [thresholds]);

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  const handleTriggerAction = (alert: StudentAlert, action: AlertActionItem) => {
    setDispatchPayload({ alert, action });
  };

  const handleConfirmDispatch = ({
    alert,
    action,
    assignee,
    note,
    budget,
  }: {
    alert: StudentAlert;
    action: AlertActionItem;
    assignee: string;
    note: string;
    budget?: number;
  }) => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newCase: InterventionCase = {
      id: `INT-2026-${Math.floor(200 + Math.random() * 799)}`,
      studentId: alert.studentId,
      studentName: alert.studentName,
      classroom: alert.classroom,
      actionTitle: action.label,
      category: alert.category,
      severity: alert.severity,
      assignee,
      status: 'in_progress',
      createdAt: formatted,
      updatedAt: formatted,
      notes: [note],
      budgetAllocated: budget,
    };

    setInterventions((prev) => [newCase, ...prev]);
    setAlerts((prev) =>
      prev.map((a) => (a.id === alert.id ? { ...a, isRead: true } : a))
    );
    setDispatchPayload(null);

    pushToast({
      title: `บันทึกแผนการช่วยเหลือสำเร็จ (${newCase.id})`,
      description: `${action.label} — ${alert.studentName}`,
      tone: 'success',
    });
  };

  const handleSubmitQuickIncident = (payload: {
    studentInput: string;
    category: AlertCategory;
    urgency: 'crisis' | 'warning' | 'routine';
    notes: string;
  }) => {
    const matchedStudent = alerts.find(
      (a) =>
        payload.studentInput.includes(a.studentName) ||
        payload.studentInput.includes(a.studentId)
    );

    const severity =
      payload.urgency === 'crisis'
        ? 'critical'
        : payload.urgency === 'warning'
        ? 'warning'
        : 'watchlist';

    const categoryMeta: Record<
      AlertCategory,
      { badgeIcon: string; badgeText: string; reasonTitle: string }
    > = {
      attendance: {
        badgeIcon: 'person_off',
        badgeText: 'แจ้งเหตุเร่งด่วน: การมาเรียน / เสี่ยงหลุด',
        reasonTitle: 'รายงานเหตุการณ์ขาดเรียนผิดปกติจากครูผู้สอน:',
      },
      sdq: {
        badgeIcon: 'psychology',
        badgeText: 'แจ้งเหตุเร่งด่วน: วิกฤตสุขภาพจิต / SDQ',
        reasonTitle: 'พบสัญญาณความเครียดรุนแรงหรือภาวะเสี่ยงทางอารมณ์:',
      },
      behavior: {
        badgeIcon: 'warning',
        badgeText: 'แจ้งเหตุเร่งด่วน: ความปลอดภัย / Bullying',
        reasonTitle: 'รายงานเหตุพฤติกรรมเสี่ยงหรือความรุนแรงในโรงเรียน:',
      },
      cct: {
        badgeIcon: 'savings',
        badgeText: 'แจ้งเหตุเร่งด่วน: วิกฤตครอบครัว / เศรษฐกิจ',
        reasonTitle: 'พบปัญหาความเดือดร้อนทางเศรษฐกิจหรือความรุนแรงในครอบครัว:',
      },
      academic: {
        badgeIcon: 'trending_down',
        badgeText: 'แจ้งเหตุเร่งด่วน: ผลการเรียนถดถอยฉับพลัน',
        reasonTitle: 'รายงานความเสี่ยงด้านผลการเรียนจากครูผู้สอน:',
      },
    };

    const meta = categoryMeta[payload.category];
    const displayName = matchedStudent
      ? matchedStudent.studentName
      : payload.studentInput.split('(')[0].trim();

    const newAlert: StudentAlert = {
      id: `ALT-2026-${Math.floor(100 + Math.random() * 899)}`,
      studentId: matchedStudent ? matchedStudent.studentId : String(Math.floor(52000 + Math.random() * 999)),
      studentName: displayName,
      classroom: matchedStudent ? matchedStudent.classroom : 'ม.2/1',
      avatarUrl: matchedStudent?.avatarUrl,
      advisorOrTrack:
        matchedStudent?.advisorOrTrack ||
        'แจ้งเหตุโดย: ครูพิมพ์ชนก สุขสวัสดิ์ (ครูแนะแนว)',
      severity,
      category: payload.category,
      badgeIcon: meta.badgeIcon,
      badgeText: meta.badgeText,
      timestampLabel: 'เมื่อสักครู่',
      createdAt: new Date().toISOString(),
      reasonIcon: severity === 'critical' ? 'warning' : 'info',
      reasonTitle: meta.reasonTitle,
      reasonDescription: payload.notes,
      attendanceRate: matchedStudent?.attendanceRate ?? 84,
      dropoutRiskPercent: severity === 'critical' ? 88 : severity === 'warning' ? 56 : 25,
      isRead: false,
      guardianPhone: matchedStudent?.guardianPhone ?? '089-551-2049 (ผู้ปกครอง)',
      advisorName: matchedStudent?.advisorName ?? 'ครูพิมพ์ชนก สุขสวัสดิ์',
      advisorPhone: matchedStudent?.advisorPhone ?? '081-440-8821',
      addressSummary:
        matchedStudent?.addressSummary ?? 'เขตพื้นที่บริการโรงเรียน (รอตรวจสอบข้อมูลเพิ่มเติม)',
      actions: [
        {
          id: `act-new-1-${Date.now()}`,
          label:
            severity === 'critical'
              ? 'อนุมัติลงพื้นที่เยี่ยมบ้านด่วน'
              : 'บันทึกการพูดคุยรายบุคคล',
          icon: severity === 'critical' ? 'home_pin' : 'chat_bubble_outline',
          variant: severity === 'critical' ? 'error' : 'primary',
          actionType: severity === 'critical' ? 'home_visit' : 'individual_talk',
        },
        {
          id: `act-new-2-${Date.now()}`,
          label: 'ส่งต่อห้องแนะแนว / นัดพบจิตแพทย์',
          icon: 'psychology_alt',
          variant: 'secondary',
          actionType: 'counseling_referral',
        },
      ],
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setActiveFilter('all');
    pushToast({
      title: 'ส่งสัญญาณด่วนเข้าศูนย์ควบคุมแล้ว',
      description: `บันทึกเคส ${displayName} เข้าฟีดเตือนภัยล่วงหน้าเรียบร้อย`,
      tone: severity === 'critical' ? 'error' : 'info',
    });
  };

  const handleUpdateInterventionStatus = (caseId: string, newStatus: InterventionStatus) => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    setInterventions((prev) =>
      prev.map((item) =>
        item.id === caseId ? { ...item, status: newStatus, updatedAt: formatted } : item
      )
    );
    pushToast({
      title: 'อัปเดตสถานะเคสเรียบร้อย',
      description: `รหัสเคส ${caseId} ถูกปรับสถานะแล้ว`,
      tone: 'success',
    });
  };

  const handleAddInterventionNote = (caseId: string, note: string) => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    setInterventions((prev) =>
      prev.map((item) =>
        item.id === caseId
          ? { ...item, notes: [...item.notes, note], updatedAt: formatted }
          : item
      )
    );
    pushToast({
      title: 'บันทึกความคืบหน้าสำเร็จ',
      description: `เพิ่มบันทึกติดตามผลในเคส ${caseId}`,
      tone: 'success',
    });
  };

  const handleSaveThresholds = (next: RiskThresholds) => {
    setThresholds(next);
    pushToast({
      title: 'บันทึกการตั้งค่าเกณฑ์ความเสี่ยงแล้ว',
      description: 'ระบบเฝ้าระวังอัตโนมัติใช้เกณฑ์ใหม่ทันที',
      tone: 'success',
    });
  };

  const handleSelectAlertFromNotification = (alert: StudentAlert) => {
    setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, isRead: true } : a)));
    setActiveModule('alerts');
    setSelectedProfileAlert(alert);
  };

  const handleMarkAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
    pushToast({
      title: 'เปิดอ่านการแจ้งเตือนทั้งหมดแล้ว',
      description: 'รายการแจ้งเตือนใหม่ถูกทำเครื่องหมายว่าตรวจสอบแล้ว',
      tone: 'info',
    });
  };

  return (
    <div className="bg-background text-on-surface antialiased min-h-screen">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        unreadAlertCount={unreadCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenSosModal={() => setSosModalState({ open: true })}
      />

      <div className="lg:pl-72">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          alerts={alerts}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectAlertFromNotification={handleSelectAlertFromNotification}
          onMarkAllRead={handleMarkAllRead}
        />

        <main className="w-full pt-16 bg-background px-4 sm:px-8 pb-12">
          <div className="flex flex-col w-full">
            {activeModule === 'alerts' && (
              <AlertsView
                alerts={alerts}
                searchQuery={searchQuery}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                onTriggerAction={handleTriggerAction}
                onOpenProfile={(alert) => {
                  setAlerts((prev) =>
                    prev.map((a) => (a.id === alert.id ? { ...a, isRead: true } : a))
                  );
                  setSelectedProfileAlert(alert);
                }}
                onSubmitQuickIncident={handleSubmitQuickIncident}
                onOpenHotlineModal={(code) => setSosModalState({ open: true, code })}
              />
            )}

            {activeModule === 'dashboard' && (
              <DashboardView
                alerts={alerts}
                searchQuery={searchQuery}
                onOpenProfile={(alert) => setSelectedProfileAlert(alert)}
                onNavigateModule={setActiveModule}
              />
            )}

            {activeModule === 'interventions' && (
              <InterventionsView
                interventions={interventions}
                searchQuery={searchQuery}
                onUpdateStatus={handleUpdateInterventionStatus}
                onAddNote={handleAddInterventionNote}
              />
            )}

            {activeModule === 'analytics' && (
              <AnalyticsView
                alerts={alerts}
                onExportSuccess={() =>
                  pushToast({
                    title: 'ส่งออกรายงาน CSV สำเร็จ',
                    description: 'ดาวน์โหลดไฟล์ educare-safety-net-report.csv แล้ว',
                    tone: 'success',
                  })
                }
              />
            )}

            {activeModule === 'settings' && (
              <SettingsView
                thresholds={thresholds}
                onSaveThresholds={handleSaveThresholds}
              />
            )}
          </div>
        </main>
      </div>

      {/* Drawers & Modals */}
      <StudentProfileDrawer
        alert={selectedProfileAlert}
        interventions={interventions}
        onClose={() => setSelectedProfileAlert(null)}
        onTriggerAction={(alert, action) => {
          setSelectedProfileAlert(null);
          handleTriggerAction(alert, action);
        }}
      />

      <ActionDispatchModal
        payload={dispatchPayload}
        onClose={() => setDispatchPayload(null)}
        onConfirm={handleConfirmDispatch}
      />

      <SosProtocolModal
        open={sosModalState.open}
        selectedCode={sosModalState.code}
        onClose={() => setSosModalState({ open: false })}
      />

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto rounded-xl p-3.5 backdrop-blur-xl border shadow-2xl flex items-start gap-2.5 ${
                t.tone === 'error'
                  ? 'bg-error-container/95 border-error/40 text-on-error-container'
                  : t.tone === 'success'
                  ? 'bg-surface-container-highest/95 border-primary/40 text-on-surface'
                  : 'bg-surface-container-high/95 border-outline-variant/50 text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-lg mt-0.5 ${
                  t.tone === 'error' ? 'text-error' : 'text-primary'
                }`}
              >
                {t.tone === 'error' ? 'warning' : 'check_circle'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold">{t.title}</div>
                <div className="text-[11px] opacity-90 mt-0.5">{t.description}</div>
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="text-on-surface-variant hover:text-on-surface"
                aria-label="ปิดการแจ้งเตือน"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
