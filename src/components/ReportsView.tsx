/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Customer, SalesTarget } from '../types';
import { 
  formatCurrency, 
  toPersianDigits 
} from '../utils/formatters';
import { 
  TrendingUp, 
  Download, 
  Printer, 
  Award, 
  Target, 
  PieChart, 
  BarChart, 
  Users,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadialBarChart,
  RadialBar
} from 'recharts';

interface ReportsViewProps {
  customers: Customer[];
  targets: SalesTarget[];
}

export default function ReportsView({ customers, targets }: ReportsViewProps) {
  // 1. Calculations
  const wonDeals = customers.filter(c => c.status === 'won');
  const totalWonRevenue = wonDeals.reduce((sum, c) => sum + c.dealValue, 0);
  
  const activePipelineDeals = customers.filter(c => ['lead', 'contacted', 'proposal'].includes(c.status));
  const totalPipelineRevenue = activePipelineDeals.reduce((sum, c) => sum + c.dealValue, 0);

  // 2. Sales by Agent Data
  const agentSales = customers.reduce((acc: Record<string, { won: number; pipeline: number }>, curr) => {
    if (!acc[curr.assignedTo]) {
      acc[curr.assignedTo] = { won: 0, pipeline: 0 };
    }
    if (curr.status === 'won') {
      acc[curr.assignedTo].won += curr.dealValue;
    } else if (curr.status !== 'lost') {
      acc[curr.assignedTo].pipeline += curr.dealValue;
    }
    return acc;
  }, {});

  const agentChartData = Object.keys(agentSales).map(agent => ({
    name: agent,
    'فروش موفق': agentSales[agent].won,
    'فرصت‌های فعال': agentSales[agent].pipeline
  }));

  // 3. Targets progress Calculation
  // Let's use the first ongoing target "تیر ۱۴۰۵"
  const currentTarget = targets[1] || { targetAmount: 250000000, currentAmount: totalWonRevenue };
  const targetPercent = Math.min(Math.round((totalWonRevenue / currentTarget.targetAmount) * 100), 100);

  // CSV Exporter helper
  const handleExportCSV = () => {
    // Generate CSV string
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Include BOM for Persian Excel support
    csvContent += "شناسه,نام مشتری,نام شرکت,ایمیل,شماره تماس,وضعیت,ارزش قرارداد (تومان),مسئول پرونده\n";
    
    customers.forEach(c => {
      const row = [
        c.id,
        c.name,
        c.company,
        c.email,
        c.phone,
        c.status,
        c.dealValue,
        c.assignedTo
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `گزارش_جامع_مشتریان_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Printing trigger
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fadeIn text-slate-900" id="reports-view">
      {/* Header action bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-950 font-sans tracking-tight">گزارش‌های فروش و تحلیل عملکرد</h2>
          <p className="text-xs text-slate-600 font-bold mt-0.5">تحلیل مبالغ فروش به تفکیک کارشناسان، رهگیری تارگت‌های ماهیانه و خروجی اکسل.</p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <button
            id="export-csv-btn"
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-lg border-2 border-slate-950 bg-white hover:bg-slate-100 text-slate-950 font-black text-xs px-4 py-2.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600 stroke-[2.5]" />
            <span>خروجی اکسل (CSV)</span>
          </button>
          
          <button
            id="print-report-btn"
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg border-2 border-slate-950 bg-indigo-500 hover:bg-indigo-600 text-white font-black text-xs px-4 py-2.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4 stroke-[2.5]" />
            <span>چاپ گزارش چشمی</span>
          </button>
        </div>
      </div>

      {/* Grid: Goals & Status breakdown */}
      <div className="grid gap-6 md:grid-cols-3" id="reports-goals-grid">
        {/* Sales Target Progress Card */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] md:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b-2 border-slate-950">
            <div className="flex items-center gap-2">
              <Target className="h-5.5 w-5.5 text-indigo-500 stroke-[2.5]" />
              <h3 className="text-sm font-black text-slate-950">وضعیت تحقق هدف فروش (تیر ۱۴۰۵)</h3>
            </div>
            <span className="rounded-md bg-indigo-100 border-2 border-slate-950 px-2.5 py-1 text-[10px] font-black text-slate-950 font-mono">
              هدف: {formatCurrency(currentTarget.targetAmount)}
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-black text-slate-800">
              <span>فروش موفق محقق شده:</span>
              <span className="text-slate-950 text-sm">{formatCurrency(totalWonRevenue)}</span>
            </div>
            
            {/* Real Progress Bar */}
            <div className="relative h-6 w-full rounded-md bg-slate-100 overflow-hidden border-2 border-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <div 
                className="h-full bg-indigo-500 rounded-r-sm transition-all duration-500 flex items-center justify-end pl-2"
                style={{ width: `${targetPercent}%` }}
              >
                <span className="text-[10px] font-black text-white font-mono">
                  ٪{toPersianDigits(targetPercent)}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 text-[10px] text-slate-600 font-bold">
              <span>مانده تا هدف: {formatCurrency(Math.max(0, currentTarget.targetAmount - totalWonRevenue))}</span>
              <span>شامل {toPersianDigits(wonDeals.length)} معامله موفق</span>
            </div>
          </div>
        </div>

        {/* Sales Funnel conversion Summary */}
        <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-slate-950">
            <Award className="h-5.5 w-5.5 text-amber-500 stroke-[2.5]" />
            <h3 className="text-sm font-black text-slate-950">میانگین ارزش قراردادها</h3>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] text-slate-500 font-black block">متوسط ارزش معاملات برنده شده:</span>
              <span className="text-xl font-black text-emerald-600 font-sans mt-0.5 block">
                {wonDeals.length > 0 
                  ? formatCurrency(Math.round(totalWonRevenue / wonDeals.length)) 
                  : toPersianDigits(0)
                }
              </span>
            </div>

            <div className="border-t-2 border-slate-950 pt-3">
              <span className="text-[10px] text-slate-500 font-black block">متوسط ارزش کل فرصت‌های فعال:</span>
              <span className="text-base font-black text-slate-800 mt-0.5 block font-sans">
                {activePipelineDeals.length > 0 
                  ? formatCurrency(Math.round(totalPipelineRevenue / activePipelineDeals.length)) 
                  : toPersianDigits(0)
                }
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Chart: Sales performance by Agent */}
      <div className="rounded-xl border-3 border-slate-950 bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" id="agent-performance-chart-container">
        <div className="mb-6 pb-2 border-b-2 border-slate-950">
          <h3 className="text-base font-black text-slate-950">تفکیک فروش و لیدها بر اساس کارشناس فروش</h3>
          <p className="text-xs text-slate-600 font-bold mt-0.5">مقایسه ارزش قراردادهای موفق شده در مقابل فرصت‌های مالی فعال تحت اختیار هر کارشناس.</p>
        </div>

        <div className="h-80 w-full font-bold">
          {agentChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart
                data={agentChartData}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  tickLine={true} 
                  stroke="#0f172a" 
                  style={{ fontSize: '11px', fontWeight: '900' }} 
                />
                <YAxis 
                  tickLine={true} 
                  stroke="#0f172a" 
                  style={{ fontSize: '11px', fontWeight: '900' }} 
                  tickFormatter={(val) => toPersianDigits(val / 1000000) + 'M'} 
                />
                <Tooltip 
                  formatter={(value) => [formatCurrency(value as number), 'مبلغ']}
                  contentStyle={{ textAlign: 'right', direction: 'rtl', borderRadius: '8px', border: '2px solid #000', fontWeight: 'bold' }} 
                />
                <Legend iconType="rect" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                <Bar dataKey="فروش موفق" fill="#10b981" stroke="#000" strokeWidth={2} radius={[2, 2, 0, 0]} />
                <Bar dataKey="فرصت‌های فعال" fill="#6366f1" stroke="#000" strokeWidth={2} radius={[2, 2, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-xs text-slate-500 font-black py-10">اطلاعات کاربری ثبت نشده است.</div>
          )}
        </div>
      </div>

    </div>
  );
}
