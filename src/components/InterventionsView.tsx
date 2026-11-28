import React, { useState } from 'react';
import { InterventionCase, InterventionStatus } from '../types';

interface InterventionsViewProps {
  interventions: InterventionCase[];
  searchQuery: string;
  onUpdateStatus: (caseId: string, newStatus: InterventionStatus) => void;
  onAddNote: (caseId: string, note: string) => void;
}

const STATUS_LABELS: Record<InterventionStatus, { label: string; tone: string }> = {
  pending: { label: 'รอดำเนินการ', tone: 'text-error bg-error-container/50' },
  in_progress: { label: 'กำลังดำเนินการ', tone: 'text-amber-300 bg-amber-400/15' },
  monitoring: { label: 'ติดตามผลต่อเนื่อง', tone: 'text-primary bg-primary-container/60' },
  completed: { label: 'ปิดเคสสำเร็จ', tone: 'text-emerald-300 bg-emerald-500/15' },
};

export const InterventionsView: React.FC<InterventionsViewProps> = ({
  interventions,
  searchQuery,
  onUpdateStatus,
  onAddNote,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | InterventionStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const filtered = interventions.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.studentName.toLowerCase().includes(q) ||
      item.studentId.toLowerCase().includes(q) ||
      item.actionTitle.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmitNote = (caseId: string) => {
    const text = (noteDrafts[caseId] || '').trim();
    if (!text) return;
    onAddNote(caseId, text);
    setNoteDrafts((prev) => ({ ...prev, [caseId]: '' }));
  };

  return (
    <div className="relative w-full pt-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-on-surface">
            ติดตามแผนการช่วยเหลือนักเรียน (Case Management)
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            บริหารจัดการบันทึกการเยี่ยมบ้าน การส่งต่อนักจิตวิทยา และการจัดสรรกองทุนฉุกเฉินเซฟตี้เน็ตแบบครบวงจร
          </p>
        </div>
        <div className="text-xs font-mono text-primary bg-surface-container-high px-3.5 py-2 rounded-xl border border-primary/20 tabular-nums self-start sm:self-auto">
          เคสทั้งหมด {interventions.length} รายการ
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
        {(['all', 'pending', 'in_progress', 'monitoring', 'completed'] as const).map((status) => {
          const count =
            status === 'all'
              ? interventions.length
              : interventions.filter((i) => i.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all tabular-nums ${
                statusFilter === status
                  ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(125,211,252,0.3)]'
                  : 'bg-surface-container-high/70 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {status === 'all' ? 'ทั้งหมด' : STATUS_LABELS[status].label} ({count})
            </button>
          );
        })}
      </div>

      {/* Cases List */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.length === 0 ? (
          <div className="bg-surface-container/70 rounded-2xl p-10 text-center border border-outline-variant/25 text-xs text-on-surface-variant">
            ไม่พบแผนการช่วยเหลือในสถานะที่เลือก
          </div>
        ) : (
          filtered.map((item) => {
            const badge = STATUS_LABELS[item.status];
            return (
              <div
                key={item.id}
                className="bg-surface-container/70 backdrop-blur-xl rounded-2xl p-5 border border-outline-variant/25 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-on-surface-variant">{item.id}</span>
                      <h3 className="text-base font-bold text-on-surface">{item.actionTitle}</h3>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${badge.tone}`}>
                        {badge.label}
                      </span>
                      {item.budgetAllocated && (
                        <span className="text-[11px] font-mono font-bold text-primary bg-primary-container/50 px-2 py-0.5 rounded-md tabular-nums">
                          งบอนุมัติ ฿{item.budgetAllocated.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1">
                      นักเรียน: <strong className="text-on-surface">{item.studentName}</strong> ({item.classroom} · รหัส {item.studentId}) • ผู้รับผิดชอบ: {item.assignee}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <label htmlFor={`status-${item.id}`} className="text-[11px] text-on-surface-variant">
                      ปรับสถานะ:
                    </label>
                    <select
                      id={`status-${item.id}`}
                      value={item.status}
                      onChange={(e) => onUpdateStatus(item.id, e.target.value as InterventionStatus)}
                      className="bg-surface-container-lowest text-xs text-on-surface rounded-lg px-3 py-1.5 border border-outline-variant/40 focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="pending">รอดำเนินการ</option>
                      <option value="in_progress">กำลังดำเนินการ</option>
                      <option value="monitoring">ติดตามผลต่อเนื่อง</option>
                      <option value="completed">ปิดเคสสำเร็จ</option>
                    </select>
                  </div>
                </div>

                {/* Progress Timeline Notes */}
                <div className="bg-surface-container-low/70 rounded-xl p-3.5 space-y-2">
                  <div className="text-[11px] font-semibold text-on-surface-variant">
                    บันทึกความคืบหน้า (อัปเดตล่าสุด {item.updatedAt})
                  </div>
                  <ul className="space-y-1.5 text-xs text-on-surface">
                    {item.notes.map((n, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-sm mt-0.5">
                          subdirectory_arrow_right
                        </span>
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      value={noteDrafts[item.id] || ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSubmitNote(item.id);
                        }
                      }}
                      placeholder="เพิ่มบันทึกผลการติดตามเคส..."
                      className="flex-1 bg-surface-container-lowest text-xs text-on-surface placeholder:text-on-surface-variant/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => handleSubmitNote(item.id)}
                      className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-fixed-dim transition-colors whitespace-nowrap"
                    >
                      บันทึกผล
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
