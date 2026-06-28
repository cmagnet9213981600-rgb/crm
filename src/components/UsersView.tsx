/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserCRM, UserRating, UserRole } from '../types';
import { toPersianDigits } from '../utils/formatters';
import { 
  Shield, 
  Award, 
  User, 
  Star, 
  CheckSquare, 
  Plus, 
  Lock, 
  Unlock,
  MessageSquare,
  TrendingUp,
  Sliders,
  Check,
  Zap
} from 'lucide-react';

interface UsersViewProps {
  currentUser: UserCRM;
  users: UserCRM[];
  onUpdateUserPermissions: (userId: string, newPermissions: string[]) => void;
  onAddUserRating: (userId: string, rating: Omit<UserRating, 'id' | 'date'>) => void;
  triggerNotification: (msg: string) => void;
  onChangeUserPassword: (userId: string, newPassword: string) => void;
  onChangeUserRole: (userId: string, newRole: UserRole) => void;
}

export default function UsersView({ 
  currentUser, 
  users, 
  onUpdateUserPermissions, 
  onAddUserRating,
  triggerNotification,
  onChangeUserPassword,
  onChangeUserRole
}: UsersViewProps) {
  const [selectedAgentId, setSelectedAgentId] = useState<string>(users.find(u => u.role !== 'owner')?.id || '');
  const [scoreInput, setScoreInput] = useState<number>(90);
  const [commentInput, setCommentInput] = useState<string>('');
  const [manualPassword, setManualPassword] = useState<string>('');

  const isOwner = currentUser.role === 'owner';
  const isManager = currentUser.role === 'manager';
  const canScore = isOwner || isManager;

  const handleRoleChange = (targetUserId: string, newRole: UserRole) => {
    if (!isOwner) return;
    onChangeUserRole(targetUserId, newRole);
  };

  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    if (!manualPassword.trim() || manualPassword.length < 6) {
      triggerNotification('کلمه عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    onChangeUserPassword(selectedAgentId, manualPassword);
    setManualPassword('');
  };

  const allSystemPermissions = [
    { key: 'view_reports', name: 'مشاهده گزارش‌های مالی و آمار', desc: 'امکان دیدن تب تحلیل عملکرد و درآمدهای برنده شده' },
    { key: 'manage_customers', name: 'مدیریت کامل پرونده مشتریان', desc: 'امکان ایجاد، ویرایش و حذف پرونده‌های خریداران' },
    { key: 'manage_tasks', name: 'تعریف و واگذاری تسک‌ها', desc: 'امکان ثبت تسک‌های پیگیری برای سایر پرسنل سیستم' },
    { key: 'edit_pipeline', name: 'تغییر فاز لیدها و کانبان', desc: 'امکان درگ کردن کارت‌ها در خط فروش و نهایی‌سازی معاملات' },
    { key: 'assign_scores', name: 'امتیازدهی و ارزیابی پرسنل', desc: 'امکان ثبت امتیاز عملکرد و بررسی بازخوردها' },
    { key: 'manage_users', name: 'مدیریت دسترسی‌ها و پرسنل', desc: 'تغییر سطح اختیارات و مجوزهای کاربران دیگر (مختص مالک)' },
  ];

  // Submit scoring form
  const handleScoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgentId) {
      alert("لطفاً یک کاربر را جهت امتیازدهی انتخاب کنید.");
      return;
    }
    if (!commentInput.trim()) {
      alert("لطفاً نظر ارزیابی خود را در مورد عملکرد کاربر بنویسید.");
      return;
    }

    onAddUserRating(selectedAgentId, {
      score: scoreInput,
      comment: commentInput,
      ratedBy: currentUser.name
    });

    const targetUser = users.find(u => u.id === selectedAgentId);
    triggerNotification(`امتیاز عملکرد ٪${toPersianDigits(scoreInput)} برای کارشناس "${targetUser?.name}" ثبت گردید.`);
    setCommentInput('');
  };

  // Toggle single permission (Owner only)
  const handlePermissionToggle = (targetUserId: string, permKey: string) => {
    if (!isOwner) {
      triggerNotification("خطا: تنها مالک سیستم مجاز به تغییر سطوح دسترسی است.");
      return;
    }

    const targetUser = users.find(u => u.id === targetUserId);
    if (!targetUser) return;

    let updatedPerms: string[];
    if (targetUser.permissions.includes(permKey)) {
      // Don't allow owner to revoke their own permissions
      if (targetUser.id === currentUser.id && permKey === 'manage_users') {
        triggerNotification("شما نمی‌توانید دسترسی ادمین خود را غیرفعال کنید!");
        return;
      }
      updatedPerms = targetUser.permissions.filter(p => p !== permKey);
    } else {
      updatedPerms = [...targetUser.permissions, permKey];
    }

    onUpdateUserPermissions(targetUserId, updatedPerms);
    triggerNotification(`دسترسی "${allSystemPermissions.find(p => p.key === permKey)?.name}" برای "${targetUser.name}" بروزرسانی شد.`);
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'owner': return 'مالک کل سیستم (سطح ۱)';
      case 'manager': return 'مدیر ارشد (سطح ۲)';
      case 'sales_supervisor': return 'سرپرست فروش (سطح ۲)';
      case 'support_supervisor': return 'سرپرست پشتیبانی (سطح ۲)';
      case 'sales_agent': return 'کارشناس فروش (سطح ۳)';
      case 'support_agent': return 'کارشناس پشتیبانی (سطح ۳)';
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'owner': return 'bg-indigo-100 text-indigo-900 border-indigo-500';
      case 'manager': return 'bg-amber-100 text-amber-900 border-amber-500';
      case 'sales_supervisor': return 'bg-sky-100 text-sky-900 border-sky-500';
      case 'support_supervisor': return 'bg-purple-100 text-purple-900 border-purple-500';
      case 'sales_agent': return 'bg-emerald-100 text-emerald-900 border-emerald-500';
      case 'support_agent': return 'bg-teal-100 text-teal-900 border-teal-500';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn text-slate-900 font-sans" id="users-view-container">
      {/* View Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-950 tracking-tight">مدیریت کاربران، امتیازدهی و دسترسی‌ها</h2>
          <p className="text-xs text-slate-600 font-bold mt-0.5">کنترل اختیارات امنیتی پرسنل، امتیازدهی به عملکرد کارشناسان فروش و رهگیری رضایت مدیریتی.</p>
        </div>
        
        {/* Status Badge */}
        <div className="flex items-center gap-2 bg-indigo-50 p-3 rounded-lg border-2 border-slate-950 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] self-start sm:self-auto">
          <Shield className="h-4.5 w-4.5 text-indigo-500 stroke-[2.5]" />
          <span className="text-xs font-black">نقش شما:</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-md font-black border border-slate-950 uppercase ${getRoleColor(currentUser.role)}`}>
            {getRoleLabel(currentUser.role)}
          </span>
        </div>
      </div>

      {/* Main Grid: Left is Users list, Right is Controls (Score & Permissions) */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Left Columns (Users Performance list) */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b-2 border-slate-950">
            <h3 className="text-base font-black text-slate-950 flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-500 stroke-[2.5]" />
              <span>لیست اعضای سازمان و امتیازات عملکرد</span>
            </h3>
            <span className="rounded-md bg-slate-100 border-2 border-slate-950 px-2.5 py-1 text-[10px] font-black text-slate-950">
              {toPersianDigits(users.length)} کاربر فعال
            </span>
          </div>

          <div className="space-y-5">
            {users.map((user) => (
              <div 
                key={user.id} 
                className={`rounded-lg border-2 border-slate-950 p-5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] bg-slate-50 flex flex-col gap-4 transition-all ${
                  selectedAgentId === user.id ? 'bg-indigo-50/20 border-indigo-500 shadow-[4px_4px_0px_0px_rgba(99,102,241,1)]' : ''
                }`}
              >
                {/* User Header Info */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-dashed border-slate-300">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-lg bg-indigo-500 border-2 border-slate-950 flex items-center justify-center font-black text-white text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      {user.name.slice(0, 2)}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-950">{user.name}</h4>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        <span className={`text-[9px] px-2 py-0.5 rounded-md font-black border border-slate-950 uppercase ${getRoleColor(user.role)}`}>
                          {getRoleLabel(user.role)}
                        </span>
                        <span className="text-[9px] text-slate-600 font-bold">{toPersianDigits(user.phone)}</span>
                        <span className="text-[9px] text-slate-500 font-mono font-bold">({user.email})</span>
                      </div>
                    </div>
                  </div>

                  {/* Overall score badge */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <div className="text-left">
                      <span className="text-[9px] text-slate-500 font-black block">امتیاز تجمعی ارزیابی</span>
                      <span className="text-sm font-black text-slate-950 font-mono">٪{toPersianDigits(user.score)}</span>
                    </div>
                    <div className="rounded-lg bg-amber-400 p-2 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] text-slate-950">
                      <Award className="h-4 w-4 stroke-[2.5]" />
                    </div>
                  </div>
                </div>

                {/* Score Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-black text-slate-600">
                    <span>شاخص راندمان کاری پرسنل (KPI):</span>
                    <span className="text-slate-950">٪{toPersianDigits(user.score)}</span>
                  </div>
                  <div className="h-4.5 w-full bg-slate-200 rounded-md border-2 border-slate-950 overflow-hidden shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        user.score >= 85 ? 'bg-emerald-400' :
                        user.score >= 70 ? 'bg-indigo-400' :
                        'bg-rose-400'
                      }`}
                      style={{ width: `${user.score}%` }}
                    />
                  </div>
                </div>

                {/* Active permissions tags */}
                <div>
                  <span className="text-[10px] font-black text-slate-600 block mb-1.5">مجوزهای فعال در پنل:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {user.permissions.length > 0 ? (
                      user.permissions.map((pKey) => {
                        const info = allSystemPermissions.find(p => p.key === pKey);
                        return (
                          <span 
                            key={pKey}
                            className="bg-white border border-slate-400 rounded-md px-2 py-0.5 text-[9px] font-black text-slate-800 flex items-center gap-1"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                            <span>{info?.name || pKey}</span>
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-[10px] text-slate-400 font-bold">فاقد هرگونه دسترسی ثبت شده.</span>
                    )}
                  </div>
                </div>

                {/* Agent Ratings Feedback history */}
                <div className="bg-white rounded-lg border-2 border-slate-950 p-4 space-y-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <span className="text-[10px] font-black text-slate-800 flex items-center gap-1 border-b border-slate-200 pb-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-slate-500" />
                    <span>آخرین بازخوردهای ارزیابی ثبت شده:</span>
                  </span>

                  <div className="space-y-3.5 max-h-[160px] overflow-y-auto">
                    {user.ratings && user.ratings.length > 0 ? (
                      user.ratings.map((rate) => (
                        <div key={rate.id} className="text-xs space-y-1 bg-slate-50 p-2.5 rounded-md border border-slate-200 flex flex-col">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-slate-800 flex items-center gap-1">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                              <span>نمره ٪{toPersianDigits(rate.score)}</span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-bold font-mono">{toPersianDigits(rate.date)}</span>
                          </div>
                          <p className="text-[11px] text-slate-700 leading-relaxed font-bold">{rate.comment}</p>
                          <span className="text-[9px] text-slate-500 font-black self-end">ثبت شده توسط: {rate.ratedBy}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-[10px] text-slate-400 font-black py-2">هیچ ارزیابی عملکردی برای این کاربر ثبت نشده است.</div>
                    )}
                  </div>
                </div>

                {/* Action buttons (Select for scoring) */}
                {canScore && user.role !== 'owner' && (
                  <button
                    onClick={() => {
                      setSelectedAgentId(user.id);
                      const scoringSection = document.getElementById('scoring-section-anchor');
                      if (scoringSection) {
                        scoringSection.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className={`self-end flex items-center gap-1.5 rounded-md border-2 border-slate-950 bg-white hover:bg-slate-100 text-slate-950 font-black text-[10px] px-3.5 py-1.5 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all cursor-pointer ${
                      selectedAgentId === user.id ? 'bg-indigo-100 text-indigo-900 border-indigo-500' : ''
                    }`}
                  >
                    <Zap className="h-3 w-3 text-indigo-500" />
                    <span>انتخاب جهت ثبت امتیاز و بازخورد</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (Controls Panel) */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* OWNER ACCESS CONTROL PANEL (به مالک اجازه تعیین سطح دسترسی بده) */}
          <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
            <h3 className="text-base font-black text-slate-950 flex items-center gap-2 pb-2 border-b-2 border-slate-950">
              <Sliders className="h-5 w-5 text-indigo-500 stroke-[2.5]" />
              <span>تنظیم اختیارات و دسترسی‌ها</span>
            </h3>

            {isOwner ? (
              <div className="space-y-4" id="access-control-owner-panel">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-slate-600">انتخاب کاربر هدف:</label>
                  <select
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-black bg-white focus:outline-hidden"
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({getRoleLabel(u.role)})</option>
                    ))}
                  </select>
                </div>

                {/* Role upgrade form (Owner only) */}
                {isOwner && selectedAgentId !== currentUser.id && (
                  <div className="space-y-1.5 p-3.5 bg-slate-50 border-2 border-slate-950 rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <label className="block text-xs font-black text-slate-800">تغییر و ارتقای نقش سازمانی:</label>
                    <select
                      value={users.find(u => u.id === selectedAgentId)?.role || 'sales_agent'}
                      onChange={(e) => handleRoleChange(selectedAgentId, e.target.value as UserRole)}
                      className="w-full rounded-lg border-2 border-slate-950 px-3 py-2 text-xs font-black bg-white focus:outline-hidden"
                    >
                      <option value="manager">مدیر ارشد (مدیر فروش / ناظر)</option>
                      <option value="sales_supervisor">سرپرست فروش (ارتقا به سرپرست فروش)</option>
                      <option value="support_supervisor">سرپرست پشتیبانی (ارتقا به سرپرست پشتیبانی)</option>
                      <option value="sales_agent">کارشناس فروش (کاربر عادی فروش)</option>
                      <option value="support_agent">کارشناس پشتیبانی (کاربر عادی پشتیبانی)</option>
                    </select>
                    <span className="text-[9px] text-slate-500 font-bold block">مالک کل سیستم می‌تواند نقش کاربران را به سرپرست فروش، سرپرست پشتیبانی، یا مدیر ارشد ارتقا دهد.</span>
                  </div>
                )}

                {/* Password manual override (Owner only) */}
                {isOwner && selectedAgentId && (
                  <form onSubmit={handlePasswordChangeSubmit} className="space-y-2 p-3.5 bg-indigo-50/20 border-2 border-slate-950 rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <label className="block text-xs font-black text-slate-800">تغییر دستی کلمه عبور کاربر:</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="کلمه عبور جدید (حداقل ۶ کاراکتر)"
                        value={manualPassword}
                        onChange={(e) => setManualPassword(e.target.value)}
                        className="flex-1 rounded-lg border-2 border-slate-950 px-3 py-2 text-xs font-bold focus:bg-white text-left focus:outline-hidden"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white border-2 border-slate-950 px-3.5 py-2 font-black text-xs shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] transition-all cursor-pointer"
                      >
                        ثبت رمز جدید
                      </button>
                    </div>
                  </form>
                )}

                <div className="h-0.5 bg-slate-950" />

                <div className="space-y-3.5">
                  <span className="text-xs font-black text-slate-800 block">دسترسی‌های مجاز کاربر انتخابی:</span>
                  
                  {(() => {
                    const selectedUser = users.find(u => u.id === selectedAgentId);
                    if (!selectedUser) return <p className="text-xs text-slate-400">کاربری یافت نشد.</p>;

                    return allSystemPermissions.map((perm) => {
                      const isChecked = selectedUser.permissions.includes(perm.key);
                      return (
                        <div 
                          key={perm.key} 
                          onClick={() => handlePermissionToggle(selectedAgentId, perm.key)}
                          className="flex items-start gap-3 p-3.5 rounded-lg border-2 border-slate-950 bg-slate-50 cursor-pointer hover:bg-slate-100/50 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                        >
                          <div className={`mt-0.5 h-4.5 w-4.5 rounded border-2 border-slate-950 flex items-center justify-center shrink-0 transition-all ${
                            isChecked ? 'bg-indigo-500 text-white' : 'bg-white'
                          }`}>
                            {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                          <div>
                            <span className="text-xs font-black block text-slate-950 leading-tight">{perm.name}</span>
                            <span className="text-[10px] text-slate-500 font-bold block mt-0.5">{perm.desc}</span>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50 border-2 border-amber-500 rounded-lg text-amber-900 space-y-2.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]">
                <div className="flex items-center gap-1.5 font-black text-xs text-amber-950">
                  <Lock className="h-4.5 w-4.5 stroke-[2.5]" />
                  <span>بخش قفل امنیتی دسترسی‌ها</span>
                </div>
                <p className="text-[11px] font-bold leading-relaxed text-amber-900">
                  تنها **مالک کل سیستم (راهبر ادمین اصلی)** صلاحیت تعیین سطوح دسترسی، مجوزها، و اختیارات امنیتی کاربران و مدیران را بر عهده دارد. برای آزمایش تغییر سطوح دسترسی، از منوی پایین پنل به عنوان مالک وارد شوید.
                </p>
              </div>
            )}
          </div>

          {/* PERFORMANCE SCORING PANEL (امتیازدهی توسط مالک و مدیر) */}
          <div 
            id="scoring-section-anchor"
            className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4"
          >
            <h3 className="text-base font-black text-slate-950 flex items-center gap-2 pb-2 border-b-2 border-slate-950">
              <Star className="h-5 w-5 text-amber-500 stroke-[2.5]" />
              <span>ارزیابی عملکرد و ثبت امتیاز عملکرد (KPI)</span>
            </h3>

            {canScore ? (
              <form onSubmit={handleScoreSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-slate-600">انتخاب کارشناس:</label>
                  <select
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-black bg-white focus:outline-hidden"
                  >
                    <option value="">-- یک کاربر انتخاب کنید --</option>
                    {users.filter(u => u.role !== 'owner').map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({getRoleLabel(u.role)})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-black text-slate-700">
                    <span>ثبت امتیاز کارشناسی:</span>
                    <span className="text-sm font-black text-indigo-600 font-mono">٪{toPersianDigits(scoreInput)}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="5"
                    value={scoreInput}
                    onChange={(e) => setScoreInput(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 border-2 border-slate-950"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 font-bold">
                    <span>۱۰ (عملکرد ضعیف)</span>
                    <span>۱۰۰ (عملکرد درخشان)</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-black text-slate-600">شرح دلایل امتیاز، نقاط قوت و ضعف:</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="مثال: پیگیری بسیار عالی مشتریان بزرگ در بخش کاتالوگ و پیگیری به موقع پروپوزال‌ها."
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white border-2 border-slate-950 py-3 font-black text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>ثبت امتیاز و انتشار بازخورد عملکرد</span>
                </button>
              </form>
            ) : (
              <div className="p-4 bg-slate-50 border-2 border-slate-400 rounded-lg text-slate-600 space-y-2 text-center shadow-[2px_2px_0px_0px_rgba(0,0,0,0.05)]">
                <Star className="h-6 w-6 text-slate-400 mx-auto fill-slate-100" />
                <p className="text-xs font-bold leading-relaxed">
                  تنها **مالک سیستم و مدیران ارشد** دسترسی لازم برای ثبت نمره ارزیابی پرسنل و ارائه بازخوردهای راندمان کاری را دارا می‌باشند.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
