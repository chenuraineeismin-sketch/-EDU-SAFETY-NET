import React from 'react';
import { BRAND_LOGO_URL } from '../data/mockData';
import { NavModule } from '../types';
import { ResilientAvatar } from './ResilientAvatar';

interface SidebarProps {
  activeModule: NavModule;
  onSelectModule: (module: NavModule) => void;
  unreadAlertCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSosModal: () => void;
}

const NAV_ITEMS: { id: NavModule; icon: string; label: string; hasBadge?: boolean }[] = [
  { id: 'dashboard', icon: 'dashboard', label: 'ภาพรวม & ประเมินความเสี่ยง' },
  { id: 'alerts', icon: 'warning', label: 'แจ้งเตือนเหตุและเฝ้าระวัง', hasBadge: true },
  { id: 'interventions', icon: 'assignment_turned_in', label: 'ติดตามแผนการช่วยเหลือ' },
  { id: 'analytics', icon: 'analytics', label: 'รายงานสถิติ & การมาเรียน' },
  { id: 'settings', icon: 'tune', label: 'ตั้งค่าเกณฑ์ความเสี่ยง' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  unreadAlertCount,
  mobileOpen,
  onCloseMobile,
  onOpenSosModal,
}) => {
  const handleNavClick = (id: NavModule) => {
    onSelectModule(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-surface-container-low/95 lg:bg-surface-container-low/80 backdrop-blur-xl z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.25)] transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col">
          <div className="h-16 flex items-center justify-between px-6">
            <button
              type="button"
              onClick={() => handleNavClick('alerts')}
              className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <ResilientAvatar
                src={BRAND_LOGO_URL}
                alt="EduCare Safety Net Logo"
                name="EC"
                className="h-8 w-8 rounded-lg object-contain"
                fallbackClassName="h-8 w-8 rounded-lg bg-primary-container text-primary font-bold text-xs flex items-center justify-center shrink-0"
              />
              <div className="flex flex-col">
                <span className="text-xs font-bold tracking-wider text-primary uppercase whitespace-nowrap">
                  EduCare Safety Net
                </span>
                <span className="text-[11px] text-on-surface-variant leading-tight whitespace-nowrap">
                  ระบบดูแลช่วยเหลือนักเรียน
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
              aria-label="ปิดเมนู"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          <div className="px-4 py-4">
            <div className="text-[10px] font-semibold tracking-wider text-on-surface-variant/70 uppercase px-3 mb-2">
              เมนูหลัก (Core Modules)
            </div>
            <nav className="flex flex-col gap-1.5" aria-label="เมนูหลัก">
              {NAV_ITEMS.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container font-semibold shadow-[0_0_15px_rgba(125,211,252,0.15)]'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="material-symbols-outlined text-lg shrink-0">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.hasBadge && unreadAlertCount > 0 && (
                      <span className="bg-error-container text-error text-[11px] px-2 py-0.5 rounded-full font-medium tabular-nums shrink-0">
                        {unreadAlertCount} ใหม่
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={onOpenSosModal}
            className="text-left bg-surface-container/90 hover:bg-surface-container-high rounded-xl p-3 backdrop-blur-md shadow-[0_0_20px_rgba(125,211,252,0.05)] border border-outline-variant/20 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="material-symbols-outlined text-tertiary text-base">support_agent</span>
              <span className="text-xs font-semibold text-on-surface">สายด่วนช่วยเหลือฉุกเฉิน</span>
            </div>
            <p className="text-[11px] text-on-surface-variant mb-2">
              ศูนย์ช่วยเหลือวิกฤตสุขภาพจิตและคุ้มครองเด็ก 24 ชม.
            </p>
            <div className="flex items-center justify-between bg-surface-container-high/60 px-2.5 py-1.5 rounded-lg">
              <span className="text-xs font-bold text-primary tabular-nums">โทร. 1323 / 1300</span>
              <span className="text-[10px] text-tertiary uppercase font-mono">SOS Active</span>
            </div>
          </button>

          <div className="flex items-center gap-2 px-2 text-[11px] text-on-surface-variant/60">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
            <span>เครือข่ายปลอดภัยเชื่อมต่อปกติ</span>
          </div>
        </div>
      </aside>
    </>
  );
};
