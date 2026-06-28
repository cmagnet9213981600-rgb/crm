/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Users, 
  CalendarDays, 
  BarChart3, 
  Star, 
  User, 
  LayoutDashboard,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { toPersianDigits } from '../utils/formatters';

interface InteractiveTourProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setProfileOpen: (open: boolean) => void;
  onClose: () => void;
}

interface TourStep {
  title: string;
  tabTarget: string;
  icon: React.ElementType;
  description: string;
  actionDesc: string;
  badge: string;
}

export default function InteractiveTour({ activeTab, setActiveTab, setProfileOpen, onClose }: InteractiveTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: TourStep[] = [
    {
      title: 'به راهنمای تعاملی رهام CRM خوش آمدید!',
      tabTarget: 'dashboard',
      icon: LayoutDashboard,
      badge: 'مقدمه و آشنایی',
      description: 'این پنل یک سامانه یکپارچه مدیریت ارتباط با مشتریان (CRM) با طراحی مدرن نئوبروتالیست است. در این تور تعاملی، امکانات فوق‌العاده سیستم را قدم‌به‌قدم به زبان ساده مرور می‌کنیم تا بتوانید آن را به بهترین شکل به مشتریان خود معرفی کنید.',
      actionDesc: 'در حال حاضر در بخش «داشبورد پیشخوان» قرار دارید که خلاصه‌ای از وضعیت زنده خط فروش، قرار ملاقات‌ها و رتبه‌بندی کارشناسان را نمایش می‌دهد.'
    },
    {
      title: 'مدیریت مشتریان و برد کانبان خط فروش',
      tabTarget: 'customers',
      icon: Users,
      badge: 'بخش اصلی',
      description: 'اینجا قلب تپنده سیستم فروش است! شما یک برد کانبان پویا دارید که مشتریان را در ۵ وضعیت مختلف (سرنخ، در حال تماس، ارائه پروپوزال، موفق و ناموفق) دسته‌بندی می‌کند. با درگ و دراپ (کشیدن و رها کردن) کارت مشتریان، وضعیت آن‌ها در لحظه بروز می‌شود.',
      actionDesc: 'در این صفحه می‌توانید فیلترهای پیشرفته روی مشتریان اعمال کنید، مشتری جدید اضافه کرده یا خروجی اکسل (CSV) تمیز دانلود کنید.'
    },
    {
      title: 'تقویم کاری جلالی و زمان‌بندی هوشمند',
      tabTarget: 'calendar',
      icon: CalendarDays,
      badge: 'برنامه‌ریزی',
      description: 'در این بخش یک تقویم کاملاً شمسی و بومی تعبیه شده است که کارشناسان می‌توانند جلسات دمو، تماس‌ها و رویدادهای مربوط به مشتریان را ثبت و مدیریت کنند.',
      actionDesc: 'امکان ثبت وظایف روزانه (To-Do List) با قابلیت تیک زدن و حذف کارها نیز به سازمان در انضباط کاری کمک شایانی می‌کند.'
    },
    {
      title: 'تحلیل عملکرد پیشرفته و گزارش‌ها',
      tabTarget: 'reports',
      icon: BarChart3,
      badge: 'هوش تجاری',
      description: 'با نمودارهای جذاب و تعاملی، مدیران می‌توانند نرخ تبدیل سرنخ‌ها، مجموع قراردادهای برنده شده، عملکرد کارشناسان و درآمدها را بررسی کنند.',
      actionDesc: 'امکان فیلتر بازه زمانی (امروز، این هفته، این ماه) و پرینت مستقیم گزارش با فرمت کاملاً زیبای چاپی آماده شده است.'
    },
    {
      title: 'رتبه‌بندی زنده و سیستم نمره‌دهی کارشناسان',
      tabTarget: 'users',
      icon: Star,
      badge: 'انگیزش سازمانی',
      description: 'مدیران ارشد و مالکین می‌توانند با ثبت بازخورد ستاره‌ای و توضیحات عملکرد، به کارشناسان فروش و پشتیبانی نمره‌دهی کنند. هر کاربر یک نمره کل از ۱۰۰ دارد که با ثبت دیدگاه‌ها تغییر می‌کند.',
      actionDesc: 'همچنین مالکین می‌توانند سطح دسترسی کاربران را تغییر دهند (مثلاً ارتقا از کارشناس به سرپرست یا مدیر ارشد) یا کلمه عبور کاربران را بازنشانی کنند.'
    },
    {
      title: 'پروفایل شخصی با مشخصات تفصیلی',
      tabTarget: 'profile',
      icon: User,
      badge: 'شخصی‌سازی',
      description: 'هر کارشناس با کلیک روی نام یا آواتار خود در بالای صفحه، می‌تواند تصویر پروفایل دلخواه آپلود کند، بیوگرافی و معرفی تخصصی بنویسد و کد ملی ده رقمی یا آدرس سکونت خود را ثبت کند.',
      actionDesc: 'امکان ساخت آواتار رنگی هوشمند از روی حروف اول نام کاربر نیز با یک کلیک فراهم شده است!'
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      const nextStepIndex = currentStep + 1;
      setCurrentStep(nextStepIndex);
      
      const targetTab = steps[nextStepIndex].tabTarget;
      if (targetTab === 'profile') {
        setProfileOpen(true);
      } else {
        setProfileOpen(false);
        setActiveTab(targetTab);
      }
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevStepIndex = currentStep - 1;
      setCurrentStep(prevStepIndex);
      
      const targetTab = steps[prevStepIndex].tabTarget;
      if (targetTab === 'profile') {
        setProfileOpen(true);
      } else {
        setProfileOpen(false);
        setActiveTab(targetTab);
      }
    }
  };

  const handleComplete = () => {
    localStorage.setItem('tour_completed', 'true');
    setProfileOpen(false);
    onClose();
  };

  const current = steps[currentStep];
  const StepIcon = current.icon;

  return (
    <div 
      className="fixed bottom-6 left-6 z-40 max-w-md w-full p-1 font-sans text-right"
      dir="rtl"
      id="interactive-tour-container"
    >
      <div className="bg-white dark:bg-slate-900 border-3 border-slate-950 dark:border-slate-100 rounded-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(99,102,241,1)] overflow-hidden transition-all duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-100 dark:bg-slate-800 border-b-2 border-slate-950 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4.5 w-4.5 text-indigo-500 animate-pulse stroke-[2.5]" />
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              {current.badge}
            </span>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
              مرحله {toPersianDigits(currentStep + 1)} از {toPersianDigits(steps.length)}
            </span>
          </div>
          <button 
            onClick={handleComplete}
            className="p-1 rounded text-slate-500 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title="بستن راهنما"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border-2 border-slate-950 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(99,102,241,0.5)]">
              <StepIcon className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-slate-950 dark:text-white">
                {current.title}
              </h4>
            </div>
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-300 font-bold leading-relaxed">
            {current.description}
          </p>

          <div className="p-3 bg-indigo-50/40 dark:bg-slate-950/50 rounded-lg border border-dashed border-slate-300 dark:border-slate-800 text-[10px] text-slate-500 dark:text-indigo-300 font-bold leading-relaxed">
            <strong className="text-indigo-600 dark:text-indigo-400 font-black block mb-0.5">💡 نکته تعاملی:</strong>
            {current.actionDesc}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 text-[10px] font-black transition-all ${
                currentStep === 0 
                  ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed bg-slate-50 dark:bg-slate-800/35' 
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer active:scale-95'
              }`}
            >
              <ChevronRight className="h-3.5 w-3.5" />
              <span>مرحله قبل</span>
            </button>

            <button
              onClick={handleNext}
              className="flex items-center gap-1 rounded-md bg-indigo-500 hover:bg-indigo-600 text-white border-2 border-slate-950 dark:border-slate-100 px-3 py-1.5 text-[10px] font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all cursor-pointer"
            >
              <span>{currentStep === steps.length - 1 ? 'پایان آموزش تعاملی' : 'مرحله بعد'}</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
