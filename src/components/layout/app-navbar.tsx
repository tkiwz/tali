'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, LayoutDashboard, MessageSquareText, CalendarDays, BarChart3, Menu, LogOut, User, Settings } from 'lucide-react';
import { useAppStore, type PageId } from '@/lib/store';
import { t, getDirection, isRTL } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet';

const navItems: { key: string; page: PageId; icon: React.ElementType }[] = [
  { key: 'nav.dashboard', page: 'dashboard', icon: LayoutDashboard },
  { key: 'nav.aiMentor', page: 'ai-chat', icon: MessageSquareText },
  { key: 'nav.schedule', page: 'schedule', icon: CalendarDays },
  { key: 'nav.analytics', page: 'analytics', icon: BarChart3 },
];

export function AppNavbar() {
  const { locale, setLocale, currentPage, setCurrentPage, user, logout } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const dir = getDirection(locale);
  const rtl = isRTL(locale);

  const toggleLocale = () => {
    setLocale(locale === 'en' ? 'ar' : 'en');
  };

  const handleNav = (page: PageId) => {
    setCurrentPage(page);
    setMobileOpen(false);
  };

  return (
    <motion.nav
      dir={dir}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="fixed top-0 left-0 right-0 z-40 glass-strong"
    >
      <div className={`flex h-16 items-center justify-between px-4 ${rtl ? 'lg:pr-[17rem]' : 'lg:pl-[17rem]'}`}>
        {/* Logo (mobile + to fill space) */}
        <div className="logo-container">
          <img src="/taleb-logo.png" alt="Taleb+" className="h-8 w-auto" />
          <span className="logo-text text-gradient">Taleb+</span>
        </div>

        {/* Desktop nav center */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.page;
            return (
              <button
                key={item.page}
                onClick={() => handleNav(item.page)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all min-h-[44px] ${
                  isActive
                    ? 'bg-brand-blue/15 text-brand-blue-light shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t(locale, item.key)}</span>
              </button>
            );
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLocale}
            className="hidden sm:flex min-h-[44px] gap-2 text-muted-foreground hover:text-foreground"
          >
            <Globe className="h-4 w-4" />
            <span className="text-xs">{locale === 'en' ? 'العربية' : 'English'}</span>
          </Button>

          {/* User dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="min-h-[44px] gap-2 px-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-purple text-white text-xs font-semibold">
                    {user?.name?.charAt(0) || 'T'}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:block text-sm font-medium">
                  {locale === 'en' ? user?.name : user?.nameAr}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={rtl ? 'start' : 'end'} className="w-56 glass-strong">
              <div className="px-3 py-2">
                <p className="text-sm font-semibold">{locale === 'en' ? user?.name : user?.nameAr}</p>
                <p className="text-xs text-muted-foreground">{user?.studentId}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer min-h-[44px]">
                <User className={`h-4 w-4 ${rtl ? 'ml-2' : 'mr-2'}`} />
                {t(locale, 'nav.profile')}
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer min-h-[44px]">
                <Settings className={`h-4 w-4 ${rtl ? 'ml-2' : 'mr-2'}`} />
                {t(locale, 'nav.universitySettings')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer min-h-[44px] text-destructive"
                onClick={logout}
              >
                <LogOut className={`h-4 w-4 ${rtl ? 'ml-2' : 'mr-2'}`} />
                {t(locale, 'nav.logout')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile menu */}
          <div className="lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="min-h-[44px] min-w-[44px]">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side={rtl ? 'left' : 'right'} className="w-72 glass-strong">
                <SheetTitle className="sr-only">App Navigation</SheetTitle>
                <div className="flex flex-col gap-2 mt-8">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPage === item.page;
                    return (
                      <button
                        key={item.page}
                        onClick={() => handleNav(item.page)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all min-h-[44px] ${
                          isActive
                            ? 'bg-brand-blue/15 text-brand-blue-light'
                            : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span>{t(locale, item.key)}</span>
                      </button>
                    );
                  })}
                  <div className="border-t border-border pt-3 mt-3">
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 min-h-[44px]"
                      onClick={toggleLocale}
                    >
                      <Globe className="h-5 w-5" />
                      <span>{locale === 'en' ? 'العربية' : 'English'}</span>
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
