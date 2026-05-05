import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Mail, Phone, ArrowRight, CheckCircle2, Loader2, ChevronLeft } from 'lucide-react';
import { useCart } from '../CartContext';
import { useSettings } from '../SettingsContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { collection, addDoc, serverTimestamp, writeBatch, doc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firebaseUtils';
import { ALGERIA_REGIONS } from '../data/algeria';

export const CheckoutPage = () => {
  const { cart, subtotal, clearCart } = useCart();
  const { settings } = useSettings();
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    region: 'الجزائر',
    neighborhood: '',
    address: '',
    paymentMethod: 'cash_on_delivery',
    hp_email: '' // Honeypot field
  });

  const availableCommunes = ALGERIA_REGIONS[formData.region] || [];

  useEffect(() => {
    // If the currently selected neighborhood (commune) is not in the new wilaya list, reset it
    if (availableCommunes.length > 0 && !availableCommunes.includes(formData.neighborhood)) {
      setFormData(prev => ({ ...prev, neighborhood: availableCommunes[0] }));
    }
  }, [formData.region]);

  const shippingRate = settings.shippingRates?.[formData.region] || 0;
  const total = subtotal + shippingRate;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validatePhone = (phone: string) => {
    const algeriaPhoneRegex = /^0[567]\d{8}$/;
    return algeriaPhoneRegex.test(phone);
  };

  const handleCheckout = async () => {
    // Honeypot check
    if (formData.hp_email) {
      console.warn("Honeypot caught a bot");
      toast.error('تم رفض الطلب');
      return;
    }

    if (!formData.customerName || !formData.customerPhone || !formData.neighborhood || !formData.address) {
      toast.error('يرجى إكمال جميع البيانات المطلوبة');
      return;
    }

    if (!validatePhone(formData.customerPhone)) {
      toast.error('يرجى إدخال رقم هاتف جزائري صحيح (مثال: 0550123456)');
      return;
    }

    // Rate limiting check
    const lastOrderTime = localStorage.getItem('last_order_timestamp');
    const now = Date.now();
    if (lastOrderTime && now - parseInt(lastOrderTime) < 120000) { // 2 minutes
      toast.error('يرجى الانتظار قليلاً قبل إرسال طلب آخر');
      return;
    }

    setIsSubmitting(true);
    try {
      const batch = writeBatch(db);
      const orderRef = doc(collection(db, 'orders'));
      
      const { hp_email, ...actualFormData } = formData;
      
      const orderData = {
        ...actualFormData,
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: item.quantity
        })),
        total,
        status: 'pending',
        createdAt: serverTimestamp()
      };

      batch.set(orderRef, orderData);

      // Deduct stock for each item
      cart.forEach(item => {
        const productRef = doc(db, 'products', item.id);
        batch.update(productRef, {
          stock: increment(-item.quantity)
        });
      });

      await batch.commit();
      
      localStorage.setItem('last_order_timestamp', Date.now().toString());
      
      setOrderNumber(orderRef.id.slice(0, 8).toUpperCase());
      setIsSuccess(true);
      toast.success('تم إرسال طلبك بنجاح');
      clearCart();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
      toast.error('حدث خطأ أثناء إتمام الطلب');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-slate-50 text-center max-w-lg w-full space-y-8"
        >
          <div className="relative inline-block">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 12, delay: 0.2 }}
              className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-white mx-auto shadow-2xl shadow-green-200"
            >
              <CheckCircle2 className="w-12 h-12" />
            </motion.div>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -top-2 -right-2 w-6 h-6 bg-green-200 rounded-full blur-xl"
            />
          </div>
          <div className="space-y-4">
            <h2 className="font-display text-4xl font-black text-slate-900 tracking-tight">تم استلام طلبك بنجاح!</h2>
            <p className="text-slate-500 font-body leading-relaxed">
              شكراً لتسوقك معنا. رقم طلبك هو <span className="text-primary font-black">#{orderNumber}</span>. سنقوم بالتواصل معك قريباً لتأكيد تفاصيل الشحن.
            </p>
          </div>
          <div className="pt-6">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-3 bg-primary text-white font-display font-bold px-12 py-5 rounded-3xl shadow-xl shadow-primary/30 hover:translate-y-[-4px] transition-all active:scale-95"
            >
              العودة للرئيسية
              <ArrowRight className="w-5 h-5 rotate-180" />
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-12 md:px-6">
      <div className="mb-12 flex items-center justify-between border-b border-slate-100 pb-8">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-400">
          <Link to="/cart" className="hover:text-primary transition-colors">السلة</Link>
          <ChevronLeft className="w-4 h-4" />
          <span className="text-primary font-black">إتمام الطلب</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-black">1</div>
            <span className="font-display font-bold text-primary">المعلومات</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Customer Information Form */}
        <div className="lg:col-span-8 space-y-12 text-right">
          <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-50">
            <h2 className="font-display text-3xl font-black text-primary mb-10 border-r-8 border-primary pr-6">بيانات العميل</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="block text-sm font-black text-slate-900 pr-2">الاسم الكامل *</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  placeholder="أدخل اسمك الثلاثي"
                  className="w-full px-5 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-right font-display"
                />
              </div>

              {/* Honeypot field - hidden from users */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="email"
                  name="hp_email"
                  value={formData.hp_email}
                  onChange={handleInputChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-black text-slate-900 pr-2">رقم الهاتف *</label>
                <div className="relative group">
                  <input
                    type="tel"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleInputChange}
                    placeholder="05XXXXXXXX"
                    className="w-full pl-14 pr-5 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all text-left font-display ltr outline-none focus:ring-4 focus:ring-primary/5"
                    dir="ltr"
                  />
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center gap-2 text-slate-300 group-focus-within:text-primary transition-colors border-r pr-3">
                    <Phone className="w-4 h-4" />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-black text-slate-900 pr-2">الولاية *</label>
                <div className="relative">
                  <select 
                    name="region"
                    value={formData.region}
                    onChange={handleInputChange}
                    className="w-full px-5 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all text-right font-display appearance-none cursor-pointer outline-none focus:ring-4 focus:ring-primary/5"
                  >
                    {Object.keys(ALGERIA_REGIONS).map((wilaya) => (
                      <option key={wilaya} value={wilaya}>{wilaya}</option>
                    ))}
                  </select>
                  <ChevronLeft className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none -rotate-90" />
                </div>
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-black text-slate-900 pr-2">البلدية *</label>
                <div className="relative">
                  <select 
                    name="neighborhood"
                    value={formData.neighborhood}
                    onChange={handleInputChange}
                    className="w-full px-5 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all text-right font-display appearance-none cursor-pointer outline-none focus:ring-4 focus:ring-primary/5"
                  >
                    {availableCommunes.map((commune) => (
                      <option key={commune} value={commune}>{commune}</option>
                    ))}
                  </select>
                  <ChevronLeft className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none -rotate-90" />
                </div>
              </div>
              <div className="md:col-span-2 space-y-3">
                <label className="block text-sm font-black text-slate-900 pr-2">العنوان التفصيلي *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="اسم الشارع، رقم البناء، رقم الشقة"
                  rows={2}
                  className="w-full px-5 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all text-right font-display outline-none focus:ring-4 focus:ring-primary/5"
                ></textarea>
              </div>
              <div className="md:col-span-2 space-y-3">
                <label className="block text-sm font-black text-slate-900 pr-2">ملاحظات إضافية (اختياري)</label>
                <textarea
                  name="notes"
                  onChange={handleInputChange}
                  placeholder="أي معلومات إضافية للمساعدة في التوصيل (مثلاً: قرب المسجد الكبير)"
                  rows={2}
                  className="w-full px-5 py-4 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all text-right font-display outline-none focus:ring-4 focus:ring-primary/5"
                ></textarea>
              </div>
            </div>
          </section>
        </div>

        {/* Order Review */}
        <aside className="lg:col-span-4 sticky top-28">
           <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-50 space-y-8">
            <h3 className="font-display text-2xl font-black text-slate-900 border-b border-slate-50 pb-6 text-right">ملخص الطلب</h3>
            
            <div className="space-y-6 max-h-[300px] overflow-y-auto scrollbar-hide">
              {cart.map((item) => {
                const itemKey = `${item.id}-${item.selectedSize || ''}-${item.selectedVariant?.name || ''}`;
                return (
                  <div key={itemKey} className="flex flex-row-reverse items-center gap-4 group">
                    <div className="w-20 h-20 rounded-2xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100">
                      <img src={item.selectedVariant?.image || item.image} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={item.name} />
                    </div>
                    <div className="flex-1 text-right">
                      <h4 className="font-display font-black text-sm text-slate-900 line-clamp-1">{item.name}</h4>
                      {item.selectedSize && <p className="text-[10px] font-bold text-slate-400">المقاس: {item.selectedSize}</p>}
                      <div className="flex flex-row-reverse justify-between items-center mt-2">
                         <span className="text-primary font-black text-sm">{(item.price * item.quantity).toLocaleString()} د.ج</span>
                         <span className="text-xs font-bold text-slate-400">الكمية: {item.quantity}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-6 border-t border-slate-50 space-y-4 text-right">
              <div className="flex justify-between flex-row-reverse text-sm font-bold text-slate-400">
                <span>المجموع الفرعي</span>
                <span className="text-slate-900">{subtotal.toLocaleString()} د.ج</span>
              </div>
              <div className="flex justify-between flex-row-reverse text-sm font-bold text-slate-400">
                <span>رسوم التوصيل</span>
                <span className="text-primary">{shippingRate > 0 ? `${shippingRate.toLocaleString()} د.ج` : 'مجاناً'}</span>
              </div>
              <div className="flex justify-between flex-row-reverse items-center pt-4">
                <span className="font-display text-xl font-black text-slate-900">الإجمالي الكلي</span>
                <span className="bg-primary/5 text-primary px-4 py-1.5 rounded-2xl font-display font-black text-2xl">
                  {total.toLocaleString()} د.ج
                </span>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              disabled={isSubmitting || cart.length === 0}
              className="w-full bg-primary text-white font-display font-black py-6 rounded-2xl shadow-2xl shadow-primary/30 hover:translate-y-[-4px] transition-all flex items-center justify-center gap-3 active:scale-95 group disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {isSubmitting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  تأكيد الطلب الآن
                  <ArrowRight className="w-6 h-6 rotate-180 group-hover:-translate-x-2 transition-transform" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center pt-4">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              تسوق آمن ومشفر 100%
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};
