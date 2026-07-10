import React, { useState } from 'react';
import { Company } from '../types';
import { Users, Plus, Edit, Trash2, Check, Search, MapPin, Phone, Mail, FileText, X } from 'lucide-react';

interface CompaniesViewProps {
  companies: Company[];
  onSaveCompany: (company: Company) => void;
  onDeleteCompany: (id: string) => void;
}

const EMOJI_AVATARS = ['👗', '💻', '🌿', '📚', '🧸', '📦', '🎁', '👟', '🍕', '🧴', '🛠️', '💎'];

export default function CompaniesView({ companies, onSaveCompany, onDeleteCompany }: CompaniesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [logoUrl, setLogoUrl] = useState('👗');
  const [notes, setNotes] = useState('');

  // Search filter
  const filteredCompanies = companies.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone.includes(searchQuery)
  );

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setAddress('');
    setLogoUrl('👗');
    setNotes('');
    setIsEditing(false);
  };

  const handleEdit = (c: Company) => {
    setEditingId(c.id);
    setName(c.name);
    setContactPerson(c.contactPerson);
    setPhone(c.phone);
    setEmail(c.email);
    setAddress(c.address);
    setLogoUrl(c.logoUrl || '👗');
    setNotes(c.notes || '');
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !contactPerson || !phone) {
      alert("الرجاء إدخال الحقول الإلزامية: اسم الشركة، اسم المسؤول، رقم الهاتف.");
      return;
    }
    
    const company: Company = {
      id: editingId || Math.random().toString(36).substring(2, 9),
      name,
      contactPerson,
      phone,
      email,
      address,
      logoUrl,
      notes
    };

    onSaveCompany(company);
    resetForm();
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm text-right">
        <button 
          onClick={() => { resetForm(); setIsEditing(true); }}
          className="flex items-center gap-1.5 bg-brand-green-500 hover:bg-brand-green-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all self-stretch sm:self-auto justify-center"
        >
          <Plus size={16} /> إضافة شركة مرسلة جديدة
        </button>
        <div className="space-y-1 text-center sm:text-right">
          <h2 className="text-xl font-extrabold text-brand-navy-900 flex items-center gap-2 justify-center sm:justify-end">
            <span>إدارة الشركات المرسلة (العملاء)</span>
            <Users size={20} className="text-brand-green-500" />
          </h2>
          <p className="text-xs text-slate-400">سجل وحفظ بيانات عملائك المتعاقدين لتوليد بوالص شحنهم بضغطة زر واحدة.</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Form: Add / Edit Company */}
        {isEditing && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 text-right space-y-4 h-fit animate-fade-in lg:col-span-1">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <button 
                onClick={resetForm}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
              <h3 className="text-base font-bold text-brand-navy-900">
                {editingId ? 'تعديل بيانات الشركة المرسلة' : 'تسجيل شركة مرسلة جديدة'}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              {/* Company Logo Emoji Selector */}
              <div>
                <label className="block font-semibold text-slate-500 mb-1.5">شعار أو أيقونة الشركة</label>
                <div className="grid grid-cols-6 gap-2">
                  {EMOJI_AVATARS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setLogoUrl(emoji)}
                      className={`text-xl p-1.5 rounded-lg border transition-all hover:scale-110 ${logoUrl === emoji ? 'border-brand-green-500 bg-brand-green-400/10 scale-105 shadow-sm' : 'border-slate-100 hover:border-slate-300'}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Company Name */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">اسم الشركة / المتجر *</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: شركة النور للأجهزة الرياضية"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right focus:border-brand-green-500 focus:ring-1 focus:ring-brand-green-500 outline-none"
                  required
                />
              </div>

              {/* Responsible Person */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">اسم المسؤول / جهة الاتصال *</label>
                <input 
                  type="text" 
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="مثال: م. مصطفى محمود"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right focus:border-brand-green-500 focus:ring-1 focus:ring-brand-green-500 outline-none"
                  required
                />
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">رقم الهاتف *</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="مثال: 01012345678"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 focus:ring-1 focus:ring-brand-green-500 outline-none"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="block font-semibold text-slate-600">البريد الإلكتروني</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@store.com"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none"
                />
              </div>

              {/* Pickup Address */}
              <div className="space-y-1">
                <label className="block font-semibold text-slate-600">عنوان الاستلام (مخزن / فرع)</label>
                <textarea 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="العنوان التفصيلي ليتم استلام الشحنات منه بواسطة المندوب"
                  rows={2}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right focus:border-brand-green-500 outline-none resize-none"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="block font-semibold text-slate-600">ملاحظات العميل الخاصة</label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أي تعليمات خاصة بالدفع، الاستلام، الاسترجاع الجزئي، إلخ"
                  rows={2}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right focus:border-brand-green-500 outline-none resize-none"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold py-2 rounded-lg shadow-sm transition-colors"
                >
                  حفظ البيانات
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-lg transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Right Area: Companies List */}
        <div className={`bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 text-right space-y-4 ${isEditing ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          
          {/* Search Bar */}
          <div className="relative">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن اسم الشركة، جهة الاتصال، أو الهاتف..."
              className="w-full border border-slate-200 rounded-xl pr-10 pl-4 py-2.5 text-right text-xs outline-none focus:border-brand-green-500 transition-colors"
            />
            <Search size={16} className="absolute right-3.5 top-3.5 text-slate-400" />
          </div>

          {filteredCompanies.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Users size={32} className="mx-auto text-slate-300" />
              <p className="text-sm font-semibold">لا توجد شركات مرسلة مطابقة للبحث.</p>
              <p className="text-xs">سجل بيانات الشركات للوصول إليها تلقائياً.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCompanies.map((c) => (
                <div 
                  key={c.id} 
                  className="border border-slate-150 rounded-xl p-4 space-y-3 hover:border-brand-green-400/60 hover:shadow-sm transition-all duration-300 text-right relative group"
                >
                  {/* Company Quick Actions */}
                  <div className="absolute left-3.5 top-3.5 flex gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(c)}
                      className="p-1.5 hover:bg-slate-100 rounded-lg text-blue-600 transition-colors"
                      title="تعديل"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`هل أنت متأكد من حذف الشركة "${c.name}"؟`)) {
                          onDeleteCompany(c.id);
                        }
                      }}
                      className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors"
                      title="حذف"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Header: Logo + Name */}
                  <div className="flex items-center gap-3 justify-start">
                    <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl shadow-inner select-none">
                      {c.logoUrl || '🏢'}
                    </div>
                    <div className="text-right">
                      <h4 className="text-sm font-extrabold text-brand-navy-900">{c.name}</h4>
                      <p className="text-[11px] text-slate-400">{c.contactPerson}</p>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-50 text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5 justify-end font-mono">
                      <span>{c.phone}</span>
                      <Phone size={12} className="text-slate-400" />
                    </div>
                    {c.email && (
                      <div className="flex items-center gap-1.5 justify-end font-mono">
                        <span>{c.email}</span>
                        <Mail size={12} className="text-slate-400" />
                      </div>
                    )}
                    {c.address && (
                      <div className="flex items-start gap-1.5 justify-end">
                        <span className="text-slate-500 leading-normal text-left">{c.address}</span>
                        <MapPin size={12} className="text-slate-400 shrink-0 mt-0.5" />
                      </div>
                    )}
                  </div>

                  {/* Notes snippet */}
                  {c.notes && (
                    <div className="bg-slate-50 p-2 rounded-lg text-[10px] text-slate-500 border-r-2 border-brand-green-500 flex items-start gap-1 justify-end">
                      <span className="leading-relaxed">{c.notes}</span>
                      <FileText size={10} className="text-slate-400 shrink-0 mt-0.5" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
