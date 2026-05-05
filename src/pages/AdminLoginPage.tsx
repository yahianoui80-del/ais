import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, User, ShieldCheck, ArrowRight, Info, Eye, LogIn, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useSettings } from '../SettingsContext';

export const AdminLoginPage = () => {
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hp_field, setHpField] = useState('');

  const handleGoogleLogin = async () => {
    if (isLoading) return;

    // Throttling Check
    const lastLoginAttempt = localStorage.getItem('last_login_attempt');
    if (lastLoginAttempt && Date.now() - parseInt(lastLoginAttempt) < 2000) {
      setError('يرجى الانتظار قليلاً');
      return;
    }
    localStorage.setItem('last_login_attempt', Date.now().toString());

    setIsLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    // Some browsers block popups if there is any async delay (like state updates) before opening.
    // We try to call this as directly as possible.
    try {
      await signInWithPopup(auth, provider);
      navigate('/admin/dashboard');
    } catch (err: any) {
      if (err.code !== 'auth/cancelled-popup-request') {
        console.error('Google Sign-In Error:', err);
      }
      
      if (err.code === 'auth/popup-blocked') {
        setError('عذراً، قام المتصفح بحظر النافذة المنبثقة. يرجى السماح للمنبثقات لهذا الموقع أو المحاولة مرة أخرى.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        // Ignore user cancellation/overlap
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.');
      } else {
        setError('فشل تسجيل الدخول بجوجل: ' + (err.message || 'خطأ غير معروف'));
      }
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (hp_field) {
      setError('تم حظر الوصول');
      return;
    }

    // Throttling Check
    const lastLoginAttempt = localStorage.getItem('last_login_attempt');
    if (lastLoginAttempt && Date.now() - parseInt(lastLoginAttempt) < 3000) {
      setError('يرجى الانتظار قليلاً');
      return;
    }
    localStorage.setItem('last_login_attempt', Date.now().toString());

    setIsLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/admin/dashboard');
    } catch (err: any) {
      console.error(err);
      let message = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
      if (err.code === 'auth/operation-not-allowed') {
        message = 'طريقة تسجيل الدخول هذه غير مفعلة في Firebase Console.';
      } else if (err.code === 'auth/too-many-requests') {
        message = 'تم حظر المحاولات مؤقتاً بسبب كثرة الطلبات الفاشلة. يرجى المحاولة لاحقاً.';
      }
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-surface to-slate-100/50 relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-primary-container/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative w-full max-w-[480px] z-10">
        <motion.div
           initial={{ opacity: 0, y: 40 }}
           animate={{ opacity: 1, y: 0 }}
           className="bg-white/80 backdrop-blur-2xl border border-white rounded-[3rem] shadow-[0_32px_64px_rgba(0,0,0,0.04)] p-12 md:p-16"
        >
          <div className="flex flex-col items-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 10, stiffness: 100 }}
              className="w-20 h-20 bg-primary-container rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-primary-container/30"
            >
              <ShieldCheck className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="font-display text-4xl font-black text-slate-900 mb-4">لوحة التحكم</h1>
            <p className="font-body text-slate-500 text-center text-lg">أهلاً بك مرة أخرى، يرجى تسجيل الدخول للمتابعة</p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-black text-center">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <button
               onClick={handleGoogleLogin}
               disabled={isLoading}
               className="w-full h-16 bg-white border-2 border-slate-100 text-slate-700 font-display font-black text-lg rounded-2xl shadow-sm hover:border-primary hover:text-primary transition-all duration-300 flex items-center justify-center gap-4 group active:scale-95 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin text-primary" /> : (
                <>
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
                  تسجيل الدخول بجوجل
                </>
              )}
            </button>

            <div className="relative h-px bg-slate-100 my-10">
               <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">أو عبر البريد</span>
            </div>

            <form onSubmit={handleLogin} className="space-y-8">
              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  value={hp_field}
                  onChange={(e) => setHpField(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-black text-slate-400 pr-2">اسم المستخدم (البريد)</label>
                <div className="relative group">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@luxury.com"
                    className="w-full h-16 pr-14 pl-6 bg-slate-50/50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary focus:bg-white transition-all duration-300 text-slate-900 font-display text-lg"
                  />
                  <User className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors w-6 h-6" />
                </div>
              </div>

              <div className="space-y-3 font-display">
                <div className="flex flex-row-reverse justify-between items-center px-1">
                  <label className="block text-sm font-black text-slate-400">كلمة المرور</label>
                </div>
                <div className="relative group">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-16 pr-14 pl-14 bg-slate-50/50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary focus:bg-white transition-all duration-300 text-slate-900 font-display text-lg"
                  />
                  <Lock className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors w-6 h-6" />
                </div>
              </div>

              <button
                 type="submit"
                 disabled={isLoading}
                 className="w-full h-16 bg-primary text-white font-display font-black text-xl rounded-2xl shadow-3xl shadow-primary/20 hover:bg-primary-container hover:translate-y-[-4px] active:scale-95 transition-all duration-300 flex items-center justify-center gap-3 group disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    تسجيل الدخول
                    <LogIn className="w-6 h-6 rotate-180 group-hover:translate-x-2 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-16 pt-10 border-t border-slate-50 text-center">
            <p className="text-sm font-bold text-slate-400">
              مخصص لمدراء النظام فقط 
              <Link to="/" className="text-primary font-black hover:underline px-2">العودة للمتجر</Link>
            </p>
          </div>
        </motion.div>

        <div className="mt-12 flex justify-center items-center gap-8">
          <Link to="/" className="text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-primary transition-colors">{settings.siteName}</Link>
          <div className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
          <button className="text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-primary transition-colors">سياسة الخصوصية</button>
          <div className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
          <button className="text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-primary transition-colors">الدعم الفني</button>
        </div>
      </div>
    </main>
  );
};

