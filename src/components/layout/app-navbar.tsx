'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Globe, Menu, LogOut, User, Settings,
  LayoutDashboard, MessageSquareText, CalendarDays, BarChart3,
  BookOpen, GraduationCap, ClipboardList, FileText, Video, Library, Users, Trophy, CreditCard, Network, BellRing, BarChart3 as BarChartIcon,
} from 'lucide-react';
import { useAppStore, type PageId } from '@/lib/store';
import { t, getDirection, isRTL } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';

interface NavGroup {
  label: string;
  items: { key: string; page: PageId; icon: React.ElementType }[];
}

const navGroups: NavGroup[] = [
  {
    label: 'nav.core',
    items: [
      { key: 'nav.dashboard', page: 'dashboard', icon: LayoutDashboard },
      { key: 'nav.aiMentor', page: 'ai-chat', icon: MessageSquareText },
      { key: 'nav.schedule', page: 'schedule', icon: CalendarDays },
      { key: 'nav.analytics', page: 'analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'nav.academic',
    items: [
      { key: 'nav.courses', page: 'courses-plan', icon: BookOpen },
      { key: 'nav.grades', page: 'grades', icon: GraduationCap },
      { key: 'nav.assignments', page: 'assignments', icon: ClipboardList },
      { key: 'nav.exams', page: 'exams', icon: FileText },
    ],
  },
  {
    label: 'nav.campus',
    items: [
      { key: 'nav.lectures', page: 'lectures', icon: Video },
      { key: 'nav.library', page: 'library', icon: Library },
      { key: 'nav.interaction', page: 'interaction', icon: Users },
    ],
  },
  {
    label: 'nav.system',
    items: [
      { key: 'nav.integration', page: 'integration', icon: Network },
      { key: 'nav.notifications', page: 'notifications', icon: BellRing },
      { key: 'nav.reports', page: 'reports', icon: BarChartIcon },
    ],
  },
  {
    label: 'nav.personal',
    items: [
      { key: 'nav.motivation', page: 'motivation', icon: Trophy },
      { key: 'nav.payments', page: 'payments', icon: CreditCard },
      { key: 'nav.settings', page: 'settings', icon: Settings },
    ],
  },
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
      <div className={`flex h-14 items-center justify-between px-4 ${rtl ? 'lg:pr-[17rem]' : 'lg:pl-[17rem]'}`}>
        {/* Logo */}
        <div className="logo-container">
          <img src="/taleb-logo.png" alt="Taleb+" className="h-7 w-auto" />
          <span className="logo-text text-gradient hidden sm:inline">Taleb+</span>
        </div>

        {/* Desktop nav - categorized horizontal */}
        <div className="hidden xl:flex items-center gap-1">
          {navGroups.map((group) => (
            <div key={group.label} className="flex items-center gap-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.page;
                return (
                  <button
                    key={item.page}
                    onClick={() => handleNav(item.page)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all min-h-[36px] ${
                      isActive
                        ? 'bg-brand-blue/15 text-brand-blue-light shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden 2xl:inline">{t(locale, item.key)}</span>
                  </button>
                );
              })}
              <div className="w-px h-4 bg-border/30 mx-1" />
            </div>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLocale}
            className="hidden sm:flex min-h-[36px] gap-1.5 text-muted-foreground hover:text-foreground text-xs"
          >
            <Globe className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{locale === 'en' ? 'العربية' : 'English'}</span>
          </Button>

          {/* User dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="min-h-[36px] gap-1.5 px-2">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-purple text-white text-[10px] font-semibold">
                    {user?.name?.charAt(0) || 'T'}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden md:block text-xs font-medium">
                  {locale === 'en' ? user?.name : user?.nameAr}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={rtl ? 'start' : 'end'} className="w-56 glass-strong">
              <div className="px-3 py-2">
                <p className="text-sm font-semibold">{locale === 'en' ? user?.name : user?.nameAr}</p>
                <p className="text-xs text-muted-foreground">{user?.studentId}</p>
                <p className="text-xs text-muted-foreground">{user?.major}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer min-h-[40px]" onClick={() => handleNav('settings')}>
                <User className={`h-4 w-4 ${rtl ? 'ml-2' : 'mr-2'}`} />
                {t(locale, 'nav.profile')}
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer min-h-[40px]">
                <Settings className={`h-4 w-4 ${rtl ? 'ml-2' : 'mr-2'}`} />
                {t(locale, 'nav.universitySettings')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer min-h-[40px] text-destructive" onClick={logout}>
                <LogOut className={`h-4 w-4 ${rtl ? 'ml-2' : 'mr-2'}`} />
                {t(locale, 'nav.logout')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile hamburger */}
          <div className="xl:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="min-h-[40px] min-w-[40px]">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side={rtl ? 'left' : 'right'} className="w-80 glass-strong overflow-y-auto">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col gap-1 mt-8">
                  {navGroups.map((group) => (
                    <div key={group.label} className="mb-4">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 font-semibold px-4 mb-2">
                        {t(locale, group.label)}
                      </p>
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentPage === item.page;
                        return (
                          <button
                            key={item.page}
                            onClick={() => handleNav(item.page)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all min-h-[44px] w-full text-start ${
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
                    </div>
                  ))}
                  <div className="border-t border-border pt-3 mt-2 space-y-2">
                    <Button variant="ghost" className="w-full justify-start gap-3 min-h-[44px]" onClick={toggleLocale}>
                      <Globe className="h-5 w-5" />
                      <span>{locale === 'en' ? 'العربية' : 'English'}</span>
                    </Button>
                    <Button variant="ghost" className="w-full justify-start gap-3 min-h-[44px] text-destructive" onClick={() => { logout(); setMobileOpen(false); }}>
                      <LogOut className="h-5 w-5" />
                      <span>{t(locale, 'nav.logout')}</span>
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
