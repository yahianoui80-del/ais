import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FileEdit,
  Settings,
  TrendingUp,
  Users,
  CreditCard,
  Search,
  Bell,
  MoreVertical,
  LogOut,
  ChevronLeft,
  Image as ImageIcon,
  Upload,
  Clock,
  CheckCircle2,
  XCircle,
  Truck as TruckIcon,
  Loader2,
  Plus,
  Trash2,
  Square,
  Check,
  BarChart3,
  TrendingDown,
  PieChart as PieChartIcon,
  Calculator,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { PRODUCTS } from "../constants";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
  serverTimestamp,
  setDoc,
  increment,
  writeBatch,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { handleFirestoreError, OperationType } from "../lib/firebaseUtils";
import { Product, SiteSettings, ProductVariant } from "../types";
import { useSettings } from "../SettingsContext";

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  total: number;
  status: "pending" | "processing" | "completed" | "cancelled";
  items: any[];
  createdAt: any;
}

export const AdminDashboard = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dash");
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(true);
  const [activeOrderMenu, setActiveOrderMenu] = useState<string | null>(null);
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  // Product Form State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [sizeInput, setSizeInput] = useState("");
  const [variantNameInput, setVariantNameInput] = useState("");
  const [variantImageInput, setVariantImageInput] = useState("");
  const [productFormData, setProductFormData] = useState<Partial<Product>>({
    name: "",
    category: "",
    price: 0,
    purchasePrice: 0,
    oldPrice: 0,
    image: "",
    description: "",
    stock: 0,
    images: [],
    sizes: [],
    sizeUnit: "",
    variants: [],
    colors: [],
  });

  useEffect(() => {
    // Listen for Orders
    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc"),
    );
    const unsubscribeOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const ordersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];
        setOrders(ordersData);
        setIsAdminAuthorized(true);
      },
      (error) => {
        if (error.code === "permission-denied") setIsAdminAuthorized(false);
        else handleFirestoreError(error, OperationType.LIST, "orders");
      },
    );

    // Listen for Products
    const productsQuery = query(collection(db, "products"));
    const unsubscribeProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        const productsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Product[];
        setDbProducts(productsData);
        setIsLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "products");
      },
    );

    return () => {
      unsubscribeOrders();
      unsubscribeProducts();
    };
  }, []);

  const { settings, updateSettings } = useSettings();
  const [settingsFormData, setSettingsFormData] = useState<SiteSettings>(settings);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsFormData(settings);
  }, [settings]);

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await updateSettings(settingsFormData);
      toast.success("تم حفظ الإعدادات بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء حفظ الإعدادات");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isGallery: boolean = false) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (isGallery) {
          setProductFormData(prev => ({
            ...prev,
            images: [...(prev.images || []), base64String]
          }));
        } else {
          setProductFormData(prev => ({
            ...prev,
            image: base64String
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeGalleryImage = (index: number) => {
    setProductFormData(prev => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== index)
    }));
  };

  const handleVariantImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setVariantImageInput(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const addVariant = () => {
    if (!variantNameInput.trim() || !variantImageInput) {
      toast.error("يرجى إدخال اسم النوع واختيار صورة");
      return;
    }
    const newVariant: ProductVariant = {
      name: variantNameInput.trim(),
      image: variantImageInput
    };
    setProductFormData(prev => ({
      ...prev,
      variants: [...(prev.variants || []), newVariant]
    }));
    setVariantNameInput("");
    setVariantImageInput("");
  };

  const removeVariant = (index: number) => {
    setProductFormData(prev => ({
      ...prev,
      variants: prev.variants?.filter((_, i) => i !== index)
    }));
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateDoc(
          doc(db, "products", editingProduct.id),
          productFormData,
        );
        toast.success("تم تحديث المنتج بنجاح");
      } else {
        const id = Date.now().toString();
        await setDoc(doc(db, "products", id), { ...productFormData, id });
        toast.success("تم إضافة المنتج بنجاح");
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      setProductFormData({
        name: "",
        category: "",
        price: 0,
        purchasePrice: 0,
        image: "",
        description: "",
        stock: 0,
        images: [],
        sizes: [],
        sizeUnit: "",
        variants: [],
        colors: [],
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "products");
      toast.error("خطأ في حفظ المنتج");
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    try {
      await deleteDoc(doc(db, "products", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const seedProducts = async () => {
    if (
      !confirm(
        "سيتم إضافة المنتجات الافتراضية إلى قاعدة البيانات. هل تود المتابعة؟",
      )
    )
      return;
    try {
      for (const p of PRODUCTS) {
        await setDoc(doc(db, "products", p.id), p);
      }
      alert("تمت إضافة المنتجات بنجاح");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "products");
    }
  };

  if (!isAdminAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-red-50 text-center max-w-md space-y-6">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
            <XCircle className="w-10 h-10" />
          </div>
          <h2 className="font-display text-2xl font-black text-slate-900">
            غير مصرح لك بالوصول
          </h2>
          <p className="text-slate-500 font-bold">
            عذراً، هذا الحساب لا يملك صلاحيات المشرف. يرجى تسجيل الدخول بحساب
            مسؤول.
          </p>
          <button
            onClick={() => (window.location.href = "/admin")}
            className="w-full bg-primary text-white py-4 rounded-2xl font-display font-black shadow-xl shadow-primary/20"
          >
            العودة لتسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return;

      const batch = writeBatch(db);
      batch.update(doc(db, "orders", orderId), { status: newStatus });

      // If switching to cancelled, return the stock
      if (order.status !== "cancelled" && newStatus === "cancelled") {
        order.items.forEach((item: any) => {
          if (item.id) {
            batch.update(doc(db, "products", item.id), {
              stock: increment(item.quantity),
            });
          }
        });
      }
      // If switching from cancelled back to active (rare but handled)
      else if (order.status === "cancelled" && newStatus !== "cancelled") {
        order.items.forEach((item: any) => {
          if (item.id) {
            batch.update(doc(db, "products", item.id), {
              stock: increment(-item.quantity),
            });
          }
        });
      }

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب؟")) return;
    try {
      const order = orders.find((o) => o.id === orderId);
      const batch = writeBatch(db);

      // If deleting an uncancelled order, return stock
      if (order && order.status !== "cancelled") {
        order.items.forEach((item: any) => {
          if (item.id) {
            batch.update(doc(db, "products", item.id), {
              stock: increment(item.quantity),
            });
          }
        });
      }

      batch.delete(doc(db, "orders", orderId));
      await batch.commit();
      setSelectedOrderIds((prev) => prev.filter((id) => id !== orderId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
    }
  };

  const handleBulkStatusUpdate = async (status: string) => {
    if (selectedOrderIds.length === 0) return;
    try {
      const batch = writeBatch(db);
      selectedOrderIds.forEach((id) => {
        const order = orders.find((o) => o.id === id);
        if (!order) return;

        batch.update(doc(db, "orders", id), { status });

        // Stock logic
        if (order.status !== "cancelled" && status === "cancelled") {
          order.items.forEach((item: any) => {
            if (item.id) {
              batch.update(doc(db, "products", item.id), {
                stock: increment(item.quantity),
              });
            }
          });
        } else if (order.status === "cancelled" && status !== "cancelled") {
          order.items.forEach((item: any) => {
            if (item.id) {
              batch.update(doc(db, "products", item.id), {
                stock: increment(-item.quantity),
              });
            }
          });
        }
      });

      await batch.commit();
      setSelectedOrderIds([]);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "orders");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedOrderIds.length === 0) return;
    if (!confirm(`هل أنت متأكد من حذف ${selectedOrderIds.length} طلبات؟`))
      return;
    try {
      const batch = writeBatch(db);
      selectedOrderIds.forEach((id) => {
        const order = orders.find((o) => o.id === id);
        if (!order) return;

        if (order.status !== "cancelled") {
          order.items.forEach((item: any) => {
            if (item.id) {
              batch.update(doc(db, "products", item.id), {
                stock: increment(item.quantity),
              });
            }
          });
        }
        batch.delete(doc(db, "orders", id));
      });

      await batch.commit();
      setSelectedOrderIds([]);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, "orders");
    }
  };

  const toggleOrderSelection = (orderId: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId],
    );
  };

  const toggleAllOrders = () => {
    if (selectedOrderIds.length === orders.length) {
      setSelectedOrderIds([]);
    } else {
      setSelectedOrderIds(orders.map((o) => o.id));
    }
  };

  const totalSales = orders.reduce(
    (acc, order) =>
      order.status === "completed" || order.status === "processing"
        ? acc + order.total
        : acc,
    0,
  );
  const pendingOrders = orders.filter((o) => o.status === "pending").length;

  const stats = [
    {
      label: "إجمالي المبيعات (المؤكدة)",
      value: `${totalSales.toLocaleString()} د.ج`,
      change: "+12.5%",
      icon: TrendingUp,
    },
    {
      label: "عدد الطلبات الكلي",
      value: orders.length.toString(),
      change: "+8%",
      icon: ShoppingBag,
    },
    {
      label: "طلبات قيد الانتظار",
      value: pendingOrders.toString(),
      change: "-2%",
      icon: Clock,
    },
    {
      label: "متوسط قيمة الطلب",
      value:
        orders.length > 0
          ? `${(totalSales / orders.length).toFixed(0)} د.ج`
          : "0 د.ج",
      change: "+22%",
      icon: CreditCard,
    },
  ];

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "قيد الانتظار";
      case "processing":
        return "جاري المعالجة";
      case "completed":
        return "مكتمل";
      case "cancelled":
        return "ملغي";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-50 text-yellow-600";
      case "processing":
        return "bg-blue-50 text-blue-600";
      case "completed":
        return "bg-green-50 text-green-600";
      case "cancelled":
        return "bg-red-50 text-red-600";
      default:
        return "bg-slate-50 text-slate-600";
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-body">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-80 h-screen bg-white border-l border-slate-100 sticky top-0 shadow-2xl shadow-slate-200/50 z-50">
        <div className="px-10 py-12">
          <Link to="/">
            <h1 className="font-display text-3xl font-black text-primary tracking-tighter">
              {settings.siteName}
            </h1>
          </Link>
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mt-2">
            الإدارة الإبداعية
          </p>
        </div>

        <nav className="flex-1 px-6 space-y-3">
          {[
            { id: "dash", label: "نظرة عامة", icon: LayoutDashboard },
            { id: "orders", label: "الطلبات", icon: ShoppingBag },
            { id: "products", label: "المنتجات", icon: Package },
            { id: "finance", label: "المالية والأرباح", icon: PieChartIcon },
            { id: "settings", label: "الإعدادات", icon: Settings },
            { id: "content", label: "إدارة المحتوى", icon: FileEdit },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-5 px-6 py-4 rounded-[1.25rem] transition-all font-display font-bold ${
                activeTab === item.id
                  ? "bg-primary text-white shadow-2xl shadow-primary/40"
                  : "text-slate-400 hover:bg-slate-50 hover:text-primary"
              }`}
            >
              <item.icon className="w-6 h-6" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-8">
          <div className="flex items-center gap-4 p-5 rounded-3xl bg-slate-50/50 border border-slate-50">
            <div className="w-12 h-12 rounded-2xl bg-primary-container text-white flex items-center justify-center shadow-lg">
              <Users className="w-6 h-6" />
            </div>
            <div className="flex-1 overflow-hidden text-right">
              <p className="text-sm font-black text-slate-900 truncate">
                أدمن المتجر
              </p>
              <p className="text-[10px] font-bold text-slate-400">مدير عام</p>
            </div>
            <button
              onClick={() => {
                if (confirm("هل أنت متأكد من تسجيل الخروج؟"))
                  window.location.href = "/admin";
              }}
              className="text-red-400 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-8 md:px-16 py-12 text-right">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
          <div className="w-full">
            <h2 className="font-display text-4xl font-black text-slate-900">
              إدارة المتجر
            </h2>
            <div className="flex flex-row-reverse text-xs font-bold text-slate-400 mt-3 gap-3 items-center">
              <span>لوحة التحكم</span>
              <ChevronLeft className="w-3 h-3" />
              <span className="text-primary px-3 py-1 bg-primary/5 rounded-lg uppercase tracking-wider">
                {activeTab === "dash" ? "نظرة عامة" : 
                 activeTab === "orders" ? "الطلبات" : 
                 activeTab === "products" ? "المنتجات" : 
                 activeTab === "finance" ? "المالية" : 
                 activeTab === "settings" ? "الإعدادات" : "المحتوى"}
              </span>
            </div>

            {/* Mobile Horizontal Tabs */}
            <div className="md:hidden flex flex-row-reverse gap-3 overflow-x-auto no-scrollbar pt-6 pb-2 -mx-4 px-4 mt-4 border-t border-slate-100">
              {[
                { id: "dash", label: "الرئيسية", icon: LayoutDashboard },
                { id: "orders", label: "الطلبات", icon: ShoppingBag },
                { id: "products", label: "المنتجات", icon: Package },
                { id: "finance", label: "المالية", icon: PieChartIcon },
                { id: "settings", label: "الإعدادات", icon: Settings },
                { id: "content", label: "المحتوى", icon: FileEdit },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl whitespace-nowrap transition-all font-display font-black text-xs ${
                    activeTab === item.id
                      ? "bg-primary text-white shadow-lg shadow-primary/20"
                      : "bg-white text-slate-400 border border-slate-100"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none order-2 lg:order-1">
              <input
                type="text"
                placeholder="بحث عن طلب، منتج..."
                className="w-64 pr-12 pl-6 py-4 bg-white border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all shadow-sm font-body text-sm"
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
            </div>
            <button className="p-4 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all relative shadow-sm group order-1 lg:order-2">
              <Bell className="w-6 h-6 text-slate-400 group-hover:text-primary" />
              <span className="absolute top-4 left-4 w-2.5 h-2.5 bg-red-500 rounded-full border-4 border-white shadow-sm" />
            </button>
          </div>
        </header>

        {activeTab === "dash" && (
          <>
            {/* Stats */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              {stats.map((stat, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={stat.label}
                  className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col gap-6"
                >
                  <div className="flex justify-between items-start">
                    <div
                      className={`p-4 rounded-2xl bg-primary/5 text-primary`}
                    >
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-xs font-black ${stat.change.startsWith("+") ? "text-green-500 bg-green-50" : "text-red-500 bg-red-50"} px-3 py-1 rounded-full`}
                    >
                      {stat.change}
                    </span>
                  </div>
                  <div>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">
                      {stat.label}
                    </p>
                    <h3 className="font-display text-3xl font-black text-slate-900 mt-2">
                      {stat.value}
                    </h3>
                  </div>
                </motion.div>
              ))}
            </section>

            {/* Content Rows */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20">
              {/* Recent Orders */}
              <section className="lg:col-span-8 flex flex-col gap-8">
                <div className="flex justify-between items-center">
                  <h3 className="font-display text-2xl font-black text-slate-900 pr-5 border-r-8 border-primary">
                    آخر الطلبات
                  </h3>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-primary font-bold text-sm hover:underline underline-offset-8"
                  >
                    عرض الكل
                  </button>
                </div>
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto scrollbar-hide">
                    {isLoading ? (
                      <div className="p-20 flex flex-col items-center gap-4">
                        <Loader2 className="w-10 h-10 animate-spin text-primary" />
                        <p className="text-slate-400 font-bold">
                          جاري تحميل الطلبات...
                        </p>
                      </div>
                    ) : (
                      <table className="w-full text-right border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                              العميل
                            </th>
                            <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                              المنتجات
                            </th>
                            <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                              الإجمالي
                            </th>
                            <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                              الحالة
                            </th>
                            <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                              الإجراء
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {orders.slice(0, 10).map((order) => (
                            <tr
                              key={order.id}
                              className="hover:bg-slate-50/50 transition-colors"
                            >
                              <td className="px-8 py-6">
                                <div className="flex flex-col gap-1">
                                  <span className="font-display font-black text-slate-900">
                                    {order.customerName}
                                  </span>
                                  <span className="text-xs font-bold text-slate-400">
                                    {order.customerPhone}
                                  </span>
                                </div>
                              </td>
                              <td className="px-8 py-6">
                                <span className="text-sm font-bold text-slate-500 opacity-80">
                                  {order.items
                                    .map((i) => `${i.name} (x${i.quantity})`)
                                    .join("، ")}
                                </span>
                              </td>
                              <td className="px-8 py-6 text-sm font-black text-primary">
                                {order.total.toLocaleString()} د.ج
                              </td>
                              <td className="px-8 py-6">
                                <span
                                  className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusColor(order.status)}`}
                                >
                                  {getStatusLabel(order.status)}
                                </span>
                              </td>
                              <td className="px-8 py-6">
                                <div className="flex gap-2 justify-end">
                                  {order.status === "pending" && (
                                    <button
                                      onClick={() =>
                                        updateOrderStatus(
                                          order.id,
                                          "processing",
                                        )
                                      }
                                      className="flex items-center gap-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors text-[10px] font-black"
                                      title="تأكيد ومعالجة"
                                    >
                                      <TruckIcon className="w-4 h-4" />
                                      تأكيد الطلب
                                    </button>
                                  )}
                                  {order.status === "processing" && (
                                    <button
                                      onClick={() =>
                                        updateOrderStatus(order.id, "completed")
                                      }
                                      className="flex items-center gap-1 px-3 py-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-colors text-[10px] font-black"
                                      title="تم التوصيل"
                                    >
                                      <CheckCircle2 className="w-4 h-4" />
                                      تم التوصيل
                                    </button>
                                  )}
                                  {order.status !== "cancelled" &&
                                    order.status !== "completed" && (
                                      <button
                                        onClick={() =>
                                          updateOrderStatus(
                                            order.id,
                                            "cancelled",
                                          )
                                        }
                                        className="flex items-center gap-1 px-3 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors text-[10px] font-black"
                                        title="إلغاء الطلب"
                                      >
                                        <XCircle className="w-4 h-4" />
                                        إلغاء
                                      </button>
                                    )}
                                </div>
                              </td>
                            </tr>
                          ))}
                          {orders.length === 0 && (
                            <tr>
                              <td
                                colSpan={5}
                                className="text-center py-20 text-slate-400 font-bold"
                              >
                                لا توجد طلبات حالياً
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </section>

              {/* Products Mini Grid */}
              <section className="lg:col-span-4 flex flex-col gap-8">
                <div className="flex justify-between items-center">
                  <h3 className="font-display text-2xl font-black text-slate-900 pr-5 border-r-8 border-primary">
                    المنتجات الحالية
                  </h3>
                  <button
                    onClick={() => setActiveTab("products")}
                    className="p-3 bg-primary text-white rounded-2xl hover:shadow-xl shadow-primary/20 transition-all active:scale-90"
                  >
                    <Package className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-4">
                  {dbProducts.slice(0, 4).map((product) => (
                    <div
                      key={product.id}
                      className="bg-white p-5 rounded-[2rem] border border-slate-100 flex flex-row-reverse items-center gap-6 group hover:translate-x-[-8px] transition-all duration-500"
                    >
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-50 shrink-0 border border-slate-50">
                        <img
                          src={product.image}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          alt="Prod"
                        />
                      </div>
                      <div className="flex-1 min-w-0 text-right">
                        <h4 className="font-display font-black text-slate-900 truncate">
                          {product.name}
                        </h4>
                        <p className="font-display text-primary font-black mt-1 text-sm">
                          {product.price.toLocaleString()} د.ج
                        </p>
                      </div>
                    </div>
                  ))}
                  {dbProducts.length === 0 && (
                    <div className="p-10 text-center bg-white rounded-[2rem] border border-slate-100">
                      <p className="text-xs font-bold text-slate-300">
                        لا يوجد منتجات
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </>
        )}

        {activeTab === "orders" && (
          <section className="flex flex-col gap-8">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-2xl font-black text-slate-900 pr-5 border-r-8 border-primary">
                إدارة جميع الطلبات
              </h3>
              <div className="flex gap-4">
                <select className="bg-white border border-slate-100 px-6 py-3 rounded-2xl font-bold text-sm outline-none">
                  <option>كل الحالات</option>
                  <option>قيد الانتظار</option>
                  <option>جاري المعالجة</option>
                  <option>مكتمل</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden relative">
              {/* Bulk Actions Bar */}
              <AnimatePresence>
                {selectedOrderIds.length > 0 && (
                  <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-10 py-6 rounded-[2.5rem] shadow-2xl flex items-center gap-10 z-[60]"
                  >
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                        تحديد الأوامر
                      </span>
                      <span className="font-display font-black text-xl">
                        {selectedOrderIds.length} طلبات محددة
                      </span>
                    </div>

                    <div className="h-10 w-px bg-slate-800" />

                    <div className="flex gap-4">
                      <button
                        onClick={() => handleBulkStatusUpdate("processing")}
                        className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-black text-xs transition-all flex items-center gap-2"
                      >
                        <TruckIcon className="w-4 h-4" />
                        تأكيد المحدد
                      </button>
                      <button
                        onClick={() => handleBulkStatusUpdate("completed")}
                        className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-black text-xs transition-all flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        تم التوصيل
                      </button>
                      <button
                        onClick={handleBulkDelete}
                        className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black text-xs transition-all flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        حذف المحدد
                      </button>
                      <button
                        onClick={() => setSelectedOrderIds([])}
                        className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl font-black text-xs transition-all"
                      >
                        إلغاء التحديد
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="overflow-x-auto scrollbar-hide">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-8 py-6 text-right w-20">
                        <button
                          onClick={toggleAllOrders}
                          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                            selectedOrderIds.length === orders.length &&
                            orders.length > 0
                              ? "bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-110"
                              : "border-slate-300 hover:border-primary/50"
                          }`}
                        >
                          {selectedOrderIds.length === orders.length &&
                            orders.length > 0 && (
                              <Check className="w-4 h-4" strokeWidth={4} />
                            )}
                        </button>
                      </th>
                      <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        المعرف
                      </th>
                      <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        العميل
                      </th>
                      <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        التاريخ
                      </th>
                      <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        الإجمالي
                      </th>
                      <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        الحالة
                      </th>
                      <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        الإجراء
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className={`hover:bg-slate-50/50 transition-all ${selectedOrderIds.includes(order.id) ? "bg-primary/5 border-r-4 border-primary" : ""}`}
                      >
                        <td className="px-8 py-6">
                          <button
                            onClick={() => toggleOrderSelection(order.id)}
                            className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                              selectedOrderIds.includes(order.id)
                                ? "bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-110"
                                : "border-slate-300 hover:border-primary/50"
                            }`}
                          >
                            {selectedOrderIds.includes(order.id) && (
                              <Check className="w-4 h-4" strokeWidth={4} />
                            )}
                          </button>
                        </td>
                        <td className="px-8 py-6 font-mono text-[10px] text-slate-400">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col">
                            <span className="font-display font-black text-slate-900">
                              {order.customerName}
                            </span>
                            <span className="text-xs font-bold text-slate-400">
                              {order.customerPhone}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-xs font-bold text-slate-500">
                          {order.createdAt
                            ?.toDate()
                            .toLocaleDateString("ar-SA")}
                        </td>
                        <td className="px-8 py-6 text-sm font-black text-primary">
                          {order.total.toLocaleString()} د.ج
                        </td>
                        <td className="px-8 py-6">
                          <span
                            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusColor(order.status)}`}
                          >
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                        <td className="px-8 py-6 relative">
                          <button
                            onClick={() =>
                              setActiveOrderMenu(
                                activeOrderMenu === order.id ? null : order.id,
                              )
                            }
                            className="p-3 hover:bg-slate-100 rounded-xl transition-all active:scale-95"
                          >
                            <MoreVertical className="w-5 h-5 text-slate-400" />
                          </button>

                          <AnimatePresence>
                            {activeOrderMenu === order.id && (
                              <>
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setActiveOrderMenu(null)}
                                />
                                <motion.div
                                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                  className="absolute left-8 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-20 min-w-[180px]"
                                >
                                  {order.status === "pending" && (
                                    <button
                                      onClick={() => {
                                        updateOrderStatus(
                                          order.id,
                                          "processing",
                                        );
                                        setActiveOrderMenu(null);
                                      }}
                                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-green-50 text-green-600 rounded-xl transition-colors text-sm font-black text-right"
                                    >
                                      <CheckCircle2 className="w-4 h-4" />
                                      تأكيد الطلب
                                    </button>
                                  )}
                                  {order.status === "processing" && (
                                    <button
                                      onClick={() => {
                                        updateOrderStatus(
                                          order.id,
                                          "completed",
                                        );
                                        setActiveOrderMenu(null);
                                      }}
                                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 text-blue-600 rounded-xl transition-colors text-sm font-black text-right"
                                    >
                                      <TruckIcon className="w-4 h-4" />
                                      تم التوصيل
                                    </button>
                                  )}
                                  {order.status !== "cancelled" &&
                                    order.status !== "completed" && (
                                      <button
                                        onClick={() => {
                                          updateOrderStatus(
                                            order.id,
                                            "cancelled",
                                          );
                                          setActiveOrderMenu(null);
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-orange-50 text-orange-600 rounded-xl transition-colors text-sm font-black text-right"
                                      >
                                        <XCircle className="w-4 h-4" />
                                        إلغاء الطلب
                                      </button>
                                    )}
                                  <button
                                    onClick={() => {
                                      deleteOrder(order.id);
                                      setActiveOrderMenu(null);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-red-600 rounded-xl transition-colors text-sm font-black text-right"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    حذف الطلب
                                  </button>
                                </motion.div>
                              </>
                            )}
                          </AnimatePresence>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === "products" && (
          <section className="flex flex-col gap-8">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-2xl font-black text-slate-900 pr-5 border-r-8 border-primary">
                إدارة المنتجات
              </h3>
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setProductFormData({
                      name: "",
                      category: "",
                      price: 0,
                      purchasePrice: 0,
                      image: "",
                      description: "",
                      stock: 0,
                      variants: [],
                      sizes: [],
                      images: [],
                      colors: [],
                    });
                    setIsProductModalOpen(true);
                  }}
                  className="bg-primary text-white px-8 py-3 rounded-2xl font-display font-black shadow-xl shadow-primary/20 hover:translate-y-[-2px] transition-all flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  إضافة منتج
                </button>
                {dbProducts.length === 0 && (
                  <button
                    onClick={seedProducts}
                    className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-display font-black shadow-xl shadow-slate-900/20 hover:translate-y-[-2px] transition-all"
                  >
                    استيراد الافتراضي
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {dbProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden group"
                >
                  <div className="h-56 relative overflow-hidden bg-slate-50">
                    <img
                      src={product.image}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      alt={product.name}
                    />
                    <div className="absolute top-4 right-4 flex gap-2">
                      <button
                        onClick={() => {
                          setEditingProduct(product);
                          setProductFormData({
                            ...product,
                            purchasePrice: product.purchasePrice || 0,
                            stock: product.stock || 0,
                            variants: product.variants || [],
                            sizes: product.sizes || [],
                            images: product.images || [],
                          });
                          setIsProductModalOpen(true);
                        }}
                        className="p-3 bg-white/90 backdrop-blur shadow-lg rounded-xl text-primary hover:bg-primary hover:text-white transition-all"
                      >
                        <FileEdit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id)}
                        className="p-3 bg-white/90 backdrop-blur shadow-lg rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="p-6 text-right">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                      {product.category}
                    </span>
                    <h4 className="font-display font-black text-slate-900 text-lg mt-1 truncate">
                      {product.name}
                    </h4>
                    <div className="flex justify-between items-center mt-4 flex-row-reverse">
                      <div className="flex flex-col items-end">
                        <span className="font-display font-black text-primary">
                          {product.price.toLocaleString()} د.ج
                        </span>
                        <span
                          className={`text-[10px] font-black mt-1 px-3 py-1 rounded-full ${Number(product.stock) > 0 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}
                        >
                          {Number(product.stock) > 0
                            ? `متوفر: ${product.stock}`
                            : "نفذ المخزون"}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-400">
                        ID: {product.id}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {dbProducts.length === 0 && (
                <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border border-slate-100">
                  <Package className="w-16 h-16 text-slate-100 mx-auto mb-4" />
                  <p className="text-slate-400 font-bold">
                    لا يوجد منتجات متاحة حالياً
                  </p>
                </div>
              )}
            </div>

            {/* Product Modal */}
            <AnimatePresence>
              {isProductModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsProductModalOpen(false)}
                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                  />
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl relative z-10 overflow-hidden"
                  >
                    <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                      <h3 className="font-display text-2xl font-black text-slate-900">
                        {editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
                      </h3>
                      <button
                        onClick={() => setIsProductModalOpen(false)}
                        className="p-3 hover:bg-slate-100 rounded-2xl transition-colors"
                      >
                        <XCircle className="w-6 h-6 text-slate-400" />
                      </button>
                    </div>
                    <form
                      onSubmit={handleProductSubmit}
                      className="p-10 space-y-6 max-h-[70vh] overflow-y-auto ltr-scrollbar scrollbar-hide"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-black text-slate-400 pr-2">
                            اسم المنتج
                          </label>
                          <input
                            required
                            value={productFormData.name}
                            onChange={(e) =>
                              setProductFormData({
                                ...productFormData,
                                name: e.target.value,
                              })
                            }
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right font-display"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-black text-slate-400 pr-2">
                            التصنيف
                          </label>
                          <input
                            required
                            value={productFormData.category}
                            onChange={(e) =>
                              setProductFormData({
                                ...productFormData,
                                category: e.target.value,
                              })
                            }
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right font-display"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-black text-slate-400 pr-2">
                            سعر الاستيراد (التكلفة)
                          </label>
                          <input
                            required
                            type="number"
                            value={productFormData.purchasePrice}
                            onChange={(e) =>
                              setProductFormData({
                                ...productFormData,
                                purchasePrice: Number(e.target.value),
                              })
                            }
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right font-display"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-black text-slate-400 pr-2">
                            سعر البيع (د.ج)
                          </label>
                          <input
                            required
                            type="number"
                            value={productFormData.price}
                            onChange={(e) =>
                              setProductFormData({
                                ...productFormData,
                                price: Number(e.target.value),
                              })
                            }
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right font-display"
                          />
                        </div>
                        <div className="space-y-4 col-span-1 md:col-span-2 pt-6 border-t border-slate-100">
                          <label className="text-sm font-black text-slate-400 pr-2 block">
                            أنواع المنتج (Variants)
                          </label>
                          <p className="text-[10px] text-slate-400 font-bold mb-4">يمكنك إضافة أنواع مختلفة (مثلاً: ألوان، روائح، موديلات) مع صورة خاصة بكل نوع</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                            <div className="space-y-3">
                              <label className="text-xs font-black text-slate-400 pr-2">اسم النوع</label>
                              <input 
                                value={variantNameInput}
                                onChange={(e) => setVariantNameInput(e.target.value)}
                                placeholder="مثال: أسود، عطر ياسمين..."
                                className="w-full px-5 py-3 bg-white rounded-xl border border-slate-200 focus:border-primary outline-none transition-all text-right font-display"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="text-xs font-black text-slate-400 pr-2">صورة النوع</label>
                              <div className="flex gap-2">
                                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white border border-slate-200 flex-shrink-0">
                                  {variantImageInput ? (
                                    <img src={variantImageInput} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-200"><ImageIcon className="w-6 h-6" /></div>
                                  )}
                                  <input type="file" className="hidden" id="variant-file" accept="image/*" onChange={handleVariantImageUpload} />
                                </div>
                                <label htmlFor="variant-file" className="px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-[10px] cursor-pointer hover:bg-slate-100 transition-all flex-grow text-center flex items-center justify-center">
                                  اختر صورة
                                </label>
                                <button 
                                  type="button"
                                  onClick={addVariant}
                                  className="bg-primary text-white flex items-center justify-center w-12 h-12 rounded-xl shadow-lg shadow-primary/20 hover:scale-105 transition-all active:scale-95"
                                >
                                  <Plus className="w-6 h-6" />
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
                            {productFormData.variants?.map((variant, index) => (
                              <div key={index} className="relative group aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-white">
                                <img src={variant.image} className="w-full h-full object-cover" alt={variant.name} />
                                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                                  <span className="text-white font-black text-[10px] mb-2">{variant.name}</span>
                                  <button
                                    type="button"
                                    onClick={() => removeVariant(index)}
                                    className="p-1.5 bg-red-500 text-white rounded-lg hover:scale-110 transition-transform"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4 col-span-1 md:col-span-2 pt-6 border-t border-slate-100">
                          <label className="text-sm font-black text-slate-400 pr-2 block">
                            صور المنتج
                          </label>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Featured Image */}
                            <div className="space-y-3">
                              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest block text-right">الصورة الرئيسية</span>
                              <div className="relative group aspect-video rounded-3xl overflow-hidden border-2 border-dashed border-slate-200 hover:border-primary transition-all bg-slate-50">
                                {productFormData.image ? (
                                  <>
                                    <img src={productFormData.image} className="w-full h-full object-cover" alt="Featured" />
                                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                      <label className="p-3 bg-white rounded-xl cursor-pointer hover:scale-110 transition-transform">
                                        <FileEdit className="w-5 h-5 text-primary" />
                                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e)} />
                                      </label>
                                      <button 
                                        type="button"
                                        onClick={() => setProductFormData({...productFormData, image: ""})}
                                        className="p-3 bg-white rounded-xl hover:scale-110 transition-transform"
                                      >
                                        <Trash2 className="w-5 h-5 text-red-500" />
                                      </button>
                                    </div>
                                  </>
                                ) : (
                                  <label className="absolute inset-0 flex flex-col items-center justify-center gap-2 cursor-pointer">
                                    <ImageIcon className="w-10 h-10 text-slate-200" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">اختر صورة</span>
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e)} />
                                  </label>
                                )}
                              </div>
                              <input
                                value={productFormData.image}
                                onChange={(e) => setProductFormData({...productFormData, image: e.target.value})}
                                placeholder="أو أضف رابط خارجي هنا..."
                                className="w-full px-6 py-3 bg-slate-50 rounded-2xl border border-transparent focus:border-primary outline-none transition-all text-left font-mono text-[10px] ltr"
                              />
                            </div>

                            {/* Gallery Images */}
                            <div className="space-y-3">
                              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest block text-right">معرض الصور</span>
                              <div className="grid grid-cols-3 gap-3">
                                {(productFormData.images || []).map((img, idx) => (
                                  <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-slate-100 group">
                                    <img src={img} className="w-full h-full object-cover" alt={`Gallery ${idx}`} />
                                    <button
                                      type="button"
                                      onClick={() => removeGalleryImage(idx)}
                                      className="absolute inset-0 bg-red-500/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                                    >
                                      <XCircle className="w-6 h-6 text-white" />
                                    </button>
                                  </div>
                                ))}
                                <label className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary transition-all flex flex-col items-center justify-center gap-1 cursor-pointer bg-slate-50">
                                  <Plus className="w-6 h-6 text-slate-300" />
                                  <span className="text-[8px] font-black text-slate-400 uppercase">إضافة</span>
                                  <input type="file" className="hidden" accept="image/*" multiple onChange={(e) => handleImageUpload(e, true)} />
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-black text-slate-400 pr-2">
                            كمية المخزون
                          </label>
                          <input
                            required
                            type="number"
                            value={productFormData.stock}
                            onChange={(e) =>
                              setProductFormData({
                                ...productFormData,
                                stock: Number(e.target.value),
                              })
                            }
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right font-display"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-black text-slate-400 pr-2">
                            وحدة القياس (مثال: مل، ل، كغ)
                          </label>
                          <input
                            value={productFormData.sizeUnit || ""}
                            onChange={(e) =>
                              setProductFormData({
                                ...productFormData,
                                sizeUnit: e.target.value,
                              })
                            }
                            placeholder="مل، ل، كغ، سم..."
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right font-display"
                          />
                        </div>

                        <div className="space-y-2 col-span-1 md:col-span-2">
                          <label className="text-sm font-black text-slate-400 pr-2">
                            الأحجام المتوفرة
                          </label>
                          <div className="flex flex-col gap-4">
                            <div className="flex gap-2">
                              <input
                                value={sizeInput}
                                onChange={(e) => setSizeInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    if (sizeInput.trim()) {
                                      setProductFormData({
                                        ...productFormData,
                                        sizes: [...(productFormData.sizes || []), sizeInput.trim()],
                                      });
                                      setSizeInput("");
                                    }
                                  }
                                }}
                                placeholder="مثال: 50، 100، XL..."
                                className="flex-1 px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right font-display"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (sizeInput.trim()) {
                                    setProductFormData({
                                      ...productFormData,
                                      sizes: [...(productFormData.sizes || []), sizeInput.trim()],
                                    });
                                    setSizeInput("");
                                  }
                                }}
                                className="px-8 bg-primary text-white rounded-2xl font-black transition-all hover:bg-primary-container active:scale-95 shadow-lg shadow-primary/20"
                              >
                                إضافة
                              </button>
                            </div>
                            
                            <div className="flex flex-wrap gap-2 min-h-[50px] p-4 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                              {productFormData.sizes && productFormData.sizes.length > 0 ? (
                                productFormData.sizes.map((size, index) => (
                                  <div
                                    key={index}
                                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl shadow-sm group animate-in zoom-in"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProductFormData({
                                          ...productFormData,
                                          sizes: productFormData.sizes?.filter((_, i) => i !== index),
                                        });
                                      }}
                                      className="text-slate-300 hover:text-red-500 transition-colors"
                                    >
                                      <XCircle className="w-4 h-4" />
                                    </button>
                                    <span className="font-display font-black text-slate-700 text-sm">
                                      {size}
                                    </span>
                                  </div>
                                ))
                              ) : (
                                <p className="text-slate-300 text-xs font-bold w-full text-center py-2">لم يتم إضافة أحجام بعد</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-black text-slate-400 pr-2">
                          الوصف
                        </label>
                        <textarea
                          required
                          value={productFormData.description}
                          onChange={(e) =>
                            setProductFormData({
                              ...productFormData,
                              description: e.target.value,
                            })
                          }
                          rows={4}
                          className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right font-display"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-primary text-white py-5 rounded-2xl font-display font-black text-xl shadow-2xl shadow-primary/30 hover:translate-y-[-4px] active:scale-95 transition-all mt-4"
                      >
                        {editingProduct ? "تحديث المنتج" : "إضافة المنتج الآن"}
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </section>
        )}

        {/* Other tabs remain placeholders */}
        {activeTab === "finance" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            <div className="flex justify-between items-end flex-row-reverse mb-10">
              <div>
                <h2 className="font-display text-4xl font-black text-slate-900 text-right">
                  التحليل المالي
                </h2>
                <p className="text-slate-500 font-bold text-right mt-2">
                  تتبع الأرباح، الخسائر، وأداء المخزون
                </p>
              </div>
            </div>

            {/* Financial Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {(() => {
                const stats = orders.reduce(
                  (acc, order) => {
                    if (
                      order.status === "completed" ||
                      order.status === "processing"
                    ) {
                      acc.revenue += order.total;
                      order.items.forEach((item: any) => {
                        const product = dbProducts.find((p) => p.id === item.id);
                        if (product && product.purchasePrice) {
                          acc.cost += product.purchasePrice * item.quantity;
                        }
                      });
                    }
                    return acc;
                  },
                  { revenue: 0, cost: 0 },
                );

                const profit = stats.revenue - stats.cost;
                const margin =
                  stats.revenue > 0 ? (profit / stats.revenue) * 100 : 0;

                return (
                  <>
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-6">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest block text-right">
                        إجمالي الإيرادات
                      </span>
                      <span className="text-3xl font-display font-black text-slate-900 block mt-2 text-right">
                        {stats.revenue.toLocaleString()} د.ج
                      </span>
                    </div>
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-2xl flex items-center justify-center mb-6">
                        <TrendingDown className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest block text-right">
                        إجمالي التكاليف
                      </span>
                      <span className="text-3xl font-display font-black text-slate-900 block mt-2 text-right">
                        {stats.cost.toLocaleString()} د.ج
                      </span>
                    </div>
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm ring-4 ring-green-50 ring-offset-2">
                      <div className="w-12 h-12 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center mb-6">
                        <BarChart3 className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest block text-right">
                        صافي الربح
                      </span>
                      <span className="text-3xl font-display font-black text-green-600 block mt-2 text-right">
                        {profit.toLocaleString()} د.ج
                      </span>
                    </div>
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
                        <PieChartIcon className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest block text-right">
                        هامش الربح %
                      </span>
                      <span className="text-3xl font-display font-black text-primary block mt-2 text-right">
                        {margin.toFixed(1)}%
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Profit Chart */}
              <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h3 className="font-display text-2xl font-black text-slate-900 mb-8 text-right">
                  منحنى الأرباح والنمو (آخر 7 أيام)
                </h3>
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={(() => {
                        const last7Days = Array.from(
                          { length: 7 },
                          (_, i) => {
                            const d = new Date();
                            d.setDate(d.getDate() - i);
                            return d.toISOString().split("T")[0];
                          },
                        ).reverse();

                        return last7Days.map((date) => {
                          const dayStats = orders.reduce(
                            (acc, order) => {
                              const orderDate = (order.createdAt as any)
                                ?.toDate?.()
                                .toISOString()
                                .split("T")[0];
                              if (
                                orderDate === date &&
                                (order.status === "completed" ||
                                  order.status === "processing")
                              ) {
                                acc.revenue += order.total;
                                order.items.forEach((item: any) => {
                                  const product = dbProducts.find(
                                    (p) => p.id === item.id,
                                  );
                                  if (product && product.purchasePrice) {
                                    acc.cost +=
                                      product.purchasePrice * item.quantity;
                                  }
                                });
                              }
                              return acc;
                            },
                            { revenue: 0, cost: 0 },
                          );

                          return {
                            name: date,
                            profit: dayStats.revenue - dayStats.cost,
                            revenue: dayStats.revenue,
                          };
                        });
                      })()}
                    >
                      <defs>
                        <linearGradient
                          id="colorProfit"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#8b5cf6"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#8b5cf6"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#f1f5f9"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="name"
                        stroke="#94a3b8"
                        fontSize={10}
                        fontWeight="bold"
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={10}
                        fontWeight="bold"
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(val) => `${val} د.ج`}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "1.5rem",
                          border: "none",
                          boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
                          fontFamily: "Inter",
                          textAlign: "right",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="profit"
                        stroke="#8b5cf6"
                        strokeWidth={4}
                        fillOpacity={1}
                        fill="url(#colorProfit)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Simple Profit Calculator */}
              <div className="bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl text-white">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-8">
                  <Calculator className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-display text-2xl font-black mb-4 text-right">
                  حاسبة الفائدة المتوقعة
                </h3>
                <p className="text-slate-400 font-bold text-sm mb-10 text-right leading-relaxed">
                  توقع أرباحك بناءً على المخزون الحالي وأسعار البيع
                </p>

                <div className="space-y-8">
                  {(() => {
                    const potentialStats = dbProducts.reduce(
                      (acc, product) => {
                        if (product.stock && product.purchasePrice) {
                          acc.potentialRevenue += product.price * product.stock;
                          acc.potentialCost +=
                            product.purchasePrice * product.stock;
                        }
                        return acc;
                      },
                      { potentialRevenue: 0, potentialCost: 0 },
                    );

                    const potentialProfit =
                      potentialStats.potentialRevenue -
                      potentialStats.potentialCost;

                    return (
                      <>
                        <div className="flex justify-between items-center flex-row-reverse">
                          <span className="text-slate-400 font-black text-xs uppercase">
                            قيمة المخزون (بيع)
                          </span>
                          <span className="font-display font-black text-lg">
                            {potentialStats.potentialRevenue.toLocaleString()}{" "}
                            د.ج
                          </span>
                        </div>
                        <div className="flex justify-between items-center flex-row-reverse border-t border-white/5 pt-6">
                          <span className="text-slate-400 font-black text-xs uppercase">
                            إجمالي التكلفة
                          </span>
                          <span className="font-display font-black text-lg">
                            {potentialStats.potentialCost.toLocaleString()} د.ج
                          </span>
                        </div>
                        <div className="bg-primary/20 p-8 rounded-3xl mt-4">
                          <span className="text-primary text-[10px] font-black uppercase tracking-widest block text-right mb-2">
                            الربح المتوقع إتمامه
                          </span>
                          <span className="font-display text-4xl font-black text-white block text-right">
                            +{potentialProfit.toLocaleString()} د.ج
                          </span>
                        </div>
                      </>
                    );
                  })()}

                  <div className="bg-white/5 p-6 rounded-3xl border border-white/10">
                    <p className="text-[10px] text-slate-500 font-bold text-right leading-relaxed">
                      * تعتمد هذه الأرقام على بيع كامل المخزون بالأسعار المحددة
                      حالياً. لا تأخذ بعين الاعتبار مصاريف الشحن أو الضرائب.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "settings" && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden text-right">
              <div className="bg-primary p-12 text-white">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                  <Settings className="w-8 h-8" />
                </div>
                <h3 className="font-display text-3xl font-black mb-2">إعدادات الموقع</h3>
                <p className="text-white/70 font-bold">تحكم في هوية الموقع والمظهر العام</p>
              </div>

              <form onSubmit={handleSettingsSubmit} className="p-12 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-sm font-black text-slate-400 block pr-2">اسم المتجر</label>
                    <input
                      type="text"
                      value={settingsFormData.siteName}
                      onChange={(e) => setSettingsFormData({...settingsFormData, siteName: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary outline-none transition-all font-display text-right"
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-black text-slate-400 block pr-2">اللون الأساسي</label>
                    <div className="flex gap-4">
                      <input
                        type="color"
                        value={settingsFormData.primaryColor}
                        onChange={(e) => setSettingsFormData({...settingsFormData, primaryColor: e.target.value})}
                        className="w-20 h-14 p-1 bg-white border border-slate-200 rounded-2xl cursor-pointer"
                      />
                      <input
                        type="text"
                        value={settingsFormData.primaryColor}
                        onChange={(e) => setSettingsFormData({...settingsFormData, primaryColor: e.target.value})}
                        className="flex-1 px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary outline-none transition-all font-mono text-left"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-black text-slate-400 block pr-2">وصف المتجر (SEO)</label>
                  <textarea
                    value={settingsFormData.description}
                    onChange={(e) => setSettingsFormData({...settingsFormData, description: e.target.value})}
                    className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary outline-none transition-all text-right h-32"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-sm font-black text-slate-400 block pr-2">بريد التواصل</label>
                    <input
                      type="email"
                      value={settingsFormData.contactEmail}
                      onChange={(e) => setSettingsFormData({...settingsFormData, contactEmail: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary outline-none transition-all text-right"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-black text-slate-400 block pr-2">هاتف التواصل</label>
                    <input
                      type="text"
                      value={settingsFormData.contactPhone}
                      onChange={(e) => setSettingsFormData({...settingsFormData, contactPhone: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary outline-none transition-all text-right"
                    />
                  </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-slate-100">
                  <h4 className="font-display text-xl font-black text-slate-900">فيديو الواجهة (Hero Video)</h4>
                  <p className="text-sm text-slate-400 font-bold">يمكنك إضافة رابط فيديو (MP4) ليظهر خلفية في الصفحة الرئيسية</p>
                  <div className="space-y-3">
                    <label className="text-sm font-black text-slate-400 block pr-2">رابط الفيديو</label>
                    <input
                      type="text"
                      value={settingsFormData.heroVideo || ''}
                      onChange={(e) => setSettingsFormData({...settingsFormData, heroVideo: e.target.value})}
                      placeholder="https://example.com/video.mp4"
                      className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary outline-none transition-all text-left font-mono"
                    />
                  </div>
                  {settingsFormData.heroVideo && (
                    <div className="aspect-video rounded-3xl overflow-hidden bg-slate-900 shadow-2xl">
                      <video 
                        src={settingsFormData.heroVideo} 
                        className="w-full h-full object-cover"
                        autoPlay
                        muted
                        loop
                        playsInline
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-6 pt-6 border-t border-slate-100">
                  <h4 className="font-display text-xl font-black text-slate-900">أسعار الشحن لكل ولاية</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 h-[400px] overflow-y-auto p-4 bg-slate-50 rounded-[2rem]">
                    {Object.entries(settingsFormData.shippingRates || {}).sort().map(([region, rate]) => (
                      <div key={region} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-2">
                        <label className="text-xs font-black text-slate-400 block">{region}</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={rate}
                            onChange={(e) => {
                              const newRates = { ...settingsFormData.shippingRates };
                              newRates[region] = Number(e.target.value);
                              setSettingsFormData({ ...settingsFormData, shippingRates: newRates });
                            }}
                            className="w-full px-3 py-2 bg-slate-50 rounded-lg border border-transparent focus:border-primary outline-none text-left font-mono"
                          />
                          <span className="text-xs font-bold text-slate-400">دج</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6">
                  <button
                    type="submit"
                    disabled={isSavingSettings}
                    className="w-full py-5 bg-primary text-white rounded-[2rem] font-display font-black text-xl shadow-2xl shadow-primary/20 hover:translate-y-[-4px] active:scale-95 transition-all flex items-center justify-center gap-3"
                  >
                    {isSavingSettings ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6" />
                    )}
                    حفظ التغييرات
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {activeTab === "content" && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden text-right">
              <div className="bg-primary p-12 text-white">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                  <FileEdit className="w-8 h-8" />
                </div>
                <h3 className="font-display text-3xl font-black mb-2">إدارة محتوى الصفحات</h3>
                <p className="text-white/70 font-bold">تعديل نصوص الصفحات الثابتة والمتغيرة في المتجر</p>
              </div>

              <form onSubmit={handleSettingsSubmit} className="p-12 space-y-12">
                {(['about', 'shipping', 'returns', 'terms'] as const).map((pageKey) => (
                  <div key={pageKey} className="space-y-6 pt-6 first:pt-0 border-t border-slate-100 first:border-0 font-body">
                    <div className="flex items-center gap-4 flex-row-reverse mb-6">
                      <div className="w-12 h-12 bg-slate-50 text-primary rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                        <FileEdit className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-display text-xl font-black text-slate-900">
                          {pageKey === 'about' ? 'صفحة من نحن' : 
                           pageKey === 'shipping' ? 'سياسة الشحن والتوصيل' : 
                           pageKey === 'returns' ? 'سياسة الاستبدال والاسترجاع' : 'الشروط والأحكام'}
                        </h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">تعديل العنوان والمحتوى</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-black text-slate-400 block pr-2">عنوان الصفحة</label>
                      <input
                        type="text"
                        value={settingsFormData.pages?.[pageKey]?.title || ''}
                        onChange={(e) => {
                          const newPages = { ...settingsFormData.pages };
                          if (!newPages[pageKey]) {
                            newPages[pageKey] = { title: '', content: '' };
                          }
                          newPages[pageKey]!.title = e.target.value;
                          setSettingsFormData({ ...settingsFormData, pages: newPages as any });
                        }}
                        className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-transparent focus:border-primary focus:bg-white outline-none transition-all font-display text-right shadow-sm"
                        placeholder="أدخل عنوان الصفحة هنا..."
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-black text-slate-400 block pr-2">محتوى الصفحة</label>
                      <textarea
                        value={settingsFormData.pages?.[pageKey]?.content || ''}
                        onChange={(e) => {
                          const newPages = { ...settingsFormData.pages };
                          if (!newPages[pageKey]) {
                            newPages[pageKey] = { title: '', content: '' };
                          }
                          newPages[pageKey]!.content = e.target.value;
                          setSettingsFormData({ ...settingsFormData, pages: newPages as any });
                        }}
                        className="w-full px-6 py-5 bg-slate-50 rounded-[2rem] border border-transparent focus:border-primary focus:bg-white outline-none transition-all text-right h-48 leading-relaxed font-body shadow-sm resize-none"
                        placeholder="اكتب محتوى الصفحة بالتفصيل..."
                      />
                    </div>
                  </div>
                ))}

                <div className="pt-10 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={isSavingSettings}
                    className="w-full py-6 bg-primary text-white rounded-[2.5rem] font-display font-black text-xl shadow-2xl shadow-primary/30 hover:translate-y-[-4px] active:scale-95 transition-all flex items-center justify-center gap-3"
                  >
                    {isSavingSettings ? (
                      <Loader2 className="w-7 h-7 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-7 h-7" />
                    )}
                    حفظ وإطلاق المحتوى
                  </button>
                  <p className="text-center text-[10px] font-bold text-slate-400 mt-4 uppercase tracking-[0.2em]">سيتم تحديث المحتوى فوراً لجميع الزوار بعد الحفظ</p>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </main>

      {/* Admin Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 w-full z-50 bg-white/80 backdrop-blur-xl border-t border-slate-100 flex flex-row-reverse justify-around items-center h-20 px-4 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
        {[
          { id: "dash", icon: LayoutDashboard },
          { id: "orders", icon: ShoppingBag },
          { id: "products", icon: Package },
          { id: "finance", icon: PieChartIcon },
          { id: "settings", icon: Settings },
          { id: "content", icon: FileEdit },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`p-4 ${activeTab === item.id ? "text-primary bg-primary/5 px-6" : "text-slate-300"} rounded-2xl transition-all`}
          >
            <item.icon className="w-6 h-6" />
          </button>
        ))}
      </nav>
    </div>
  );
};
