import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Star, ShoppingBag, Heart, ShieldCheck, Truck, Plus, Minus, CheckCircle2, Loader2 } from 'lucide-react';
import { useCart } from '../CartContext';
import { ProductCard } from '../components/ProductCard';
import { toast } from 'react-hot-toast';
import { doc, getDoc, collection, query, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product, ProductVariant } from '../types';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  useEffect(() => {
    const fetchProductData = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() } as Product;
          setProduct(data);
          if (data.sizes && data.sizes.length > 0) {
            setSelectedSize(`${data.sizes[0]}${data.sizeUnit ? ' ' + data.sizeUnit : ''}`);
          }
          if (data.variants && data.variants.length > 0) {
            setSelectedVariant(data.variants[0]);
          }
        }
// ... rest of fetchProductData ...

        // Fetch some related products
        const relatedQuery = query(collection(db, 'products'), limit(4));
        const relatedSnap = await getDocs(relatedQuery);
        const related = relatedSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        setRelatedProducts(related);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductData();
    window.scrollTo(0, 0);
  }, [id]);

  const [isAdded, setIsAdded] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-slate-400 font-bold">جاري تحميل تفاصيل المنتج...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
        <h2 className="font-display text-2xl font-black text-slate-900">هذا المنتج غير موجود</h2>
        <Link to="/" className="bg-primary text-white px-8 py-3 rounded-2xl font-display font-bold">العودة للمتجر</Link>
      </div>
    );
  }

  const thumbnails = [product.image, ...(product.images || [])]; 

  const isOutOfStock = product.stock !== undefined && product.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, selectedSize, selectedVariant || undefined);
    setIsAdded(true);
    toast.success(`تمت إضافة ${product.name} إلى السلة`);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const toggleFavorite = () => {
    const nextState = !isFavorite;
    setIsFavorite(nextState);
    if (nextState) {
      toast.success('تمت الإضافة للمفضلة', {
        icon: '❤️',
      });
    } else {
      toast('تمت الإزالة من المفضلة', {
        icon: '💔',
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12 mb-20">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm font-bold text-slate-400">
        <Link to="/" className="hover:text-primary transition-colors">الرئيسية</Link>
        <ChevronLeft className="w-4 h-4" />
        <span className="text-slate-900 line-clamp-1">{product.category}</span>
        <ChevronLeft className="w-4 h-4" />
        <span className="text-slate-900 line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative">
        {/* Background Blobs for 3D depth */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-[5%] right-[2%] w-64 h-64 bg-primary/5 rounded-full filter blur-3xl animate-blob" />
          <div className="absolute bottom-[10%] left-[5%] w-80 h-80 bg-blue-100/30 rounded-full filter blur-3xl animate-blob animation-delay-2000" />
        </div>

        {/* Product Gallery */}
        <div className="lg:col-span-7 flex flex-col md:flex-row gap-6 perspective-1000 z-10">
          {/* Thumbnails */}
          <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-y-auto pb-4 md:pb-0 scrollbar-hide shrink-0 order-2 md:order-1">
            {thumbnails.map((thumb, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(idx)}
                className={`w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden shrink-0 transition-all border-2 ${
                  activeTab === idx ? 'border-primary shadow-lg scale-105' : 'border-transparent hover:border-slate-200'
                }`}
              >
                <img src={thumb} className="w-full h-full object-cover" alt={`Thumb ${idx}`} />
              </button>
            ))}
          </div>

          {/* Main Image with 3D elements */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, rotateY: 15 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 aspect-[4/5] rounded-[2.5rem] overflow-hidden bg-white shadow-2xl border border-slate-50 order-1 md:order-2 group preserve-3d"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={selectedVariant ? selectedVariant.image : activeTab}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.4 }}
                src={selectedVariant ? selectedVariant.image : thumbnails[activeTab]}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]"
                alt="Main"
              />
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          <div className="space-y-4">
            <div className="flex justify-between items-start flex-row-reverse">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs font-black">
                <Star className="w-4 h-4 fill-primary" />
                <span>الأكثر مبيعاً</span>
              </div>
              <span className={`px-4 py-1.5 rounded-full text-xs font-black ${isOutOfStock ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
                {isOutOfStock ? 'نفذ المخزون' : `متوفر: ${product.stock || 0}`}
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-black text-slate-900 leading-tight text-right">
              {product.name}
            </h1>
            <p className="text-lg text-slate-500 leading-relaxed font-body text-right">
              {product.description}
            </p>
          </div>

          <div className="flex items-end gap-3 justify-end">
            {product.oldPrice && (
              <span className="text-xl text-slate-400 line-through mb-1">
                {product.oldPrice.toLocaleString()} د.ج
              </span>
            )}
            <span className="font-display text-4xl font-black text-primary">
              {product.price.toLocaleString()} د.ج
            </span>
          </div>

          <div className="h-px w-full bg-slate-100" />

          {/* Options */}
          <div className="space-y-8">
            {product.variants && product.variants.length > 0 && (
              <div className="text-right">
                <span className="font-display font-bold text-slate-900 block mb-4 underline decoration-primary/30 decoration-4 underline-offset-4">اختر النوع:</span>
                <div className="flex gap-4 flex-row-reverse flex-wrap">
                  {product.variants.map((v) => (
                    <button
                      key={v.name}
                      onClick={() => setSelectedVariant(v)}
                      className={`flex flex-col items-center gap-2 p-2 rounded-2xl border-2 transition-all ${
                        selectedVariant?.name === v.name ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-100 bg-white">
                        <img src={v.image} className="w-full h-full object-cover" />
                      </div>
                      <span className="text-[10px] font-black">{v.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes && product.sizes.length > 0 && (
              <div className="text-right">
                <span className="font-display font-bold text-slate-900 block mb-4 underline decoration-primary/30 decoration-4 underline-offset-4">الحجم المتوفر:</span>
                <div className="flex gap-4 flex-row-reverse flex-wrap">
                  {product.sizes.map((size) => {
                    const fullSize = `${size}${product.sizeUnit ? ' ' + product.sizeUnit : ''}`;
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(fullSize)}
                        className={`px-8 py-3 rounded-2xl border-2 font-bold transition-all ${
                          selectedSize === fullSize ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400 hover:border-slate-300'
                        }`}
                      >
                        {fullSize}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="text-right">
              <span className="font-display font-bold text-slate-900 block mb-4 underline decoration-primary/30 decoration-4 underline-offset-4">الكمية:</span>
              <div className="inline-flex items-center border-2 border-slate-100 rounded-2xl p-1 bg-white shadow-sm flex-row-reverse">
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  disabled={isOutOfStock || (product.stock !== undefined && quantity >= product.stock)}
                  className="w-12 h-12 flex items-center justify-center text-primary group transition-all active:scale-90 disabled:opacity-30"
                >
                  <Plus className="w-5 h-5 group-hover:scale-110" />
                </button>
                <div className="w-14 text-center font-display text-2xl font-black">{quantity}</div>
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  disabled={isOutOfStock}
                  className="w-12 h-12 flex items-center justify-center text-slate-300 hover:text-slate-500 group transition-all active:scale-90 disabled:opacity-30"
                >
                  <Minus className="w-5 h-5 group-hover:scale-110" />
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row-reverse gap-4 pt-4">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || isAdded}
              className={`flex-1 ${isOutOfStock ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : isAdded ? 'bg-green-500 text-white' : 'bg-primary text-white'} py-5 rounded-3xl font-display font-bold text-xl shadow-2xl shadow-primary/30 hover:translate-y-[-4px] transition-all flex items-center justify-center gap-3 active:scale-95`}
            >
              {isOutOfStock ? (
                'نفذ المخزون'
              ) : isAdded ? (
                <>
                  <CheckCircle2 className="w-6 h-6" />
                  تمت الإضافة
                </>
              ) : (
                <>
                  <ShoppingBag className="w-6 h-6" />
                  إضافة إلى السلة
                </>
              )}
            </button>
            <button 
              onClick={toggleFavorite}
              className={`w-full sm:w-20 h-20 border-2 rounded-3xl flex items-center justify-center transition-all group active:scale-95 shadow-sm ${isFavorite ? 'border-red-100 bg-red-50 text-red-500' : 'border-slate-100 text-slate-300 hover:text-red-500 hover:border-red-50'}`}
            >
              <Heart className={`w-7 h-7 transition-all ${isFavorite ? 'fill-red-500' : 'group-hover:fill-red-500'}`} />
            </button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-4 p-5 rounded-3xl bg-slate-50 border border-slate-100/50">
              <div className="p-3 bg-white rounded-2xl text-primary shadow-sm">
                <Truck className="w-6 h-6" />
              </div>
              <div className="text-right">
                <span className="block font-black text-sm text-slate-900">شحن سريع</span>
                <span className="block text-xs font-bold text-slate-400 transition-colors">خلال 24-48 ساعة</span>
              </div>
            </div>
            <div className="flex items-center gap-4 p-5 rounded-3xl bg-slate-50 border border-slate-100/50">
              <div className="p-3 bg-white rounded-2xl text-primary shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="text-right">
                <span className="block font-black text-sm text-slate-900">أصلي 100%</span>
                <span className="block text-xs font-bold text-slate-400">ضمان الجودة</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="pt-20">
        <div className="flex justify-between items-center mb-10">
          <h2 className="font-display text-3xl font-black text-slate-900">منتجات قد تعجبك</h2>
          <Link to="/" className="text-primary font-display font-bold flex items-center gap-2 hover:underline group">
            عرض الكل
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
};
