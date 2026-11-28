import React, { useEffect, useState } from 'react';
import {
  AlertActionItem,
  AlertCategory,
  AlertFilter,
  SeverityLevel,
  StudentAlert,
} from '../types';
import { ResilientAvatar } from './ResilientAvatar';

interface AlertsViewProps {
  alerts: StudentAlert[];
  searchQuery: string;
  activeFilter: AlertFilter;
  onFilterChange: (filter: AlertFilter) => void;
  onTriggerAction: (alert: StudentAlert, action: AlertActionItem) => void;
  onOpenProfile: (alert: StudentAlert) => void;
  onSubmitQuickIncident: (payload: {
    studentInput: string;
    category: AlertCategory;
    urgency: 'crisis' | 'warning' | 'routine';
    notes: string;
  }) => void;
  onOpenHotlineModal: (code?: '1323' | '1300' | '191') => void;
}

function getCardStyles(severity: SeverityLevel) {
  if (severity === 'critical') {
    return {
      article:
        'relative bg-surface-container/70 backdrop-blur-xl rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:bg-surface-container/85 border border-error/30 shadow-[0_0_30px_rgba(255,107,107,0.12)]',
      avatarRing: 'ring-2 ring-error/50 shadow-md',
      badgeBg: 'bg-error/20 text-error',
      timeBg: 'text-error bg-error-container/30',
    };
  }
  if (severity === 'warning') {
    return {
      article:
        'relative bg-surface-container/70 backdrop-blur-xl rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:bg-surface-container/85 border border-amber-400/25 shadow-[0_0_20px_rgba(245,158,11,0.06)]',
      avatarRing: 'ring-2 ring-amber-400/40 shadow-md',
      badgeBg: 'bg-amber-400/20 text-amber-300',
      timeBg: 'text-amber-300 bg-amber-400/10',
    };
  }
  return {
    article:
      'relative bg-surface-container/70 backdrop-blur-xl rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:bg-surface-container/85 border border-primary/20 shadow-[0_0_15px_rgba(125,211,252,0.05)]',
    avatarRing: 'ring-2 ring-primary/40 shadow-md',
    badgeBg: 'bg-secondary-container text-on-secondary-container',
    timeBg: 'text-on-surface-variant bg-surface-container-high',
  };
}

