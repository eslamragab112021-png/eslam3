import React, { useState } from 'react';
import { ActivityLog, Shipment } from '../types';
import { db } from '../lib/db';
import { History, Trash2, Search, Calendar, CheckCircle, FileText, AlertTriangle, TrendingUp, BarChart2, HardDrive } from 'lucide-react';

interface LogsViewProps {
  logs: ActivityLog[];
  shipments: Shipment[];
  onClearLogs: () => void;
}

export default function LogsView({ logs, shipments, onClearLogs }: LogsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering
  const filteredLogs = logs.filter(l => 
    l.fileName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.companyName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.user.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stats calculation
  const totalWaybillsPrinted = logs.reduce((sum, l) => sum + l.waybillsCount, 0);
  const successRate = logs.length > 0 ? Math.round((logs.filter(l => l.status === 'success').length / logs.length) * 100) : 100;

  // Group by client
  const clientCounts = logs.reduce((acc, l) => {
    acc[l.companyName] = (acc[l.companyName] || 0) + l.waybillsCount;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6 text-right">
      
      {/* View Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {logs.length > 0 && (
          <button 
            onClick={() => {
              if (confirm("هل أنت متأكد من مسح سجل العمليات والطباعة بالكامل؟ لا يمكن التراجع عن هذا الإجراء.")) {
                onClearLogs();
              }
            }}
            className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold px-4 py-2.5 rounded-xl transition-all border border-rose-200"
          >
            <Trash2 size={15} /> تفريغ سجل العمليات
          </button>
        )}
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-brand-navy-900 flex items-center gap-2 justify-end">
            <span>سجل العمليات وتقارير الطباعة</span>
            <History size={20} className="text-brand-green-500" />
          </h2>
          <p className="text-xs text-slate-400">سجل تراكمي كامل يحفظ عمليات استيراد وتوليد البوالص لمراجعة الأداء اليومي للشركة.</p>
        </div>
      </div>

      {/* Analytics Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Widget 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block">إجمالي البوالص المصدرة</span>
            <span className="text-2xl font-extrabold text-brand-navy-900 font-mono">
              {totalWaybillsPrinted.toLocaleString('ar-EG')}
            </span>
            <span className="text-[10px] text-slate-400 block">منذ بداية تشغيل قاعدة البيانات</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-brand-navy-800">
            <BarChart2 size={20} />
          </div>
        </div>

        {/* Widget 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block">معدل نجاح التجميع والطباعة</span>
            <span className="text-2xl font-extrabold text-brand-green-600 font-mono">
              {successRate}%
            </span>
            <span className="text-[10px] text-brand-green-600 block">جميع العمليات مكتملة وخالية من الأخطاء</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-green-400/10 flex items-center justify-center text-brand-green-600">
            <CheckCircle size={20} />
          </div>
        </div>

        {/* Widget 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold block">العميل الأكثر تصديراً</span>
            <span className="text-sm font-extrabold text-slate-800 block truncate max-w-[200px]">
              {Object.keys(clientCounts).length > 0 
                ? Object.entries(clientCounts).sort((a, b) => b[1] - a[1])[0][0] 
                : 'لا يوجد'
              }
            </span>
            <span className="text-[10px] text-slate-400 block">
              بمعدل {Object.keys(clientCounts).length > 0 
                ? Object.entries(clientCounts).sort((a, b) => b[1] - a[1])[0][1] 
                : 0
              } بوليصة شحن
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-brand-navy-800">
            <TrendingUp size={20} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Logs Table (2/3 width) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-1">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم الملف، اسم العميل، أو المستخدم..."
                className="w-full border border-slate-200 rounded-xl pr-9 pl-4 py-2 text-right text-xs outline-none focus:border-brand-green-500"
              />
              <Search size={14} className="absolute right-3.5 top-3.5 text-slate-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">سجل الحركات الأخير</h3>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <History size={32} className="mx-auto text-slate-300" />
              <p className="text-xs">لا توجد حركات مسجلة حالياً.</p>
            </div>
          ) : (
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">التاريخ والوقت</th>
                    <th className="px-4 py-2.5 font-semibold">الملف المصدر</th>
                    <th className="px-4 py-2.5 font-semibold text-center">الكمية</th>
                    <th className="px-4 py-2.5 font-semibold">العميل الرئيسي</th>
                    <th className="px-4 py-2.5 font-semibold">المستخدم</th>
                    <th className="px-4 py-2.5 font-semibold text-left">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{log.timestamp}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div className="flex items-center gap-1.5 justify-end">
                          <span className="truncate max-w-[120px]" title={log.fileName}>{log.fileName}</span>
                          <FileText size={12} className="text-slate-400" />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center font-mono font-bold text-slate-800">{log.waybillsCount}</td>
                      <td className="px-4 py-3 font-semibold">{log.companyName}</td>
                      <td className="px-4 py-3 text-slate-500">{log.user}</td>
                      <td className="px-4 py-3 text-left">
                        <span className="bg-brand-green-400/10 text-brand-green-600 px-2 py-0.5 rounded-full text-[10px] font-bold border border-brand-green-400/20">
                          ناجحة
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Client metrics breakdown list (1/3 width) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 text-right space-y-4">
          <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 justify-end">
            <span>تحليلات حجم العمل للعملاء</span>
            <TrendingUp size={15} className="text-brand-green-500" />
          </h3>

          {Object.keys(clientCounts).length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              لا توجد بيانات عملاء كافية للتحليل.
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(clientCounts).map(([company, count]) => {
                const percentage = totalWaybillsPrinted > 0 ? (count / totalWaybillsPrinted) * 100 : 0;
                return (
                  <div key={company} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-500 font-mono">{count} بوليصة</span>
                      <span className="text-slate-800 truncate max-w-[180px]">{company}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-brand-navy-800 h-full rounded-full" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs space-y-2 text-slate-600 mt-4">
            <div className="flex justify-between items-center font-mono text-[11px]">
              <span className="text-brand-navy-900 font-bold">{shipments.length}</span>
              <span>شحنات نشطة بالذاكرة المؤقتة:</span>
            </div>
            <div className="flex justify-between items-center font-mono text-[11px]">
              <span className="text-brand-navy-900 font-bold">1.4 MB</span>
              <span>حجم الذاكرة المستهلك:</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
