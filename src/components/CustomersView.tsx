/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Customer, CustomerStatus, Interaction, CRMTask } from '../types';
import { 
  formatCurrency, 
  toPersianDigits, 
  formatPersianDate 
} from '../utils/formatters';
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  Mail, 
  Phone, 
  Building, 
  Tag, 
  Calendar,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  ExternalLink,
  Kanban,
  Table,
  CheckSquare,
  Clock
} from 'lucide-react';

interface CustomersViewProps {
  customers: Customer[];
  interactions: Interaction[];
  tasks: CRMTask[];
  onAddCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  onUpdateCustomer: (customer: Customer) => void;
  onDeleteCustomer: (id: string) => void;
  onAddInteraction: (customerId: string, type: 'call' | 'email' | 'meeting' | 'note', title: string, description: string) => void;
  onAddTask: (customerId: string, title: string, priority: 'high' | 'medium' | 'low', dueDate: string) => void;
}

export default function CustomersView({ 
  customers, 
  interactions, 
  tasks,
  onAddCustomer, 
  onUpdateCustomer, 
  onDeleteCustomer,
  onAddInteraction,
  onAddTask
}: CustomersViewProps) {
  // Navigation & layout state
  const [viewMode, setViewMode] = useState<'table' | 'pipeline'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Selection details
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Active Form State
  const [formName, setFormName] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formStatus, setFormStatus] = useState<CustomerStatus>('lead');
  const [formValue, setFormValue] = useState('');
  const [formAssigned, setFormAssigned] = useState('سارا کریمی');
  const [formTags, setFormTags] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Interaction logs state
  const [logType, setLogType] = useState<'call' | 'email' | 'meeting' | 'note'>('call');
  const [logTitle, setLogTitle] = useState('');
  const [logDesc, setLogDesc] = useState('');

  // Task creation state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Filter/Search Logic
  const filteredCustomers = customers.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone && c.phone.includes(searchTerm)) ||
      (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Open Add modal helper
  const openAddModal = () => {
    setFormName('');
    setFormCompany('');
    setFormEmail('');
    setFormPhone('');
    setFormStatus('lead');
    setFormValue('');
    setFormAssigned('سارا کریمی');
    setFormTags('');
    setFormNotes('');
    setIsAddModalOpen(true);
  };

  // Open Edit modal helper
  const openEditModal = (c: Customer, e: React.MouseEvent) => {
    e.stopPropagation(); // Stop opening customer details card
    setEditingId(c.id);
    setFormName(c.name);
    setFormCompany(c.company);
    setFormEmail(c.email);
    setFormPhone(c.phone);
    setFormStatus(c.status);
    setFormValue(String(c.dealValue));
    setFormAssigned(c.assignedTo);
    setFormTags(c.tags.join('، '));
    setFormNotes(c.notes || '');
    setIsEditModalOpen(true);
  };

  // Handle forms submit
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArr = formTags ? formTags.split(/[،,]+/).map(t => t.trim()).filter(Boolean) : [];
    
    onAddCustomer({
      name: formName,
      company: formCompany,
      email: formEmail,
      phone: formPhone,
      status: formStatus,
      dealValue: parseFloat(formValue) || 0,
      assignedTo: formAssigned,
      tags: tagsArr,
      notes: formNotes
    });
    
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    
    const tagsArr = formTags ? formTags.split(/[،,]+/).map(t => t.trim()).filter(Boolean) : [];
    const orig = customers.find(c => c.id === editingId);
    if (!orig) return;

    onUpdateCustomer({
      ...orig,
      name: formName,
      company: formCompany,
      email: formEmail,
      phone: formPhone,
      status: formStatus,
      dealValue: parseFloat(formValue) || 0,
      assignedTo: formAssigned,
      tags: tagsArr,
      notes: formNotes
    });
    
    setIsEditModalOpen(false);
    
    // Update active selected detail view if needed
    if (selectedCustomer && selectedCustomer.id === editingId) {
      setSelectedCustomer({
        ...selectedCustomer,
        name: formName,
        company: formCompany,
        email: formEmail,
        phone: formPhone,
        status: formStatus,
        dealValue: parseFloat(formValue) || 0,
        assignedTo: formAssigned,
        tags: tagsArr,
        notes: formNotes
      });
    }
  };

  // Status transitions helper
  const handleMoveStatus = (c: Customer, newStatus: CustomerStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateCustomer({
      ...c,
      status: newStatus
    });
  };

  // Add Interaction Log
  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !logTitle || !logDesc) return;
    
    onAddInteraction(selectedCustomer.id, logType, logTitle, logDesc);
    setLogTitle('');
    setLogDesc('');
  };

  // Add CRM Task
  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !taskTitle || !taskDueDate) return;
    
    onAddTask(selectedCustomer.id, taskTitle, taskPriority, taskDueDate);
    setTaskTitle('');
    setTaskDueDate('');
  };

  const pipelineColumns: { id: CustomerStatus; name: string; colorClass: string; bgHeader: string }[] = [
    { id: 'lead', name: 'سرنخ اولیه', colorClass: 'text-blue-700 bg-blue-100 border-blue-200', bgHeader: 'border-t-4 border-t-blue-500 bg-blue-50/50' },
    { id: 'contacted', name: 'مذاکره و تماس', colorClass: 'text-cyan-700 bg-cyan-100 border-cyan-200', bgHeader: 'border-t-4 border-t-cyan-500 bg-cyan-50/50' },
    { id: 'proposal', name: 'پروپوزال / پیش‌نویس', colorClass: 'text-amber-700 bg-amber-100 border-amber-200', bgHeader: 'border-t-4 border-t-amber-500 bg-amber-50/50' },
    { id: 'won', name: 'موفق (قرارداد)', colorClass: 'text-emerald-700 bg-emerald-100 border-emerald-200', bgHeader: 'border-t-4 border-t-emerald-500 bg-emerald-50/50' },
    { id: 'lost', name: 'ناموفق', colorClass: 'text-rose-700 bg-rose-100 border-rose-200', bgHeader: 'border-t-4 border-t-rose-500 bg-rose-50/50' },
  ];

  const statusLabelMap: Record<CustomerStatus, string> = {
    lead: 'سرنخ اولیه',
    contacted: 'تماس اولیه',
    proposal: 'پروپوزال',
    won: 'قرارداد نهایی',
    lost: 'ناموفق'
  };

  return (
    <div className="space-y-6 animate-fadeIn text-slate-900" id="customers-section">
      {/* Upper header action bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-950 font-sans tracking-tight">مدیریت مشتریان و خط فروش</h2>
          <p className="text-xs text-slate-600 font-bold mt-0.5">کارتابل سازمان‌یافته، پیگیری تعاملات و حرکت به سوی بستن قراردادها.</p>
        </div>
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Toggle View Mode */}
          <div className="flex rounded-lg bg-white p-1 border-2 border-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" id="view-mode-toggle">
            <button
              id="view-mode-table-btn"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-black transition-all cursor-pointer ${
                viewMode === 'table' ? 'bg-indigo-500 text-white border border-slate-950' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table className="h-4 w-4 stroke-[2.5]" />
              <span>جدول جامع</span>
            </button>
            <button
              id="view-mode-pipeline-btn"
              onClick={() => setViewMode('pipeline')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-black transition-all cursor-pointer ${
                viewMode === 'pipeline' ? 'bg-indigo-500 text-white border border-slate-950' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="h-4 w-4 stroke-[2.5]" />
              <span>پایپلاین فروش</span>
            </button>
          </div>

          <button
            id="open-add-customer-modal-btn"
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-black text-xs px-4 py-2.5 border-2 border-slate-950 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>مشتری جدید</span>
          </button>
        </div>
      </div>

      {/* Customer search & Filter section */}
      <div className="rounded-xl border-3 border-slate-950 bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row gap-4 items-center justify-between" id="customer-filter-bar">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-800 stroke-[2.5]" />
          <input
            id="customer-search-input"
            type="text"
            placeholder="جستجو بر اساس نام، شرکت، تلفن یا ایمیل..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border-2 border-slate-950 py-2.5 pl-4 pr-10 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden"
          />
        </div>

        <div className="flex w-full md:w-auto items-center gap-3">
          <Filter className="h-4 w-4 text-slate-800 shrink-0 stroke-[2.5]" />
          <select
            id="customer-status-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-48 rounded-lg border-2 border-slate-950 py-2.5 px-3 text-xs bg-white font-bold focus:outline-hidden"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="lead">سرنخ اولیه</option>
            <option value="contacted">مذاکره و تماس</option>
            <option value="proposal">پروپوزال</option>
            <option value="won">قرارداد نهایی (موفق)</option>
            <option value="lost">ناموفق</option>
          </select>

          <span className="text-xs text-slate-900 shrink-0 font-black font-mono bg-slate-100 border-2 border-slate-950 rounded-md px-2.5 py-1">
            {toPersianDigits(filteredCustomers.length)} مورد یافت شد
          </span>
        </div>
      </div>

      {/* VIEW 1: Table Comprehensive Mode */}
      {viewMode === 'table' && (
        <div className="overflow-hidden rounded-xl border-3 border-slate-950 bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" id="customer-table-container">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 border-b-3 border-slate-950 text-slate-950 font-black uppercase">
                <tr>
                  <th className="px-6 py-4.5 border-l-2 border-slate-950">نام مشتری</th>
                  <th className="px-6 py-4.5 border-l-2 border-slate-950">شرکت و سمت</th>
                  <th className="px-6 py-4.5 text-left border-l-2 border-slate-950">ارزش فرضی قرارداد</th>
                  <th className="px-6 py-4.5 text-center border-l-2 border-slate-950">وضعیت خط فروش</th>
                  <th className="px-6 py-4.5 border-l-2 border-slate-950">مسئول پرونده</th>
                  <th className="px-6 py-4.5 text-center border-l-2 border-slate-950">تاریخ عضویت</th>
                  <th className="px-6 py-4.5 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-950 font-semibold" id="customer-table-body">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((cust) => (
                    <tr 
                      key={cust.id} 
                      id={`customer-row-${cust.id}`}
                      onClick={() => setSelectedCustomer(cust)}
                      className="hover:bg-indigo-50/50 transition-colors cursor-pointer group"
                    >
                      <td className="px-6 py-4.5 border-l-2 border-slate-950">
                        <div className="font-black text-slate-950 group-hover:text-indigo-600 transition-colors text-sm">
                          {cust.name}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono font-black mt-0.5">{cust.phone || 'بدون شماره'}</div>
                      </td>
                      <td className="px-6 py-4.5 border-l-2 border-slate-950">
                        <div className="font-black text-slate-800">{cust.company}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 font-bold truncate max-w-[150px]">{cust.email}</div>
                      </td>
                      <td className="px-6 py-4.5 text-left font-black text-slate-950 font-sans border-l-2 border-slate-950 text-sm">
                        {formatCurrency(cust.dealValue)}
                      </td>
                      <td className="px-6 py-4.5 text-center border-l-2 border-slate-950">
                        <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-black border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] ${
                          cust.status === 'lead' ? 'text-blue-800 bg-blue-100' :
                          cust.status === 'contacted' ? 'text-cyan-800 bg-cyan-100' :
                          cust.status === 'proposal' ? 'text-amber-800 bg-amber-100' :
                          cust.status === 'won' ? 'text-emerald-800 bg-emerald-100' :
                          'text-rose-800 bg-rose-100'
                        }`}>
                          {statusLabelMap[cust.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 border-l-2 border-slate-950">
                        <div className="flex items-center gap-1.5">
                          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-200 text-[10px] text-slate-900 border border-slate-950 font-black">
                            {cust.assignedTo.substring(0, 1)}
                          </div>
                          <span className="text-slate-900 font-bold">{cust.assignedTo}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4.5 text-center text-slate-800 font-mono font-black border-l-2 border-slate-950">
                        {toPersianDigits(cust.createdAt)}
                      </td>
                      <td className="px-6 py-4.5 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            id={`edit-customer-btn-${cust.id}`}
                            onClick={(e) => openEditModal(cust, e)}
                            className="rounded-md border-2 border-slate-950 bg-white p-1.5 text-slate-800 hover:bg-slate-100 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                            title="ویرایش مشتری"
                          >
                            <Edit3 className="h-4 w-4 stroke-[2.5]" />
                          </button>
                          <button
                            id={`delete-customer-btn-${cust.id}`}
                            onClick={() => onDeleteCustomer(cust.id)}
                            className="rounded-md border-2 border-slate-950 bg-white p-1.5 text-rose-600 hover:bg-rose-50 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                            title="حذف اطلاعات"
                          >
                            <Trash2 className="h-4 w-4 stroke-[2.5]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500 font-black text-xs">
                      هیچ مشتری با مشخصات خواسته شده یافت نشد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: Pipeline Kanban Mode */}
      {viewMode === 'pipeline' && (
        <div className="grid gap-4 overflow-x-auto pb-4 md:grid-cols-5 min-w-[1000px] md:min-w-0" id="kanban-pipeline-grid">
          {pipelineColumns.map((col) => {
            const colCustomers = filteredCustomers.filter(c => c.status === col.id);
            const totalColValue = colCustomers.reduce((sum, c) => sum + c.dealValue, 0);

            return (
              <div 
                key={col.id} 
                id={`kanban-column-${col.id}`}
                className={`rounded-xl border-3 border-slate-950 bg-white p-4 flex flex-col min-h-[500px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}
              >
                {/* Column Title Header */}
                <div className="flex items-center justify-between mb-3 border-b-2 border-slate-950 pb-2">
                  <h3 className="text-xs font-black text-slate-950 flex items-center gap-1.5">
                    {col.name}
                    <span className="rounded-md bg-slate-100 border border-slate-950 px-2 py-0.5 text-[10px] text-slate-950 font-mono font-black">
                      {toPersianDigits(colCustomers.length)}
                    </span>
                  </h3>
                </div>

                {/* Column Summary Cost */}
                <div className="text-[11px] font-black text-slate-700 mb-4 pb-2 flex items-center justify-between">
                  <span>مجموع ارزش:</span>
                  <span className="font-mono text-slate-950 font-black">{formatCurrency(totalColValue)}</span>
                </div>

                {/* Cards stack */}
                <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[480px] pr-1" id={`kanban-cards-stack-${col.id}`}>
                  {colCustomers.map((cust) => (
                    <div
                      key={cust.id}
                      id={`kanban-card-${cust.id}`}
                      onClick={() => setSelectedCustomer(cust)}
                      className="rounded-lg border-2 border-slate-950 bg-white p-3.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1.5px] hover:translate-y-[1.5px] transition-all cursor-pointer group flex flex-col gap-2 relative"
                    >
                      {/* Name / Options */}
                      <div className="flex items-start justify-between">
                        <h4 className="font-black text-slate-950 group-hover:text-indigo-600 text-xs transition-colors">
                          {cust.name}
                        </h4>
                        <button 
                          onClick={(e) => openEditModal(cust, e)}
                          className="rounded-md border border-slate-900 p-1 hover:bg-slate-100 text-slate-800"
                        >
                          <Edit3 className="h-3 w-3 stroke-[2.5]" />
                        </button>
                      </div>

                      <div className="text-[10px] text-slate-600 font-black">{cust.company}</div>

                      {/* Deal value in toman */}
                      <div className="text-xs font-black text-slate-950 font-sans mt-1">
                        {formatCurrency(cust.dealValue)}
                      </div>

                      {/* Tag badge */}
                      {cust.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {cust.tags.slice(0, 2).map((tag, i) => (
                            <span key={i} className="rounded-md border border-slate-400 bg-slate-50 px-1.5 py-0.5 text-[9px] font-bold text-slate-700">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Kanban actions/transitions */}
                      <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 mt-2.5" onClick={(e) => e.stopPropagation()}>
                        <span className="text-[9px] text-slate-500 font-bold">
                          مسئول: {cust.assignedTo}
                        </span>
                        
                        {/* Status Movement helper buttons */}
                        <div className="flex items-center gap-1.5">
                          {col.id !== 'lead' && (
                            <button
                              id={`move-left-${cust.id}`}
                              onClick={(e) => {
                                const idx = pipelineColumns.findIndex(col => col.id === cust.status);
                                if (idx > 0) handleMoveStatus(cust, pipelineColumns[idx - 1].id, e);
                              }}
                              className="rounded-md border border-slate-950 p-1 bg-white hover:bg-slate-100 text-slate-900 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
                              title="انتقال به مرحله قبل"
                            >
                              <ChevronRight className="h-3 w-3 stroke-[2.5]" />
                            </button>
                          )}
                          {col.id !== 'lost' && col.id !== 'won' && (
                            <button
                              id={`move-right-${cust.id}`}
                              onClick={(e) => {
                                const idx = pipelineColumns.findIndex(col => col.id === cust.status);
                                if (idx < pipelineColumns.length - 1) handleMoveStatus(cust, pipelineColumns[idx + 1].id, e);
                              }}
                              className="rounded-md border border-slate-950 p-1 bg-white hover:bg-indigo-50 text-indigo-600 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-none transition-all"
                              title="انتقال به مرحله بعد"
                            >
                              <ChevronLeft className="h-3 w-3 stroke-[2.5]" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {colCustomers.length === 0 && (
                    <div className="border-2 border-dashed border-slate-400 rounded-lg p-8 text-center text-xs font-black text-slate-500 bg-slate-50/50">
                      خالی است.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customer Full Detail Slide-Over Overlay */}
      {selectedCustomer && (
        <div 
          id="customer-details-overlay"
          className="fixed inset-0 z-50 overflow-hidden"
          onClick={() => setSelectedCustomer(null)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs transition-opacity" />

          <div className="fixed inset-y-0 left-0 max-w-full flex pl-0 md:pl-10">
            <div 
              className="w-screen max-w-xl bg-white flex flex-col h-full shadow-2xl relative animate-slideLeft"
              onClick={(e) => e.stopPropagation()} // Prevent overlay close when clicking inner content
            >
              {/* Detail Header */}
              <div className="px-6 py-5 bg-slate-50 border-b border-slate-150 flex items-center justify-between">
                <div>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    selectedCustomer.status === 'won' ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700'
                  }`}>
                    {statusLabelMap[selectedCustomer.status]}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{selectedCustomer.name}</h3>
                </div>
                <button
                  id="close-customer-details-btn"
                  onClick={() => setSelectedCustomer(null)}
                  className="rounded-xl border border-slate-200 bg-white p-2 text-slate-400 hover:text-slate-700 shadow-xs cursor-pointer"
                >
                  بستن صفحه
                </button>
              </div>

              {/* Detail Body Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Core Customer Info Panel */}
                <div className="rounded-2xl border border-slate-100 p-4 space-y-3.5 bg-slate-50/40">
                  <div className="flex items-center gap-3">
                    <Building className="h-4.5 w-4.5 text-slate-400" />
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">شرکت / مجموعه:</span>
                      <span className="text-xs font-bold text-slate-800">{selectedCustomer.company}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Phone className="h-4.5 w-4.5 text-slate-400" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">شماره تماس:</span>
                        <span className="text-xs font-bold text-slate-800 font-mono">{toPersianDigits(selectedCustomer.phone)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Mail className="h-4.5 w-4.5 text-slate-400" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">ایمیل:</span>
                        <span className="text-xs font-bold text-slate-800 break-all">{selectedCustomer.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">ارزش تخمینی معامله:</span>
                      <span className="text-xs font-bold text-indigo-600 font-sans">{formatCurrency(selectedCustomer.dealValue)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">کارشناس تخصیص یافته:</span>
                      <span className="text-xs font-bold text-slate-700">{selectedCustomer.assignedTo}</span>
                    </div>
                  </div>

                  {selectedCustomer.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {selectedCustomer.tags.map((tag, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          <Tag className="h-3 w-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {selectedCustomer.notes && (
                    <div className="border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <span className="font-bold text-slate-800 block mb-1">یادداشت کلی:</span>
                      <p className="leading-relaxed bg-white border border-slate-100 p-2.5 rounded-lg">{selectedCustomer.notes}</p>
                    </div>
                  )}
                </div>

                {/* Sub Panel 1: Activity Tracker Timeline */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4 text-indigo-500" />
                    <span>تاریخچه مکاتبات و پیگیری‌ها</span>
                  </h4>

                  <div className="border-r-2 border-slate-100 mr-2 pr-4 space-y-4 max-h-[220px] overflow-y-auto" id="interaction-history-timeline">
                    {interactions.filter(int => int.customerId === selectedCustomer.id).length > 0 ? (
                      interactions.filter(int => int.customerId === selectedCustomer.id).map((item) => (
                        <div key={item.id} className="relative">
                          <span className={`absolute -right-[23px] top-1.5 h-2 w-2 rounded-full ring-4 ring-white ${
                            item.type === 'call' ? 'bg-blue-500' :
                            item.type === 'email' ? 'bg-cyan-500' :
                            item.type === 'meeting' ? 'bg-purple-500' :
                            'bg-slate-400'
                          }`} />
                          <div className="text-[9px] text-slate-400 font-mono mb-0.5">{formatPersianDate(item.date)}</div>
                          <h5 className="text-xs font-bold text-slate-800">{item.title}</h5>
                          <p className="text-xs text-slate-500 mt-1">{item.description}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-xs text-slate-400 py-6">پیگیری ثبت نشده است. از فرم زیر اضافه کنید!</div>
                    )}
                  </div>

                  {/* Form to log a new Interaction */}
                  <form onSubmit={handleAddLogSubmit} className="mt-4 rounded-xl border border-slate-150 p-4 space-y-3" id="add-interaction-log-form">
                    <h5 className="text-xs font-bold text-slate-800">ثبت پیگیری و تماس جدید</h5>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1 font-semibold">نوع تماس</label>
                        <select
                          id="new-interaction-type-select"
                          value={logType}
                          onChange={(e) => setLogType(e.target.value as any)}
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-hidden focus:border-indigo-500"
                        >
                          <option value="call">تماس تلفنی</option>
                          <option value="email">ایمیل ارسالی</option>
                          <option value="meeting">جلسه حضوری/مجازی</option>
                          <option value="note">یادداشت خصوصی</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1 font-semibold">عنوان کوتاه</label>
                        <input
                          id="new-interaction-title-input"
                          type="text"
                          required
                          placeholder="مثلا: پیگیری تخفیف خرید"
                          value={logTitle}
                          onChange={(e) => setLogTitle(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-hidden"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 mb-1 font-semibold">توضیحات و شرح گفتگو</label>
                      <textarea
                        id="new-interaction-desc-textarea"
                        required
                        rows={2}
                        placeholder="خلاصه‌ای از مکالمه و توافقات انجام شده را بنویسید..."
                        value={logDesc}
                        onChange={(e) => setLogDesc(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-hidden"
                      />
                    </div>
                    <button
                      id="save-new-interaction-btn"
                      type="submit"
                      className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs py-2 transition-colors cursor-pointer"
                    >
                      ثبت در پرونده مشتری
                    </button>
                  </form>
                </div>

                {/* Sub Panel 2: Customer Tasks */}
                <div className="border-t border-slate-100 pt-5">
                  <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                    <CheckSquare className="h-4 w-4 text-emerald-500" />
                    <span>کارهای محول شده روی این مشتری</span>
                  </h4>

                  <div className="space-y-2 max-h-[200px] overflow-y-auto" id="customer-linked-tasks">
                    {tasks.filter(t => t.customerId === selectedCustomer.id).length > 0 ? (
                      tasks.filter(t => t.customerId === selectedCustomer.id).map((task) => (
                        <div key={task.id} className="flex items-center gap-3 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                          <span className={`h-2.5 w-2.5 rounded-full ${
                            task.completed ? 'bg-emerald-500' : 'bg-amber-400'
                          }`} />
                          <div className="flex-1">
                            <span className={`text-xs font-bold block ${task.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                              {task.title}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">
                              موعد: {toPersianDigits(task.dueDate)}
                            </span>
                          </div>
                          <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                            task.priority === 'high' ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {task.priority === 'high' ? 'فوری' : 'عادی'}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-xs text-slate-400 py-4">کاری تعریف نشده است.</div>
                    )}
                  </div>

                  {/* Quick Form to Assign New Task to Customer */}
                  <form onSubmit={handleAddTaskSubmit} className="mt-3 grid grid-cols-3 gap-2 border border-slate-150 p-3 rounded-xl bg-slate-50/50" id="add-linked-task-form">
                    <div className="col-span-3">
                      <label className="block text-[9px] text-slate-500 mb-0.5">تعریف وظیفه جدید پیگیری</label>
                      <input
                        id="new-task-title-input"
                        type="text"
                        required
                        placeholder="پیگیری پروپوزال، دمو و..."
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs bg-white focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5">اولویت</label>
                      <select
                        id="new-task-priority-select"
                        value={taskPriority}
                        onChange={(e) => setTaskPriority(e.target.value as any)}
                        className="w-full rounded-lg border border-slate-200 px-1 py-1 text-[10px] bg-white focus:outline-hidden"
                      >
                        <option value="high">فوری</option>
                        <option value="medium">متوسط</option>
                        <option value="low">کم</option>
                      </select>
                    </div>
                    <div className="col-span-2 flex items-end gap-1.5">
                      <div className="flex-1">
                        <label className="block text-[9px] text-slate-500 mb-0.5">موعد اقدام (مثال: ۲۹-۰۶-۲۰۲۶)</label>
                        <input
                          id="new-task-duedate-input"
                          type="text"
                          required
                          placeholder="YYYY-MM-DD"
                          value={taskDueDate}
                          onChange={(e) => setTaskDueDate(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 px-1 py-1 text-[10px] bg-white focus:outline-hidden"
                        />
                      </div>
                      <button
                        id="save-new-task-btn"
                        type="submit"
                        className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[10px] px-2.5 py-1.5 cursor-pointer shrink-0"
                      >
                        ثبت کار
                      </button>
                    </div>
                  </form>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: Add Customer Form */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" id="add-customer-modal">
          <div className="w-full max-w-xl bg-white rounded-2xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">ثبت اطلاعات مشتری جدید</h3>
            
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">نام کامل مشتری</label>
                  <input
                    id="add-customer-name"
                    type="text"
                    required
                    placeholder="مثلا: سهراب سعیدی"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">نام شرکت / مجموعه</label>
                  <input
                    id="add-customer-company"
                    type="text"
                    required
                    placeholder="مثلا: شرکت پتروپارس"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">آدرس ایمیل</label>
                  <input
                    id="add-customer-email"
                    type="email"
                    placeholder="example@domain.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-left"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">تلفن همراه / ثابت</label>
                  <input
                    id="add-customer-phone"
                    type="text"
                    placeholder="۰۹۱۲XXXXXXX"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">ارزش مادی قرارداد (تومان)</label>
                  <input
                    id="add-customer-value"
                    type="number"
                    placeholder="مثال: ۵۰۰۰۰۰۰۰"
                    value={formValue}
                    onChange={(e) => setFormValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">وضعیت اولیه</label>
                  <select
                    id="add-customer-status"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as CustomerStatus)}
                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs focus:border-indigo-500 bg-white focus:outline-hidden"
                  >
                    <option value="lead">سرنخ اولیه</option>
                    <option value="contacted">تماس اولیه</option>
                    <option value="proposal">پروپوزال</option>
                    <option value="won">قرارداد موفق</option>
                    <option value="lost">ناموفق</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">برچسب‌ها (با کاما جدا کنید)</label>
                  <input
                    id="add-customer-tags"
                    type="text"
                    placeholder="فن‌آوری، فوری، مهم"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">مسئول پرونده در شرکت</label>
                  <select
                    id="add-customer-assigned"
                    value={formAssigned}
                    onChange={(e) => setFormAssigned(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 bg-white focus:outline-hidden"
                  >
                    <option value="سارا کریمی">سارا کریمی</option>
                    <option value="امیر محمدی">امیر محمدی</option>
                    <option value="نیما یوسفی">نیما یوسفی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">یادداشت کلی و اطلاعات تکمیلی</label>
                <textarea
                  id="add-customer-notes"
                  rows={2}
                  placeholder="نکات مهم و خلاصه نیازهای کارفرما..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  id="close-add-customer-modal"
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs px-4 py-2 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  id="submit-add-customer-btn"
                  type="submit"
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2 transition-colors cursor-pointer"
                >
                  ثبت نهایی مشتری
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Edit Customer Form */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" id="edit-customer-modal">
          <div className="w-full max-w-xl bg-white rounded-2xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">ویرایش پرونده مشتری</h3>
            
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">نام کامل مشتری</label>
                  <input
                    id="edit-customer-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">نام شرکت / مجموعه</label>
                  <input
                    id="edit-customer-company"
                    type="text"
                    required
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">آدرس ایمیل</label>
                  <input
                    id="edit-customer-email"
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-left"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">تلفن همراه / ثابت</label>
                  <input
                    id="edit-customer-phone"
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">ارزش مادی قرارداد (تومان)</label>
                  <input
                    id="edit-customer-value"
                    type="number"
                    value={formValue}
                    onChange={(e) => setFormValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">وضعیت خط فروش</label>
                  <select
                    id="edit-customer-status"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as CustomerStatus)}
                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs focus:border-indigo-500 bg-white focus:outline-hidden"
                  >
                    <option value="lead">سرنخ اولیه</option>
                    <option value="contacted">تماس اولیه</option>
                    <option value="proposal">پروپوزال</option>
                    <option value="won">قرارداد موفق</option>
                    <option value="lost">ناموفق</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">برچسب‌ها (با کاما جدا کنید)</label>
                  <input
                    id="edit-customer-tags"
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">مسئول پرونده در شرکت</label>
                  <select
                    id="edit-customer-assigned"
                    value={formAssigned}
                    onChange={(e) => setFormAssigned(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 bg-white focus:outline-hidden"
                  >
                    <option value="سارا کریمی">سارا کریمی</option>
                    <option value="امیر محمدی">امیر محمدی</option>
                    <option value="نیما یوسفی">نیما یوسفی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">یادداشت کلی و اطلاعات تکمیلی</label>
                <textarea
                  id="edit-customer-notes"
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  id="close-edit-customer-modal"
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs px-4 py-2 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  id="submit-edit-customer-btn"
                  type="submit"
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2 transition-colors cursor-pointer"
                >
                  ثبت تغییرات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
