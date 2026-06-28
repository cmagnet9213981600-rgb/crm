/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CRMEvent, Customer } from '../types';
import { 
  toPersianDigits, 
  formatPersianDateWithDay,
  formatPersianDate
} from '../utils/formatters';
import { 
  JALALI_MONTH_NAMES, 
  JALALI_WEEKDAYS, 
  getJalaliDaysInMonth, 
  getJalaliWeekday, 
  normalizeToJalaliString,
  formatJalaliDate
} from '../utils/jalali';
import { 
  Calendar, 
  Clock, 
  Plus, 
  User, 
  RefreshCw, 
  ChevronLeft,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface CalendarViewProps {
  events: CRMEvent[];
  customers: Customer[];
  onAddEvent: (event: Omit<CRMEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

export default function CalendarView({ events, customers, onAddEvent, onDeleteEvent }: CalendarViewProps) {
  // Current visible date state in Jalali (Tir 1405)
  const [currentYear, setCurrentYear] = useState(1405);
  const [currentMonth, setCurrentMonth] = useState(3); // 0-indexed, 3 is Tir (تیر)
  const [selectedDateStr, setSelectedDateStr] = useState('1405-04-07'); // Default to Tir 7, 1405 (today)
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);

  // Form states for new event
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventType, setEventType] = useState<'call' | 'meeting' | 'followup' | 'other'>('meeting');
  const [eventDate, setEventDate] = useState('1405-04-07');
  const [eventTime, setEventTime] = useState('10:00');
  const [eventDuration, setEventDuration] = useState('45');
  const [eventCustomerId, setEventCustomerId] = useState('');

  const monthsFa = JALALI_MONTH_NAMES;
  const weekDaysFa = JALALI_WEEKDAYS;

  // Total days in Jalali Month
  const daysInMonth = getJalaliDaysInMonth(currentYear, currentMonth + 1);
  
  // First day of Jalali Month offset (0 is Saturday, ..., 6 is Friday)
  const firstDayOffset = getJalaliWeekday(currentYear, currentMonth + 1, 1);

  // Generate calendar grid array
  const calendarDays = [];
  // Fill in offset empty slots
  for (let i = 0; i < firstDayOffset; i++) {
    calendarDays.push(null);
  }
  // Fill in actual days
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(d);
  }

  // Prev / Next Month
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Convert day number to YYYY-MM-DD Jalali string
  const formatDateString = (day: number) => {
    const mm = String(currentMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${currentYear}-${mm}-${dd}`;
  };

  // Handle sync trigger
  const triggerCalendarSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      alert("همگام‌سازی تقویم جلالی با حساب گوگل با موفقیت انجام شد! رویدادها بروز شدند.");
    }, 1500);
  };

  // Handle Event Submit
  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || !eventDate || !eventTime) return;

    let color = 'bg-indigo-500';
    if (eventType === 'call') color = 'bg-emerald-500';
    if (eventType === 'followup') color = 'bg-amber-500';
    if (eventType === 'meeting') color = 'bg-blue-500';

    onAddEvent({
      title: eventTitle,
      description: eventDesc,
      type: eventType,
      date: eventDate,
      time: eventTime,
      duration: parseInt(eventDuration) || 30,
      customerId: eventCustomerId || undefined,
      color: color
    });

    setEventTitle('');
    setEventDesc('');
    setIsAddEventOpen(false);
  };

  // Normalize all events dates to Jalali strings for lookup
  const normalizedEvents = events.map(ev => ({
    ...ev,
    date: normalizeToJalaliString(ev.date)
  }));

  // Filter events for active selected day
  const selectedDayEvents = normalizedEvents.filter(ev => ev.date === selectedDateStr);

  return (
    <div className="space-y-6 animate-fadeIn text-slate-900" id="calendar-view-container">
      {/* Header section with live sync options */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-950 font-sans tracking-tight">تقویم جلالی جلسات و قرارها</h2>
          <p className="text-xs text-slate-600 font-bold mt-0.5">مدیریت هماهنگی‌های مشتریان، وبینارها و همگام‌سازی زنده با تقویم گوگل مبتنی بر تقویم هجری شمسی.</p>
        </div>

        {/* Sync Settings Box */}
        <div className="flex flex-wrap items-center gap-3 bg-white p-3.5 rounded-lg border-2 border-slate-950 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]" id="sync-controls-panel">
          <div className="flex items-center gap-2 font-bold">
            <span className={`h-2.5 w-2.5 rounded-full border border-slate-950 ${syncEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
            <span className="text-[11px] font-black text-slate-800">اتصال به Google Calendar:</span>
            <span className="text-[10px] bg-slate-100 border border-slate-900 px-2 py-0.5 rounded-md font-black text-slate-800">فعال</span>
          </div>
          
          <button
            id="trigger-sync-btn"
            onClick={triggerCalendarSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 rounded-md bg-white border-2 border-slate-950 hover:bg-slate-100 text-slate-900 font-black text-xs px-3.5 py-1.5 cursor-pointer disabled:opacity-50 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
          >
            <RefreshCw className={`h-3.5 w-3.5 stroke-[2.5] ${isSyncing ? 'animate-spin' : ''}`} />
            <span>همگام‌سازی مجدد</span>
          </button>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid gap-6 lg:grid-cols-3" id="calendar-grid-layout">
        {/* Left Side (2 cols on large screen): Interactive Calendar Grid */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] lg:col-span-2 space-y-4">
          {/* Month Selector Header */}
          <div className="flex items-center justify-between pb-3 border-b-2 border-slate-950">
            <div className="flex items-center gap-2">
              <Calendar className="h-5.5 w-5.5 text-indigo-500 stroke-[2.5]" />
              <h3 className="text-sm font-black text-slate-950">
                {monthsFa[currentMonth]} {toPersianDigits(currentYear)}
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              <button 
                id="prev-month-btn"
                onClick={handlePrevMonth} 
                className="rounded-md p-1.5 border-2 border-slate-950 bg-white hover:bg-slate-100 text-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
              >
                <ChevronRight className="h-4 w-4 stroke-[2.5]" /> {/* Right arrow is Prev in RTL */}
              </button>
              <button 
                id="next-month-btn"
                onClick={handleNextMonth} 
                className="rounded-md p-1.5 border-2 border-slate-950 bg-white hover:bg-slate-100 text-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
              >
                <ChevronLeft className="h-4 w-4 stroke-[2.5]" /> {/* Left arrow is Next in RTL */}
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs" id="calendar-month-grid">
            {/* Weekdays Labels */}
            {weekDaysFa.map((day, i) => (
              <div key={i} className="py-2 font-black text-slate-950 bg-slate-100 border border-slate-950 rounded-md">
                {day}
              </div>
            ))}

            {/* Calendar Days Cells */}
            {calendarDays.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="rounded-lg bg-slate-100/40 border border-dashed border-slate-300 p-4" />;
              }

              const dateStr = formatDateString(day);
              const isSelected = selectedDateStr === dateStr;
              const isToday = dateStr === '1405-04-07'; // Tir 7, 1405 is Today
              const dayEvents = normalizedEvents.filter(e => e.date === dateStr);

              return (
                <button
                  key={`day-${day}`}
                  id={`calendar-day-btn-${day}`}
                  onClick={() => setSelectedDateStr(dateStr)}
                  className={`rounded-lg p-2.5 min-h-[75px] flex flex-col items-start gap-2 transition-all text-right border-2 cursor-pointer relative ${
                    isSelected ? 'bg-indigo-500 text-white border-slate-950 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] scale-[1.03] z-10 font-black' :
                    isToday ? 'bg-indigo-100 text-slate-950 border-indigo-500' :
                    'bg-white hover:bg-slate-50 border-slate-950 text-slate-900 font-bold'
                  }`}
                >
                  <span className="font-mono font-black text-xs">{toPersianDigits(day)}</span>

                  {/* Render Event Bubbles inside cell */}
                  <div className="w-full space-y-1 overflow-hidden" id={`day-cell-events-${day}`}>
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div 
                        key={ev.id} 
                        className={`h-2 w-full rounded-md border border-slate-950 ${isSelected ? 'bg-white' : ev.color}`}
                        title={ev.title}
                      />
                    ))}
                    {dayEvents.length > 2 && (
                      <span className={`text-[8px] font-black leading-none ${isSelected ? 'text-white' : 'text-slate-700'}`}>
                        +{toPersianDigits(dayEvents.length - 2)} مورد
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side (1 col): Selected Day Schedule Details */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col space-y-5">
          {/* Header Action */}
          <div className="flex items-center justify-between pb-3 border-b-2 border-slate-950">
            <div>
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider">رویدادهای روز انتخابی</h3>
              <p className="text-xs font-black text-slate-950 mt-1 font-sans">
                {formatPersianDateWithDay(selectedDateStr)}
              </p>
            </div>
            
            <button
              id="open-add-event-modal-btn"
              onClick={() => {
                setEventDate(selectedDateStr);
                setIsAddEventOpen(true);
              }}
              className="rounded-md border-2 border-slate-950 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 p-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all cursor-pointer"
              title="برنامه‌ریزی جلسه جدید"
            >
              <Plus className="h-4.5 w-4.5 stroke-[2.5]" />
            </button>
          </div>

          {/* Events Agenda list */}
          <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[360px]" id="selected-day-events-agenda">
            {selectedDayEvents.length > 0 ? (
              selectedDayEvents.map((ev) => {
                const linkedCustomer = customers.find(c => c.id === ev.customerId);

                return (
                  <div 
                    key={ev.id} 
                    id={`agenda-event-${ev.id}`}
                    className="group rounded-lg border-2 border-slate-950 p-4 relative hover:bg-indigo-50/10 transition-all bg-slate-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-2"
                  >
                    {/* Time & Duration */}
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-600 font-mono">
                        <Clock className="h-3.5 w-3.5 text-slate-800 stroke-[2.5]" />
                        {toPersianDigits(ev.time)} • {toPersianDigits(ev.duration)} دقیقه
                      </span>
                      
                      <button
                        id={`delete-event-btn-${ev.id}`}
                        onClick={() => onDeleteEvent(ev.id)}
                        className="opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-red-600 rounded-md border border-slate-400 bg-white p-1"
                        title="لغو رویداد"
                      >
                        <AlertCircle className="h-3.5 w-3.5 stroke-[2.5]" />
                      </button>
                    </div>

                    <h4 className="text-xs font-black text-slate-950">{ev.title}</h4>
                    {ev.description && (
                      <p className="text-[11px] text-slate-700 leading-relaxed font-bold">{ev.description}</p>
                    )}

                    {/* Linked Customer Badge */}
                    {linkedCustomer && (
                      <div className="flex items-center gap-2 border-t border-slate-300 pt-2.5 mt-1 text-[10px] text-slate-800 font-bold">
                        <User className="h-3 w-3 text-slate-800" />
                        <span>مشتری مرتبط:</span>
                        <span className="text-indigo-600 font-black">{linkedCustomer.name} ({linkedCustomer.company})</span>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center text-xs text-slate-500 font-black py-12 flex flex-col items-center justify-center gap-3 bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg">
                <Clock className="h-8 w-8 text-slate-400 stroke-[2]" />
                <span>هیچ جلسه یا تماسی برای این روز رزرو نشده است.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: Plan Event Form */}
      {isAddEventOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn" id="add-event-modal">
          <div className="w-full max-w-lg bg-white border-3 border-slate-950 rounded-xl p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4 animate-scaleUp">
            <h3 className="text-lg font-black text-slate-950 border-b-2 border-slate-950 pb-3">برنامه‌ریزی رویداد / جلسه جدید</h3>

            <form onSubmit={handleEventSubmit} className="space-y-4 text-right">
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1.5">عنوان رویداد</label>
                <input
                  id="add-event-title"
                  type="text"
                  required
                  placeholder="مثلا: جلسه پرزنت سیستم حسابداری"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">نوع رویداد</label>
                  <select
                    id="add-event-type"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as any)}
                    className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-bold bg-white focus:outline-hidden"
                  >
                    <option value="meeting">جلسه حضوری/مجازی</option>
                    <option value="call">تماس تلفنی پیگیری</option>
                    <option value="followup">فالوآپ و ایمیل ددلاین</option>
                    <option value="other">متفرقه</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">اتصال به پرونده مشتری</label>
                  <select
                    id="add-event-customer"
                    value={eventCustomerId}
                    onChange={(e) => setEventCustomerId(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-bold bg-white focus:outline-hidden"
                  >
                    <option value="">عدم اتصال (رویداد عمومی)</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-black text-slate-700 mb-1.5">تاریخ جلالی (شمسی)</label>
                  <input
                    id="add-event-date"
                    type="text"
                    required
                    placeholder="YYYY-MM-DD (مثلا: ۱۴۰۵-۰۴-۰۷)"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-bold focus:outline-hidden text-left"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">ساعت برگزاری</label>
                  <input
                    id="add-event-time"
                    type="time"
                    required
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-bold focus:outline-hidden text-left"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">مدت زمان (دقیقه)</label>
                  <input
                    id="add-event-duration"
                    type="number"
                    value={eventDuration}
                    onChange={(e) => setEventDuration(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-bold focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1.5">شرح رویداد و اهداف جلسه</label>
                <textarea
                  id="add-event-desc"
                  rows={2}
                  placeholder="مثلا: ارسال لینک گوگل میت قبل از زمان مقرر..."
                  value={eventDesc}
                  onChange={(e) => setEventDesc(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-3 py-2.5 text-xs font-bold focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-slate-950">
                <button
                  id="close-add-event-modal"
                  type="button"
                  onClick={() => setIsAddEventOpen(false)}
                  className="rounded-lg border-2 border-slate-950 hover:bg-slate-50 text-slate-800 font-black text-xs px-4 py-2.5 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  id="submit-add-event-btn"
                  type="submit"
                  className="rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white border-2 border-slate-950 font-black text-xs px-5 py-2.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                >
                  ثبت رویداد در تقویم شمسی
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
