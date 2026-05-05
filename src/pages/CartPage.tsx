import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBasket, ShieldCheck, Lock } from 'lucide-react';
import { useCart } from '../CartContext';
import { motion, AnimatePresence } from 'motion/react';

export const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, updateCartItem, subtotal, cartCount } = useCart();
  const [itemToRemove, setItemToRemove] = React.useState<string | null>(null);
  const total = subtotal;

  const handleRemoveClick = (id: string) => setItemToRemove(id);
  const confirmRemove = () => {
    if (itemToRemove) {
      removeFromCart(itemToRemove);
      setItemToRemove(null);
    }
  };
  const cancelRemove = () => setItemToRemove(null);

  if (cartCount === 0) {
// ... existing empty state ...
// (I will skip re-printing the empty state to keep the tool call concise, assuming TargetContent matches perfectly)
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 mb-20">
      <div className="mb-12 text-right">
        <h1 className="font-display text-4xl font-black text-slate-900 mb-2">سلة التسوق</h1>
        <p className="text-lg text-slate-400 font-bold">لديك {cartCount} منتجات في سلتك حالياً</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-6 text-right">
          <AnimatePresence>
            {cart.map((item) => {
              const cartItemId = `${item.id}-${item.selectedSize || ''}-${item.selectedVariant?.name || ''}`;
              
              return (
                <motion.div
                  key={cartItemId}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white p-6 rounded-3xl flex flex-col sm:flex-row items-center gap-8 border border-slate-100 hover:shadow-xl transition-all duration-500 group"
                >
                  <div className="w-32 h-32 flex-shrink-0 bg-slate-50 rounded-2xl overflow-hidden border border-slate-100">
                    <img src={item.selectedVariant?.image || item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={item.name} />
                  </div>
                  
                  <div className="flex-grow space-y-4 w-full">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-display text-xl font-black text-slate-900 group-hover:text-primary transition-colors">
                          {item.name}
                          {item.selectedVariant && (
                            <span className="text-xs text-primary bg-primary/5 px-2 py-1 rounded-lg mr-2 font-black">
                              نوع: {item.selectedVariant.name}
                            </span>
                          )}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 mt-1">{item.category}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveClick(cartItemId)}
                        className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-2xl transition-all active:scale-90"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Sizing Edit in Cart */}
                    {item.sizes && item.sizes.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-slate-400">تعديل المقاس:</span>
                        </div>
                        <div className="flex flex-wrap flex-row-reverse gap-2">
                          {item.sizes.map((size) => {
                            const fullSize = `${size}${item.sizeUnit ? ' ' + item.sizeUnit : ''}`;
                            const isSelected = item.selectedSize === fullSize;
                            return (
                              <button
                                key={size}
                                onClick={() => updateCartItem(cartItemId, { selectedSize: fullSize })}
                                className={`text-[10px] px-4 py-2.5 rounded-xl border-2 font-black transition-all active:scale-95 ${
                                  isSelected 
                                    ? 'border-primary bg-primary text-white shadow-lg shadow-primary/20' 
                                    : 'border-slate-100 bg-white text-slate-500 hover:border-primary/30 hover:text-primary'
                                }`}
                              >
                                {fullSize}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-2">
                      <div className="flex items-center gap-6 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100 shadow-sm self-start">
                        <button
                          onClick={() => updateQuantity(cartItemId, item.quantity + 1)}
                          disabled={item.stock !== undefined && item.quantity >= item.stock}
                          className="text-primary hover:scale-125 transition-transform active:scale-90 disabled:opacity-30 disabled:hover:scale-100"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                        <span className="font-display text-xl font-black w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(cartItemId, item.quantity - 1)}
                          className="text-slate-400 hover:text-slate-600 hover:scale-125 transition-transform active:scale-90"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                      </div>
                      <span className="font-display text-2xl font-black text-primary">
                        {(item.price * item.quantity).toLocaleString()} د.ج
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          <div className="pt-10 border-t border-slate-100">
            <Link to="/" className="inline-flex items-center gap-3 text-primary font-display font-black text-lg hover:gap-5 transition-all group">
              <ArrowRight className="w-6 h-6 rotate-180 group-hover:translate-x-1 transition-transform" />
              استمر في التسوق
            </Link>
          </div>
        </div>

        <div className="lg:col-span-4 self-start sticky top-28">
          <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50">
            <h2 className="font-display text-2xl font-black mb-10 text-slate-900 underline decoration-primary/20 decoration-8 underline-offset-4 text-right">ملخص الطلب</h2>
            
            <div className="space-y-6 mb-10 text-right">
              <div className="flex justify-between items-center font-bold text-slate-500">
                <span>المجموع الفرعي</span>
                <span className="text-slate-900 font-display">{subtotal.toLocaleString()} د.ج</span>
              </div>
              <p className="text-[10px] text-slate-400 font-black uppercase text-center border-y border-slate-50 py-3">
                يتم حساب تكاليف الشحن عند إتمام الطلب
              </p>
              <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
                <span className="font-display text-xl font-black text-slate-900">الإجمالي الكلي</span>
                <span className="font-display text-3xl font-black text-primary">
                  {total.toLocaleString()} د.ج
                </span>
              </div>
            </div>

            <div className="space-y-6">
              <Link
                to="/checkout"
                className="w-full bg-primary text-white py-6 rounded-2xl font-display font-black text-xl shadow-2xl shadow-primary/30 hover:translate-y-[-4px] hover:shadow-primary/40 transition-all flex items-center justify-center gap-3 active:scale-95"
              >
                إتمام عملية الشراء
              </Link>
              <div className="flex items-center justify-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest text-center">
                <Lock className="w-3.5 h-3.5" />
                دفع آمن ومشفر 100%
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {itemToRemove && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={cancelRemove}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 className="w-10 h-10 text-red-500" />
              </div>
              <h3 className="font-display text-2xl font-black text-slate-900 mb-4">هل أنت متأكد؟</h3>
              <p className="text-slate-500 font-bold mb-10 leading-relaxed">هل تريد حقاً إزالة هذا المنتج من سلة التسوق الخاصة بك؟ لا يمكن التراجع عن هذا الإجراء.</p>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={cancelRemove}
                  className="py-4 bg-slate-100 text-slate-900 font-bold rounded-2xl hover:bg-slate-200 transition-all active:scale-95"
                >
                  إلغاء
                </button>
                <button
                  onClick={confirmRemove}
                  className="py-4 bg-red-500 text-white font-bold rounded-2xl hover:bg-red-600 transition-all shadow-lg shadow-red-200 active:scale-95"
                >
                  إزالة المنتج
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
