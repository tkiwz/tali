'use client';

import { motion } from 'framer-motion';
import {
  LayoutDashboard, MessageSquareText, CalendarDays, BarChart3,
  BookOpen, MoreHorizontal,
} from 'lucide-react';
import { useAppStore, type PageId } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';

const tabs: { key: string; page: PageId; icon: React.ElementType }[] = [
  { key: 'mobile.home', page: 'dashboard', icon: LayoutDashboard },
  { key: 'nav.aiMentor', page: 'ai-chat', icon: MessageSquareText },
  { key: 'nav.courses', page: 'courses-plan', icon: BookOpen },
  { key: 'mobile.more', page: 'analytics', icon: MoreHorizontal },
];

export function MobileNav() {
  const { locale, currentPage, setCurrentPage } = useAppStore();

  return (
    <div
      dir={getDirection(locale)}
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden glass-strong border-t border-border/50"
    >
      <nav className="flex items-center justify-around h-16 safe-bottom">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentPage === tab.page;
          return (
            <button
              key={tab.page}
              onClick={() => setCurrentPage(tab.page)}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-xl transition-all ${
                isActive
                  ? 'text-brand-blue-light'
                  : 'text-muted-foreground'
              }`}
            >
              <motion.div
                animate={{ scale: isActive ? 1.15 : 1 }}
                transition={{ duration: 0.2 }}
              >
                <Icon className="h-5 w-5" />
              </motion.div>
              <span className="text-[10px] font-medium">{t(locale, tab.key)}</span>
              {isActive && (
                <motion.div
                  layoutId="mobileNavIndicator"
                  className="absolute -bottom-0 h-0.5 w-8 bg-brand-blue rounded-full"
                  transition={{ duration: 0.25 }}
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
