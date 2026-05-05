import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useSettings } from '../SettingsContext';
import { FileText, Truck, RefreshCcw, ShieldCheck } from 'lucide-react';

const StaticPage = () => {
  const { pageKey } = useParams<{ pageKey: string }>();
  const { settings } = useSettings();

  if (!pageKey || !settings.pages || !['about', 'shipping', 'returns', 'terms'].includes(pageKey)) {
    return <Navigate to="/" replace />;
  }

  const page = settings.pages[pageKey as keyof typeof settings.pages];
  
  const getIcon = () => {
    switch (pageKey) {
      case 'about': return <FileText className="w-12 h-12" />;
      case 'shipping': return <Truck className="w-12 h-12" />;
      case 'returns': return <RefreshCcw className="w-12 h-12" />;
      case 'terms': return <ShieldCheck className="w-12 h-12" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 overflow-hidden text-right border border-slate-100">
          <div className="bg-primary p-12 text-white relative overflow-hidden">
            {/* Abstract Shapes */}
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-primary-container/20 rounded-full blur-3xl" />
            
            <div className="relative z-10 flex flex-col items-center gap-6">
              <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-md">
                {getIcon()}
              </div>
              <h1 className="text-4xl font-black font-display tracking-tight text-center">
                {page?.title}
              </h1>
            </div>
          </div>
          
          <div className="p-10 md:p-16">
            <div className="prose prose-slate prose-lg max-w-none prose-headings:font-display prose-headings:font-black prose-p:text-slate-600 prose-p:font-bold prose-p:leading-loose text-right">
              <div className="whitespace-pre-wrap">
                {page?.content}
              </div>
            </div>
            
            <div className="mt-16 pt-10 border-t border-slate-50 flex flex-col items-center gap-6">
              <p className="text-slate-300 font-bold text-xs uppercase tracking-widest">
                هل لديك استفسار آخر؟
              </p>
              <div className="flex gap-4">
                {settings.contactPhone && (
                  <a 
                    href={`tel:${settings.contactPhone}`}
                    className="px-8 py-4 bg-primary text-white rounded-2xl font-black shadow-xl shadow-primary/20 hover:translate-y-[-4px] active:scale-95 transition-all"
                  >
                    اتصل بنا الآن
                  </a>
                )}
                <button 
                  onClick={() => window.history.back()}
                  className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-200 transition-all"
                >
                  العودة للمتجر
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default StaticPage;
