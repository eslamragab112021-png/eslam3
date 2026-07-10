import React, { useState } from 'react';
import { Driver, Vehicle } from '../types';
import { Truck, Users, Plus, Edit, Trash2, Search, X, ShieldCheck, Key, Eye } from 'lucide-react';

interface FleetViewProps {
  drivers: Driver[];
  vehicles: Vehicle[];
  onSaveDriver: (driver: Driver) => void;
  onDeleteDriver: (id: string) => void;
  onSaveVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (id: string) => void;
}

export default function FleetView({
  drivers,
  vehicles,
  onSaveDriver,
  onDeleteDriver,
  onSaveVehicle,
  onDeleteVehicle
}: FleetViewProps) {
  const [activeTab, setActiveTab] = useState<'drivers' | 'vehicles'>('drivers');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Driver Form State
  const [isDriverEditing, setIsDriverEditing] = useState(false);
  const [editingDriverId, setEditingDriverId] = useState<string | null>(null);
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [driverLicense, setDriverLicense] = useState('');
  const [driverNotes, setDriverNotes] = useState('');

  // Vehicle Form State
  const [isVehicleEditing, setIsVehicleEditing] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleType, setVehicleType] = useState('ربع نقل (دبابة)');
  const [vehicleModel, setVehicleModel] = useState('');
  const [assignedDriverId, setAssignedDriverId] = useState('');

  // Filtering
  const filteredDrivers = drivers.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.phone.includes(searchQuery) ||
    d.licenseNumber.includes(searchQuery)
  );

  const filteredVehicles = vehicles.filter(v => {
    const driver = drivers.find(d => d.id === v.driverId);
    const driverNameStr = driver ? driver.name.toLowerCase() : '';
    return (
      v.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driverNameStr.includes(searchQuery.toLowerCase())
    );
  });

  // Resets
  const resetDriverForm = () => {
    setEditingDriverId(null);
    setDriverName('');
    setDriverPhone('');
    setDriverLicense('');
    setDriverNotes('');
    setIsDriverEditing(false);
  };

  const resetVehicleForm = () => {
    setEditingVehicleId(null);
    setVehiclePlate('');
    setVehicleType('ربع نقل (دبابة)');
    setVehicleModel('');
    setAssignedDriverId('');
    setIsVehicleEditing(false);
  };

  // Submits
  const handleDriverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName || !driverPhone || !driverLicense) {
      alert("الرجاء إدخال كافة الحقول الإلزامية للسائق.");
      return;
    }
    const driver: Driver = {
      id: editingDriverId || 'drv-' + Math.random().toString(36).substring(2, 9),
      name: driverName,
      phone: driverPhone,
      licenseNumber: driverLicense,
      notes: driverNotes
    };
    onSaveDriver(driver);
    resetDriverForm();
  };

  const handleVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehiclePlate || !vehicleType || !vehicleModel) {
      alert("الرجاء إدخال كافة الحقول الإلزامية للمركبة.");
      return;
    }
    const vehicle: Vehicle = {
      id: editingVehicleId || 'vh-' + Math.random().toString(36).substring(2, 9),
      plateNumber: vehiclePlate,
      type: vehicleType,
      model: vehicleModel,
      driverId: assignedDriverId || undefined
    };
    onSaveVehicle(vehicle);
    resetVehicleForm();
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-right">
        <div className="flex gap-2 w-full md:w-auto justify-end">
          {activeTab === 'drivers' ? (
            <button
              onClick={() => { resetDriverForm(); setIsDriverEditing(true); }}
              className="flex items-center gap-1.5 bg-brand-green-500 hover:bg-brand-green-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all"
            >
              <Plus size={16} /> إضافة كابتن جديد
            </button>
          ) : (
            <button
              onClick={() => { resetVehicleForm(); setIsVehicleEditing(true); }}
              className="flex items-center gap-1.5 bg-brand-green-500 hover:bg-brand-green-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all"
            >
              <Plus size={16} /> إضافة مركبة جديدة
            </button>
          )}
        </div>

        <div className="space-y-1 text-center md:text-right">
          <h2 className="text-xl font-extrabold text-brand-navy-900 dark:text-white flex items-center gap-2 justify-center md:justify-end">
            <span>إدارة أسطول الشحن والمناديب</span>
            <Truck size={22} className="text-brand-green-500" />
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">سجل وحفظ بيانات السائقين (المناديب) ومركبات الشحن لربط الشحنات ومتابعة التسليم.</p>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 rounded-xl shadow-sm max-w-md mr-auto">
        <button
          onClick={() => { setActiveTab('vehicles'); setSearchQuery(''); }}
          className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'vehicles' ? 'bg-brand-navy-900 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'}`}
        >
          السيارات ووسائل النقل ({vehicles.length})
        </button>
        <button
          onClick={() => { setActiveTab('drivers'); setSearchQuery(''); }}
          className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'drivers' ? 'bg-brand-navy-900 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'}`}
        >
          الكباتن والمناديب ({drivers.length})
        </button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form panel (Conditional based on active tab & edit status) */}
        {activeTab === 'drivers' && isDriverEditing && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-md p-5 text-right space-y-4 h-fit animate-fade-in lg:col-span-1">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <button onClick={resetDriverForm} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400">
                <X size={16} />
              </button>
              <h3 className="text-sm font-bold text-brand-navy-900 dark:text-white">
                {editingDriverId ? 'تعديل بيانات كابتن التوصيل' : 'تسجيل مندوب شحن جديد'}
              </h3>
            </div>

            <form onSubmit={handleDriverSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300">اسم الكابتن الثلاثي *</label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="مثال: كابتن محمد الشريف"
                  className="w-full border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg px-3 py-2 text-right focus:border-brand-green-500 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300">رقم الهاتف *</label>
                <input
                  type="text"
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  placeholder="مثال: 01012345678"
                  className="w-full border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg px-3 py-2 text-right font-mono outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300">رقم رخصة القيادة *</label>
                <input
                  type="text"
                  value={driverLicense}
                  onChange={(e) => setDriverLicense(e.target.value)}
                  placeholder="مثال: 94827103"
                  className="w-full border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg px-3 py-2 text-right font-mono outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300">ملاحظات / نطاق التوصيل المفصل</label>
                <textarea
                  value={driverNotes}
                  onChange={(e) => setDriverNotes(e.target.value)}
                  placeholder="مثال: يغطي مناطق شبرا ووسط البلد ويقوم بتحصيل الأمانات في نفس اليوم."
                  rows={3}
                  className="w-full border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg px-3 py-2 text-right outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-navy-900 text-white font-bold py-2.5 rounded-xl hover:bg-brand-navy-800 transition-colors"
              >
                {editingDriverId ? 'تحديث كابتن' : 'إضافة كابتن للأسطول'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'vehicles' && isVehicleEditing && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-md p-5 text-right space-y-4 h-fit animate-fade-in lg:col-span-1">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <button onClick={resetVehicleForm} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400">
                <X size={16} />
              </button>
              <h3 className="text-sm font-bold text-brand-navy-900 dark:text-white">
                {editingVehicleId ? 'تعديل بيانات مركبة الشحن' : 'تسجيل مركبة شحن جديدة'}
              </h3>
            </div>

            <form onSubmit={handleVehicleSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300">رقم لوحة المركبة (أرقام وحروف) *</label>
                <input
                  type="text"
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  placeholder="مثال: أ ب ج 1234"
                  className="w-full border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg px-3 py-2 text-right outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300">نوع المركبة وحجمها *</label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg px-3 py-2 text-right outline-none focus:border-brand-green-500"
                >
                  <option value="ربع نقل (دبابة)">ربع نقل (دبابة)</option>
                  <option value="جامبو مغلقة">جامبو مغلقة</option>
                  <option value="موتوسيكل توصيل سريع">موتوسيكل توصيل سريع</option>
                  <option value="عربة ملاكي صغيرة">عربة ملاكي صغيرة</option>
                  <option value="سيارة فان مبردة">سيارة فان مبردة</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300">ماركة وموديل السيارة *</label>
                <input
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="مثال: شيفورليه الدبابة 2024"
                  className="w-full border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg px-3 py-2 text-right outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300">السائق المندوب المعين عليها</label>
                <select
                  value={assignedDriverId}
                  onChange={(e) => setAssignedDriverId(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg px-3 py-2 text-right outline-none focus:border-brand-green-500"
                >
                  <option value="">-- غير معين / احتياط --</option>
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-brand-navy-900 text-white font-bold py-2.5 rounded-xl hover:bg-brand-navy-800 transition-colors"
              >
                {editingVehicleId ? 'تحديث مركبة' : 'تسجيل المركبة'}
              </button>
            </form>
          </div>
        )}

        {/* List Content */}
        <div className={`space-y-4 ${((activeTab === 'drivers' && isDriverEditing) || (activeTab === 'vehicles' && isVehicleEditing)) ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          
          {/* Search Box */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 flex items-center gap-2 shadow-sm text-right">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'drivers' ? "ابحث بالاسم، رقم الموبايل أو رخصة القيادة..." : "ابحث برقم اللوحة، الموديل، النوع أو اسم السائق..."}
              className="w-full bg-transparent outline-none text-xs text-slate-800 dark:text-slate-200 pr-2 text-right"
            />
            <Search size={16} className="text-slate-400 shrink-0" />
          </div>

          {/* Drivers List */}
          {activeTab === 'drivers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDrivers.length === 0 ? (
                <div className="col-span-full bg-white dark:bg-slate-900 p-12 rounded-2xl border text-center text-slate-400 space-y-2">
                  <p className="font-bold">لا يوجد كباتن مسجلين يطابقون بحثك.</p>
                  <button onClick={() => { resetDriverForm(); setIsDriverEditing(true); }} className="text-brand-green-500 hover:underline text-xs">سجل كابتن جديد الآن</button>
                </div>
              ) : (
                filteredDrivers.map(d => (
                  <div key={d.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow transition-all text-right space-y-3 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => {
                              setEditingDriverId(d.id);
                              setDriverName(d.name);
                              setDriverPhone(d.phone);
                              setDriverLicense(d.licenseNumber);
                              setDriverNotes(d.notes || '');
                              setIsDriverEditing(true);
                            }}
                            className="p-1.5 bg-slate-50 dark:bg-slate-800 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="تعديل"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`هل أنت متأكد من حذف الكابتن: ${d.name}؟`)) {
                                onDeleteDriver(d.id);
                              }
                            }}
                            className="p-1.5 bg-slate-50 dark:bg-slate-800 text-red-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="حذف"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <h4 className="font-extrabold text-slate-800 dark:text-slate-100">{d.name}</h4>
                      </div>
                      <p className="text-xs font-mono text-blue-700 font-bold pr-1">{d.phone}</p>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5 text-[11px] text-slate-500 dark:text-slate-400 space-y-1 bg-slate-50/50 dark:bg-slate-950/20 p-2.5 rounded-xl">
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-300">{d.licenseNumber}</span>
                        <span className="flex items-center gap-1">رقم رخصة القيادة <ShieldCheck size={12} className="text-brand-green-500" /></span>
                      </div>
                      {d.notes && (
                        <p className="text-right border-t border-slate-100 dark:border-slate-800 pt-1 mt-1 text-slate-400 leading-relaxed italic">
                          {d.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Vehicles List */}
          {activeTab === 'vehicles' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVehicles.length === 0 ? (
                <div className="col-span-full bg-white dark:bg-slate-900 p-12 rounded-2xl border text-center text-slate-400 space-y-2">
                  <p className="font-bold">لا توجد مركبات مسجلة تطابق بحثك.</p>
                  <button onClick={() => { resetVehicleForm(); setIsVehicleEditing(true); }} className="text-brand-green-500 hover:underline text-xs">سجل مركبة جديدة الآن</button>
                </div>
              ) : (
                filteredVehicles.map(v => {
                  const driver = drivers.find(d => d.id === v.driverId);
                  return (
                    <div key={v.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow transition-all text-right space-y-3 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setEditingVehicleId(v.id);
                                setVehiclePlate(v.plateNumber);
                                setVehicleType(v.type);
                                setVehicleModel(v.model);
                                setAssignedDriverId(v.driverId || '');
                                setIsVehicleEditing(true);
                              }}
                              className="p-1.5 bg-slate-50 dark:bg-slate-800 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="تعديل"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`هل أنت متأكد من حذف المركبة: ${v.plateNumber}؟`)) {
                                  onDeleteVehicle(v.id);
                                }
                              }}
                              className="p-1.5 bg-slate-50 dark:bg-slate-800 text-red-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="حذف"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <div className="bg-brand-green-500/10 text-brand-green-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {v.type}
                          </div>
                        </div>
                        <h4 className="font-mono font-bold text-md text-brand-navy-900 dark:text-white pr-1 tracking-wide">{v.plateNumber}</h4>
                        <p className="text-[11px] text-slate-400">{v.model}</p>
                      </div>

                      <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/20 p-2.5 rounded-xl">
                        <div className="flex justify-between items-center">
                          {driver ? (
                            <span className="font-bold text-brand-green-500">{driver.name}</span>
                          ) : (
                            <span className="text-slate-400 italic">غير معين (احتياط)</span>
                          )}
                          <span className="text-slate-400">السائق المعين عليها</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
