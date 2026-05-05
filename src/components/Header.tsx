import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, User, Moon, Globe, Menu, X } from 'lucide-react';
import { useCart } from '../CartContext';
import { useSettings } from '../SettingsContext';
import { motion, AnimatePresence } from 'motion/react';

export const Header = () => {
  const { cartCount } = useCart();
  const { settings } = useSettings();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string>('hero-section');
  const location = useLocation();

  React.useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('');
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: '-100px 0px -70% 0px',
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    const sections = ['hero-section', 'products-grid'];
    
    sections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  const navLinks = [
    { label: 'الرئيسية', path: '/', id: 'hero-section' },
    { label: 'الأقسام', path: '/#products-grid', id: 'products-grid' },
    { label: 'العروض', path: '/#products-grid', id: 'offers' }, // Reusing products grid for now as placeholder
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    setIsMenuOpen(false);
    if (path.startsWith('/#')) {
      const id = path.substring(2);
      if (location.pathname === '/') {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
          const headerOffset = 80;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
          window.history.pushState(null, '', `/#${id}`);
          setActiveSection(id);
        }
      }
    } else if (path === '/') {
      if (location.pathname === '/') {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
        window.history.pushState(null, '', '/');
        setActiveSection('hero-section');
      }
    }
  };

  if (location.pathname.startsWith('/admin')) return null;

  return (
    <header className="bg-white/90 sticky top-0 z-50 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-20">
          {/* Logo & Desktop Nav */}
          <div className="flex items-center gap-12">
            <Link to="/" className="text-2xl font-black text-primary font-display tracking-tight shrink-0">
              {settings.siteName}
            </Link>
            <nav className="hidden md:flex gap-8 items-center">
              {navLinks.map((link) => {
                const isActive = (link.path === '/' && location.pathname === '/' && (activeSection === 'hero-section' || activeSection === '')) ||
                                (activeSection === link.id && location.pathname === '/');

                return (
                  <Link
                    key={link.label}
                    to={link.path}
                    onClick={(e) => handleNavClick(e, link.path)}
                    className={`font-display font-semibold text-sm transition-colors relative pb-1 ${
                      isActive ? 'text-primary' : 'text-slate-600 hover:text-primary'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Search & Actions */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:relative lg:block group">
              <input
                type="text"
                placeholder="ابحث عن منتج..."
                className="bg-surface-container-low border-none rounded-full py-2 pr-10 pl-4 w-64 focus:ring-2 focus:ring-primary text-sm transition-all duration-300 outline-none"
              />
              <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/cart"
                className="p-2 rounded-full hover:bg-slate-50 transition-colors text-primary active:scale-95 relative"
              >
                <ShoppingCart className="w-5 h-5" />
                <AnimatePresence>
                  {cartCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-0 right-0 bg-primary text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold ring-2 ring-white"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
              <Link
                to="/admin"
                className="p-2 rounded-full hover:bg-slate-50 transition-colors text-primary active:scale-95"
              >
                <User className="w-5 h-5" />
              </Link>
              <button
                className="md:hidden p-2 text-primary"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
                {navLinks.map((link) => {
                  const isActive = (link.path === '/' && location.pathname === '/' && (activeSection === 'hero-section' || activeSection === '')) ||
                                  (activeSection === link.id && location.pathname === '/');
                  return (
                    <Link
                      key={link.label}
                      to={link.path}
                      onClick={(e) => handleNavClick(e, link.path)}
                      className={`block px-4 py-3 rounded-xl font-display font-bold transition-colors ${
                        isActive ? 'bg-primary/5 text-primary' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
