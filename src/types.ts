import { LucideIcon } from 'lucide-react';

export interface ProductVariant {
  name: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  purchasePrice?: number;
  oldPrice?: number;
  image: string;
  images?: string[];
  description: string;
  stock?: number;
  sizes?: string[];
  sizeUnit?: string;
  variants?: ProductVariant[];
  colors: string[];
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
  selectedVariant?: ProductVariant;
}

export interface Order {
  id?: string;
  customerName: string;
  customerPhone: string;
  region: string;
  neighborhood: string;
  address: string;
  paymentMethod: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  createdAt: any;
}

export interface StaticPageContent {
  title: string;
  content: string;
}

export interface SiteSettings {
  siteName: string;
  primaryColor: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  shippingRates?: Record<string, number>;
  heroVideo?: string;
  pages?: {
    about: StaticPageContent;
    shipping: StaticPageContent;
    returns: StaticPageContent;
    terms: StaticPageContent;
  };
}