function getActionButtonClass(variant: AlertActionItem['variant']) {
  switch (variant) {
    case 'error':
      return 'px-3 py-1.5 rounded-lg bg-error text-white font-medium text-xs flex items-center gap-1.5 hover:bg-error/90 transition-all shadow-[0_0_15px_rgba(255,107,107,0.3)] whitespace-nowrap';
    case 'tertiary':
      return 'px-3 py-1.5 rounded-lg bg-tertiary text-on-tertiary font-semibold text-xs flex items-center gap-1.5 hover:opacity-90 transition-all shadow-[0_0_15px_rgba(200,160,240,0.3)] whitespace-nowrap';
    case 'primary':
      return 'px-3.5 py-1.5 rounded-lg bg-primary text-on-primary font-semibold text-xs flex items-center gap-1.5 hover:bg-primary-fixed-dim transition-all shadow-[0_0_15px_rgba(125,211,252,0.3)] whitespace-nowrap';
    default:
      return 'px-3 py-1.5 rounded-lg bg-surface-container-highest text-on-surface hover:bg-surface-container-high transition-all text-xs font-medium flex items-center gap-1.5 whitespace-nowrap';
  }
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  searchQuery,
  activeFilter,
  onFilterChange,
  onTriggerAction,
  onOpenProfile,
  onSubmitQuickIncident,
  onOpenHotlineModal,
}) => {
  const [liveClock, setLiveClock] = useState('14:48:22');
  const [studentInput, setStudentInput] = useState('');
  const [incidentCategory, setIncidentCategory] = useState<AlertCategory>('attendance');
  const [incidentUrgency, setIncidentUrgency] = useState<'crisis' | 'warning' | 'routine'>('crisis');
  const [incidentNotes, setIncidentNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [showAllWatchlist, setShowAllWatchlist] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      setLiveClock(`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const totalCount = alerts.length;
  const criticalCount = alerts.filter((a) => a.severity === 'critical').length;
  const warningCount = alerts.filter((a) => a.severity === 'warning').length;
  const watchlistCount = alerts.filter((a) => a.severity === 'watchlist').length;

  const attendanceCount = alerts.filter((a) => a.category === 'attendance').length;
  const academicCount = alerts.filter((a) => a.category === 'academic').length;
  const sdqCount = alerts.filter((a) => a.category === 'sdq').length;

  const filteredAlerts = alerts.filter((alert) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      alert.studentName.toLowerCase().includes(q) ||
      alert.studentId.toLowerCase().includes(q) ||
      alert.classroom.toLowerCase().includes(q) ||
      alert.badgeText.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeFilter === 'critical') return alert.severity === 'critical';
    if (activeFilter === 'attendance') return alert.category === 'attendance';
    if (activeFilter === 'academic') return alert.category === 'academic';
    if (activeFilter === 'sdq') return alert.category === 'sdq';
    return true;
  });

  const displayedAlerts =
    activeFilter === 'all' && !searchQuery.trim() && !showAllWatchlist
      ? filteredAlerts.slice(0, 6)
      : filteredAlerts;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentInput.trim() || !incidentNotes.trim()) {
      setFormError('กรุณาระบุชื่อ-สกุล หรือรหัสนักเรียน และรายละเอียดเหตุการณ์เบื้องต้น');
      return;
    }
    setFormError('');
    onSubmitQuickIncident({
      studentInput: studentInput.trim(),
      category: incidentCategory,
      urgency: incidentUrgency,
      notes: incidentNotes.trim(),
    });
    setStudentInput('');
    setIncidentNotes('');
  };

  return (
    <div className="relative w-full overflow-hidden">
      {/* Subtle Ambient Glow Orbs behind layout */}
      <div className="absolute -top-24 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-48 right-10 w-80 h-80 bg-error/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-96 h-96 bg-tertiary/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header & Live System Status */}
      <div className="relative z-10 pt-4 pb-6">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-error-container text-error text-[11px] font-semibold tracking-wide uppercase shadow-[0_0_12px_rgba(255,107,107,0.3)]">
                <span className="w-1.5 h-1.5 rounded-full bg-error animate-ping" />
                Live Crisis Stream
              </span>
              <span className="text-xs text-on-surface-variant font-mono">
                ระบบเฝ้าระวังอัตโนมัติ V.4.2
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-on-surface flex items-center gap-3 flex-wrap">
              <span>ฟีดสัญญาณเตือนภัยล่วงหน้า</span>
              <span className="text-primary font-normal text-lg sm:text-xl font-mono hidden sm:inline">
                (Early Warning Alerts)
              </span>
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              ตรวจจับสัญญาณความเสี่ยง หลุดจากระบบการศึกษา พฤติกรรมถดถอย และวิกฤตสุขภาพจิตรายบุคคลแบบเรียลไทม์
            </p>
          </div>

          {/* Sync Indicator */}
          <div className="flex items-center gap-3 bg-surface-container-high/60 backdrop-blur-xl px-4 py-2.5 rounded-xl border border-primary/15 shadow-[0_0_20px_rgba(125,211,252,0.06)] self-start xl:self-auto">
            <div className="relative flex items-center justify-center w-3 h-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-medium text-primary leading-tight">
                กำลังรับสัญญาณอัตโนมัติ
              </span>
              <span className="text-[10px] text-on-surface-variant">
                สแกนนิ้วเข้า-ออก • ระบบบันทึกรายคาบ • SDQ AI Scanner
              </span>
            </div>
            <div className="h-6 w-px bg-outline-variant/40 ml-1" />
            <span className="text-[11px] font-mono text-on-surface-variant/80 tabular-nums whitespace-nowrap">
              {liveClock} น.
            </span>
          </div>
        </div>

        {/* Summary Stat Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <button
            type="button"
            onClick={() => onFilterChange('all')}
            className="text-left bg-surface-container/70 backdrop-blur-xl p-4 rounded-xl relative overflow-hidden group hover:bg-surface-container-high/80 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="absolute -right-4 -bottom-4 text-primary/5 select-none pointer-events-none">
              <span className="material-symbols-outlined text-8xl">radar</span>
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
              การแจ้งเตือนวันนี้
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-on-surface tabular-nums">
                {totalCount}
              </span>
              <span className="text-xs text-primary font-medium">+4 จากรอบเช้า</span>
            </div>
            <div className="text-[11px] text-on-surface-variant/80 mt-1">ทั้งหมดที่รอการตรวจสอบ</div>
          </button>

          <button
            type="button"
            onClick={() => onFilterChange('critical')}
            className="text-left bg-error-container/40 backdrop-blur-xl p-4 rounded-xl relative overflow-hidden group border border-error/20 hover:bg-error-container/60 transition-all duration-200 shadow-[0_0_25px_rgba(255,107,107,0.1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-error"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-error mb-1 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">emergency_home</span>
              ระดับวิกฤต (Critical)
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-error tabular-nums">
                {criticalCount}
              </span>
              <span className="text-xs text-error font-medium">ต้องตอบสนองทันที</span>
            </div>
            <div className="text-[11px] text-on-surface-variant/90 mt-1">
              ความเสี่ยงหลุด/ติดต่อไม่ได้ &gt; 3 วัน
            </div>
          </button>

          <div className="bg-surface-container/70 backdrop-blur-xl p-4 rounded-xl relative overflow-hidden group hover:bg-surface-container-high/80 transition-all duration-200">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400 mb-1 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">warning</span>
              ระดับเฝ้าระวัง (Warning)
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-amber-300 tabular-nums">
                {warningCount}
              </span>
              <span className="text-xs text-on-surface-variant">เคสสะสมสัปดาห์นี้</span>
            </div>
            <div className="text-[11px] text-on-surface-variant/80 mt-1">
              คะแนนดิ่ง / ขาดเรียนประปราย
            </div>
          </div>

          <div className="bg-surface-container/70 backdrop-blur-xl p-4 rounded-xl relative overflow-hidden group hover:bg-surface-container-high/80 transition-all duration-200">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-secondary mb-1 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">info</span>
              ระดับทั่วไป (Watchlist)
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-on-surface tabular-nums">
                {watchlistCount}
              </span>
              <span className="text-xs text-secondary font-medium">ความคืบหน้าปกติ</span>
            </div>
            <div className="text-[11px] text-on-surface-variant/80 mt-1">
              ติดตามพฤติกรรมในห้องเรียน
            </div>
          </div>
        </div>

        {/* Filter Controls Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pt-5 pb-1 no-scrollbar text-xs">
          <button
            type="button"
            onClick={() => onFilterChange('all')}
            className={`px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all shrink-0 tabular-nums ${
              activeFilter === 'all'
                ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(125,211,252,0.35)]'
                : 'bg-surface-container-high/70 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            ทั้งหมด ({totalCount})
          </button>

          <button
            type="button"
            onClick={() => onFilterChange('critical')}
            className={`px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all border flex items-center gap-1.5 shrink-0 tabular-nums ${
              activeFilter === 'critical'
                ? 'bg-error text-white border-error shadow-[0_0_15px_rgba(255,107,107,0.35)]'
                : 'bg-surface-container-high/70 text-error hover:bg-error-container/50 border-error/20'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                activeFilter === 'critical' ? 'bg-white' : 'bg-error'
              }`}
            />
            วิกฤติต้องตอบสนองทันที ({criticalCount})
          </button>

          <button
            type="button"
            onClick={() => onFilterChange('attendance')}
            className={`px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 tabular-nums ${
              activeFilter === 'attendance'
                ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(125,211,252,0.35)]'
                : 'bg-surface-container-high/70 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <span
              className={`material-symbols-outlined text-sm ${
                activeFilter === 'attendance' ? 'text-on-primary' : 'text-amber-400'
              }`}
            >
              person_off
            </span>
            ขาดเรียนผิดปกติ ({attendanceCount})
          </button>

          <button
            type="button"
            onClick={() => onFilterChange('academic')}
            className={`px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 tabular-nums ${
              activeFilter === 'academic'
                ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(125,211,252,0.35)]'
                : 'bg-surface-container-high/70 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <span
              className={`material-symbols-outlined text-sm ${
                activeFilter === 'academic' ? 'text-on-primary' : 'text-primary'
              }`}
            >
              trending_down
            </span>
            เกรดเฉลี่ยร่วงวิกฤต ({academicCount})
          </button>

          <button
            type="button"
            onClick={() => onFilterChange('sdq')}
            className={`px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 tabular-nums ${
              activeFilter === 'sdq'
                ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(125,211,252,0.35)]'
                : 'bg-surface-container-high/70 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <span
              className={`material-symbols-outlined text-sm ${
                activeFilter === 'sdq' ? 'text-on-primary' : 'text-tertiary'
              }`}
            >
              psychology
            </span>
            สัญญาณภาวะอารมณ์/SDQ ({sdqCount})
          </button>
        </div>
      </div>

      {/* Main Grid: 2 Columns (Timeline Feed 8 Cols + Crisis Quick Dock 4 Cols) */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
        {/* LEFT: Stream of Timeline Alert Cards (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {displayedAlerts.length === 0 ? (
            <div className="bg-surface-container/70 backdrop-blur-xl rounded-2xl p-10 text-center border border-outline-variant/30">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-2">
                search_off
              </span>
              <h3 className="text-sm font-semibold text-on-surface">
                ไม่พบรายการแจ้งเตือนที่ตรงกับเงื่อนไขการค้นหา
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                ลองปรับตัวกรองสถานะ หรือล้างคำค้นหาในช่องด้านบน
              </p>
              <button
                type="button"
                onClick={() => onFilterChange('all')}
                className="mt-4 px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-fixed-dim transition-colors"
              >
                แสดงสัญญาณเตือนทั้งหมด
              </button>
            </div>
          ) : (
            displayedAlerts.map((alert) => {
              const styles = getCardStyles(alert.severity);
              return (
                <article key={alert.id} className={styles.article}>
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <ResilientAvatar
                          src={alert.avatarUrl}
                          alt={alert.studentName}
                          name={alert.studentName}
                          className={`w-12 h-12 rounded-xl object-cover ${styles.avatarRing}`}
                          fallbackClassName={`w-12 h-12 rounded-xl bg-surface-container-highest text-primary font-bold text-sm flex items-center justify-center ${styles.avatarRing}`}
                        />
                        {alert.severity !== 'watchlist' && (
                          <span
                            className={`absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                              alert.severity === 'critical'
                                ? 'bg-error text-white'
                                : 'bg-amber-400 text-background'
                            }`}
                          >
                            !
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => onOpenProfile(alert)}
                            className="text-base font-semibold text-on-surface hover:text-primary transition-colors text-left"
                          >
                            {alert.studentName}
                          </button>
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-surface-container-highest text-primary font-medium">
                            {alert.classroom}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 ${styles.badgeBg}`}
                          >
                            {alert.severity === 'critical' && alert.badgeIcon === 'warning' ? (
                              <span className="w-1.5 h-1.5 rounded-full bg-error animate-pulse" />
                            ) : (
                              <span className="material-symbols-outlined text-xs">
                                {alert.badgeIcon}
                              </span>
                            )}
                            {alert.badgeText}
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-variant mt-0.5 truncate">
                          {alert.advisorOrTrack}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-1.5 text-xs font-medium font-mono whitespace-nowrap px-2.5 py-1 rounded-lg shrink-0 ${styles.timeBg}`}
                    >
                      <span className="material-symbols-outlined text-sm">
                        {alert.severity === 'watchlist' ? 'history' : 'schedule'}
                      </span>
                      <span>{alert.timestampLabel}</span>
                    </div>
                  </div>

                  {/* Reason Block */}
                  {alert.severity === 'watchlist' && !alert.cctStatus && !alert.gpaxCurrent ? (
                    <div className="mt-3.5 text-xs text-on-surface-variant leading-relaxed">
                      <strong className="text-amber-400 font-semibold">{alert.reasonTitle}</strong>{' '}
                      {alert.reasonDescription}
                    </div>
                  ) : (
                    <div className="mt-4 p-3.5 rounded-xl bg-surface-container-high/60 backdrop-blur-md">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`material-symbols-outlined text-lg mt-0.5 ${
                            alert.severity === 'critical'
                              ? 'text-error'
                              : alert.severity === 'warning'
                              ? 'text-amber-400'
                              : 'text-primary'
                          }`}
                        >
                          {alert.reasonIcon}
                        </span>
                        <div className="text-xs leading-relaxed text-on-surface">
                          <strong
                            className={`font-semibold ${
                              alert.severity === 'critical'
                                ? 'text-error'
                                : alert.severity === 'warning'
                                ? 'text-amber-300'
                                : 'text-primary'
                            }`}
                          >
                            {alert.reasonTitle}
                          </strong>{' '}
                          {alert.reasonDescription}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Variant Metric Grids */}
                  {alert.attendanceDelta && alert.parentContactStatus && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3.5">
                      <div className="bg-surface-container-lowest/60 p-3 rounded-xl flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-[11px] text-on-surface-variant">
                            อัตราการมาเรียนเดือนนี้
                          </span>
                          <span className="text-lg font-bold text-error font-mono tabular-nums">
                            {alert.attendanceRate}%
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-error bg-error-container/40 px-2 py-1 rounded tabular-nums">
                          {alert.attendanceDelta}
                        </span>
                      </div>
                      <div className="bg-surface-container-lowest/60 p-3 rounded-xl flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-[11px] text-on-surface-variant">
                            บันทึกการติดต่อผู้ปกครอง
                          </span>
                          <span className="text-sm font-semibold text-on-surface">
                            {alert.parentContactStatus}
                          </span>
                        </div>
                        <span className="material-symbols-outlined text-error text-xl">
                          phone_missed
                        </span>
                      </div>
                      <div className="bg-surface-container-lowest/60 p-3 rounded-xl flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-[11px] text-on-surface-variant">
                            ระดับความเสี่ยงหลุด (AI)
                          </span>
                          <span className="text-sm font-bold text-error tabular-nums">
                            สูงมาก ({alert.dropoutRiskPercent}%)
                          </span>
                        </div>
                        <span className="material-symbols-outlined text-error text-xl">
                          person_cancel
                        </span>
                      </div>
                    </div>
                  )}

                  {(alert.gpaxCurrent !== undefined || alert.sdqScore !== undefined) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3.5">
                      {alert.gpaxCurrent !== undefined && (
                        <div className="bg-surface-container-lowest/60 p-3 rounded-xl flex items-center justify-between">
                          <div>
                            <span className="text-[11px] text-on-surface-variant block">
                              GPAX คาดการณ์เทอมนี้
                            </span>
                            <span className="text-base font-bold text-amber-300 font-mono tabular-nums">
                              {alert.gpaxCurrent.toFixed(2)}
                            </span>
                            {alert.gpaxPrevious !== undefined && (
                              <span className="text-[10px] text-on-surface-variant ml-1 font-mono tabular-nums">
                                (เดิม {alert.gpaxPrevious.toFixed(2)})
                              </span>
                            )}
                          </div>
                          <svg className="w-24 h-8 text-amber-400" fill="none" viewBox="0 0 100 30">
                            <path
                              d="M5 6 L30 8 L55 12 L75 24 L95 27"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2.5"
                            />
                            <circle cx="95" cy="27" fill="#f59e0b" r="3" />
                          </svg>
                        </div>
                      )}

                      {alert.sdqScore !== undefined && (
                        <div className="bg-surface-container-lowest/60 p-3 rounded-xl flex items-center justify-between">
                          <div>
                            <span className="text-[11px] text-on-surface-variant block">
                              ดัชนี SDQ ด้านอารมณ์
                            </span>
                            <span className="text-xs font-bold text-tertiary tabular-nums">
                              เกณฑ์: มีปัญหา (Score: {alert.sdqScore}/10)
                            </span>
                          </div>
                          <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
                            <svg className="w-9 h-9 transform -rotate-90" viewBox="0 0 36 36">
                              <circle
                                className="text-surface-container-highest"
                                cx="18"
                                cy="18"
                                fill="none"
                                r="14"
                                stroke="currentColor"
                                strokeWidth="3"
                              />
                              <circle
                                className="text-tertiary"
                                cx="18"
                                cy="18"
                                fill="none"
                                r="14"
                                stroke="currentColor"
                                strokeDasharray="88"
                                strokeDashoffset={88 - (88 * (alert.sdqPercent ?? 80)) / 100}
                                strokeWidth="3"
                              />
                            </svg>
                            <span className="text-[10px] font-bold text-tertiary absolute tabular-nums">
                              {alert.sdqPercent ?? 80}%
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {alert.cctStatus && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3.5">
                      <div className="bg-surface-container-lowest/60 p-3 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-on-surface-variant block">
                            สถานะความยากจน CCT
                          </span>
                          <span className="text-xs font-semibold text-primary">
                            {alert.cctStatus}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary-container text-on-primary-container font-mono">
                          {alert.pmtScore}
                        </span>
                      </div>
                      <div className="bg-surface-container-lowest/60 p-3 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-on-surface-variant block">
                            การสนับสนุนเบื้องต้น
                          </span>
                          <span className="text-xs font-semibold text-amber-300">
                            {alert.supportStatus}
                          </span>
                        </div>
                        <span className="material-symbols-outlined text-amber-300">
                          hourglass_top
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Action Command Bar */}
                  <div className="mt-4 pt-3.5 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      {alert.actions.map((action) => (
                        <button
                          key={action.id}
                          type="button"
                          onClick={() => onTriggerAction(alert, action)}
                          className={getActionButtonClass(action.variant)}
                        >
                          <span
                            className={`material-symbols-outlined text-sm ${
                              action.variant === 'secondary' ? 'text-primary' : ''
                            }`}
                          >
                            {action.icon}
                          </span>
                          <span>{action.label}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 ml-auto">
                      {alert.footerNote && (
                        <span className="text-[11px] text-on-surface-variant hidden xl:inline">
                          {alert.footerNote}
                        </span>
                      )}
                      {alert.statusText && (
                        <span className="text-[11px] text-on-surface-variant font-mono">
                          {alert.statusText}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenProfile(alert)}
                        className="text-xs text-primary hover:text-on-primary-container flex items-center gap-1 font-medium whitespace-nowrap"
                      >
                        <span>ประวัติครบวงจร</span>
                        <span className="material-symbols-outlined text-sm">chevron_right</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}

          {activeFilter === 'all' && !searchQuery.trim() && filteredAlerts.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllWatchlist((prev) => !prev)}
              className="w-full py-3 rounded-xl bg-surface-container/70 hover:bg-surface-container-high border border-outline-variant/30 text-xs font-semibold text-primary transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">
                {showAllWatchlist ? 'expand_less' : 'expand_more'}
              </span>
              <span>
                {showAllWatchlist
                  ? 'ย่อรายการแสดงผล (แสดง 6 เคสสำคัญล่าสุด)'
                  : `ดูสัญญาณแจ้งเตือนทั้งหมดที่เหลืออีก ${filteredAlerts.length - 6} รายการ`}
              </span>
            </button>
          )}
        </div>

        {/* RIGHT: Incident Response Quick Dock & SOS Hotline (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* QUICK INCIDENT LOG PANEL */}
          <div className="bg-surface-container-high/60 backdrop-blur-2xl rounded-2xl p-5 border border-primary/20 shadow-[0_0_30px_rgba(125,211,252,0.08)]">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-base">emergency_share</span>
                </div>
                <div>
                  <h2 className="text-sm font-bold text-on-surface leading-snug">
                    บันทึกเหตุการณ์ฉุกเฉิน
                  </h2>
                  <span className="text-[10px] text-on-surface-variant uppercase tracking-wider font-mono">
                    Quick Incident Log
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-error-container text-error font-semibold whitespace-nowrap">
                Priority Form
              </span>
            </div>

            <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">
              สำหรับครูผู้สอน/บุคลากรที่พบเหตุนักเรียนตกอยู่ในภาวะวิกฤต ส่งสัญญาณด่วนเข้าศูนย์ควบคุมความปลอดภัยทันที
            </p>

            <form className="flex flex-col gap-3" onSubmit={handleFormSubmit}>
              <div>
                <label
                  htmlFor="quick-student-input"
                  className="text-[11px] font-semibold text-on-surface-variant mb-1 block"
                >
                  ค้นหาข้อมูลนักเรียน
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-base">
                    badge
                  </span>
                  <input
                    id="quick-student-input"
                    type="text"
                    value={studentInput}
                    onChange={(e) => setStudentInput(e.target.value)}
                    list="quick-student-suggestions"
                    placeholder="พิมพ์ชื่อ-สกุล หรือ รหัสนักเรียน..."
                    className="w-full bg-surface-container-lowest/80 text-xs text-on-surface placeholder:text-on-surface-variant/50 rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary shadow-inner"
                  />
                  <datalist id="quick-student-suggestions">
                    {alerts.map((a) => (
                      <option key={a.id} value={`${a.studentName} (${a.studentId}) - ${a.classroom}`} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label
                  htmlFor="quick-incident-category"
                  className="text-[11px] font-semibold text-on-surface-variant mb-1 block"
                >
                  ประเภทเหตุการณ์ที่พบ
                </label>
                <div className="relative">
                  <select
                    id="quick-incident-category"
                    value={incidentCategory}
                    onChange={(e) => setIncidentCategory(e.target.value as AlertCategory)}
                    className="w-full bg-surface-container-lowest/80 text-xs text-on-surface rounded-xl px-3 py-2.5 pr-8 focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                  >
                    <option value="attendance">การมาเรียน (ขาดเรียนผิดปกติ / เสี่ยงหลุด)</option>
                    <option value="sdq">สุขภาพจิต (เครียดรุนแรง / ซึมเศร้า / ทำร้ายตัวเอง)</option>
                    <option value="behavior">ความรุนแรงในโรงเรียน / กลั่นแกล้ง (Bullying)</option>
                    <option value="cct">วิกฤตเศรษฐกิจ / ความรุนแรงในครอบครัว</option>
                    <option value="academic">ผลการเรียนตกต่ำฉับพลัน / สุ่มเสี่ยงไม่จบชั้น</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2.5 top-2.5 text-on-surface-variant text-base pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-on-surface-variant mb-1 block">
                  ระดับความเร่งด่วนในการตอบสนอง
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name="urgency"
                      value="crisis"
                      checked={incidentUrgency === 'crisis'}
                      onChange={() => setIncidentUrgency('crisis')}
                      className="peer sr-only"
                    />
                    <div className="text-center p-2 rounded-lg bg-surface-container-lowest peer-checked:bg-error-container peer-checked:text-error text-on-surface-variant text-[11px] font-semibold transition-all">
                      วิกฤตทันที
                    </div>
                  </label>
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name="urgency"
                      value="warning"
                      checked={incidentUrgency === 'warning'}
                      onChange={() => setIncidentUrgency('warning')}
                      className="peer sr-only"
                    />
                    <div className="text-center p-2 rounded-lg bg-surface-container-lowest peer-checked:bg-amber-400/20 peer-checked:text-amber-300 text-on-surface-variant text-[11px] font-semibold transition-all">
                      เฝ้าระวัง 24ชม.
                    </div>
                  </label>
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name="urgency"
                      value="routine"
                      checked={incidentUrgency === 'routine'}
                      onChange={() => setIncidentUrgency('routine')}
                      className="peer sr-only"
                    />
                    <div className="text-center p-2 rounded-lg bg-surface-container-lowest peer-checked:bg-primary-container peer-checked:text-primary text-on-surface-variant text-[11px] font-semibold transition-all">
                      บันทึกทั่วไป
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label
                  htmlFor="quick-incident-notes"
                  className="text-[11px] font-semibold text-on-surface-variant mb-1 block"
                >
                  รายละเอียดพฤติกรรมหรือข้อเท็จจริงเบื้องต้น
                </label>
                <textarea
                  id="quick-incident-notes"
                  rows={3}
                  value={incidentNotes}
                  onChange={(e) => setIncidentNotes(e.target.value)}
                  placeholder="ระบุสิ่งที่สังเกตเห็น สถานที่ บุคคลที่เกี่ยวข้อง หรือข้อกังวลเร่งด่วน..."
                  className="w-full bg-surface-container-lowest/80 text-xs text-on-surface placeholder:text-on-surface-variant/50 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-primary shadow-inner resize-none"
                />
              </div>

              {formError && (
                <div className="text-[11px] text-error bg-error-container/40 border border-error/30 rounded-lg px-3 py-2">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-1 py-3 px-4 rounded-xl bg-primary text-on-primary font-bold text-xs flex items-center justify-center gap-2 hover:bg-primary-fixed-dim transition-all shadow-[0_0_20px_rgba(125,211,252,0.35)]"
              >
                <span className="material-symbols-outlined text-sm">send</span>
                <span>ส่งต่อคณะกรรมการคุ้มครองเด็กในโรงเรียน</span>
              </button>
            </form>
          </div>

          {/* EXTERNAL CRISIS HOTLINES & PROTOCOL WIDGET */}
          <div className="bg-surface-container/70 backdrop-blur-xl rounded-2xl p-5 border border-outline-variant/30 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-base">
                  phone_in_talk
                </span>
                เครือข่ายส่งต่อฉุกเฉินระดับชาติ
              </span>
              <span className="text-[10px] text-tertiary font-mono">24/7 STANDBY</span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenHotlineModal('1323')}
                className="w-full text-left flex items-center justify-between p-2.5 rounded-xl bg-surface-container-high/60 hover:bg-surface-container-highest transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-tertiary-container/60 text-tertiary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-base">mood_bad</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors">
                      สายด่วนสุขภาพจิต (Mental Health)
                    </div>
                    <div className="text-[10px] text-on-surface-variant">
                      กรมสุขภาพจิต รับคำปรึกษาภาวะซึมเศร้า
                    </div>
                  </div>
                </div>
                <span className="text-sm font-bold text-primary font-mono bg-surface-container-lowest px-2 py-1 rounded-lg tabular-nums">
                  1323
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenHotlineModal('1300')}
                className="w-full text-left flex items-center justify-between p-2.5 rounded-xl bg-surface-container-high/60 hover:bg-surface-container-highest transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-error-container/60 text-error flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-base">family_restroom</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-on-surface group-hover:text-error transition-colors">
                      ศูนย์ช่วยเหลือสังคม พม.
                    </div>
                    <div className="text-[10px] text-on-surface-variant">
                      คุ้มครองสวัสดิภาพเด็กและความรุนแรง
                    </div>
                  </div>
                </div>
                <span className="text-sm font-bold text-error font-mono bg-surface-container-lowest px-2 py-1 rounded-lg tabular-nums">
                  1300
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenHotlineModal('191')}
                className="w-full text-left flex items-center justify-between p-2.5 rounded-xl bg-surface-container-high/60 hover:bg-surface-container-highest transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-secondary-container/60 text-secondary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-base">local_police</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-on-surface group-hover:text-secondary transition-colors">
                      ตำรวจชุมชนและสายตรวจท้องที่
                    </div>
                    <div className="text-[10px] text-on-surface-variant">
                      ระงับเหตุความรุนแรง อุบัติเหตุรุนแรง
                    </div>
                  </div>
                </div>
                <span className="text-sm font-bold text-secondary font-mono bg-surface-container-lowest px-2 py-1 rounded-lg tabular-nums">
                  191
                </span>
              </button>
            </div>

            <div className="pt-2 border-t border-outline-variant/30 text-[11px] text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-primary">verified_user</span>
              <span>บันทึกและคุ้มครองข้อมูลตาม พ.ร.บ. คุ้มครองเด็ก พ.ศ. 2546</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
