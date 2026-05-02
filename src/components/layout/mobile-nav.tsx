'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, MessageSquareText, CalendarDays, BarChart3 } from 'lucide-react';
import { useAppStore, type ViewId } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';

interface MobileNavItem {
  id: ViewId;
  labelKey: string;
  mobileLabelKey: string;
  icon: React.ElementType;
}

const mobileNavItems: MobileNavItem[] = [
  { id: 'dashboard', labelKey: 'nav.dashboard', mobileLabelKey: 'mobile.home', icon: LayoutDashboard },
  { id: 'ai-chat', labelKey: 'nav.aiMentor', mobileLabelKey: 'mobile.ai', icon: MessageSquareText },
  { id: 'schedule', labelKey: 'nav.schedule', mobileLabelKey: 'mobile.schedule', icon: CalendarDays },
  { id: 'analytics', labelKey: 'nav.analytics', mobileLabelKey: 'mobile.stats', icon: BarChart3 },
];

export function MobileNav() {
  const { locale, activeView, setActiveView } = useAppStore();
  const dir = getDirection(locale);

  return (
    <motion.nav
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.3, ease: 'easeOut' }}
      dir={dir}
      className="fixed bottom-0 inset-x-0 z-50 lg:hidden glass border-t border-glass-border safe-area-bottom"
    >
      <div className="flex items-center justify-around h-16 px-2">
        {mobileNavItems.map((item) => {
          const isActive = activeView === item.id;
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.92 }}
              onClick={() => setActiveView(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 px-3 py-2 rounded-xl min-w-[64px] min-h-[44px] transition-all duration-200 ${
                isActive ? 'text-indigo-light' : 'text-muted-foreground'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-active"
                  className="absolute inset-0 rounded-xl bg-indigo/12 border border-indigo/15"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <Icon className="w-5 h-5 relative z-10" />
              <span className="text-[10px] font-medium relative z-10">
                {t(locale, item.mobileLabelKey)}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
}
