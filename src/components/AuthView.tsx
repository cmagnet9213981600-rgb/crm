/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserCRM, UserRole } from '../types';
import { Building2, LogIn, UserPlus, Key, Mail, Phone, User, Check } from 'lucide-react';
import { toPersianDigits } from '../utils/formatters';

interface AuthViewProps {
  onLoginSuccess: (user: UserCRM) => void;
  existingUsers: UserCRM[];
  onRegisterUser: (newUser: UserCRM) => void;
}

export default function AuthView({ onLoginSuccess, existingUsers, onRegisterUser }: AuthViewProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Register form states
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('sales_agent');
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    // Simple auth simulation (for local demo, we match the email and password, password is any password >= 6 chars for convenience)
    if (!loginEmail || !loginPassword) {
      setLoginError('لطفاً تمامی فیلدها را پر کنید.');
      return;
    }

    if (loginPassword.length < 6) {
      setLoginError('کلمه عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    const foundUser = existingUsers.find(u => u.email.toLowerCase() === loginEmail.toLowerCase());
    if (foundUser) {
      if (foundUser.password && foundUser.password !== loginPassword) {
        setLoginError('کلمه عبور نادرست است.');
        return;
      }
      onLoginSuccess(foundUser);
    } else {
      setLoginError('کاربری با این ایمیل یافت نشد. می‌توانید ثبت‌نام کنید.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(false);

    if (!regName || !regEmail || !regPhone) {
      setRegError('لطفاً تمامی فیلدهای الزامی را تکمیل نمایید.');
      return;
    }

    const emailExists = existingUsers.some(u => u.email.toLowerCase() === regEmail.toLowerCase());
    if (emailExists) {
      setRegError('این ایمیل قبلاً در سیستم ثبت شده است.');
      return;
    }

    if (!regPassword || regPassword.length < 6) {
      setRegError('کلمه عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    // Rule: First user gets owner, others get standard agent role
    const isFirstUser = existingUsers.length === 0;
    const finalRole: UserRole = isFirstUser ? 'owner' : regRole;

    // Default permissions based on role
    let defaultPermissions: string[] = [];
    if (finalRole === 'owner') {
      defaultPermissions = ['view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline', 'manage_users', 'assign_scores'];
    } else if (finalRole === 'manager') {
      defaultPermissions = ['view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline', 'assign_scores'];
    } else if (finalRole === 'sales_supervisor') {
      defaultPermissions = ['view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline'];
    } else if (finalRole === 'support_supervisor') {
      defaultPermissions = ['view_reports', 'manage_customers', 'manage_tasks'];
    } else if (finalRole === 'sales_agent') {
      defaultPermissions = ['manage_customers', 'edit_pipeline'];
    } else if (finalRole === 'support_agent') {
      defaultPermissions = ['manage_customers'];
    }

    const newUser: UserCRM = {
      id: `user-${Date.now()}`,
      name: regName,
      email: regEmail,
      phone: regPhone,
      role: finalRole,
      password: regPassword,
      score: 100, // Starts with full score
      permissions: defaultPermissions,
      ratings: [],
      avatarUrl: '',
      bio: '',
      nationalId: '',
      address: ''
    };

    onRegisterUser(newUser);
    setRegSuccess(true);
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    
    // Auto switch to login with email prefilled
    setTimeout(() => {
      setLoginEmail(regEmail);
      setActiveTab('login');
      setRegSuccess(false);
    }, 1500);
  };

  // Quick Demo logins
  const handleQuickLogin = (role: UserRole) => {
    const demoUser = existingUsers.find(u => u.role === role);
    if (demoUser) {
      onLoginSuccess(demoUser);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 text-right font-sans antialiased" dir="rtl" id="auth-viewport">
      {/* Platform Branding */}
      <div className="flex items-center gap-3.5 mb-8" id="auth-branding">
        <div className="rounded-xl bg-indigo-500 p-2.5 text-white border-3 border-slate-950 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
          <Building2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">سامانه مدیریت مشتریان رهام CRM</h1>
          <p className="text-xs text-indigo-600 font-black uppercase tracking-wider font-mono">سیستم یکپارچه فروش با سطوح دسترسی چندگانه</p>
        </div>
      </div>

      {/* Auth Card Container */}
      <div className="w-full max-w-md bg-white border-3 border-slate-950 rounded-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden" id="auth-card">
        {/* Tab Header */}
        <div className="flex border-b-3 border-slate-950 bg-slate-50">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-4.5 text-xs font-black text-center cursor-pointer transition-all flex items-center justify-center gap-2 border-l-2 border-slate-950 ${
              activeTab === 'login' ? 'bg-white text-indigo-600 font-black' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <LogIn className="h-4 w-4 stroke-[2.5]" />
            <span>ورود به سیستم</span>
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-4.5 text-xs font-black text-center cursor-pointer transition-all flex items-center justify-center gap-2 ${
              activeTab === 'register' ? 'bg-white text-indigo-600 font-black' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <UserPlus className="h-4 w-4 stroke-[2.5]" />
            <span>ثبت‌نام کاربر جدید</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 md:p-8 space-y-6">
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4" id="login-form">
              {loginError && (
                <div className="rounded-lg border-2 border-rose-500 bg-rose-50 p-3.5 text-xs font-black text-rose-800" id="login-error-alert">
                  {loginError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  <span>نشانی ایمیل</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@company.ir"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden text-left"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <Key className="h-3.5 w-3.5 text-slate-500" />
                  <span>کلمه عبور</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden text-left"
                />
                <span className="text-[10px] text-slate-500 font-bold block mt-1">جهت دمو کلمه عبور دلخواه (حداقل ۶ کاراکتر) وارد کنید.</span>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white border-2 border-slate-950 py-3 font-black text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>ورود به سیستم CRM</span>
              </button>
            </form>
          )}

          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4" id="register-form">
              {regError && (
                <div className="rounded-lg border-2 border-rose-500 bg-rose-50 p-3.5 text-xs font-black text-rose-800" id="register-error-alert">
                  {regError}
                </div>
              )}

              {regSuccess && (
                <div className="rounded-lg border-2 border-emerald-500 bg-emerald-50 p-3.5 text-xs font-black text-emerald-800 flex items-center gap-2" id="register-success-alert">
                  <Check className="h-4 w-4 text-emerald-600 stroke-[2.5]" />
                  <span>ثبت نام موفقیت‌آمیز بود! در حال انتقال...</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-500" />
                  <span>نام و نام خانوادگی</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: علی محمدی"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  <span>نشانی ایمیل</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="ali@company.ir"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden text-left"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-500" />
                  <span>شماره تماس (تلفن همراه)</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden text-left text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <Key className="h-3.5 w-3.5 text-slate-500" />
                  <span>کلمه عبور</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden text-left"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-700">نوع تخصص و نقش سازمانی</label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as UserRole)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-black bg-white focus:outline-hidden"
                >
                  <option value="sales_agent">کارشناس فروش (کاربر عادی بخش فروش)</option>
                  <option value="support_agent">کارشناس پشتیبانی (کاربر عادی بخش پشتیبانی)</option>
                </select>
                <span className="text-[9px] text-slate-500 font-bold block mt-1">توضیح: طبق سیاست‌های امنیتی سازمان، کلیه ثبت‌نام‌های جدید با یکی از نقش‌های پایه کارشناس (فروش یا پشتیبانی) انجام می‌شوند.</span>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white border-2 border-slate-950 py-3 font-black text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>ایجاد حساب کاربری و ثبت نام</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Quick Demo Logins Board */}
      <div className="w-full max-w-md mt-6 bg-slate-50 border-2 border-slate-950 rounded-lg p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3.5" id="quick-demo-board">
        <h4 className="text-xs font-black text-slate-950 text-center border-b border-slate-300 pb-2">🔑 ورود سریع برای آزمایش نقش‌های مختلف سیستم</h4>
        
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => handleQuickLogin('owner')}
            className="rounded-lg border-2 border-slate-950 bg-indigo-50 hover:bg-indigo-100 p-2 text-center cursor-pointer text-[10px] font-black text-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
          >
            <div className="font-mono text-indigo-600 font-black">سطح ۱</div>
            <div>مالک سیستم</div>
          </button>
          
          <button
            onClick={() => handleQuickLogin('manager')}
            className="rounded-lg border-2 border-slate-950 bg-amber-50 hover:bg-amber-100 p-2 text-center cursor-pointer text-[10px] font-black text-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
          >
            <div className="font-mono text-amber-600 font-black">سطح ۲</div>
            <div>مدیر ارشد</div>
          </button>

          <button
            onClick={() => handleQuickLogin('sales_agent')}
            className="rounded-lg border-2 border-slate-950 bg-emerald-50 hover:bg-emerald-100 p-2 text-center cursor-pointer text-[10px] font-black text-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
          >
            <div className="font-mono text-emerald-600 font-black">سطح ۳ (فروش)</div>
            <div>کارشناس فروش</div>
          </button>

          <button
            onClick={() => handleQuickLogin('support_agent')}
            className="rounded-lg border-2 border-slate-950 bg-teal-50 hover:bg-teal-100 p-2 text-center cursor-pointer text-[10px] font-black text-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
          >
            <div className="font-mono text-teal-600 font-black">سطح ۳ (پشتیبانی)</div>
            <div>کارشناس پشتیبانی</div>
          </button>
        </div>
      </div>
    </div>
  );
}
