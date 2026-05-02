'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Menu, X } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection, isRTL, type Locale } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';

export function LandingNavbar() {
  const { locale, setLocale, setCurrentPage } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const dir = getDirection(locale);
  const rtl = isRTL(locale);

  const toggleLocale = () => {
    setLocale(locale === 'en' ? 'ar' : 'en');
  };

  const navItems = [
    { key: 'nav.features', href: '#features' },
    { key: 'nav.about', href: '#about' },
    { key: 'nav.pricing', href: '#pricing' },
  ];

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.nav
      dir={dir}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="fixed top-0 left-0 right-0 z-50 glass-strong"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="logo-container cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <img src="/taleb-logo.png" alt="Taleb+" />
            <span className="logo-text text-gradient">Taleb+</span>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => handleNavClick(item.href)}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-xl hover:bg-accent min-h-[44px] flex items-center"
              >
                {t(locale, item.key)}
              </button>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLocale}
              className="min-h-[44px] gap-2 text-muted-foreground hover:text-foreground"
            >
              <Globe className="h-4 w-4" />
              <span>{locale === 'en' ? 'العربية' : 'English'}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentPage('login')}
              className="min-h-[44px] text-muted-foreground hover:text-foreground"
            >
              {t(locale, 'nav.login')}
            </Button>
            <Button
              size="sm"
              onClick={() => setCurrentPage('login')}
              className="min-h-[44px] bg-gradient-to-r from-brand-blue to-brand-purple text-white hover:opacity-90 transition-opacity rounded-xl font-semibold shadow-lg shadow-brand-blue/20"
            >
              {t(locale, 'app.getStarted')}
            </Button>
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleLocale} className="min-h-[44px] min-w-[44px]">
              <Globe className="h-4 w-4" />
            </Button>
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="min-h-[44px] min-w-[44px]">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side={rtl ? 'left' : 'right'} className="w-72 glass-strong">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col gap-4 mt-8">
                  {navItems.map((item) => (
                    <button
                      key={item.key}
                      onClick={() => handleNavClick(item.href)}
                      className="text-left px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-xl transition-colors min-h-[44px]"
                    >
                      {t(locale, item.key)}
                    </button>
                  ))}
                  <div className="border-t border-border pt-4 mt-2 flex flex-col gap-2">
                    <Button
                      variant="outline"
                      className="w-full rounded-xl min-h-[44px]"
                      onClick={() => { setCurrentPage('login'); setMobileOpen(false); }}
                    >
                      {t(locale, 'nav.login')}
                    </Button>
                    <Button
                      className="w-full rounded-xl min-h-[44px] bg-gradient-to-r from-brand-blue to-brand-purple text-white font-semibold"
                      onClick={() => { setCurrentPage('login'); setMobileOpen(false); }}
                    >
                      {t(locale, 'app.getStarted')}
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
