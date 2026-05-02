'use client';

import { motion } from 'framer-motion';
import {
  LayoutDashboard, MessageSquareText, CalendarDays, BarChart3, ChevronsLeft, ChevronsRight,
  BookOpen, GraduationCap, ClipboardList, FileText, Video, Library, Users, Trophy, CreditCard,
  Settings, Network, BellRing, BarChart3 as BarChartIcon,
} from 'lucide-react';
import { useAppStore, type PageId } from '@/lib/store';
import { t, getDirection, isRTL } from '@/lib/i18n';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/lib/i18n';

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

export function AppSidebar() {
  const { locale, currentPage, setCurrentPage, sidebarOpen, setSidebarOpen, user } = useAppStore();
  const rtl = isRTL(locale);
  const CollapseIcon = rtl ? (sidebarOpen ? ChevronsRight : ChevronsLeft) : (sidebarOpen ? ChevronsLeft : ChevronsRight);

  return (
    <motion.aside
      dir={getDirection(locale)}
      initial={{ x: rtl ? 60 : -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className={`hidden lg:flex flex-col fixed top-0 ${rtl ? 'right-0' : 'left-0'} h-full z-30 glass-strong transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}
      style={{ paddingTop: '1rem' }}
    >
      {/* Top section */}
      <div className="flex items-center justify-between px-4 h-16">
        {sidebarOpen && (
          <div className="logo-container overflow-hidden">
            <img src="/taleb-logo.png" alt="Taleb+" className="h-8 w-auto shrink-0" />
            <span className="logo-text text-gradient whitespace-nowrap">Taleb+</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`min-h-[44px] min-w-[44px] shrink-0 ${sidebarOpen ? '' : 'mx-auto'}`}
        >
          <CollapseIcon className="h-4 w-4" />
        </Button>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto custom-scrollbar space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            {sidebarOpen && (
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 font-semibold px-3 mb-2">
                {t(locale, group.label)}
              </p>
            )}
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.page;
                return (
                  <button
                    key={item.page}
                    onClick={() => setCurrentPage(item.page)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[40px] ${
                      sidebarOpen ? '' : 'justify-center'
                    } ${
                      isActive
                        ? 'bg-brand-blue/15 text-brand-blue-light shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                    title={t(locale, item.key)}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    {sidebarOpen && <span className="whitespace-nowrap text-[13px]">{t(locale, item.key)}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom user card */}
      {sidebarOpen && user && (
        <div className="px-3 pb-4">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-accent/50">
            <Avatar className="h-9 w-9 shrink-0">
              <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-purple text-white text-xs font-semibold">
                {user.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">
                {locale === 'en' ? user.name : user.nameAr}
              </p>
              <p className="text-xs text-muted-foreground truncate">{user.studentId}</p>
            </div>
          </div>
        </div>
      )}
    </motion.aside>
  );
}
