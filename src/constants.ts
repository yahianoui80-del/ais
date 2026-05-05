import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'حذاء رياضي إير ماكس بلس',
    category: 'نايك بريميوم',
    price: 850,
    purchasePrice: 400,
    oldPrice: 1200,
    stock: 25,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCTaJ-8TYXNn1Q78OIAIYI9x1g86JWJWLQ9lof6epZTFG-vkKOqN8zBlv-RHe7TrYKdZtotOg5PtvrsNq7LMO-FxGabk6HNRseyJd0nHRXafg4223l2JC0_5IjBHLwzU8ZkEKG-ZGSH07BlbACqojq3FuPLRLv1ymC320ui_FAqiB44XwYu5uGZXJsog7nyAfKpiBUo0MRDByW4b4x9TxEh-Ya7TEdoZ0ixOOgU38R7nqTk-yFLXCRp6KV-w7d-IOidBSzGRtSr-Tqz',
    description: 'حذاء رياضي عصري يوفر راحة قصوى مع تقنية التوسيد المتقدمة.',
    colors: ['#000000', '#FF0000', '#FFFFFF']
  },
  {
    id: '2',
    name: 'ساعة كلاسيكية بيضاء - إصدار محدود',
    category: 'ساعات ذكية',
    price: 1450,
    purchasePrice: 800,
    stock: 15,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDOJ53_y3pXe6LJLy6eMKOvYPJvgNW2qWoXaNSFlAoAjqNcapH_sxY14RscqNuuxQVY6Q3BKrT4noM9kv25vr_NY-AMbuu9OR45Z_dJw4uctsQTdyylTWL_16E-O5_u0umzkOdliv7kjhce36DG1QZabPvR0JQFlx2Z1RqUrVdLfxmY34_mTlmilR8IS_xaqBpxxB0v_I8462Yt2ArI3uSghLrnNn4Yn1YzYcyJmgTbjjpaXbNiD2yvvH01_oaU8lRk5zHx8-PwxpSg',
    description: 'ساعة ذكية تجمع بين التصميم الكلاسيكي والتقنيات الحديثة.',
    colors: ['#FFFFFF', '#C6C6C6']
  },
  {
    id: '3',
    name: 'سماعات رأس لاسلكية هاي-فاي',
    category: 'إلكترونيات',
    price: 2100,
    purchasePrice: 1200,
    stock: 10,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuArDlAOt1B_YFOeTh8Tez6Hk8KdbHSKMNHT-541cpBVCjOkj4bBCscQG_SxW7wJgEZW3-vDCygdfWXW2_2h8D4x2g_phFZrbAnCNA46WDUKip0O3-pALBfhBjydI75TseFElDlo7KRjHXB9qYDjuBPkEnRgJb00alANzzqgF034L0R8LCj1JW4nsePByfD0NV8pUSpdUY4zoBbu9nJL3l40ymvErVELrCXsAe6smGq2jdBAzBugo5SdBBOulsezxj1xka_t1X4fvuZu',
    description: 'تجربة صوتية استثنائية مع ميزة إلغاء الضوضاء النشط.',
    colors: ['#000000', '#D4AF37']
  },
  {
    id: '4',
    name: 'نظارات شمسية ذهبية عصرية',
    category: 'إكسسوارات',
    price: 550,
    purchasePrice: 200,
    stock: 50,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBaLJKBJ61Tk9EztcrB9m3VDoGMLR-hiaNRMxF9v2OEN3Q7pDJkKc32CdMJHxzJqh-st2JYGBpJUMonvIABjm5KXJ-VP2hfPhdDcLR0Rcl-GrMcp6K5UYsKPKR4o-Vm9SnlKPp3CMp-iCtYh4Qez5WgAQYceoCbg68bKw8O18szwI5t9kDBAzOs2XhnSh7DBSpTF_GJXHAYCqVDUeaw8ZiP9L5gUheRXu7KKDzY3wJeu75fFqKY2dKGuvtW_3Kv9PG5Bp2OJcYaIKu5',
    description: 'تصميم إيطالي فاخر يوفر حماية كاملة من الأشعة فوق البنفسجية.',
    colors: ['#D4AF37', '#000000']
  },
  {
    id: '5',
    name: 'حذاء كعب كلاسيكي - نيود',
    category: 'أحذية نسائية',
    price: 690,
    purchasePrice: 300,
    stock: 20,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBR0wzsuoC5I99y5PjRxOiEaLFpRNfOSxhrcNGFkPUrxJ6F7Nyp6is-SSI1BNXrP36P5vNB_S0m5WkBl5XWNCo6cQxzpbtnyJf-IiXJZ-lkN8o1uq1LPktL8tlMv23H67YBrIqEfWclxIYIU0ghqM2v6AZHx2Ryg0Fcy6amu7y_BXXX6M4SLH2kaGJpPr4uDrRL9bs0yGlHXg_T5YUcIfimulmF1s9HmmkhGQtVckmQxTNAPoAmVPAD9sVMk7z2Auey9KSLwADAbM5z',
    description: 'حذاء كعب عالي بتصميم أنيق يناسب المناسبات الرسمية.',
    colors: ['#F5F5DC']
  },
  {
    id: '6',
    name: 'حقيبة يد جلدية - زمردي',
    category: 'حقائب',
    price: 1250,
    purchasePrice: 600,
    stock: 12,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcKqz6S38CXAerbT0vM6JLZCzI7DlDKaErCJYbGMcLgDcAJWNswJa3MxEATWgijkjXNnnFuYcw3_AGVDfzRkgucIk-chxQHfolU2bJKcM8CkzFgEsACZOZwOkdsFJ_A595xbDKefRBoDzNePI2eYvu4R5h6ZV_IlW_KvncdPtCpO-utZsH5-YWnEyC6S62WtDRIczifBibPtBWYQVpZsED_XHnaqm27lRoTOv2_IoapgxcAdqny1jGtpKCKWxPupkxyj-iGl2-8t3e',
    description: 'حقيبة يد مصنوعة من أجود أنواع الجلود الطبيعية بلون زمردي ساحر.',
    colors: ['#004D40', '#000000']
  },
  {
    id: '7',
    name: 'عطر "ليلة ملكية" - النسخة المحدودة',
    category: 'العطور الفاخرة',
    price: 1250,
    purchasePrice: 500,
    oldPrice: 1600,
    stock: 30,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBGYJjqYHIK_SOUp0jHJaY6bBFcA2_p9OYHzJJo2IAuCw5uWgdItXpXuTCLWKRCTyOX_NMn8iKReM2WVevfCNo4z22OvbtTAZHIL30Oes4EDXEeQmR3Hvuc934-R5NHeFrUnAQDkCXox4cQTAiJxKXQZw0E-iAxof_K2h43Q6FX_rhFptKP7hV6VhRl07rtGNmZjwhnpsZIR3rKOUK4KNTOwX0l2fuHztBu3fTlRHbCJw7WcMZu-CJNe-UF0yV2KjRzOlUU-XCfiki9',
    description: 'مزيج استثنائي يجمع بين عبق العود العتيق ونفحات الورد الطائفي النادر.',
    colors: []
  }
];
