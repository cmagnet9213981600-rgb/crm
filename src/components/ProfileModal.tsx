/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { UserCRM } from '../types';
import { X, Camera, User, Phone, Mail, FileText, MapPin, Key, Check, Info } from 'lucide-react';
import { toPersianDigits } from '../utils/formatters';

interface ProfileModalProps {
  currentUser: UserCRM;
  onClose: () => void;
  onUpdateProfile: (updatedUser: UserCRM) => void;
}

export default function ProfileModal({ currentUser, onClose, onUpdateProfile }: ProfileModalProps) {
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone);
  const [password, setPassword] = useState(currentUser.password || 'password123');
  const [nationalId, setNationalId] = useState(currentUser.nationalId || '');
  const [address, setAddress] = useState(currentUser.address || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');
  const [dragActive, setDragActive] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('لطفاً فقط فایل تصویری انتخاب کنید.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('حداکثر حجم فایل مجاز ۲ مگابایت است.');
      return;
    }

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('نام و نام خانوادگی الزامی است.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('شماره تماس الزامی است.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('کلمه عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    const updatedUser: UserCRM = {
      ...currentUser,
      name,
      phone,
      password,
      nationalId,
      address,
      bio,
      avatarUrl
    };

    onUpdateProfile(updatedUser);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1500);
  };

  const selectPresetAvatar = (presetIndex: number) => {
    // Generate a beautiful colorful visual placeholder
    const colors = ['indigo', 'emerald', 'amber', 'rose', 'purple', 'teal'];
    const selectedColor = colors[presetIndex % colors.length];
    const initial = currentUser.name.slice(0, 1);
    const canvas = document.createElement('canvas');
    canvas.width = 150;
    canvas.height = 150;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // background
      ctx.fillStyle = selectedColor === 'indigo' ? '#6366f1' :
                      selectedColor === 'emerald' ? '#10b981' :
                      selectedColor === 'amber' ? '#f59e0b' :
                      selectedColor === 'rose' ? '#f43f5e' :
                      selectedColor === 'purple' ? '#a855f7' : '#0d9488';
      ctx.fillRect(0, 0, 150, 150);
      
      // text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initial, 75, 75);
      
      setAvatarUrl(canvas.toDataURL());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans text-right" dir="rtl" id="profile-modal-overlay">
      <div 
        className="w-full max-w-2xl bg-white border-3 border-slate-950 rounded-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-h-[90vh] overflow-y-auto flex flex-col"
        id="profile-modal-container"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b-3 border-slate-950 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-500 stroke-[2.5]" />
            <h3 className="text-base font-black text-slate-950">ویرایش مشخصات و پروفایل شخصی</h3>
          </div>
          <button 
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-950 border border-transparent hover:border-slate-300 transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6 flex-1 overflow-y-auto">
          {errorMsg && (
            <div className="rounded-lg border-2 border-rose-500 bg-rose-50 p-3.5 text-xs font-black text-rose-800" id="profile-error">
              {errorMsg}
            </div>
          )}

          {isSuccess && (
            <div className="rounded-lg border-2 border-emerald-500 bg-emerald-50 p-3.5 text-xs font-black text-emerald-800 flex items-center gap-2" id="profile-success">
              <Check className="h-4 w-4 text-emerald-600 stroke-[3]" />
              <span>مشخصات پروفایل شما با موفقیت بروزرسانی شد!</span>
            </div>
          )}

          {/* Profile Photo Upload Row */}
          <div className="grid md:grid-cols-3 gap-6 items-center pb-6 border-b border-slate-200">
            <div className="text-center md:text-right space-y-2">
              <h4 className="text-sm font-black text-slate-950">تصویر پروفایل</h4>
              <p className="text-[11px] text-slate-500 font-bold leading-relaxed">فایل عکس خود را آپلود کنید یا از پیش‌فرض‌های سیستم استفاده نمایید.</p>
              
              {/* Preset buttons */}
              <div className="flex flex-wrap gap-1.5 justify-center md:justify-start pt-2">
                <span className="text-[9px] text-slate-400 font-bold block w-full">طرح‌های سریع:</span>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => selectPresetAvatar(index)}
                    className="w-6 h-6 rounded border border-slate-400 cursor-pointer hover:scale-105 active:scale-95 transition-all text-[9px] font-bold text-white flex items-center justify-center shadow-[1px_1px_0px_0px_rgba(0,0,0,0.15)]"
                    style={{
                      backgroundColor: index % 6 === 0 ? '#6366f1' :
                                      index % 6 === 1 ? '#10b981' :
                                      index % 6 === 2 ? '#f59e0b' :
                                      index % 6 === 3 ? '#f43f5e' :
                                      index % 6 === 4 ? '#a855f7' : '#0d9488'
                    }}
                  >
                    {currentUser.name.slice(0, 1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-center md:justify-end">
              <div className="relative h-24 w-24 rounded-xl border-2 border-slate-950 bg-slate-50 flex items-center justify-center overflow-hidden shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] group">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="h-full w-full bg-indigo-500 flex items-center justify-center text-white font-black text-2xl uppercase">
                    {currentUser.name.slice(0, 2)}
                  </div>
                )}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white cursor-pointer transition-all gap-1 text-[10px] font-black"
                >
                  <Camera className="h-4 w-4" />
                  <span>تغییر عکس</span>
                </div>
              </div>
            </div>

            {/* Drag and Drop Zone */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-lg border-2 border-dashed p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                dragActive ? 'border-indigo-500 bg-indigo-50/20' : 'border-slate-400 bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <Camera className="h-5 w-5 text-slate-500 mb-1" />
              <span className="text-[11px] font-black text-slate-800">رها کردن تصویر در این کادر</span>
              <span className="text-[10px] text-slate-500 font-bold mt-0.5">یا کلیک برای انتخاب فایل</span>
              <input 
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                <User className="h-4 w-4 text-slate-500" />
                <span>نام و نام خانوادگی</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                <Phone className="h-4 w-4 text-slate-500" />
                <span>تلفن همراه</span>
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden text-left"
              />
            </div>

            {/* Email (Read Only) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5 opacity-80">
                <Mail className="h-4 w-4 text-slate-500" />
                <span>نشانی ایمیل (غیر قابل ویرایش)</span>
              </label>
              <input
                type="email"
                disabled
                value={currentUser.email}
                className="w-full rounded-lg border-2 border-slate-300 bg-slate-100 text-slate-500 px-3.5 py-2.5 text-xs font-bold text-left cursor-not-allowed"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                <Key className="h-4 w-4 text-slate-500" />
                <span>کلمه عبور ورود</span>
              </label>
              <input
                type="text"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden text-left"
              />
            </div>

            {/* National ID */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-slate-500" />
                <span>کد ملی ده رقمی</span>
              </label>
              <input
                type="text"
                placeholder="مثال: ۰۰۱۲۳۴۵۶۷۸"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden text-left"
              />
            </div>

            {/* Role Display */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5 opacity-80">
                <Info className="h-4 w-4 text-slate-500" />
                <span>نقش سازمانی شما</span>
              </label>
              <div className="w-full rounded-lg border-2 border-slate-300 bg-slate-100 text-slate-700 px-3.5 py-2.5 text-xs font-black cursor-not-allowed">
                {currentUser.role === 'owner' ? 'مالک اصلی کل سیستم' :
                 currentUser.role === 'manager' ? 'مدیر ارشد فروش' :
                 currentUser.role === 'sales_supervisor' ? 'سرپرست فروش' :
                 currentUser.role === 'support_supervisor' ? 'سرپرست پشتیبانی' :
                 currentUser.role === 'sales_agent' ? 'کارشناس فروش' : 'کارشناس پشتیبانی'}
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="space-y-1.5">
            <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-500" />
              <span>نشانی محل کار / سکونت</span>
            </label>
            <input
              type="text"
              placeholder="مثال: تهران، خیابان ولیعصر، نرسیده به میدان ونک، پلاک ۱۰"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden"
            />
          </div>

          {/* Bio / Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-slate-500" />
              <span>توضیحات معرفی و بیوگرافی</span>
            </label>
            <textarea
              rows={3}
              placeholder="شرح کوتاهی از سوابق و حوزه تمرکز کاری خود را بنویسید..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-lg border-2 border-slate-950 px-3.5 py-2.5 text-xs font-bold focus:bg-indigo-50/10 focus:outline-hidden"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border-2 border-slate-950 bg-white hover:bg-slate-100 text-slate-950 font-black text-xs px-5 py-2.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="rounded-lg border-2 border-slate-950 bg-indigo-500 hover:bg-indigo-600 text-white font-black text-xs px-6 py-2.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            >
              ذخیره تغییرات پروفایل
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
