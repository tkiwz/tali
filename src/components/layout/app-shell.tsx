'use client';

import React, { Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { getDirection, isRTL } from '@/lib/i18n';
import { Navbar } from './navbar';
import { Sidebar } from './sidebar';
import { MobileNav } from './mobile-nav';
import { FloatingActionButton } from './fab';
import { DashboardView } from '@/features/dashboard/dashboard-view';
import { AIChatView } from '@/features/ai-chat/ai-chat-view';
import { SchedulerView } from '@/features/scheduler/scheduler-view';
import { AnalyticsView } from '@/features/analytics/analytics-view';
import { PrivacyModal } from '@/features/dashboard/privacy-modal';

function ViewLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-indigo/30 border-t-indigo rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
      </div>
    </div>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

const pageTransition = { duration: 0.3, ease: 'easeInOut' };

export function AppShell() {
  const { locale, activeView, privacyConsented } = useAppStore();
  const dir = getDirection(locale);
  const rtl = isRTL(locale);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'ai-chat':
        return <AIChatView />;
      case 'schedule':
        return <SchedulerView />;
      case 'analytics':
        return <AnalyticsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div dir={dir} className="min-h-screen bg-obsidian-gradient">
      <Navbar />
      <Sidebar />

      {/* Main Content */}
      <main
        className={`transition-all duration-300 ${
          rtl ? 'lg:mr-[240px]' : 'lg:ml-[240px]'
        } pb-20 lg:pb-6`}
      >
        <div className="p-4 lg:p-6 max-w-[1400px] mx-auto">
          <Suspense fallback={<ViewLoader />}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={pageTransition}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </div>
      </main>

      <MobileNav />
      <FloatingActionButton />

      {/* Privacy Consent Modal */}
      {!privacyConsented && <PrivacyModal />}
    </div>
  );
}
