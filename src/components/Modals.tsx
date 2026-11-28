import React, { useState } from 'react';
import {
  AlertActionItem,
  InterventionCase,
  StudentAlert,
} from '../types';
import { ResilientAvatar } from './ResilientAvatar';

interface StudentProfileDrawerProps {
  alert: StudentAlert | null;
  interventions: InterventionCase[];
  onClose: () => void;
  onTriggerAction: (alert: StudentAlert, action: AlertActionItem) => void;
}

export const StudentProfileDrawer: React.FC<StudentProfileDrawerProps> = ({
  alert,
  interventions,
  onClose,
  onTriggerAction,
}) => {
  if (!alert) return null;

  const studentCases = interventions.filter((c) => c.studentId === alert.studentId);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div
        className="w-full max-w-xl bg-surface-container-low h-full overflow-y-auto border-l border-outline-variant/40 shadow-2xl p-6 flex flex-col gap-5"
        role="dialog"
        aria-modal="true"
        aria-label={`ประวัตินักเรียน ${alert.studentName}`}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant/30">
          <div className="flex items-center gap-3.5">
            <ResilientAvatar
              src={alert.avatarUrl}
              alt={alert.studentName}
              name={alert.studentName}
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-primary/40"
              fallbackClassName="w-14 h-14 rounded-2xl bg-primary-container text-primary font-bold text-base flex items-center justify-center ring-2 ring-primary/40"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-on-surface">{alert.studentName}</h2>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-surface-container-highest text-primary">
                  {alert.classroom}
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mt-0.5">{alert.advisorOrTrack}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
            aria-label="ปิดหน้าต่าง"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-surface-container p-3.5 rounded-xl border border-outline-variant/20">
            <div className="text-[11px] text-on-surface-variant">อัตราการมาเรียน</div>
            <div className="text-xl font-bold font-mono text-primary tabular-nums mt-0.5">
              {alert.attendanceRate ?? 88}%
            </div>
          </div>
          <div className="bg-surface-container p-3.5 rounded-xl border border-outline-variant/20">
            <div className="text-[11px] text-on-surface-variant">ความเสี่ยงหลุด (AI)</div>
            <div className="text-xl font-bold font-mono text-error tabular-nums mt-0.5">
              {alert.dropoutRiskPercent ?? 45}%
            </div>
          </div>
          <div className="bg-surface-container p-3.5 rounded-xl border border-outline-variant/20">
            <div className="text-[11px] text-on-surface-variant">
              {alert.gpaxCurrent ? 'GPAX คาดการณ์' : 'ดัชนี SDQ'}
            </div>
            <div className="text-xl font-bold font-mono text-amber-300 tabular-nums mt-0.5">
              {alert.gpaxCurrent
                ? alert.gpaxCurrent.toFixed(2)
                : alert.sdqScore
                ? `${alert.sdqScore}/10`
                : 'ปกติ'}
            </div>
          </div>
        </div>

        <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20 space-y-2.5 text-xs">
          <h3 className="font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-primary">contact_phone</span>
            ข้อมูลการติดต่อและที่พักอาศัย
          </h3>
          <div className="grid grid-cols-1 gap-1.5 text-on-surface-variant">
            <div>
              <span className="text-on-surface font-medium">ผู้ปกครอง:</span>{' '}
              <span className="font-mono">{alert.guardianPhone}</span>
            </div>
            <div>
              <span className="text-on-surface font-medium">ครูที่ปรึกษา:</span> {alert.advisorName}{' '}
              <span className="font-mono text-primary">({alert.advisorPhone})</span>
            </div>
            <div>
              <span className="text-on-surface font-medium">ที่อยู่:</span> {alert.addressSummary}
            </div>
          </div>
        </div>

        <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20 space-y-2 text-xs">
          <h3 className="font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-error">warning</span>
            สัญญาณเตือนล่าสุด ({alert.timestampLabel})
          </h3>
          <p className="text-on-surface font-semibold">{alert.reasonTitle}</p>
          <p className="text-on-surface-variant leading-relaxed">{alert.reasonDescription}</p>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-tertiary">
              assignment_turned_in
            </span>
            ประวัติแผนการช่วยเหลือที่บันทึกไว้ ({studentCases.length})
          </h3>
          {studentCases.length === 0 ? (
            <div className="text-xs text-on-surface-variant bg-surface-container/60 p-4 rounded-xl border border-outline-variant/20">
              ยังไม่มีบันทึกแผนการช่วยเหลือสำหรับนักเรียนรายนี้ เลือกดำเนินการจากปุ่มด้านล่างเพื่อเปิดเคส
            </div>
          ) : (
            <div className="space-y-2">
              {studentCases.map((c) => (
                <div
                  key={c.id}
                  className="bg-surface-container p-3.5 rounded-xl border border-outline-variant/20 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-on-surface">{c.actionTitle}</span>
                    <span className="text-[11px] font-mono text-primary">{c.updatedAt}</span>
                  </div>
                  <div className="text-[11px] text-on-surface-variant">ผู้รับผิดชอบ: {c.assignee}</div>
                  {c.notes.length > 0 && (
                    <div className="text-[11px] text-on-surface-variant/90 pt-1">
                      • {c.notes[c.notes.length - 1]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-auto pt-4 border-t border-outline-variant/30 flex flex-wrap gap-2">
          {alert.actions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => onTriggerAction(alert, act)}
              className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold flex items-center gap-1.5 hover:bg-primary-fixed-dim transition-colors"
            >
              <span className="material-symbols-outlined text-sm">{act.icon}</span>
              <span>{act.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ActionDispatchModalProps {
  payload: { alert: StudentAlert; action: AlertActionItem } | null;
  onClose: () => void;
  onConfirm: (data: {
    alert: StudentAlert;
    action: AlertActionItem;
    assignee: string;
    note: string;
    budget?: number;
  }) => void;
}

export const ActionDispatchModal: React.FC<ActionDispatchModalProps> = ({
  payload,
  onClose,
  onConfirm,
}) => {
  const [assignee, setAssignee] = useState('ครูพิมพ์ชนก สุขสวัสดิ์ (ครูแนะแนว)');
  const [note, setNote] = useState('');
  const [budget, setBudget] = useState('3000');

  if (!payload) return null;

  const { alert, action } = payload;
  const isBudgetAction = action.actionType === 'cct_emergency_fund';
  const isCallAction = action.actionType === 'call_advisor';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      alert,
      action,
      assignee,
      note:
        note.trim() ||
        `ดำเนินการ ${action.label} สำหรับ ${alert.studentName} (${alert.classroom})`,
      budget: isBudgetAction ? Number(budget) || 3000 : undefined,
    });
    setNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
      <div
        className="w-full max-w-lg bg-surface-container-high rounded-2xl border border-primary/25 shadow-2xl p-6"
        role="dialog"
        aria-modal="true"
        aria-label={action.label}
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-outline-variant/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-container text-primary flex items-center justify-center">
              <span className="material-symbols-outlined">{action.icon}</span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-on-surface">{action.label}</h2>
              <p className="text-xs text-on-surface-variant">
                {alert.studentName} • {alert.classroom} (รหัส {alert.studentId})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            aria-label="ปิด"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {isCallAction && (
          <div className="mt-4 p-3.5 rounded-xl bg-surface-container-lowest/80 border border-primary/20 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">ครูที่ปรึกษา:</span>
              <span className="font-semibold text-on-surface">{alert.advisorName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">เบอร์ติดต่อด่วนครู:</span>
              <a
                href={`tel:${alert.advisorPhone}`}
                className="font-mono font-bold text-primary hover:underline"
              >
                {alert.advisorPhone}
              </a>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">เบอร์ติดต่อผู้ปกครอง:</span>
              <span className="font-mono text-amber-300">{alert.guardianPhone}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label
              htmlFor="dispatch-assignee"
              className="block text-[11px] font-semibold text-on-surface-variant mb-1"
            >
              ผู้รับผิดชอบดำเนินการ
            </label>
            <select
              id="dispatch-assignee"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="w-full bg-surface-container-lowest text-xs text-on-surface rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="ครูพิมพ์ชนก สุขสวัสดิ์ (ครูแนะแนว)">
                ครูพิมพ์ชนก สุขสวัสดิ์ (ครูแนะแนว)
              </option>
              <option value={`${alert.advisorName} (ครูที่ปรึกษา)`}>
                {alert.advisorName} (ครูที่ปรึกษา)
              </option>
              <option value="ทีมนักสังคมสงเคราะห์ประจำเขตพื้นที่">
                ทีมนักสังคมสงเคราะห์ประจำเขตพื้นที่
              </option>
              <option value="คณะกรรมการกองทุนสวัสดิการนักเรียน (CCT)">
                คณะกรรมการกองทุนสวัสดิการนักเรียน (CCT)
              </option>
              <option value="เครือข่ายเพื่อนแกนนำ YC (Youth Counselor)">
                เครือข่ายเพื่อนแกนนำ YC (Youth Counselor)
              </option>
            </select>
          </div>

          {isBudgetAction && (
            <div>
              <label
                htmlFor="dispatch-budget"
                className="block text-[11px] font-semibold text-on-surface-variant mb-1"
              >
                วงเงินทุนฉุกเฉินเซฟตี้เน็ต (บาท)
              </label>
              <input
                id="dispatch-budget"
                type="number"
                min={500}
                max={10000}
                step={500}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full bg-surface-container-lowest text-xs font-mono text-on-surface rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="dispatch-note"
              className="block text-[11px] font-semibold text-on-surface-variant mb-1"
            >
              บันทึกคำสั่งดำเนินการ / รายละเอียดเพิ่มเติม
            </label>
            <textarea
              id="dispatch-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="ระบุแนวทางการช่วยเหลือ เวลาลงพื้นที่ หรือผลการสนทนาเบื้องต้น..."
              className="w-full bg-surface-container-lowest text-xs text-on-surface placeholder:text-on-surface-variant/50 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface text-xs font-medium"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-fixed-dim transition-colors flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">check_circle</span>
              <span>ยืนยันบันทึกและสร้างแผนช่วยเหลือ</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface SosProtocolModalProps {
  open: boolean;
  selectedCode?: '1323' | '1300' | '191';
  onClose: () => void;
}

export const SosProtocolModal: React.FC<SosProtocolModalProps> = ({
  open,
  selectedCode,
  onClose,
}) => {
  if (!open) return null;

  const hotlines = [
    {
      code: '1323' as const,
      title: 'สายด่วนสุขภาพจิต กรมสุขภาพจิต',
      desc: 'ให้คำปรึกษาภาวะซึมเศร้า ความเครียดรุนแรง และป้องกันการทำร้ายตัวเองตลอด 24 ชั่วโมง',
      tone: 'text-primary border-primary/30 bg-primary-container/20',
    },
    {
      code: '1300' as const,
      title: 'ศูนย์ช่วยเหลือสังคม กระทรวง พม.',
      desc: 'รับแจ้งเหตุความรุนแรงในครอบครัว เด็กถูกทอดทิ้ง และประสานทีมสหวิชาชีพลงพื้นที่ฉุกเฉิน',
      tone: 'text-error border-error/30 bg-error-container/20',
    },
    {
      code: '191' as const,
      title: 'ศูนย์วิทยุตำรวจชุมชนและสายตรวจท้องที่',
      desc: 'ระงับเหตุความรุนแรงฉับพลัน เหตุทะเลาะวิวาท หรือภัยคุกคามความปลอดภัยรอบสถานศึกษา',
      tone: 'text-secondary border-secondary/30 bg-secondary-container/20',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
      <div
        className="w-full max-w-lg bg-surface-container-high rounded-2xl border border-error/30 shadow-2xl p-6 space-y-4"
        role="dialog"
        aria-modal="true"
        aria-label="ศูนย์ประสานงานฉุกเฉินระดับชาติ"
      >
        <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-error text-2xl">emergency_share</span>
            <div>
              <h2 className="text-sm font-bold text-on-surface">
                โปรโตคอลส่งต่อเหตุวิกฤตฉุกเฉิน 24 ชม.
              </h2>
              <p className="text-[11px] text-on-surface-variant">
                เชื่อมต่อศูนย์ช่วยเหลือระดับชาติและคณะกรรมการคุ้มครองเด็ก
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface"
            aria-label="ปิด"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {hotlines.map((h) => (
            <div
              key={h.code}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                selectedCode === h.code ? h.tone : 'border-outline-variant/30 bg-surface-container'
              }`}
            >
              <div>
                <div className="text-xs font-bold text-on-surface">{h.title}</div>
                <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                  {h.desc}
                </p>
              </div>
              <a
                href={`tel:${h.code}`}
                className="px-3.5 py-2 rounded-xl bg-surface-container-lowest text-primary font-mono font-bold text-sm hover:bg-primary hover:text-on-primary transition-colors shrink-0 tabular-nums"
              >
                โทร {h.code}
              </a>
            </div>
          ))}
        </div>

        <div className="bg-surface-container-lowest/70 rounded-xl p-3.5 text-[11px] text-on-surface-variant space-y-1">
          <div className="font-semibold text-on-surface">แนวทางปฏิบัติเร่งด่วนสำหรับครู:</div>
          <div>1. แยกนักเรียนออกจากจุดเสี่ยงให้อยู่ในพื้นที่ปลอดภัยภายใต้การดูแลของครู</div>
          <div>2. บันทึกข้อเท็จจริงผ่าน Quick Incident Log และแจ้งผู้อำนวยการ/ผู้ปกครอง</div>
          <div>3. คุ้มครองข้อมูลส่วนบุคคลของนักเรียนตาม พ.ร.บ. คุ้มครองเด็ก พ.ศ. 2546</div>
        </div>
      </div>
    </div>
  );
};
