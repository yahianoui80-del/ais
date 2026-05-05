import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from './lib/firebase';
import { SiteSettings } from './types';

interface SettingsContextType {
  settings: SiteSettings;
  updateSettings: (newSettings: SiteSettings) => Promise<void>;
  loading: boolean;
}

const defaultSettings: SiteSettings = {
  siteName: "متجر الفخامة",
  primaryColor: "#5300b7",
  description: "أفضل العطور والمنتجات الفاخرة",
  contactEmail: "contact@luxury.dz",
  contactPhone: "+213 000 000 000",
  shippingRates: {
    "أدرار": 800, "الشلف": 500, "الأغواط": 600, "أم البواقي": 500, "باتنة": 500,
    "بجاية": 500, "بسكرة": 600, "بشار": 800, "البليدة": 400, "البويرة": 400,
    "تمنراست": 1000, "تبسة": 600, "تلمسان": 600, "تيارت": 600, "تيزي وزو": 400,
    "الجزائر": 300, "الجلفة": 600, "جيجل": 500, "سطيف": 500, "سعيدة": 600,
    "سكيكدة": 500, "سيدي بلعباس": 600, "عنابة": 500, "قالمة": 500, "قسنطينة": 500,
    "المدية": 400, "مستغانم": 600, "المسيلة": 600, "معسكر": 600, "ورقلة": 800,
    "وهران": 500, "البيض": 800, "إليزي": 1200, "برج بوعريريج": 500, "بومرداس": 400,
    "الطارف": 600, "تندوف": 1200, "تيسمسيلت": 600, "الوادي": 800, "خنشلة": 600,
    "سوق أهراس": 600, "تيبازة": 400, "ميلة": 500, "عين الدفلى": 500, "النعامة": 800,
    "عين تموشنت": 600, "غرداية": 800, "غليزان": 600
  },
  pages: {
    about: {
      title: "من نحن",
      content: "نحن متجر متخصص في تقديم أرقى العطور والمنتجات العالمية بجودة عالية."
    },
    shipping: {
      title: "سياسة الشحن",
      content: "نوفر خدمة التوصيل لجميع الولايات الجزائرية بسرعة وأمان."
    },
    returns: {
      title: "سياسة الاسترجاع",
      content: "يمكنكم استرجاع المنتجات في حال وجود عيب مصنعي خلال 24 ساعة من الاستلام."
    },
    terms: {
      title: "الشروط والأحكام",
      content: "باستخدامك للمتجر فأنت توافق على سياسة الاستخدام والخصوصية الخاصة بنا."
    }
  }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for real-time updates
    const settingsDoc = doc(db, 'settings', 'general');
    
    // Initial fetch
    const fetchSettings = async () => {
      try {
        const docSnap = await getDoc(settingsDoc);
        if (docSnap.exists()) {
          const data = docSnap.data() as SiteSettings;
          // Merge with defaults to ensure new fields (like 'pages') are present even if not in DB yet
          const mergedSettings = {
            ...defaultSettings,
            ...data,
            pages: {
              ...defaultSettings.pages,
              ...(data.pages || {})
            }
          };
          setSettings(mergedSettings);
          document.documentElement.style.setProperty('--site-primary', data.primaryColor || defaultSettings.primaryColor);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();

    const unsubscribe = onSnapshot(settingsDoc, (doc) => {
      if (doc.exists()) {
        const newSettings = doc.data() as SiteSettings;
        // Merge with defaults for real-time updates too
        const mergedSettings = {
          ...defaultSettings,
          ...newSettings,
          pages: {
            ...defaultSettings.pages,
            ...(newSettings.pages || {})
          }
        };
        setSettings(mergedSettings);
        // Apply primary color to document
        document.documentElement.style.setProperty('--site-primary', newSettings.primaryColor || defaultSettings.primaryColor);
      }
    }, (error) => {
      console.error("Settings snapshot error:", error);
    });

    return () => unsubscribe();
  }, []);

  const updateSettings = async (newSettings: SiteSettings) => {
    try {
      await setDoc(doc(db, 'settings', 'general'), newSettings);
      setSettings(newSettings);
    } catch (error) {
      console.error("Error updating settings:", error);
      throw error;
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
