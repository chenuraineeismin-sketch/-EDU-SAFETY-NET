import React, { useState } from 'react';
import { GRADE_ATTENDANCE_STATS } from '../data/mockData';
import { NavModule, SeverityLevel, StudentAlert } from '../types';
import { ResilientAvatar } from './ResilientAvatar';

interface DashboardViewProps {
  alerts: StudentAlert[];
  searchQuery: string;
  onOpenProfile: (alert: StudentAlert) => void;
  onNavigateModule: (module: NavModule) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  alerts,
  searchQuery,
  onOpenProfile,
  onNavigateModule,
}) => {
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | SeverityLevel>('all');

  const totalStudents = GRADE_ATTENDANCE_STATS.reduce((sum, g) => sum + g.totalStudents, 0);
  const avgAttendance = (
    GRADE_ATTENDANCE_STATS.reduce((sum, g) => sum + g.attendanceRate, 0) /
    GRADE_ATTENDANCE_STATS.length
  ).toFixed(1);
  const criticalCount = alerts.filter((a) => a.severity === 'critical').length;
  const warningCount = alerts.filter((a) => a.severity === 'warning').length;

  const filteredStudents = alerts.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.studentName.toLowerCase().includes(q) ||
      item.studentId.toLowerCase().includes(q) ||
      item.classroom.toLowerCase().includes(q);
    const matchesGrade = gradeFilter === 'all' || item.classroom.startsWith(gradeFilter);
    const matchesSeverity = severityFilter === 'all' || item.severity === severityFilter;
    return matchesSearch && matchesGrade && matchesSeverity;
  });

  return (
    <div className="relative w-full pt-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-on-surface">
            ภาพรวม &amp; ประเมินความเสี่ยงรายโรงเรียน
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            คัดกรองนักเรียนกลุ่มเสี่ยงหลุดจากระบบการศึกษา พฤติกรรมการมาเรียน และดัชนีสุขภาวะ SDQ ประจำภาคเรียนที่ 2/2569
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateModule('alerts')}
          className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-fixed-dim transition-colors flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-base">warning</span>
          <span>ดูฟีดแจ้งเตือนวิกฤต ({criticalCount})</span>
        </button>
      </div>

      {/* Cohort KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container/70 backdrop-blur-xl p-4 rounded-xl border border-outline-variant/20">
          <div className="text-[11px] font-semibold text-on-surface-variant uppercase">
            นักเรียนในระบบทั้งหมด
          </div>
          <div className="text-3xl font-bold font-mono text-on-surface tabular-nums mt-1">
            {totalStudents.toLocaleString()}
          </div>
          <div className="text-[11px] text-primary mt-1">ระดับชั้น ม.1 – ม.6 (36 ห้องเรียน)</div>
        </div>
        <div className="bg-surface-container/70 backdrop-blur-xl p-4 rounded-xl border border-outline-variant/20">
          <div className="text-[11px] font-semibold text-on-surface-variant uppercase">
            อัตราการมาเรียนเฉลี่ย
          </div>
          <div className="text-3xl font-bold font-mono text-primary tabular-nums mt-1">
            {avgAttendance}%
          </div>
          <div className="text-[11px] text-on-surface-variant mt-1">เป้าหมายมาตรฐาน &ge; 95.0%</div>
        </div>
        <div className="bg-error-container/35 backdrop-blur-xl p-4 rounded-xl border border-error/25">
          <div className="text-[11px] font-semibold text-error uppercase">
            กลุ่มเสี่ยงวิกฤต (Red Tier)
          </div>
          <div className="text-3xl font-bold font-mono text-error tabular-nums mt-1">
            {criticalCount}
          </div>
          <div className="text-[11px] text-on-surface-variant mt-1">ต้องเยี่ยมบ้านและคุ้มครองเร่งด่วน</div>
        </div>
        <div className="bg-surface-container/70 backdrop-blur-xl p-4 rounded-xl border border-amber-400/20">
          <div className="text-[11px] font-semibold text-amber-400 uppercase">
            กลุ่มเฝ้าระวัง (Amber Tier)
          </div>
          <div className="text-3xl font-bold font-mono text-amber-300 tabular-nums mt-1">
            {warningCount}
          </div>
          <div className="text-[11px] text-on-surface-variant mt-1">ติดตามใกล้ชิดโดยครูที่ปรึกษา</div>
        </div>
      </div>

      {/* Grade Risk Matrix */}
      <div className="bg-surface-container/70 backdrop-blur-xl rounded-2xl p-5 border border-outline-variant/25">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 className="text-sm font-bold text-on-surface">
            สรุปดัชนีความเสี่ยงแยกตามระดับชั้น (Grade Cohort Screening)
          </h2>
          <span className="text-[11px] text-on-surface-variant">
            คลิกที่ระดับชั้นเพื่อกรองรายชื่อนักเรียนด้านล่าง
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {GRADE_ATTENDANCE_STATS.map((g) => {
            const active = gradeFilter === g.grade;
            return (
              <button
                key={g.grade}
                type="button"
                onClick={() => setGradeFilter(active ? 'all' : g.grade)}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  active
                    ? 'bg-primary-container/60 border-primary text-on-surface'
                    : 'bg-surface-container-low/80 border-outline-variant/25 hover:bg-surface-container-high'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-primary font-mono">{g.grade}</span>
                  <span className="text-[11px] text-on-surface-variant font-mono tabular-nums">
                    {g.totalStudents} คน
                  </span>
                </div>
                <div className="text-lg font-bold font-mono text-on-surface tabular-nums mt-1.5">
                  {g.attendanceRate}%
                </div>
                <div className="text-[10px] text-on-surface-variant mt-1 flex items-center gap-2 tabular-nums">
                  <span className="text-error">วิกฤต {g.criticalCount}</span>
                  <span>•</span>
                  <span className="text-amber-300">เฝ้าระวัง {g.warningCount}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Student Screening Table */}
      <div className="bg-surface-container/70 backdrop-blur-xl rounded-2xl border border-outline-variant/25 overflow-hidden">
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/25">
          <div>
            <h2 className="text-sm font-bold text-on-surface">
              ทะเบียนคัดกรองความเสี่ยงรายบุคคล ({filteredStudents.length} คน)
            </h2>
            <p className="text-[11px] text-on-surface-variant">
              เรียงตามคะแนนความเสี่ยงหลุดจากระบบการศึกษา (AI Predictive Dropout Risk)
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            {(['all', 'critical', 'warning', 'watchlist'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setSeverityFilter(tier)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  severityFilter === tier
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tier === 'all'
                  ? 'ทุกระดับ'
                  : tier === 'critical'
                  ? 'วิกฤต'
                  : tier === 'warning'
                  ? 'เฝ้าระวัง'
                  : 'ติดตามทั่วไป'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-container-low/70 text-on-surface-variant border-b border-outline-variant/25">
                <th className="py-3 px-4 font-semibold">นักเรียน</th>
                <th className="py-3 px-4 font-semibold">ชั้นเรียน</th>
                <th className="py-3 px-4 font-semibold">ระดับสัญญาณ</th>
                <th className="py-3 px-4 font-semibold text-right">มาเรียน</th>
                <th className="py-3 px-4 font-semibold text-right">ความเสี่ยงหลุด</th>
                <th className="py-3 px-4 font-semibold">ครูที่ปรึกษา</th>
                <th className="py-3 px-4 font-semibold text-right">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {filteredStudents.map((s) => (
                <tr
                  key={s.id}
                  className="hover:bg-surface-container-high/50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <ResilientAvatar
                        src={s.avatarUrl}
                        alt={s.studentName}
                        name={s.studentName}
                        className="w-9 h-9 rounded-lg object-cover shrink-0"
                        fallbackClassName="w-9 h-9 rounded-lg bg-primary-container text-primary font-bold text-xs flex items-center justify-center shrink-0"
                      />
                      <div>
                        <div className="font-semibold text-on-surface">{s.studentName}</div>
                        <div className="text-[11px] font-mono text-on-surface-variant">
                          ID {s.studentId}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-primary font-medium">{s.classroom}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-semibold ${
                        s.severity === 'critical'
                          ? 'text-error'
                          : s.severity === 'warning'
                          ? 'text-amber-300'
                          : 'text-secondary'
                      }`}
                    >
                      {s.severity === 'critical'
                        ? 'วิกฤต'
                        : s.severity === 'warning'
                        ? 'เฝ้าระวัง'
                        : 'ทั่วไป'}
                    </span>
                    <span className="text-on-surface-variant ml-1.5">· {s.badgeText}</span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-on-surface">
                    {s.attendanceRate ?? 90}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-bold">
                    <span
                      className={
                        (s.dropoutRiskPercent ?? 0) >= 75
                          ? 'text-error'
                          : (s.dropoutRiskPercent ?? 0) >= 45
                          ? 'text-amber-300'
                          : 'text-primary'
                      }
                    >
                      {s.dropoutRiskPercent ?? 20}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant">{s.advisorName}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(s)}
                      className="text-primary hover:underline font-medium whitespace-nowrap"
                    >
                      เปิดแฟ้มประวัติ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
