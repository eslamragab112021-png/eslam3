import React, { useState } from 'react';
import { db } from '../lib/db';
import { Branch } from '../types';
import { Building2, Phone, User, Users, MapPin, Plus, Edit2, Trash2, Search, X, Check, BarChart3, ArrowRight } from 'lucide-react';
import { Language, translations } from '../lib/locale';

interface BranchesViewProps {
  lang: Language;
}

export default function BranchesView({ lang }: BranchesViewProps) {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  const [branches, setBranches] = useState<Branch[]>(() => db.getBranches());
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [formState, setFormState] = useState<Partial<Branch>>({
    name: '',
    code: '',
    address: '',
    phone: '',
    manager: '',
    employeeCount: 5
  });

  // Selected Branch for Reports
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.code || !formState.address) {
      alert(lang === 'ar' ? "يرجى تعبئة الحقول الأساسية" : "Please fill in essential fields");
      return;
    }

    const branchToSave: Branch = {
      id: editingBranch?.id || 'br-' + Math.random().toString(36).substring(2, 9),
      name: formState.name,
      code: formState.code,
      address: formState.address,
      phone: formState.phone || '',
      manager: formState.manager || '',
      employeeCount: Number(formState.employeeCount) || 5
    };

    const updated = db.saveBranch(branchToSave);
    setBranches(updated);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm(t.confirmDelete)) {
      const updated = db.deleteBranch(id);
      setBranches(updated);
      if (selectedBranchId === id) setSelectedBranchId(null);
    }
  };

  const openAdd = () => {
    setEditingBranch(null);
    setFormState({
      name: '',
      code: '',
      address: '',
      phone: '',
      manager: '',
      employeeCount: 5
    });
    setIsModalOpen(true);
  };

  const openEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setFormState(branch);
    setIsModalOpen(true);
  };

  const filteredBranches = branches.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.manager.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedBranch = branches.find(b => b.id === selectedBranchId);

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className={`text-right ${isRtl ? 'text-right' : 'text-left'}`}>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="text-brand-green-500" />
            {t.branches}
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            {isRtl ? "إدارة وتوزيع فروع ومخازن الشحن على مستوى الجمهورية ومتابعة التقارير" : "Manage and distribute shipping branches, hubs and staff nationwide"}
          </p>
        </div>
        
        <button
          onClick={openAdd}
          className="bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 self-start sm:self-center"
        >
          <Plus size={16} />
          {t.add}
        </button>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Branches List & Search */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <Search size={16} className="text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder={isRtl ? "البحث عن فرع بكتابة الاسم، الكود، أو المدير..." : "Search branches by name, code or manager..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredBranches.map(branch => (
              <div 
                key={branch.id} 
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 shadow-sm space-y-4 transition-all duration-300 relative group overflow-hidden ${
                  selectedBranchId === branch.id 
                    ? 'border-brand-green-500 ring-1 ring-brand-green-500/50' 
                    : 'border-slate-200 dark:border-slate-800 hover:border-brand-green-500/50'
                }`}
              >
                {/* Branch code badge */}
                <div className={`absolute top-4 ${isRtl ? 'left-4' : 'right-4'} bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[10px] font-black px-2 py-0.5 rounded-md`}>
                  {branch.code}
                </div>

                <div className={`space-y-1 ${isRtl ? 'text-right' : 'text-left'}`}>
                  <h3 className="font-extrabold text-slate-950 dark:text-white text-sm group-hover:text-brand-green-500 transition-colors">
                    {branch.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                    <MapPin size={12} /> {branch.address}
                  </p>
                </div>

                {/* Info attributes */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className={`space-y-0.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <span className="text-[10px] text-slate-400 block">{isRtl ? "المدير المسؤول" : "Manager"}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <User size={12} className="text-brand-green-500" /> {branch.manager || "—"}
                    </span>
                  </div>
                  <div className={`space-y-0.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <span className="text-[10px] text-slate-400 block">{isRtl ? "عدد الموظفين" : "Employees"}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Users size={12} className="text-brand-green-500" /> {branch.employeeCount} {isRtl ? "موظف" : "staff"}
                    </span>
                  </div>
                </div>

                {/* Interactive buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 no-print">
                  <button
                    onClick={() => setSelectedBranchId(selectedBranchId === branch.id ? null : branch.id)}
                    className="text-xs text-brand-green-500 hover:text-brand-green-600 font-bold flex items-center gap-1"
                  >
                    <BarChart3 size={14} />
                    {isRtl ? "تقارير العمليات" : "Hub Reports"}
                  </button>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(branch)}
                      className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-brand-green-500 hover:bg-brand-green-500/10 transition-colors"
                      title={t.edit}
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={() => handleDelete(branch.id)}
                      className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title={t.delete}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Branch Reports Sidebar Panel */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h3 className={`text-sm font-extrabold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 ${isRtl ? 'justify-start' : 'flex-row-reverse justify-end'}`}>
              <BarChart3 className="text-brand-green-500" size={16} />
              <span>{isRtl ? "تقارير فرز ومبيعات الفروع" : "Hub Performance & Sort Reports"}</span>
            </h3>

            {selectedBranch ? (
              <div className={`space-y-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800/80">
                  <span className="text-[10px] text-slate-400 block">{isRtl ? "الفرع المحدد" : "Selected Hub"}</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">{selectedBranch.name} ({selectedBranch.code})</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-400">{isRtl ? "شحنات جاري استلامها" : "Incoming sort"}</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{(selectedBranch.employeeCount * 3).toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-400">{isRtl ? "بوالص قيد الفرز" : "Sorting queue"}</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{(selectedBranch.employeeCount * 5).toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                      <div className="bg-brand-green-500 h-full" style={{ width: '70%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-400">{isRtl ? "تم إرسالها مع المناديب" : "Out for delivery"}</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{(selectedBranch.employeeCount * 4).toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                      <div className="bg-purple-500 h-full" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl text-center">
                    <span className="text-[9px] text-slate-400 block">{isRtl ? "كفاءة التوصيل" : "Delivery Rate"}</span>
                    <span className="text-xs font-black text-brand-green-500">96.4%</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl text-center">
                    <span className="text-[9px] text-slate-400 block">{isRtl ? "إيراد التحصيل" : "COD Collected"}</span>
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">{(selectedBranch.employeeCount * 1250).toLocaleString(isRtl ? 'ar-EG' : 'en')} {t.egp}</span>
                  </div>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-[11px] text-brand-green-600 flex items-center gap-2">
                  <Check size={14} className="shrink-0" />
                  <span>{isRtl ? "الفرع يعمل بالطاقة الكاملة ومستقر العمليات" : "Hub operations fully operational and stable"}</span>
                </div>
              </div>
            ) : (
              <div className="text-slate-400 text-xs py-12 text-center">
                {isRtl ? "اختر فرعاً من القائمة لعرض تقارير الفرز والمناديب والتسليم" : "Select a hub from the list to view sorting, delivery and driver metrics"}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl p-6 text-right">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={16} />
              </button>
              <h3 className="font-extrabold text-slate-950 dark:text-white text-sm">
                {editingBranch ? (isRtl ? "تعديل بيانات الفرع" : "Edit Hub Details") : (isRtl ? "إضافة فرع / مخزن جديد" : "Add New Branch/Hub")}
              </h3>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500 block">{isRtl ? "اسم الفرع *" : "Branch Name *"}</label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:border-brand-green-500"
                    placeholder={isRtl ? "مثال: فرع الجيزة" : "e.g. Giza Hub"}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500 block">{isRtl ? "كود الفرع (فريد) *" : "Branch Code *"}</label>
                  <input
                    type="text"
                    required
                    value={formState.code}
                    onChange={(e) => setFormState(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs font-mono outline-none focus:border-brand-green-500"
                    placeholder="GIZ-04"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">{isRtl ? "عنوان الفرع *" : "Address *"}</label>
                <input
                  type="text"
                  required
                  value={formState.address}
                  onChange={(e) => setFormState(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:border-brand-green-500"
                  placeholder={isRtl ? "العنوان بالتفصيل" : "Detailed address"}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500 block">{isRtl ? "هاتف الفرع" : "Phone"}</label>
                  <input
                    type="text"
                    value={formState.phone}
                    onChange={(e) => setFormState(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:border-brand-green-500"
                    placeholder="022134567"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500 block">{isRtl ? "المدير المسؤول" : "Manager Name"}</label>
                  <input
                    type="text"
                    value={formState.manager}
                    onChange={(e) => setFormState(prev => ({ ...prev, manager: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:border-brand-green-500"
                    placeholder={isRtl ? "اسم مدير الفرع" : "Manager full name"}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">{isRtl ? "عدد الموظفين التقريبي" : "Approx. Employees"}</label>
                <input
                  type="number"
                  value={formState.employeeCount}
                  onChange={(e) => setFormState(prev => ({ ...prev, employeeCount: Number(e.target.value) }))}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:border-brand-green-500"
                  min={1}
                />
              </div>

              <div className={`flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Check size={14} />
                  {t.save}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
