/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CalendarDays, 
  BarChart3, 
  X, 
  Building2,
  TrendingUp,
  LogOut,
  Star,
  Shield
} from 'lucide-react';
import { UserCRM } from '../types';
import { toPersianDigits } from '../utils/formatters';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  currentUser: UserCRM;
  onLogout: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen, currentUser, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'داشبورد پیشخوان', icon: LayoutDashboard },
    { id: 'customers', name: 'مدیریت مشتریان و خط فروش', icon: Users },
    { id: 'calendar', name: 'تقویم کاری جلالی', icon: CalendarDays },
    { id: 'reports', name: 'گزارش‌های فروش و آمار', icon: BarChart3 },
    { id: 'users', name: 'کاربران و امتیازها', icon: Star },
  ];

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'owner': return 'مالک کل سیستم';
      case 'manager': return 'مدیر ارشد';
      case 'sales_supervisor': return 'سرپرست فروش';
      case 'support_supervisor': return 'سرپرست پشتیبانی';
      case 'sales_agent': return 'کارشناس فروش';
      case 'support_agent': return 'کارشناس پشتیبانی';
      default: return 'کاربر';
    }
  };

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          id="sidebar-overlay"
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        id="sidebar-container"
        className={`fixed inset-y-0 right-0 z-50 flex w-72 flex-col bg-slate-950 text-slate-50 transition-transform duration-300 ease-in-out border-l-3 border-slate-950 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header Branding */}
        <div className="flex h-20 items-center justify-between px-6 border-b-3 border-slate-900 bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-500 p-2 text-white border-2 border-slate-50 shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]">
              <Building2 className="h-5 w-5" id="brand-logo-icon" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white font-sans uppercase">رهام CRM</h1>
              <p className="text-[10px] text-indigo-400 font-black tracking-wider uppercase font-mono">سیستم یکپارچه فروش</p>
            </div>
          </div>
          {/* Close button for mobile */}
          <button 
            id="mobile-close-sidebar-btn"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent hover:border-slate-700 lg:hidden"
            onClick={() => setIsOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-2 px-4 py-6" id="sidebar-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false); // Auto close sidebar on mobile selection
                }}
                className={`flex w-full items-center gap-3.5 rounded-lg px-4 py-3 text-sm font-black transition-all duration-150 border-2 ${
                  isActive 
                    ? 'bg-indigo-500 text-white border-slate-50 shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] scale-[1.01]' 
                    : 'text-slate-300 border-transparent hover:bg-slate-900 hover:text-white hover:border-slate-800'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 transition-transform ${isActive ? 'scale-110 stroke-[2.5]' : ''}`} />
                <span>{item.name}</span>
                {isActive && (
                  <span className="mr-auto h-2 w-2 rounded-full bg-white animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer/Agent info */}
        <div className="p-4 border-t-3 border-slate-900 bg-slate-900 flex flex-col gap-3.5" id="sidebar-footer-info">
          
          {/* Active User Stats Card */}
          <div className="rounded-lg bg-slate-950 p-4 border-2 border-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.4)] space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-white font-black text-xs border border-white overflow-hidden shrink-0">
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt="Avatar" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  currentUser.name.slice(0, 2)
                )}
              </div>
              <div>
                <h4 className="text-xs font-black text-white">{currentUser.name}</h4>
                <p className="text-[10px] text-slate-400 font-bold">{getRoleLabel(currentUser.role)}</p>
              </div>
              <div className="mr-auto flex h-2.5 w-2.5 rounded-full bg-emerald-400 border border-slate-950 shadow-md" />
            </div>

            <div className="flex items-center gap-2 rounded-md bg-indigo-950 border-2 border-indigo-900 px-3 py-1.5 text-[10px] text-indigo-300 font-black justify-between">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-indigo-400 stroke-[2.5]" />
                <span>شاخص ارزیابی شما:</span>
              </div>
              <span className="text-white font-mono font-black bg-indigo-600 px-1.5 py-0.5 rounded border border-indigo-400">٪{toPersianDigits(currentUser.score)}</span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            id="sidebar-logout-btn"
            className="w-full flex items-center justify-center gap-2 rounded-lg border-2 border-rose-500 hover:bg-rose-950 text-rose-400 font-black text-xs py-2.5 transition-all shadow-[2px_2px_0px_0px_rgba(239,68,68,0.2)] active:translate-y-[0.5px] cursor-pointer"
          >
            <LogOut className="h-4 w-4 stroke-[2.5]" />
            <span>خروج از حساب کاربری</span>
          </button>
        </div>
      </aside>
    </>
  );
}
