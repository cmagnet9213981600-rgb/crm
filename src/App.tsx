/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Customer, CRMEvent, CRMTask, Interaction, SalesTarget, UserCRM, UserRating, UserRole } from './types';
import { 
  INITIAL_CUSTOMERS, 
  INITIAL_EVENTS, 
  INITIAL_TASKS, 
  INITIAL_INTERACTIONS, 
  INITIAL_TARGETS 
} from './data/mockCRMData';

// Views
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import CustomersView from './components/CustomersView';
import CalendarView from './components/CalendarView';
import ReportsView from './components/ReportsView';
import AuthView from './components/AuthView';
import UsersView from './components/UsersView';
import ProfileModal from './components/ProfileModal';

// Icons
import { Menu, Bell, HelpCircle, Heart, CheckCircle2, Lock, Sun, Moon, Sparkles } from 'lucide-react';
import { toPersianDigits } from './utils/formatters';
import InteractiveTour from './components/InteractiveTour';

// Default initial users representing Owner, Manager, and User
const INITIAL_USERS: UserCRM[] = [
  {
    id: 'owner-1',
    name: 'امیر محمدی',
    email: 'owner@crm.ir',
    phone: '۰۹۱۲۱۱۱۲۲۳۳',
    role: 'owner',
    score: 100,
    permissions: ['view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline', 'manage_users', 'assign_scores'],
    ratings: [],
    password: 'password123',
    avatarUrl: '',
    bio: 'مدیر ارشد اجرایی و بنیان‌گذار رهام CRM',
    nationalId: '۰۰۱۲۳۴۵۶۷۸',
    address: 'تهران، دفتر مرکزی فناوری رهام'
  },
  {
    id: 'manager-1',
    name: 'سارا کریمی',
    email: 'manager@crm.ir',
    phone: '۰۹۱۲۴۴۴۵۵۶۶',
    role: 'manager',
    score: 85,
    permissions: ['view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline', 'assign_scores'],
    ratings: [
      { id: 'rate-1', score: 90, comment: 'عملکرد درخشان در بستن قرارداد صنایع مهرگان و پیگیری سرنخ‌های بزرگ طلایی در بخش فروش و دمو.', ratedBy: 'امیر محمدی', date: '۱۴۰۵-۰۳-۲۵' }
    ],
    password: 'password123',
    avatarUrl: '',
    bio: 'مدیر ارشد توسعه تجارت و مسئول هماهنگی دپارتمان فروش',
    nationalId: '۱۲۳۴۵۶۷۸۹۰',
    address: 'تهران، کوچه مروارید، ساختمان اداری نگین'
  },
  {
    id: 'agent-1',
    name: 'علی رضایی',
    email: 'agent@crm.ir',
    phone: '۰۹۳۵۹۸۷۶۵۴۳',
    role: 'sales_agent',
    score: 72,
    permissions: ['manage_customers', 'edit_pipeline'],
    ratings: [
      { id: 'rate-2', score: 75, comment: 'پیگیری منظم سرنخ‌ها، نیاز به افزایش سرعت عمل در ارسال پیش‌نویس پروپوزال‌ها در بخش تولیدی دارد.', ratedBy: 'سارا کریمی', date: '۱۴۰۵-۰۴-۰۲' }
    ],
    password: 'password123',
    avatarUrl: '',
    bio: 'کارشناس ارشد جذب و پیگیری خط فروش مشتریان نهادی',
    nationalId: '۰۹۸۷۶۵۴۳۲۱',
    address: 'تهران، خیابان ولیعصر'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);

  // Dark and Light Theme States
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  // Onboarding Interactive Tour State
  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    return localStorage.getItem('tour_completed') !== 'true';
  });

  // Theme Sync Effect
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    localStorage.setItem('theme', nextDark ? 'dark' : 'light');
  };

  // Users and Auth States
  const [users, setUsers] = useState<UserCRM[]>(() => {
    const saved = localStorage.getItem('crm_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserCRM | null>(() => {
    const saved = localStorage.getItem('crm_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Core CRM States
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('crm_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [interactions, setInteractions] = useState<Interaction[]>(() => {
    const saved = localStorage.getItem('crm_interactions');
    return saved ? JSON.parse(saved) : INITIAL_INTERACTIONS;
  });

  const [tasks, setTasks] = useState<CRMTask[]>(() => {
    const saved = localStorage.getItem('crm_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [events, setEvents] = useState<CRMEvent[]>(() => {
    const saved = localStorage.getItem('crm_events');
    return saved ? JSON.parse(saved) : INITIAL_EVENTS;
  });

  const [targets, setTargets] = useState<SalesTarget[]>(() => {
    const saved = localStorage.getItem('crm_targets');
    return saved ? JSON.parse(saved) : INITIAL_TARGETS;
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('crm_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('crm_current_user', currentUser ? JSON.stringify(currentUser) : '');
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('crm_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('crm_interactions', JSON.stringify(interactions));
  }, [interactions]);

  useEffect(() => {
    localStorage.setItem('crm_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('crm_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('crm_targets', JSON.stringify(targets));
  }, [targets]);

  // Toast Notification Helper
  const triggerNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4000);
  };

  // Auth triggers
  const handleLoginSuccess = (user: UserCRM) => {
    setCurrentUser(user);
    triggerNotification(`خوش آمدید، همکار گرامی ${user.name}!`);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    if (confirm("آیا مایل به خروج از حساب کاربری خود هستید؟")) {
      setCurrentUser(null);
      triggerNotification("خروج از سیستم با موفقیت انجام شد.");
    }
  };

  const handleRegisterUser = (newUser: UserCRM) => {
    setUsers([...users, newUser]);
    triggerNotification(`حساب کاربری جدید برای "${newUser.name}" ایجاد شد.`);
  };

  // User Permissions Manager (Owner only)
  const handleUpdateUserPermissions = (userId: string, newPermissions: string[]) => {
    const updated = users.map(u => u.id === userId ? { ...u, permissions: newPermissions } : u);
    setUsers(updated);
    
    // If we updated ourselves, sync immediately
    if (currentUser && currentUser.id === userId) {
      setCurrentUser({ ...currentUser, permissions: newPermissions });
    }
  };

  const handleUpdateUserPassword = (userId: string, newPassword: string) => {
    const updated = users.map(u => u.id === userId ? { ...u, password: newPassword } : u);
    setUsers(updated);
    triggerNotification(`کلمه عبور جدید برای کاربر با موفقیت ثبت گردید.`);
    
    // Sync if updated self
    if (currentUser && currentUser.id === userId) {
      setCurrentUser({ ...currentUser, password: newPassword });
    }
  };

  const handleUpdateUserRole = (userId: string, newRole: UserRole) => {
    let defaultPermissions: string[] = [];
    if (newRole === 'owner') {
      defaultPermissions = ['view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline', 'manage_users', 'assign_scores'];
    } else if (newRole === 'manager') {
      defaultPermissions = ['view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline', 'assign_scores'];
    } else if (newRole === 'sales_supervisor') {
      defaultPermissions = ['view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline'];
    } else if (newRole === 'support_supervisor') {
      defaultPermissions = ['view_reports', 'manage_customers', 'manage_tasks'];
    } else if (newRole === 'sales_agent') {
      defaultPermissions = ['manage_customers', 'edit_pipeline'];
    } else if (newRole === 'support_agent') {
      defaultPermissions = ['manage_customers'];
    }

    const updated = users.map(u => u.id === userId ? { ...u, role: newRole, permissions: defaultPermissions } : u);
    setUsers(updated);
    
    const targetUser = users.find(u => u.id === userId);
    triggerNotification(`نقش سازمانی "${targetUser?.name}" به "${getRoleLabel(newRole)}" تغییر یافت.`);

    // Sync if updated self
    if (currentUser && currentUser.id === userId) {
      setCurrentUser({ ...currentUser, role: newRole, permissions: defaultPermissions });
    }
  };

  const handleUpdateProfile = (updatedUser: UserCRM) => {
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updatedUsers);
    setCurrentUser(updatedUser);
    triggerNotification('مشخصات پروفایل شما با موفقیت بروزرسانی شد.');
  };

  // User performance rating points appender
  const handleAddUserRating = (userId: string, ratingData: Omit<UserRating, 'id' | 'date'>) => {
    const newRating: UserRating = {
      ...ratingData,
      id: `rate-${Date.now()}`,
      date: '۱۴۰۵-۰۴-۰۷' // Tir 7, 1405 (today)
    };

    const updated = users.map(user => {
      if (user.id === userId) {
        const updatedRatings = [newRating, ...(user.ratings || [])];
        const sum = updatedRatings.reduce((acc, r) => acc + r.score, 0);
        const average = Math.round(sum / updatedRatings.length);
        return {
          ...user,
          ratings: updatedRatings,
          score: average
        };
      }
      return user;
    });

    setUsers(updated);

    // If we rated ourselves (or our active profile is affected), sync session
    if (currentUser && currentUser.id === userId) {
      const updatedSelf = updated.find(u => u.id === userId);
      if (updatedSelf) {
        setCurrentUser(updatedSelf);
      }
    }
  };

  // State Modifiers
  const handleAddQuickLead = (name: string, company: string, value: number) => {
    const newLead: Customer = {
      id: `cust-${Date.now()}`,
      name,
      company,
      email: `${name.replace(/\s+/g, '').toLowerCase()}@company.ir`,
      phone: '۰۹۱۲XXXXXXX',
      status: 'lead',
      dealValue: value,
      assignedTo: currentUser ? currentUser.name : 'سارا کریمی',
      tags: ['ثبت سریع'],
      createdAt: '1405-04-07',
      notes: 'ثبت شده از طریق پنل میانبر پیشخوان.'
    };
    setCustomers([newLead, ...customers]);
    triggerNotification(`سرنخ سریع برای "${name}" با موفقیت ثبت گردید.`);
  };

  const handleAddCustomer = (custData: Omit<Customer, 'id' | 'createdAt'>) => {
    const newCustomer: Customer = {
      ...custData,
      id: `cust-${Date.now()}`,
      createdAt: '1405-04-07'
    };
    setCustomers([newCustomer, ...customers]);
    triggerNotification(`مشتری جدید "${custData.name}" اضافه گردید.`);
  };

  const handleUpdateCustomer = (updatedCust: Customer) => {
    setCustomers(customers.map(c => c.id === updatedCust.id ? updatedCust : c));
    triggerNotification(`پرونده "${updatedCust.name}" با موفقیت بروزرسانی شد.`);
  };

  const handleDeleteCustomer = (id: string) => {
    const cust = customers.find(c => c.id === id);
    if (!cust) return;
    if (confirm(`آیا از حذف دائم پرونده مشتری "${cust.name}" اطمینان دارید؟`)) {
      setCustomers(customers.filter(c => c.id !== id));
      triggerNotification(`پرونده مشتری با موفقیت حذف گردید.`);
    }
  };

  const handleAddInteraction = (customerId: string, type: 'call' | 'email' | 'meeting' | 'note', title: string, description: string) => {
    const newInt: Interaction = {
      id: `int-${Date.now()}`,
      customerId,
      type,
      title,
      description,
      date: '1405-04-07T12:00:00Z',
      agentName: currentUser ? currentUser.name : 'امیر محمدی'
    };
    setInteractions([newInt, ...interactions]);
    triggerNotification(`گزارش تعامل جدید با عنوان "${title}" ثبت شد.`);
  };

  const handleAddTask = (customerId: string, title: string, priority: 'high' | 'medium' | 'low', dueDate: string) => {
    const newTask: CRMTask = {
      id: `task-${Date.now()}`,
      customerId,
      title,
      priority,
      dueDate,
      completed: false,
      description: 'ثبت شده از پنل مدیریت مشتریان.'
    };
    setTasks([newTask, ...tasks]);
    triggerNotification(`وظیفه جدید "${title}" برای کارشناس فروش ایجاد شد.`);
  };

  const handleAddEvent = (eventData: Omit<CRMEvent, 'id'>) => {
    const newEvent: CRMEvent = {
      ...eventData,
      id: `event-${Date.now()}`
    };
    setEvents([newEvent, ...events]);
    triggerNotification(`جلسه کاری جدید در تقویم ثبت و پیوند داده شد.`);
  };

  const handleDeleteEvent = (id: string) => {
    if (confirm("آیا مطمئن هستید که می‌خواهید این جلسه کاری را لغو و حذف کنید؟")) {
      setEvents(events.filter(e => e.id !== id));
      triggerNotification("رویداد از تقویم برداشته شد.");
    }
  };

  // Helper to determine role label
  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'owner': return 'مالک کل سیستم';
      case 'manager': return 'مدیر ارشد';
      case 'sales_supervisor': return 'سرپرست فروش';
      case 'support_supervisor': return 'سرپرست پشتیبانی';
      case 'sales_agent': return 'کارشناس فروش';
      case 'support_agent': return 'کارشناس پشتیبانی';
      default: return 'کارشناس';
    }
  };

  // Access Permission Gate Renderer
  const PermissionGate = ({ requiredPermission, permLabel, children }: { requiredPermission: string; permLabel: string; children: React.ReactNode }) => {
    if (!currentUser) return null;
    const hasPerm = currentUser.permissions.includes(requiredPermission) || currentUser.role === 'owner';
    
    if (hasPerm) return <>{children}</>;

    return (
      <div className="flex flex-col items-center justify-center p-10 bg-white rounded-xl border-3 border-slate-950 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] max-w-xl mx-auto my-12 text-center space-y-5 animate-scaleUp">
        <div className="rounded-full bg-rose-100 p-4.5 border-2 border-slate-950 text-rose-500 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
          <Lock className="h-8 w-8 stroke-[2.5]" />
        </div>
        <div className="space-y-2">
          <h3 className="text-base font-black text-slate-950">خطای عدم دسترسی (بخش قفل شده)</h3>
          <p className="text-xs text-slate-600 font-bold leading-relaxed px-4">
            حساب کاربری شما با نقش «{getRoleLabel(currentUser.role)}» فاقد مجوز امنیتی لازم برای مشاهده این ماژول می‌باشد.
          </p>
          <p className="text-[11px] text-indigo-600 font-black leading-relaxed px-4">
            توضیح دمو: شما می‌توانید از بخش **«کاربران و امتیازها»** در منوی کناری، سطح دسترسی خود را افزایش دهید یا از دکمه خروج استفاده کرده و به عنوان **«مالک کل سیستم»** وارد شوید تا کنترل کامل اختیارات را تجربه کنید!
          </p>
        </div>
        <div className="pt-3 border-t border-slate-200 w-full text-[10px] font-bold text-slate-500">
          کاربر فعلی: <span className="text-slate-950 font-black">{currentUser.name}</span> • دسترسی مورد نیاز: <span className="text-rose-600 font-black">{permLabel}</span>
        </div>
      </div>
    );
  };

  // If user is not authenticated, show Auth Screen
  if (!currentUser) {
    return (
      <AuthView 
        onLoginSuccess={handleLoginSuccess}
        existingUsers={users}
        onRegisterUser={handleRegisterUser}
      />
    );
  }

  return (
    <div className={`flex min-h-screen ${isDark ? 'bg-slate-950 text-white dark' : 'bg-slate-100 text-slate-900'} font-sans antialiased`} dir="rtl" id="app-wrapper">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Panel Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen" id="main-content-panel">
        
        {/* Upper Header Nav */}
        <header className="h-20 bg-white dark:bg-slate-900 border-b-3 border-slate-950 dark:border-slate-800 flex items-center justify-between px-6 sticky top-0 z-30 shadow-[0_4px_0_0_rgba(15,23,42,0.04)]" id="main-header">
          {/* Hamburger / Header stats */}
          <div className="flex items-center gap-4">
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border-2 border-slate-950 dark:border-slate-100 bg-white dark:bg-slate-800 p-2 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 lg:hidden cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <Menu className="h-5 w-5 stroke-[2.5]" />
            </button>
            
            <div className="hidden sm:flex items-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-500 px-3 py-1.5 shadow-[2px_2px_0px_0px_rgba(16,185,129,0.2)]">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse border border-emerald-600" />
              <span className="text-xs text-emerald-800 dark:text-emerald-400 font-black">پایگاه داده زنده CRM متصل است</span>
            </div>
          </div>

          {/* Quick Profile / Help actions */}
          <div className="flex items-center gap-3">
            {/* Interactive Onboarding Tour Trigger */}
            <button 
              className="rounded-lg border-2 border-slate-950 bg-amber-50 dark:bg-amber-950/40 p-2 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center gap-1.5"
              onClick={() => setTourOpen(true)}
              title="شروع آموزش تعاملی پنل"
            >
              <Sparkles className="h-4.5 w-4.5 stroke-[2.5] text-amber-600 dark:text-amber-400 animate-pulse" />
              <span className="text-[10px] font-black hidden sm:inline">آموزش تعاملی</span>
            </button>

            {/* Dark/Light Theme Toggle */}
            <button 
              className="rounded-lg border-2 border-slate-950 dark:border-slate-100 bg-white dark:bg-slate-800 p-2 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
              onClick={toggleTheme}
              title={isDark ? "تغییر به پوسته روشن" : "تغییر به پوسته تاریک"}
            >
              {isDark ? (
                <Sun className="h-4.5 w-4.5 text-amber-500 stroke-[2.5]" />
              ) : (
                <Moon className="h-4.5 w-4.5 text-indigo-600 stroke-[2.5]" />
              )}
            </button>

            <div className="relative" id="notification-header-bell">
              <button 
                className="rounded-lg border-2 border-slate-950 bg-white dark:bg-slate-800 p-2 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
                onClick={() => triggerNotification("شما پیام سیستمی جدیدی ندارید.")}
              >
                <Bell className="h-4.5 w-4.5 stroke-[2.5]" />
                <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-indigo-500 border border-slate-950" />
              </button>
            </div>

            <div className="h-8 w-0.5 bg-slate-950 dark:bg-slate-800" />

            <div 
              onClick={() => setProfileOpen(true)}
              className="flex items-center gap-2.5 cursor-pointer hover:opacity-95 group transition-all"
              id="header-profile-trigger"
              title="ویرایش مشخصات و پروفایل شخصی"
            >
              <div className="text-left hidden md:block text-right">
                <span className="text-xs font-black block text-slate-950 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{currentUser.name}</span>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-wider block">{getRoleLabel(currentUser.role)}</span>
              </div>
              <div className="h-10 w-10 rounded-lg bg-indigo-500 border-2 border-slate-950 dark:border-slate-100 flex items-center justify-center font-black text-white shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] overflow-hidden shrink-0">
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt="Avatar" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  currentUser.name.slice(0, 2)
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Toast Alerts */}
        {notificationMsg && (
          <div 
            id="toast-notification-banner"
            className="fixed bottom-6 left-6 z-50 rounded-xl bg-slate-950 border-3 border-slate-950 text-white px-5 py-4 shadow-[4px_4px_0px_0px_rgba(99,102,241,1)] flex items-center gap-3.5 animate-slideUp text-xs font-black"
          >
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 stroke-[2.5]" />
            <span>{notificationMsg}</span>
          </div>
        )}

        {/* View Routing Stage */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto" id="stage-viewport">
          {activeTab === 'dashboard' && (
            <DashboardView 
              customers={customers} 
              interactions={interactions} 
              tasks={tasks}
              onAddQuickLead={handleAddQuickLead}
            />
          )}

          {activeTab === 'customers' && (
            <PermissionGate requiredPermission="manage_customers" permLabel="مدیریت مشتریان و لیدها">
              <CustomersView 
                customers={customers} 
                interactions={interactions} 
                tasks={tasks}
                onAddCustomer={handleAddCustomer}
                onUpdateCustomer={handleUpdateCustomer}
                onDeleteCustomer={handleDeleteCustomer}
                onAddInteraction={handleAddInteraction}
                onAddTask={handleAddTask}
              />
            </PermissionGate>
          )}

          {activeTab === 'calendar' && (
            <CalendarView 
              events={events} 
              customers={customers} 
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
            />
          )}

          {activeTab === 'reports' && (
            <PermissionGate requiredPermission="view_reports" permLabel="مشاهده گزارش‌های مالی و آمار عملکرد">
              <ReportsView 
                customers={customers} 
                targets={targets} 
              />
            </PermissionGate>
          )}

          {activeTab === 'users' && (
            <UsersView 
              currentUser={currentUser}
              users={users}
              onUpdateUserPermissions={handleUpdateUserPermissions}
              onAddUserRating={handleAddUserRating}
              triggerNotification={triggerNotification}
              onChangeUserPassword={handleUpdateUserPassword}
              onChangeUserRole={handleUpdateUserRole}
            />
          )}
        </main>

        {/* Clean minimal footer */}
        <footer className="py-6 border-t-3 border-slate-950 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-900 dark:text-slate-100 font-black" id="main-footer">
          <div className="flex items-center justify-center gap-1.5">
            <span>طراحی شده توسط GitiArts نسخه {toPersianDigits('2.4.0')}</span>
          </div>
        </footer>

        {/* Profile Modal */}
        {profileOpen && currentUser && (
          <ProfileModal 
            currentUser={currentUser}
            onClose={() => setProfileOpen(false)}
            onUpdateProfile={handleUpdateProfile}
          />
        )}

        {/* Interactive Tour */}
        {tourOpen && (
          <InteractiveTour 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            setProfileOpen={setProfileOpen}
            onClose={() => setTourOpen(false)}
          />
        )}
      </div>

    </div>
  );
}
