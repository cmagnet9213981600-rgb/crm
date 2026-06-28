/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Customer, Interaction, CRMTask } from '../types';
import { 
  formatCurrency, 
  toPersianDigits, 
  formatPersianDate 
} from '../utils/formatters';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  CheckSquare, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  MessageSquare,
  Plus,
  Briefcase
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

interface DashboardViewProps {
  customers: Customer[];
  interactions: Interaction[];
  tasks: CRMTask[];
  onAddQuickLead: (name: string, company: string, value: number) => void;
}

export default function DashboardView({ customers, interactions, tasks, onAddQuickLead }: DashboardViewProps) {
  const [quickName, setQuickName] = useState('');
  const [quickCompany, setQuickCompany] = useState('');
  const [quickValue, setQuickValue] = useState('');
  const [showQuickForm, setShowQuickForm] = useState(false);

  // 1. Calculate Metrics
  const wonDeals = customers.filter(c => c.status === 'won');
  const totalSales = wonDeals.reduce((sum, c) => sum + c.dealValue, 0);

  const pipelineDeals = customers.filter(c => ['lead', 'contacted', 'proposal'].includes(c.status));
  const pipelineValue = pipelineDeals.reduce((sum, c) => sum + c.dealValue, 0);

  const activeLeadsCount = customers.filter(c => c.status === 'lead').length;

  const totalWonLost = customers.filter(c => ['won', 'lost'].includes(c.status)).length;
  const successRate = totalWonLost > 0 
    ? Math.round((wonDeals.length / totalWonLost) * 100) 
    : 0;

  // 2. Prepare Chart Data (Monthly Sales Trend for 2026)
  // Let's create realistic trend data
  const revenueTrendData = [
    { name: 'فروردین', sales: 45000000, leads: 12 },
    { name: 'اردیبهشت', sales: 72000000, leads: 18 },
    { name: 'خرداد', sales: 120000000, leads: 24 },
    { name: 'تیر', sales: totalSales > 0 ? totalSales : 95000000, leads: customers.length },
  ];

  // 3. Stage Distribution (Pie Chart Data)
  const stageCounts = customers.reduce((acc: Record<string, number>, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + 1;
    return acc;
  }, {});

  const stageLabels: Record<string, string> = {
    lead: 'سرنخ',
    contacted: 'تماس اولیه',
    proposal: 'ارسال پروپوزال',
    won: 'موفق (قرارداد)',
    lost: 'ناموفق'
  };

  const COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ef4444'];

  const pieChartData = Object.keys(stageLabels).map((status) => ({
    name: stageLabels[status],
    value: stageCounts[status] || 0
  })).filter(item => item.value > 0);

  // Handlers
  const handleQuickLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName || !quickCompany || !quickValue) return;
    
    onAddQuickLead(quickName, quickCompany, parseFloat(quickValue));
    setQuickName('');
    setQuickCompany('');
    setQuickValue('');
    setShowQuickForm(false);
  };

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xl text-right">
          <p className="font-semibold text-slate-800">{payload[0].name}</p>
          <p className="text-sm text-indigo-600 mt-1">
            مبلغ فروش: {formatCurrency(payload[0].value)}
          </p>
          {payload[1] && (
            <p className="text-xs text-slate-500 mt-0.5">
              تعداد لیدها: {toPersianDigits(payload[1].value)} عدد
            </p>
          )}
        </div>
      );
    };
    return null;
  };

  return (
    <div className="space-y-8 animate-fadeIn text-slate-900" id="dashboard-view">
      {/* Top Welcome Title */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-950 font-sans tracking-tight">پیشخوان مدیریت فروش</h2>
          <p className="text-sm text-slate-600 font-bold">خلاصه‌ای از وضعیت مشتریان، اهداف فروش و فعالیت‌های اخیر تیم.</p>
        </div>
        <button
          id="toggle-quick-lead-btn"
          onClick={() => setShowQuickForm(!showQuickForm)}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-black text-sm px-5 py-3 border-2 border-slate-950 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1.5px] hover:translate-y-[1.5px] transition-all cursor-pointer self-start md:self-auto"
        >
          <Plus className="h-5 w-5 stroke-[2.5]" />
          <span>ثبت سرنخ سریع</span>
        </button>
      </div>

      {/* Quick Lead Form Dropdown */}
      {showQuickForm && (
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] animate-slideDown" id="quick-lead-form-container">
          <h3 className="text-lg font-black text-slate-950 mb-4 uppercase tracking-tight">فرم ثبت سرنخ جدید و سریع</h3>
          <form onSubmit={handleQuickLeadSubmit} className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5">نام و نام خانوادگی</label>
              <input
                id="quick-lead-name-input"
                type="text"
                required
                placeholder="مثلا: حمیدرضا علوی"
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                className="w-full rounded-lg border-2 border-slate-950 px-4 py-2.5 text-sm font-bold focus:bg-indigo-50/20 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5">نام شرکت / سازمان</label>
              <input
                id="quick-lead-company-input"
                type="text"
                required
                placeholder="مثلا: فناوران گستر"
                value={quickCompany}
                onChange={(e) => setQuickCompany(e.target.value)}
                className="w-full rounded-lg border-2 border-slate-950 px-4 py-2.5 text-sm font-bold focus:bg-indigo-50/20 focus:outline-hidden"
              />
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs font-black text-slate-700 mb-1.5">ارزش تخمینی معامله (تومان)</label>
                <input
                  id="quick-lead-value-input"
                  type="number"
                  required
                  placeholder="مثلا: ۱۵۰۰۰۰۰۰"
                  value={quickValue}
                  onChange={(e) => setQuickValue(e.target.value)}
                  className="w-full rounded-lg border-2 border-slate-950 px-4 py-2.5 text-sm font-bold focus:bg-indigo-50/20 focus:outline-hidden"
                />
              </div>
              <button
                id="submit-quick-lead-btn"
                type="submit"
                className="rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-black text-sm px-5 py-3 border-2 border-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
              >
                ذخیره
              </button>
            </div>
          </form>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" id="kpi-cards-grid">
        {/* KPI 1: Total Revenue */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all">
          <div className="space-y-1.5">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider">فروش نهایی (موفق)</span>
            <h3 className="text-xl font-black text-slate-950 font-sans tracking-tight">
              {formatCurrency(totalSales)}
            </h3>
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
              <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{toPersianDigits(12)}٪ افزایش نسبت به ماه گذشته</span>
            </div>
          </div>
          <div className="rounded-lg bg-emerald-100 p-3 text-emerald-800 border-2 border-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <DollarSign className="h-5 w-5 stroke-[2.5]" />
          </div>
        </div>

        {/* KPI 2: Pipeline Value */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all">
          <div className="space-y-1.5">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider">ارزش کل پایپلاین</span>
            <h3 className="text-xl font-black text-slate-950 font-sans tracking-tight">
              {formatCurrency(pipelineValue)}
            </h3>
            <div className="flex items-center gap-1 text-[11px] font-bold text-indigo-600">
              <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{toPersianDigits(pipelineDeals.length)} سرنخ و پروپوزال فعال</span>
            </div>
          </div>
          <div className="rounded-lg bg-indigo-100 p-3 text-indigo-800 border-2 border-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Briefcase className="h-5 w-5 stroke-[2.5]" />
          </div>
        </div>

        {/* KPI 3: Active Leads */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all">
          <div className="space-y-1.5">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider">سرنخ‌های اولیه فعال</span>
            <h3 className="text-2xl font-black text-slate-950 tracking-tight">
              {toPersianDigits(activeLeadsCount)} <span className="text-xs font-bold text-slate-500 font-sans">مشتری</span>
            </h3>
            <div className="flex items-center gap-1 text-[11px] font-bold text-cyan-600">
              <Clock className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>نیاز به تخصیص کارشناس</span>
            </div>
          </div>
          <div className="rounded-lg bg-cyan-100 p-3 text-cyan-800 border-2 border-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Users className="h-5 w-5 stroke-[2.5]" />
          </div>
        </div>

        {/* KPI 4: Success Rate */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all">
          <div className="space-y-1.5">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider">نرخ بستن معاملات</span>
            <h3 className="text-2xl font-black text-slate-950 tracking-tight">
              ٪{toPersianDigits(successRate)}
            </h3>
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600">
              <span>از کل معاملات بسته‌شده</span>
            </div>
          </div>
          <div className="rounded-lg bg-amber-100 p-3 text-amber-800 border-2 border-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <TrendingUp className="h-5 w-5 stroke-[2.5]" />
          </div>
        </div>
      </div>

      {/* Charts Panel */}
      <div className="grid gap-6 lg:grid-cols-3" id="charts-panel-grid">
        {/* Sales Trend Chart (2/3 width) */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-black text-slate-950">روند رشد درآمد کل</h3>
              <p className="text-xs text-slate-600 font-bold">نمودار مقایسه‌ای مبالغ قراردادهای موفق طی ماه‌های سال</p>
            </div>
            <span className="rounded-md bg-indigo-50 border-2 border-slate-950 px-3 py-1 text-xs font-black text-indigo-600 font-sans">تیر ۱۴۰۵</span>
          </div>

          <div className="h-72 w-full" id="revenue-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  tickLine={false} 
                  stroke="#1e293b" 
                  style={{ fontSize: '11px', fontWeight: 'bold' }} 
                />
                <YAxis 
                  tickLine={false} 
                  stroke="#1e293b" 
                  style={{ fontSize: '11px', fontWeight: 'bold' }} 
                  tickFormatter={(val) => toPersianDigits(val / 1000000) + 'M'} 
                />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={3.5} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leads Funnel Distribution (1/3 width) */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <h3 className="text-base font-black text-slate-950 mb-1">تفکیک وضعیت خط فروش</h3>
          <p className="text-xs text-slate-600 font-bold mb-6">درصد توزیع لیدها در مراحل گوناگون پایپلاین</p>

          <div className="h-56 w-full flex items-center justify-center" id="pie-chart-container">
            {pieChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#0f172a" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${toPersianDigits(value as number)} لید`, 'تعداد']} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-slate-500 font-bold py-10">اطلاعاتی یافت نشد.</div>
            )}
          </div>

          {/* Custom Legends */}
          <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-black" id="chart-legends">
            {pieChartData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-md border border-slate-950" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-slate-700 truncate">{item.name}:</span>
                <span className="text-slate-950 font-mono mr-auto">{toPersianDigits(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tasks and Recent Activity Double Panel */}
      <div className="grid gap-6 lg:grid-cols-2" id="dashboard-double-panel">
        {/* Active Tasks Panel */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-black text-slate-950">کارهای در دست اقدام</h3>
              <p className="text-xs text-slate-600 font-bold">لیست کارهای پیگیری فوری و با اولویت تیم فروش</p>
            </div>
            <span className="rounded-md bg-amber-100 border-2 border-slate-950 px-2.5 py-1 text-xs font-black text-amber-800">
              {toPersianDigits(tasks.filter(t => !t.completed).length)} کار باقی‌مانده
            </span>
          </div>

          <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1" id="active-tasks-list">
            {tasks.filter(t => !t.completed).slice(0, 4).map((task) => (
              <div key={task.id} className="group flex items-start gap-3 rounded-lg bg-slate-50 hover:bg-indigo-50/40 p-4 border-2 border-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
                <div className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border-2 border-slate-950 bg-white group-hover:bg-indigo-100" />
                <div className="space-y-1 flex-1">
                  <h4 className="text-sm font-black text-slate-950 leading-tight">{task.title}</h4>
                  <p className="text-xs text-slate-600 font-bold line-clamp-1">{task.description}</p>
                  <div className="flex items-center gap-3 pt-1 text-[10px] font-bold">
                    <span className="text-slate-500 font-mono">موعد: {toPersianDigits(task.dueDate)}</span>
                    <span className={`rounded-md border-2 px-2 py-0.5 font-sans font-black ${
                      task.priority === 'high' ? 'bg-red-100 text-red-800 border-red-500' :
                      task.priority === 'medium' ? 'bg-amber-100 text-amber-800 border-amber-500' :
                      'bg-slate-100 text-slate-800 border-slate-400'
                    }`}>
                      {task.priority === 'high' ? 'فوری' : task.priority === 'medium' ? 'متوسط' : 'عادی'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities Timeline */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <div className="mb-5">
            <h3 className="text-base font-black text-slate-950">رویدادها و پیگیری‌های اخیر</h3>
            <p className="text-xs text-slate-600 font-bold">تاریخچه ثبت تماس‌ها، ایمیل‌ها و یادداشت‌های کارشناسان</p>
          </div>

          <div className="relative border-r-3 border-slate-950 mr-2 pr-5 space-y-6 max-h-[300px] overflow-y-auto" id="recent-activities-timeline">
            {interactions.slice(0, 3).map((item) => (
              <div key={item.id} className="relative group">
                {/* Visual marker dot */}
                <span className={`absolute -right-[27.5px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-slate-950 ring-4 ${
                  item.type === 'call' ? 'bg-blue-500 ring-blue-100' :
                  item.type === 'email' ? 'bg-cyan-500 ring-cyan-100' :
                  item.type === 'meeting' ? 'bg-purple-500 ring-purple-100' :
                  'bg-slate-400 ring-slate-100'
                }`} />

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 font-black">
                    {formatPersianDate(item.date)}
                  </span>
                  <h4 className="text-sm font-black text-slate-950">{item.title}</h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-semibold">{item.description}</p>
                  <div className="flex items-center gap-2 pt-1.5 text-[10px] text-slate-600 font-bold">
                    <span className="font-black text-slate-900">{item.agentName}</span>
                    <span>•</span>
                    <span className="rounded-md border border-slate-400 bg-slate-50 px-2 py-0.5 font-bold">
                      {item.type === 'call' ? 'تماس تلفنی' :
                       item.type === 'email' ? 'ایمیل ارسالی' :
                       item.type === 'meeting' ? 'جلسه' : 'یادداشت خصوصی'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
