import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ShoppingBag, Loader2, Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { useSettings } from '../SettingsContext';

export const HomePage = () => {
  const { settings } = useSettings();
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'products'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const prods = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setDbProducts(prods);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const featuredProduct = dbProducts[0] || { 
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80',
    name: 'Luxury Collection'
  };

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const categories = ['الكل', ...Array.from(new Set(dbProducts.map(p => p.category)))] as string[];
  
  const filteredProducts = dbProducts.filter(product => {
    const matchesCategory = activeCategory === 'الكل' || product.category === activeCategory;
    const searchLower = searchQuery.toLowerCase().trim();
    const matchesSearch = !searchLower || 
      product.name.toLowerCase().includes(searchLower) ||
      product.category.toLowerCase().includes(searchLower) ||
      (product.description && product.description.toLowerCase().includes(searchLower));
    
    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentPage(1);
  };

  const scrollToGrid = () => {
    document.getElementById('products-grid')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative overflow-hidden min-h-screen">
      {/* 3D Background Decorative Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[5%] w-64 h-64 bg-primary/10 rounded-full mix-blend-multiply filter blur-3xl animate-blob" />
        <div className="absolute top-[20%] right-[10%] w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute bottom-[20%] left-[20%] w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" />
      </div>

      <div className="relative z-10 space-y-16 py-8 px-4 sm:px-6">
        {/* Modern 3D-Centric Hero Section */}
        <section id="hero-section" className="relative min-h-[600px] flex flex-col md:flex-row items-center gap-12 max-w-7xl mx-auto pt-10 perspective-1000">
          <div className="flex-1 w-full text-right z-20">
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block py-2 px-6 bg-primary/10 text-primary border border-primary/20 rounded-full text-sm font-black mb-8 animate-pulse">
                تجربة تسوق ثلاثية الأبعاد
              </span>
              <h2 className="font-display text-5xl md:text-7xl font-black mb-8 leading-[1.1] text-slate-900">
                مستقبل <span className="text-primary">الفخامة</span> <br /> بين يديك الآن
              </h2>
              <p className="text-xl text-slate-500 mb-12 font-body max-w-xl leading-relaxed">
                نحن لا نبيع منتجات، نحن نقدم تحفاً فنية مصممة لتبرز شخصيتك الفريدة. استكشف مجموعتنا الفاخرة المصممة بدقة متناهية.
              </p>
              <div className="flex flex-wrap flex-row-reverse gap-6">
                <button 
                  onClick={scrollToGrid}
                  className="bg-primary text-white font-display font-black px-12 py-5 rounded-2xl hover:translate-y-[-8px] hover:shadow-2xl hover:shadow-primary/40 transition-all active:scale-95 text-lg"
                >
                  تسوق المجموعة
                </button>
                <button 
                  onClick={scrollToGrid}
                  className="bg-white text-slate-900 border-2 border-slate-100 font-display font-black px-12 py-5 rounded-2xl hover:bg-slate-50 transition-all active:scale-95 text-lg flex items-center gap-3"
                >
                  <ArrowRight className="w-6 h-6 rotate-180" />
                  شاهد العروض
                </button>
              </div>
            </motion.div>
          </div>

          <div className="flex-1 relative w-full h-[500px] md:h-[600px] preserve-3d">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotateY: -30 }}
              whileInView={{ opacity: 1, scale: 1, rotateY: -10 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative w-full h-full flex items-center justify-center"
            >
              {/* Main Floating 3D Image */}
              <div className="relative w-[85%] aspect-[4/5] rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] animate-float preserve-3d">
                <img 
                  src={featuredProduct.image} 
                  className="w-full h-full object-cover scale-110 hover:scale-125 transition-transform duration-[3s]" 
                  alt="Featured" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
              </div>

              {/* Decorative 3D Floating Cards */}
              <motion.div 
                animate={{ y: [0, -30, 0], x: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-10 -right-8 w-48 h-48 glass rounded-[2rem] p-6 shadow-2xl flex flex-col justify-between items-end z-30 animate-float-reversed"
              >
                <div className="p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/30">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400">الطلب المسبق</p>
                  <p className="text-sm font-black text-slate-900">إصدار حصري</p>
                </div>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 40, 0], x: [0, -15, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-10 -left-10 w-56 glass rounded-[2.5rem] p-6 shadow-2xl flex flex-row-reverse items-center gap-4 z-40"
              >
                <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 flex items-center justify-center font-black text-primary text-xl">
                  {dbProducts.length}+
                </div>
                <div className="text-right flex-1">
                  <p className="text-xs font-black text-slate-900">منتج جديد</p>
                  <p className="text-[10px] font-bold text-slate-400">تصلك خلال 24 ساعة</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Main Grid Section */}
      <div id="products-grid" className="flex flex-col lg:flex-row gap-12 max-w-7xl mx-auto">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-72 shrink-0">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm sticky top-28 space-y-8">
            <div>
              <h3 className="font-display text-2xl font-black text-slate-900 mb-6">البحث</h3>
              <div className="relative group">
                <input
                  type="text"
                  placeholder="ابحث عن منتج..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-right font-display"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-display text-2xl font-black text-slate-900">الفئات</h3>
                <div className="p-2 bg-slate-50 rounded-xl text-slate-400">
                  <ArrowRight className="w-5 h-5 rotate-90" />
                </div>
              </div>
              
              <div className="space-y-4">
                {categories.map((cat) => (
                  <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="radio"
                      name="category"
                      checked={activeCategory === cat}
                      onChange={() => handleCategoryChange(cat)}
                      className="w-5 h-5 rounded-full border-slate-200 text-primary focus:ring-primary transition-all"
                    />
                    <span className={`text-sm font-bold transition-colors ${activeCategory === cat ? 'text-primary' : 'text-slate-500 group-hover:text-primary'}`}>
                      {cat}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <button 
              onClick={() => {
                setActiveCategory('الكل');
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="w-full py-4 bg-slate-100 text-slate-900 font-display font-bold rounded-2xl hover:bg-primary hover:text-white transition-all active:scale-95 shadow-sm"
            >
              إعادة ضبط الكل
            </button>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
            <p className="text-slate-500 font-bold">
              عرض <span className="text-primary px-1">{(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredProducts.length)}</span> من أصل {filteredProducts.length} منتج
            </p>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400">ترتيب حسب:</span>
              <select className="bg-white border border-slate-100 rounded-xl px-4 py-2 font-display font-bold text-slate-900 text-sm focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer shadow-sm">
                <option>الأكثر مبيعاً</option>
                <option>السعر: من الأقل للأعلى</option>
                <option>السعر: من الأعلى للأقل</option>
                <option>الأحدث</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-y-12 gap-x-8">
            {isLoading ? (
              <div className="col-span-full py-20 flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="text-slate-400 font-bold">جاري تحميل المنتجات...</p>
              </div>
            ) : (
              paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
            {!isLoading && filteredProducts.length === 0 && (
               <div className="col-span-full py-20 text-center">
                 <p className="text-slate-400 font-bold">لا توجد منتجات في هذه الفئة</p>
               </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-20 mb-12">
              <button 
                onClick={() => {
                  if (currentPage > 1) {
                    setCurrentPage(p => p - 1);
                    scrollToGrid();
                  }
                }}
                disabled={currentPage === 1}
                className="w-12 h-12 flex items-center justify-center rounded-2xl border border-slate-200 text-slate-400 hover:border-primary hover:text-primary transition-all active:scale-90 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-5 h-5 rotate-180" />
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button 
                  key={page}
                  onClick={() => {
                    setCurrentPage(page);
                    scrollToGrid();
                  }}
                  className={`w-12 h-12 flex items-center justify-center rounded-2xl font-black transition-all ${
                    currentPage === page 
                      ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                      : 'border border-slate-200 text-slate-600 font-bold hover:border-primary hover:text-primary active:scale-90'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button 
                onClick={() => {
                  if (currentPage < totalPages) {
                    setCurrentPage(p => p + 1);
                    scrollToGrid();
                  }
                }}
                disabled={currentPage === totalPages}
                className="w-12 h-12 flex items-center justify-center rounded-2xl border border-slate-200 text-slate-400 hover:border-primary hover:text-primary transition-all active:scale-90 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ArrowRight className="w-5 h-5 rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);
};
