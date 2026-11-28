import React from 'react';
import { GRADE_ATTENDANCE_STATS, MONTHLY_TREND_DATA } from '../data/mockData';
import { StudentAlert } from '../types';

interface AnalyticsViewProps {
  alerts: StudentAlert[];
  onExportSuccess: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ alerts, onExportSuccess }) => {
  const attendanceAlerts = alerts.filter((a) => a.category === 'attendance').length;
  const sdqAlerts = alerts.filter((a) => a.category === 'sdq').length;
  const academicAlerts = alerts.filter((a) => a.category === 'academic').length;
  const behaviorAlerts = alerts.filter((a) => a.category === 'behavior' || a.category === 'cct').length;

  const total = Math.max(alerts.length, 1);

  const handleDownloadCsv = () => {
    const header = ['รหัสแจ้งเตือน', 'รหัสนักเรียน', 'ชื่อ-สกุล', 'ชั้นเรียน', 'ระดับความรุนแรง', 'หมวดหมู่', 'อัตราการมาเรียน (%)', 'ความเสี่ยงหลุด (%)'];
    const rows = alerts.map((a) => [
      a.id,
      a.studentId,
      a.studentName,
      a.classroom,
      a.severity,
      a.category,
      String(a.attendanceRate ?? '-'),
      String(a.dropoutRiskPercent ?? '-'),
    ]);
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'educare-safety-net-report.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onExportSuccess();
  };

  return (
    <div className="relative w-full pt-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-on-surface">
            รายงานสถิติ &amp; การมาเรียน (Attendance &amp; Risk Analytics)
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            วิเคราะห์แนวโน้มการมาเรียนรายเดือน สัดส่วนปัจจัยความเสี่ยง และการเปรียบเทียบรายระดับชั้น
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-fixed-dim transition-colors flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-base">download</span>
          <span>ส่งออกรายงาน CSV</span>
        </button>
      </div>

      {/* 2-Column Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-surface-container/70 backdrop-blur-xl rounded-2xl p-5 border border-outline-variant/25">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-on-surface">
                แนวโน้มอัตราการมาเรียนและจำนวนสัญญาณเตือน (6 เดือนล่าสุด)
              </h2>
              <p className="text-[11px] text-on-surface-variant">
                เปรียบเทียบเปอร์เซ็นต์การมาเรียนเฉลี่ยทั้งโรงเรียน (%)
              </p>
            </div>
            <span className="text-xs font-mono text-primary">ปีการศึกษา 2569</span>
          </div>

          <div className="grid grid-cols-6 gap-3 items-end h-52 pt-4">
            {MONTHLY_TREND_DATA.map((m) => {
              const barHeight = Math.max(20, Math.round(((m.attendance - 85) / 15) * 100));
              return (
                <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-mono text-primary font-bold tabular-nums">
                    {m.attendance}%
                  </span>
                  <div className="w-full max-w-12 bg-surface-container-low rounded-t-lg h-36 flex items-end overflow-hidden border border-outline-variant/20">
                    <div
                      className="w-full bg-gradient-to-t from-primary-container to-primary rounded-t-lg transition-all duration-300"
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-medium text-on-surface">{m.month}</div>
                    <div className="text-[10px] font-mono text-amber-300 tabular-nums">
                      {m.alerts} เคส
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface-container/70 backdrop-blur-xl rounded-2xl p-5 border border-outline-variant/25 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-on-surface">
              สัดส่วนประเภทสัญญาณความเสี่ยงปัจจุบัน
            </h2>
            <p className="text-[11px] text-on-surface-variant mb-5">
              จำแนกตามสาเหตุหลักที่ระบบตรวจจับได้ ({alerts.length} เคส)
            </p>

            <div className="space-y-4">
              {[
                {
                  label: 'การขาดเรียน / มาสายผิดปกติ',
                  count: attendanceAlerts,
                  color: 'bg-error',
                  text: 'text-error',
                },
                {
                  label: 'ภาวะอารมณ์และความเครียด (SDQ)',
                  count: sdqAlerts,
                  color: 'bg-tertiary',
                  text: 'text-tertiary',
                },
                {
                  label: 'ผลการเรียน / เกรดเฉลี่ยร่วง',
                  count: academicAlerts,
                  color: 'bg-primary',
                  text: 'text-primary',
                },
                {
                  label: 'พฤติกรรมและสวัสดิการ (CCT)',
                  count: behaviorAlerts,
                  color: 'bg-amber-400',
                  text: 'text-amber-300',
                },
              ].map((row) => {
                const pct = Math.round((row.count / total) * 100);
                return (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-on-surface font-medium">{row.label}</span>
                      <span className={`font-mono font-bold tabular-nums ${row.text}`}>
                        {row.count} เคส ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-outline-variant/25 text-[11px] text-on-surface-variant flex items-center justify-between">
            <span>แหล่งข้อมูล: สแกนนิ้ว + SDQ AI + ปพ.5</span>
            <span className="font-mono text-primary">Sync Active</span>
          </div>
        </div>
      </div>

      {/* Grade Breakdown Table */}
      <div className="bg-surface-container/70 backdrop-blur-xl rounded-2xl border border-outline-variant/25 overflow-hidden">
        <div className="p-5 border-b border-outline-variant/25">
          <h2 className="text-sm font-bold text-on-surface">
            ตารางสรุปสถิติการมาเรียนและกลุ่มเสี่ยงรายระดับชั้น
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-container-low/70 text-on-surface-variant border-b border-outline-variant/25">
                <th className="py-3 px-4 font-semibold">ระดับชั้น</th>
                <th className="py-3 px-4 font-semibold text-right">นักเรียนทั้งหมด</th>
                <th className="py-3 px-4 font-semibold text-right">อัตราการมาเรียน</th>
                <th className="py-3 px-4 font-semibold text-right">วิกฤต (Critical)</th>
                <th className="py-3 px-4 font-semibold text-right">เฝ้าระวัง (Warning)</th>
                <th className="py-3 px-4 font-semibold text-right">ติดตามทั่วไป</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20 tabular-nums font-mono">
              {GRADE_ATTENDANCE_STATS.map((g) => (
                <tr key={g.grade} className="hover:bg-surface-container-high/50">
                  <td className="py-3 px-4 font-bold text-primary">{g.grade}</td>
                  <td className="py-3 px-4 text-right text-on-surface">{g.totalStudents}</td>
                  <td className="py-3 px-4 text-right text-on-surface">{g.attendanceRate}%</td>
                  <td className="py-3 px-4 text-right text-error font-bold">{g.criticalCount}</td>
                  <td className="py-3 px-4 text-right text-amber-300">{g.warningCount}</td>
                  <td className="py-3 px-4 text-right text-secondary">{g.watchlistCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
