'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, MessageSquareText, CalendarDays, BarChart3, X
} from 'lucide-react';
import { useAppStore, type ViewId } from '@/lib/store';
import { t, getDirection, isRTL } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

interface NavItem {
  id: ViewId;
  labelKey: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { id: 'ai-chat', labelKey: 'nav.aiMentor', icon: MessageSquareText },
  { id: 'schedule', labelKey: 'nav.schedule', icon: CalendarDays },
  { id: 'analytics', labelKey: 'nav.analytics', icon: BarChart3 },
];

export function Sidebar() {
  const { locale, activeView, setActiveView, sidebarOpen, setSidebarOpen } = useAppStore();
  const dir = getDirection(locale);
  const rtl = isRTL(locale);

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={{ x: rtl ? 20 : -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
        dir={dir}
        className={`hidden lg:flex flex-col w-[240px] fixed top-16 ${rtl ? 'right-0' : 'left-0'} h-[calc(100vh-4rem)] z-40 border-e border-glass-border bg-sidebar/50 backdrop-blur-xl`}
      >
        <nav className="flex flex-col gap-1 p-3 flex-1">
          {navItems.map((item, idx) => {
            const isActive = activeView === item.id;
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                initial={{ x: rtl ? 10 : -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.05 * idx }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveView(item.id)}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 min-h-[44px] ${
                  isActive
                    ? 'bg-indigo/15 text-indigo-light glow-indigo'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className={`absolute inset-0 rounded-xl bg-indigo/15 border border-indigo/20`}
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <Icon className={`w-4.5 h-4.5 relative z-10 ${isActive ? 'text-indigo-light' : ''}`} />
                <span className="relative z-10">{t(locale, item.labelKey)}</span>
                {item.id === 'ai-chat' && (
                  <span className="relative z-10 ms-auto text-[10px] font-bold bg-emerald/20 text-emerald-light px-1.5 py-0.5 rounded-full">
                    AI
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-glass-border">
          <div className="glass rounded-xl p-3 text-center">
            <p className="text-xs text-muted-foreground">
              {t(locale, 'app.tagline')}
            </p>
          </div>
        </div>
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 lg:hidden"
            />
            <motion.aside
              initial={{ x: rtl ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: rtl ? '100%' : '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              dir={dir}
              className={`fixed top-0 ${rtl ? 'right-0' : 'left-0'} h-full w-[280px] z-50 bg-sidebar/95 backdrop-blur-xl border-e border-glass-border lg:hidden`}
            >
              <div className="flex items-center justify-between p-4 border-b border-glass-border">
                <h2 className="text-lg font-bold text-foreground">{t(locale, 'app.name')}</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(false)}
                  className="h-10 w-10"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <nav className="flex flex-col gap-1 p-3 mt-2">
                {navItems.map((item) => {
                  const isActive = activeView === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveView(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 min-h-[44px] ${
                        isActive
                          ? 'bg-indigo/15 text-indigo-light'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{t(locale, item.labelKey)}</span>
                    </button>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
