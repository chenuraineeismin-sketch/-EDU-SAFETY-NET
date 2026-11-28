import React, { useState } from 'react';
import { DEFAULT_THRESHOLDS } from '../data/mockData';
import { RiskThresholds } from '../types';

interface SettingsViewProps {
  thresholds: RiskThresholds;
  onSaveThresholds: (next: RiskThresholds) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ thresholds, onSaveThresholds }) => {
  const [draft, setDraft] = useState<RiskThresholds>(thresholds);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveThresholds(draft);
  };

  const handleReset = () => {
    setDraft(DEFAULT_THRESHOLDS);
    onSaveThresholds(DEFAULT_THRESHOLDS);
  };

  return (
    <div className="relative w-full pt-4 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-on-surface">
          ตั้งค่าเกณฑ์ความเสี่ยง (Early Warning Thresholds)
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">
          กำหนดค่ามาตรฐานสำหรับระบบตรวจจับสัญญาณเตือนภัยล่วงหน้าและช่องทางการแจ้งเตือนอัตโนมัติ
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="bg-surface-container/70 backdrop-blur-xl rounded-2xl p-6 border border-outline-variant/25 space-y-5">
          <h2 className="text-sm font-bold text-on-surface border-b border-outline-variant/25 pb-3">
            เกณฑ์การแจ้งเตือนอัตโนมัติ (Trigger Rules)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label htmlFor="abs-days" className="font-semibold text-on-surface">
                  ขาดเรียนต่อเนื่องเกิน (วันทำการ)
                </label>
                <span className="font-mono font-bold text-error tabular-nums">
                  {draft.consecutiveAbsenceDays} วัน
                </span>
              </div>
              <input
                id="abs-days"
                type="range"
                min={1}
                max={7}
                value={draft.consecutiveAbsenceDays}
                onChange={(e) =>
                  setDraft({ ...draft, consecutiveAbsenceDays: Number(e.target.value) })
                }
                className="w-full accent-[#ff6b6b]"
              />
              <p className="text-[11px] text-on-surface-variant">
                แจ้งเตือนระดับวิกฤตเมื่อไม่พบการสแกนนิ้วติดต่อกันตามจำนวนวัน
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label htmlFor="late-limit" className="font-semibold text-on-surface">
                  มาสายสะสมเกิน (ครั้ง/เดือน)
                </label>
                <span className="font-mono font-bold text-amber-300 tabular-nums">
                  {draft.monthlyLateLimit} ครั้ง
                </span>
              </div>
              <input
                id="late-limit"
                type="range"
                min={2}
                max={15}
                value={draft.monthlyLateLimit}
                onChange={(e) => setDraft({ ...draft, monthlyLateLimit: Number(e.target.value) })}
                className="w-full accent-[#fbbf24]"
              />
              <p className="text-[11px] text-on-surface-variant">
                ส่งสัญญาณเฝ้าระวังไปยังครูที่ปรึกษาและแกนนำ YC
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label htmlFor="gpax-drop" className="font-semibold text-on-surface">
                  คะแนนสอบ / GPAX ลดลงฉับพลัน (%)
                </label>
                <span className="font-mono font-bold text-primary tabular-nums">
                  &gt; {draft.gpaxDropPercent}%
                </span>
              </div>
              <input
                id="gpax-drop"
                type="range"
                min={15}
                max={60}
                step={5}
                value={draft.gpaxDropPercent}
                onChange={(e) => setDraft({ ...draft, gpaxDropPercent: Number(e.target.value) })}
                className="w-full accent-[#7dd3fc]"
              />
              <p className="text-[11px] text-on-surface-variant">
                ตรวจจับการถดถอยทางวิชาการเมื่อเทียบกับภาคเรียนก่อนหน้า
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label htmlFor="sdq-score" className="font-semibold text-on-surface">
                  เกณฑ์คะแนน SDQ ด้านอารมณ์
                </label>
                <span className="font-mono font-bold text-tertiary tabular-nums">
                  {draft.sdqEmotionalScore} / 10
                </span>
              </div>
              <input
                id="sdq-score"
                type="range"
                min={4}
                max={10}
                value={draft.sdqEmotionalScore}
                onChange={(e) => setDraft({ ...draft, sdqEmotionalScore: Number(e.target.value) })}
                className="w-full accent-[#c8a0f0]"
              />
              <p className="text-[11px] text-on-surface-variant">
                คัดกรองภาวะเครียดและซึมเศร้าตามเกณฑ์กรมสุขภาพจิต
              </p>
            </div>
          </div>
        </div>

        <div className="bg-surface-container/70 backdrop-blur-xl rounded-2xl p-6 border border-outline-variant/25 space-y-4">
          <h2 className="text-sm font-bold text-on-surface border-b border-outline-variant/25 pb-3">
            การเชื่อมต่อระบบและการแจ้งเตือน (Integrations &amp; Routing)
          </h2>

          {[
            {
              key: 'autoNotifyAdvisor' as const,
              title: 'แจ้งเตือนครูที่ปรึกษาอัตโนมัติทันทีที่พบเหตุ',
              desc: 'ส่งการแจ้งเตือนเข้ากล่องข้อความครูที่ปรึกษาประจำห้องภายใน 5 นาที',
            },
            {
              key: 'autoNotifyCommittee' as const,
              title: 'ยกระดับเคสวิกฤตถึงคณะกรรมการคุ้มครองเด็กในโรงเรียน',
              desc: 'เปิดสิทธิ์การเข้าถึงแฟ้มประวัติและอนุมัติทุนฉุกเฉินทันทีสำหรับเคส Red Tier',
            },
            {
              key: 'realtimeBiometricSync' as const,
              title: 'เชื่อมต่อเครื่องสแกนลายนิ้วมือเข้า-ออกประตูโรงเรียนแบบเรียลไทม์',
              desc: 'อัปเดตสถานะการมาเรียนและแจ้งเตือนคาบเช้าเวลา 08:30 น.',
            },
            {
              key: 'sdqAiScannerEnabled' as const,
              title: 'เปิดใช้งานตัววิเคราะห์สัญญาณ SDQ AI Scanner',
              desc: 'ประมวลผลแบบคัดกรองสุขภาวะทางอารมณ์ร่วมกับประวัติการเข้าห้องพยาบาล',
            },
          ].map((toggle) => (
            <label
              key={toggle.key}
              className="flex items-center justify-between gap-4 p-3 rounded-xl bg-surface-container-low/70 cursor-pointer hover:bg-surface-container-high/70 transition-colors"
            >
              <div>
                <div className="text-xs font-semibold text-on-surface">{toggle.title}</div>
                <div className="text-[11px] text-on-surface-variant">{toggle.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={draft[toggle.key]}
                onChange={(e) => setDraft({ ...draft, [toggle.key]: e.target.checked })}
                className="w-4 h-4 accent-[#7dd3fc] shrink-0"
              />
            </label>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-on-surface text-xs font-medium"
          >
            คืนค่ามาตรฐาน
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-fixed-dim transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">save</span>
            <span>บันทึกการตั้งค่าเกณฑ์</span>
          </button>
        </div>
      </form>
    </div>
  );
};
