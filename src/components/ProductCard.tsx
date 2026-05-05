import React from 'react';
import { motion } from 'motion/react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../CartContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = React.useState(false);
  const [isFavorite, setIsFavorite] = React.useState(false);

  const isOutOfStock = product.stock !== undefined && product.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product);
    setIsAdded(true);
    toast.success(`تمت إضافة ${product.name} إلى السلة`);
    setTimeout(() => setIsAdded(false), 1500);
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group bg-transparent perspective-1000"
    >
      <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-slate-100 mb-4 group-hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] group-hover:-translate-y-4 group-hover:rotate-x-2 group-hover:rotate-y-[-2deg] transition-all duration-500 preserve-3d">
        <Link to={`/product/${product.id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
        </Link>
        <button 
          onClick={toggleFavorite}
          className={`absolute top-4 left-4 p-2 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-md transform active:scale-90 z-10 ${isFavorite ? 'bg-red-50 text-red-500 opacity-100' : 'bg-white/90 text-slate-900 hover:text-red-500'}`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500' : ''}`} />
        </button>
        <div className="absolute bottom-4 inset-x-4 transform translate-y-[120%] group-hover:translate-y-0 transition-transform duration-300 ease-out">
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full ${
              isOutOfStock 
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed' 
                : isAdded 
                  ? 'bg-green-500 text-white' 
                  : 'bg-white text-slate-900 hover:bg-primary hover:text-white'
            } py-3 rounded-xl font-display font-bold shadow-xl flex items-center justify-center gap-2 transition-all`}
          >
            <ShoppingBag className="w-5 h-5" />
            {isOutOfStock ? 'نفذ المخزون' : isAdded ? 'تمت الإضافة' : 'إضافة للسلة'}
          </button>
        </div>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <span className="text-[12px] font-bold text-slate-400">{product.category}</span>
          {product.oldPrice && (
            <span className="bg-red-50 text-red-500 px-2 py-0.5 rounded-full text-[10px] font-black">خصم</span>
          )}
        </div>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-display font-bold text-lg text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl font-black text-primary">
            {product.price.toLocaleString()} د.ج
          </span>
          {product.oldPrice && (
            <span className="text-sm text-slate-400 line-through">
              {product.oldPrice.toLocaleString()} د.ج
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};
