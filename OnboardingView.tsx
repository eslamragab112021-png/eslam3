import React, { useState } from 'react';
import { AppSettings } from '../types';
import { Sparkles, Palette, HelpCircle, Phone, Globe, Shield, FileText, ArrowRight, ArrowLeft, Upload, CheckCircle } from 'lucide-react';

interface OnboardingViewProps {
  onComplete: (settings: AppSettings) => void;
  initialSettings: AppSettings;
}

export default function OnboardingView({ onComplete, initialSettings }: OnboardingViewProps) {
  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState(initialSettings.companyName || 'العالمية إكسبريس لشحن الطرود');
  const [brandName, setBrandName] = useState(initialSettings.brandName || 'GlobalExpress');
  const [slogan, setSlogan] = useState(initialSettings.slogan || 'السرعة والأمان لتوصيل طلباتكم أينما كنتم');
  const [logoEmoji, setLogoEmoji] = useState(initialSettings.logoEmoji || '📦');
  const [logoCustom, setLogoCustom] = useState<string | undefined>(initialSettings.logoCustom);
  const [primaryColor, setPrimaryColor] = useState(initialSettings.primaryColor || '#1a2b4e');
  const [secondaryColor, setSecondaryColor] = useState(initialSettings.secondaryColor || '#2e7d32');
  
  // Contacts & Socials
  const [phone, setPhone] = useState(initialSettings.phone || '19991 / 01025556633');
  const [email, setEmail] = useState(initialSettings.email || 'info@globalexpress.com');
  const [address, setAddress] = useState(initialSettings.address || 'القاهرة، مصر الجديدة، شارع الميرغني مبنى 12');
  const [website, setWebsite] = useState(initialSettings.website || 'www.globalexpress.com');
  const [whatsapp, setWhatsapp] = useState(initialSettings.whatsapp || 'https://wa.me/201025556633');
  const [facebook, setFacebook] = useState(initialSettings.facebook || 'https://facebook.com/globalexpress');
  const [instagram, setInstagram] = useState(initialSettings.instagram || 'https://instagram.com/globalexpress');
  const [telegram, setTelegram] = useState(initialSettings.telegram || 'https://t.me/globalexpress');
  
  // Registry & Numbers
  const [commercialRegistry, setCommercialRegistry] = useState(initialSettings.commercialRegistry || '1058204');
  const [taxNumber, setTaxNumber] = useState(initialSettings.taxNumber || '425-985-214');
  
  // System configurations
  const [defaultPaperSize, setDefaultPaperSize] = useState<'A4' | 'A5' | 'A6' | 'Label'>(initialSettings.defaultPaperSize || 'A6');
  const [defaultSavePath, setDefaultSavePath] = useState(initialSettings.defaultSavePath || 'C:\\CourierSuite\\Waybills');
  const [nextTrackingSequence, setNextTrackingSequence] = useState(initialSettings.nextTrackingSequence || 10001);
  const [trackingPrefix, setTrackingPrefix] = useState(initialSettings.trackingPrefix || 'GLB');
  
  // Entry background presets
  const [loginBgUrl, setLoginBgUrl] = useState(initialSettings.loginBgUrl || 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?q=80&w=1470&auto=format&fit=crop');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoCustom(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSettings: AppSettings = {
      isOnboarded: true,
      companyName,
      brandName,
      slogan,
      logoEmoji,
      logoCustom,
      primaryColor,
      secondaryColor,
      phone,
      email,
      address,
      website,
      whatsapp,
      facebook,
      instagram,
      telegram,
      commercialRegistry,
      taxNumber,
      defaultPaperSize,
      defaultSavePath,
      nextTrackingSequence,
      trackingPrefix,
      loginBgUrl
    };
    onComplete(finalSettings);
  };

  // Preset Colors for Quick Selection
  const colorPresets = [
    { primary: '#1a2b4e', secondary: '#2e7d32', name: 'الكحلي العسكري والزيتي الزمردي' },
    { primary: '#0f172a', secondary: '#3b82f6', name: 'الرمادي الغامق والأزرق الحديث' },
    { primary: '#1e1b4b', secondary: '#ec4899', name: 'النيلي الملوكي والوردي الكهربائي' },
    { primary: '#022c22', secondary: '#10b981', name: 'الأخضر الغابات والأخضر المضيء' },
    { primary: '#311005', secondary: '#f97316', name: 'البني الفاخر والبرتقالي النشط' },
  ];

  const bgPresets = [
    { url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?q=80&w=1470&auto=format&fit=crop', name: 'مستودع لوجستي احترافي' },
    { url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=1470&auto=format&fit=crop', name: 'شاحنة توصيل وطرق ممتدة' },
    { url: 'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?q=80&w=1470&auto=format&fit=crop', name: 'بساطة وألوان غامقة' },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4 font-sans select-none antialiased">
      {/* Background Graphic */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(46,125,50,0.15),transparent_40%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(26,43,78,0.3),transparent_50%)]"></div>

      <div className="w-full max-w-3xl bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden relative z-10 flex flex-col min-h-[580px]">
        {/* Onboarding Header */}
        <div className="bg-slate-800 border-b border-slate-700/60 p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono px-2 py-0.5 rounded font-bold">
              White Label Setup
            </span>
            <span className="text-xs text-slate-400 font-medium">مساعد إعداد الهوية المتكامل للمؤسسة</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-full ${step >= 1 ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
            <div className={`w-8 h-1 rounded ${step >= 2 ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full ${step >= 2 ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
            <div className={`w-8 h-1 rounded ${step >= 3 ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full ${step >= 3 ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
            <div className={`w-8 h-1 rounded ${step >= 4 ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full ${step >= 4 ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
          </div>
        </div>

        {/* Wizard Form */}
        <form onSubmit={handleSave} className="flex-1 p-6 md:p-8 flex flex-col justify-between text-right">
          
          {/* STEP 1: Branding & Visual Identity */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2 justify-end">
                  <span>هوية المؤسسة والشعار المطبوع</span>
                  <Sparkles className="text-emerald-400" size={20} />
                </h2>
                <p className="text-xs text-slate-400">أدخل بيانات علامتك التجارية واللوجو والألوان التي ستظهر على كافة الواجهات وبوالص الشحن المطبوعة.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">اسم الشركة (يظهر في البوالص والترويسات)</label>
                  <input 
                    type="text" 
                    value={companyName} 
                    onChange={e => setCompanyName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">اسم العلامة التجارية (English / Arabic Short Name)</label>
                  <input 
                    type="text" 
                    value={brandName} 
                    onChange={e => setBrandName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">شعار نصي ترويجي (Slogan)</label>
                <input 
                  type="text" 
                  value={slogan} 
                  onChange={e => setSlogan(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Logo Customization */}
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/60 space-y-3">
                  <span className="text-xs font-bold text-slate-300 block">شعار الشركة (اللوجو)</span>
                  
                  <div className="flex items-center gap-3 justify-end">
                    <div className="w-12 h-12 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center text-2xl overflow-hidden">
                      {logoCustom ? (
                        <img src={logoCustom} alt="Logo" className="w-full h-full object-contain" />
                      ) : (
                        logoEmoji
                      )}
                    </div>
                    
                    <div className="space-y-1 text-right flex-1">
                      <span className="text-[10px] text-slate-400 block">اختر رمز سريع أو ارفع ملف صورة مخصص</span>
                      <div className="flex gap-1 justify-end">
                        {['📦', '🚚', '🚀', '✈️', '⚡', '🌐'].map(emoji => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => { setLogoEmoji(emoji); setLogoCustom(undefined); }}
                            className={`w-7 h-7 text-sm rounded ${logoEmoji === emoji && !logoCustom ? 'bg-emerald-500 text-white' : 'bg-slate-800 hover:bg-slate-700'}`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-2 flex items-center justify-between">
                    <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-[10px] font-bold text-slate-300 border border-slate-700 flex items-center gap-1">
                      <Upload size={10} /> رفع صورة لوجو
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                    <span className="text-[9px] text-slate-500">صيغة PNG أو JPG مناسبة للطباعة</span>
                  </div>
                </div>

                {/* Identity Colors */}
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/60 space-y-3">
                  <span className="text-xs font-bold text-slate-300 block">ألوان الهوية البصرية الأساسية</span>
                  
                  <div className="grid grid-cols-2 gap-3 text-right">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 block">اللون الأساسي</span>
                      <div className="flex items-center gap-1.5 justify-end">
                        <span className="text-[11px] font-mono text-slate-300">{primaryColor}</span>
                        <input 
                          type="color" 
                          value={primaryColor} 
                          onChange={e => setPrimaryColor(e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer bg-transparent border-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 block">اللون الثانوي</span>
                      <div className="flex items-center gap-1.5 justify-end">
                        <span className="text-[11px] font-mono text-slate-300">{secondaryColor}</span>
                        <input 
                          type="color" 
                          value={secondaryColor} 
                          onChange={e => setSecondaryColor(e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer bg-transparent border-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-2">
                    <span className="text-[10px] text-slate-400 block mb-1">لوحات ألوان احترافية جاهزة:</span>
                    <div className="flex flex-wrap gap-1 justify-end">
                      {colorPresets.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => { setPrimaryColor(preset.primary); setSecondaryColor(preset.secondary); }}
                          title={preset.name}
                          className="w-5 h-5 rounded-full border border-slate-700 flex overflow-hidden hover:scale-110 transition-transform"
                        >
                          <span className="w-1/2 h-full" style={{ backgroundColor: preset.primary }} />
                          <span className="w-1/2 h-full" style={{ backgroundColor: preset.secondary }} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Address & Contact Details */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2 justify-end">
                  <span>بيانات الاتصال والعناوين الرسمية</span>
                  <Phone className="text-emerald-400" size={20} />
                </h2>
                <p className="text-xs text-slate-400">ستظهر هذه المعلومات في تذييل البوالص والتقارير المطبوعة للتواصل السريع مع عملائك وسائقي الشحن.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">أرقام هواتف الدعم (المستلم والمندوب)</label>
                  <input 
                    type="text" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono"
                    placeholder="مثال: 19991 / 01025556633"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">البريد الإلكتروني الرسمي</label>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">العنوان الجغرافي للمقر الرئيسي</label>
                <input 
                  type="text" 
                  value={address} 
                  onChange={e => setAddress(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">الموقع الإلكتروني الرسمي</label>
                  <input 
                    type="text" 
                    value={website} 
                    onChange={e => setWebsite(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">رابط واتساب للتواصل المباشر</label>
                  <input 
                    type="text" 
                    value={whatsapp} 
                    onChange={e => setWhatsapp(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">رابط صفحة فيسبوك</label>
                  <input 
                    type="text" 
                    value={facebook} 
                    onChange={e => setFacebook(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-right text-[11px] focus:border-emerald-500 outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">رابط حساب إنستجرام</label>
                  <input 
                    type="text" 
                    value={instagram} 
                    onChange={e => setInstagram(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-right text-[11px] focus:border-emerald-500 outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">قناة تيليجرام للدعم</label>
                  <input 
                    type="text" 
                    value={telegram} 
                    onChange={e => setTelegram(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-right text-[11px] focus:border-emerald-500 outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Registry & Legal Info */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2 justify-end">
                  <span>البيانات الرسمية والسجلات الضريبية</span>
                  <Shield className="text-emerald-400" size={20} />
                </h2>
                <p className="text-xs text-slate-400">بيانات السجل التجاري والملف الضريبي لضمان الصبغة القانونية للشحنات وتقديم بوالص معتمدة للعملاء والمصالح الحكومية.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">رقم السجل التجاري (اختياري)</label>
                  <input 
                    type="text" 
                    value={commercialRegistry} 
                    onChange={e => setCommercialRegistry(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono"
                    placeholder="مثل: 1058204"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">الرقم الضريبي الموحد (اختياري)</label>
                  <input 
                    type="text" 
                    value={taxNumber} 
                    onChange={e => setTaxNumber(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono"
                    placeholder="مثل: 425-985-214"
                  />
                </div>
              </div>

              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-700/60 space-y-3 mt-4">
                <span className="text-xs font-bold text-slate-300 block">صورة خلفية شاشة الدخول والتأمين المكتبي</span>
                <p className="text-[10px] text-slate-400">قم بتخصيص الواجهة الجمالية التي تظهر في بداية تشغيل البرنامج بدون تعديل أي سطر برمجي.</p>
                
                <div className="flex items-center gap-3 justify-end">
                  <div className="w-24 h-14 bg-slate-800 rounded border border-slate-700 overflow-hidden relative">
                    <img src={loginBgUrl} alt="Background Preview" className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="space-y-1.5 text-right flex-1">
                    <span className="text-[10px] text-slate-400 block">أدخل رابط URL لصورة الخلفية أو اختر من المعرض:</span>
                    <input 
                      type="text" 
                      value={loginBgUrl} 
                      onChange={e => setLoginBgUrl(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-[10px] text-left font-mono focus:border-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-1">
                  {bgPresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLoginBgUrl(preset.url)}
                      className={`px-2.5 py-1 rounded text-[10px] border transition-all ${loginBgUrl === preset.url ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'}`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: System Sequence & Setup Parameters */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2 justify-end">
                  <span>إعدادات الترقيم التلقائي للبوالص</span>
                  <FileText className="text-emerald-400" size={20} />
                </h2>
                <p className="text-xs text-slate-400">إدارة أرقام التتبع التلقائية وصيغها لضمان تتبع غير مكرر مع أنظمة الباركود والـ QR Code.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">بادئة الباركود والتتبع (Prefix)</label>
                  <input 
                    type="text" 
                    value={trackingPrefix} 
                    onChange={e => setTrackingPrefix(e.target.value.toUpperCase().slice(0, 5))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono font-bold"
                    maxLength={5}
                    placeholder="مثل: GLB"
                    required
                  />
                  <p className="text-[10px] text-slate-500 leading-normal">تتحكم بالأحرف الأولى لرقم التتبع (مثل {trackingPrefix}260710001).</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">بداية التسلسل الرقمي (Sequence Start)</label>
                  <input 
                    type="number" 
                    value={nextTrackingSequence} 
                    onChange={e => setNextTrackingSequence(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono"
                    required
                  />
                  <p className="text-[10px] text-slate-500 leading-normal">بداية رقم تسلسل تتبع بوالص عملائك لضمان عدم التداخل.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">مقاس ورق الطباعة الافتراضي</label>
                  <select 
                    value={defaultPaperSize} 
                    onChange={e => setDefaultPaperSize(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none"
                  >
                    <option value="A4">A4 (ورق قياسي متكامل)</option>
                    <option value="A5">A5 (نصف صفحة قياسية)</option>
                    <option value="A6">A6 (ورق لاصق حراري للبوالص)</option>
                    <option value="Label">Label Printer (بكرة طابعة ملصقات صغيرة)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">مسار حفظ ملفات البوالص الافتراضي</label>
                  <input 
                    type="text" 
                    value={defaultSavePath} 
                    onChange={e => setDefaultSavePath(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-right text-xs focus:border-emerald-500 outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-3 justify-end text-right mt-3 text-emerald-400">
                <div>
                  <strong className="text-xs font-bold block mb-0.5">جاهز للتحميل والتشغيل بدون إنترنت</strong>
                  <span className="text-[10px] leading-relaxed block text-slate-300">
                    أنت تقوم بتثبيت النظام بشكل مستقل وآمن. سيتم تخزين كافة البيانات والصور التي قمت برفعها محلياً داخل قاعدة بيانات SQLite3 المدمجة.
                  </span>
                </div>
                <CheckCircle size={28} className="shrink-0 text-emerald-400" />
              </div>
            </div>
          )}

          {/* Buttons Navigation */}
          <div className="pt-6 border-t border-slate-700/50 flex items-center justify-between mt-8">
            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(prev => prev + 1)}
                className="mr-auto bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md transition-all"
              >
                المتابعة <ArrowLeft size={14} />
              </button>
            ) : (
              <button
                type="submit"
                className="mr-auto bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs px-6 py-3 rounded-xl flex items-center gap-1.5 shadow-md transition-all scale-105 active:scale-100"
              >
                حفظ وإطلاق النظام المكتبي <CheckCircle size={15} />
              </button>
            )}

            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(prev => prev - 1)}
                className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all"
              >
                <ArrowRight size={14} /> السابق
              </button>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}
