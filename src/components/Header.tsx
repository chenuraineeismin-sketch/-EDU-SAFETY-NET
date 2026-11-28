import React, { useEffect, useRef, useState } from 'react';
import { BRAND_LOGO_URL, COUNSELOR_AVATAR_URL } from '../data/mockData';
import { StudentAlert } from '../types';
import { ResilientAvatar } from './ResilientAvatar';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  alerts: StudentAlert[];
  onOpenMobileMenu: () => void;
  onSelectAlertFromNotification: (alert: StudentAlert) => void;
  onMarkAllRead: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  alerts,
  onOpenMobileMenu,
  onSelectAlertFromNotification,
  onMarkAllRead,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = alerts.filter((a) => !a.isRead);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface/75 backdrop-blur-xl z-40 flex items-center justify-between px-4 sm:px-8 shadow-[0_1px_8px_rgba(0,0,0,0.15)]">
      <div className="flex items-center gap-3 sm:gap-6 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
          aria-label="เปิดเมนูหลัก"
        >
          <span className="material-symbols-outlined text-xl">menu</span>
        </button>

        <div className="flex items-center gap-3 shrink-0">
          <ResilientAvatar
            src={BRAND_LOGO_URL}
            alt="EduCare Safety Net Logo"
            name="EC"
            className="h-8 w-8 rounded-lg object-contain"
            fallbackClassName="h-8 w-8 rounded-lg bg-primary-container text-primary font-bold text-xs flex items-center justify-center"
          />
          <div className="text-sm font-semibold tracking-tight text-on-surface hidden md:block whitespace-nowrap">
            EduCare Safety Net{' '}
            <span className="text-on-surface-variant font-normal">| ระบบดูแลช่วยเหลือนักเรียน</span>
          </div>
        </div>

        <div className="relative flex-1 max-w-xs lg:max-w-72">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาชื่อ, รหัสนักเรียน หรือชั้นเรียน..."
            aria-label="ค้นหาชื่อ, รหัสนักเรียน หรือชั้นเรียน"
            className="w-full bg-surface-container-low/80 text-on-surface placeholder:text-on-surface-variant/60 text-xs rounded-lg pl-9 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
              aria-label="ล้างคำค้นหา"
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 shrink-0 ml-3">
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="การแจ้งเตือนล่าสุด"
            aria-expanded={notifOpen}
            className="relative p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-xl">notifications</span>
            {unreadAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-amber-400 rounded-full shadow-[0_0_8px_#f59e0b]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-high/95 backdrop-blur-2xl rounded-2xl border border-outline-variant/40 shadow-2xl overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant/30">
                <div>
                  <h3 className="text-xs font-bold text-on-surface">สัญญาณแจ้งเตือนที่ยังไม่ได้เปิดอ่าน</h3>
                  <p className="text-[11px] text-on-surface-variant tabular-nums">
                    มีทั้งหมด {unreadAlerts.length} รายการใหม่
                  </p>
                </div>
                {unreadAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onMarkAllRead()}
                    className="text-[11px] font-medium text-primary hover:underline"
                  >
                    อ่านทั้งหมดแล้ว
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant/20">
                {unreadAlerts.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-on-surface-variant">
                    ตรวจสอบสัญญาณแจ้งเตือนทั้งหมดเรียบร้อยแล้ว
                  </div>
                ) : (
                  unreadAlerts.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectAlertFromNotification(item);
                        setNotifOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-surface-container-highest/70 transition-colors flex items-start gap-3"
                    >
                      <span
                        className={`material-symbols-outlined text-base mt-0.5 ${
                          item.severity === 'critical'
                            ? 'text-error'
                            : item.severity === 'warning'
                            ? 'text-amber-400'
                            : 'text-primary'
                        }`}
                      >
                        {item.severity === 'critical' ? 'emergency_home' : 'warning'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-on-surface truncate">
                            {item.studentName} ({item.classroom})
                          </span>
                          <span className="text-[10px] font-mono text-on-surface-variant shrink-0">
                            {item.timestampLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-on-surface-variant line-clamp-2 mt-0.5">
                          {item.badgeText}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-surface-container-high" />

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-3 text-left rounded-xl p-1 hover:bg-surface-container/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex flex-col text-right hidden sm:block">
              <span className="text-xs font-semibold text-on-surface leading-snug whitespace-nowrap">
                ครูพิมพ์ชนก สุขสวัสดิ์
              </span>
              <span className="text-[11px] text-on-surface-variant whitespace-nowrap">
                ครูแนะแนวประจำโรงเรียน
              </span>
            </div>
            <ResilientAvatar
              src={COUNSELOR_AVATAR_URL}
              alt="ครูพิมพ์ชนก สุขสวัสดิ์"
              name="พิมพ์ชนก สุขสวัสดิ์"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-primary/30 shadow-[0_0_10px_rgba(125,211,252,0.15)]"
              fallbackClassName="w-8 h-8 rounded-full bg-primary-container text-primary font-bold text-xs flex items-center justify-center ring-1 ring-primary/30"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-surface-container-high/95 backdrop-blur-2xl rounded-2xl border border-outline-variant/40 shadow-2xl p-4 z-50">
              <div className="flex items-center gap-3 pb-3 border-b border-outline-variant/30">
                <ResilientAvatar
                  src={COUNSELOR_AVATAR_URL}
                  alt="ครูพิมพ์ชนก สุขสวัสดิ์"
                  name="พิมพ์ชนก สุขสวัสดิ์"
                  className="w-10 h-10 rounded-full object-cover ring-1 ring-primary/40"
                  fallbackClassName="w-10 h-10 rounded-full bg-primary-container text-primary font-bold text-xs flex items-center justify-center"
                />
                <div>
                  <div className="text-xs font-bold text-on-surface">ครูพิมพ์ชนก สุขสวัสดิ์</div>
                  <div className="text-[11px] text-primary">หัวหน้าศูนย์ดูแลช่วยเหลือนักเรียน</div>
                </div>
              </div>
              <div className="pt-3 space-y-2 text-[11px] text-on-surface-variant">
                <div className="flex justify-between">
                  <span>รหัสบุคลากร:</span>
                  <span className="font-mono text-on-surface">TCH-0428</span>
                </div>
                <div className="flex justify-between">
                  <span>บทบาทหน้าที่:</span>
                  <span className="text-on-surface">คณะกรรมการคุ้มครองเด็ก</span>
                </div>
                <div className="flex justify-between">
                  <span>ปีการศึกษา:</span>
                  <span className="font-mono text-on-surface">2/2569</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
