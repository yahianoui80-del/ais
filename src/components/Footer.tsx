import React from 'react';
import { Send, Mail, Phone, MapPin, Share2, Rss } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useSettings } from '../SettingsContext';

export const Footer = () => {
  const { settings } = useSettings();
  
  return (
    <footer className="bg-white border-t border-slate-50 w-full pt-16 pb-12 md:pb-16 px-8">
      <div className="max-w-4xl mx-auto text-center space-y-10">
        {/* Logo & Description */}
        <div className="space-y-4">
          <h2 className="text-3xl font-black text-slate-900 font-display">{settings.siteName}</h2>
          <p className="text-slate-400 font-bold leading-relaxed text-sm max-w-lg mx-auto">
            {settings.description}
          </p>
        </div>

        {/* Links & Contact */}
        <div className="flex flex-col items-center gap-8">
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm font-black text-slate-500 uppercase tracking-wider">
            <Link to="/" className="hover:text-primary transition-colors">الرئيسية</Link>
            <Link to="/page/about" className="hover:text-primary transition-colors">من نحن</Link>
            <Link to="/page/shipping" className="hover:text-primary transition-colors">الشحن والتوصيل</Link>
            <Link to="/page/returns" className="hover:text-primary transition-colors">سياسة الاسترجاع</Link>
            <Link to="/page/terms" className="hover:text-primary transition-colors">الشروط والأحكام</Link>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs font-bold text-slate-400 font-mono">
            {settings.contactEmail && (
              <div className="flex items-center gap-2">
                <span>{settings.contactEmail}</span>
                <Mail className="w-3.5 h-3.5" />
              </div>
            )}
            {settings.contactPhone && (
              <div className="flex items-center gap-2">
                <span>{settings.contactPhone}</span>
                <Phone className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        </div>

        {/* Social Links */}
        <div className="flex justify-center gap-4">
          {[Share2, Rss].map((Icon, idx) => (
            <a key={idx} href="#" className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 hover:text-primary hover:bg-primary/5 transition-all active:scale-95">
              <Icon className="w-5 h-5" />
            </a>
          ))}
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-slate-50">
          <p className="text-slate-300 font-bold text-[10px] uppercase tracking-[0.3em]">
            © {new Date().getFullYear()} {settings.siteName}. جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </footer>
  );
};
