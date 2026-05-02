'use client';

// Taleb+ App Shell - Orchestrates routing and layout
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { getDirection } from '@/lib/i18n';
import { LandingPage } from '@/features/landing/landing-page';
import { LoginPage } from '@/features/auth/login-page';
import { DashboardPage } from '@/features/dashboard/dashboard-page';
import { AIChatPage } from '@/features/ai-assistant/ai-chat-page';
import { SchedulePage } from '@/features/schedule/schedule-page';
import { AnalyticsPage } from '@/features/analytics/analytics-page';
import { AssignmentsPage } from '@/features/assignments/assignments-page';
import { ExamsPage } from '@/features/exams/exams-page';
import { GradesPage } from '@/features/grades/grades-page';
import { LecturesPage } from '@/features/lectures/lectures-page';
import { CoursesPlanPage } from '@/features/courses-plan/courses-plan-page';
import { LibraryPage } from '@/features/library/library-page';
import { InteractionPage } from '@/features/interaction/interaction-page';
import { MotivationPage } from '@/features/motivation/motivation-page';
import { PaymentsPage } from '@/features/payments/payments-page';
import { IntegrationPage } from '@/features/integration/integration-page';
import { NotificationsPage } from '@/features/notifications/notifications-page';
import { SettingsPage } from '@/features/settings/settings-page';
import { ReportsPage } from '@/features/reports/reports-page';
import { PrivacyModal } from '@/features/dashboard/privacy-modal';
import { AppNavbar } from '@/components/layout/app-navbar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { MobileNav } from '@/components/layout/mobile-nav';
import { FAB } from '@/components/layout/fab';

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

const appPages = [
  'dashboard', 'ai-chat', 'schedule', 'analytics',
  'courses-plan', 'grades', 'assignments', 'exams',
  'lectures', 'library', 'interaction', 'integration', 'notifications', 'reports', 'motivation', 'payments', 'settings',
] as const;

function AppLayout({ children }: { children: React.ReactNode }) {
  const { locale, currentPage } = useAppStore();
  const rtl = locale === 'ar';
  return (
    <div dir={getDirection(locale)} className="min-h-screen bg-background">
      <AppNavbar />
      <div className="flex">
        <AppSidebar />
        <main className={`flex-1 ${rtl ? 'lg:mr-64' : 'lg:ml-64'} pb-20 lg:pb-0`}>
          <div className="p-4 md:p-6 pt-20 lg:pt-[5.5rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <MobileNav />
      <FAB />
    </div>
  );
}

export function AppShell() {
  const { locale, currentPage, privacyConsented } = useAppStore();

  useEffect(() => {
    document.documentElement.dir = getDirection(locale);
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <div dir={getDirection(locale)}>
      {!privacyConsented && <PrivacyModal />}

      {currentPage === 'landing' && (
        <AnimatePresence mode="wait">
          <motion.div
            key="landing"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
          >
            <LandingPage />
          </motion.div>
        </AnimatePresence>
      )}

      {currentPage === 'login' && (
        <AnimatePresence mode="wait">
          <motion.div
            key="login"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
          >
            <LoginPage />
          </motion.div>
        </AnimatePresence>
      )}

      {appPages.includes(currentPage as typeof appPages[number]) && (
        <AppLayout>
          {currentPage === 'dashboard' && <DashboardPage />}
          {currentPage === 'ai-chat' && <AIChatPage />}
          {currentPage === 'schedule' && <SchedulePage />}
          {currentPage === 'analytics' && <AnalyticsPage />}
          {currentPage === 'courses-plan' && <CoursesPlanPage />}
          {currentPage === 'grades' && <GradesPage />}
          {currentPage === 'assignments' && <AssignmentsPage />}
          {currentPage === 'exams' && <ExamsPage />}
          {currentPage === 'lectures' && <LecturesPage />}
          {currentPage === 'library' && <LibraryPage />}
          {currentPage === 'interaction' && <InteractionPage />}
          {currentPage === 'integration' && <IntegrationPage />}
          {currentPage === 'notifications' && <NotificationsPage />}
          {currentPage === 'reports' && <ReportsPage />}
          {currentPage === 'motivation' && <MotivationPage />}
          {currentPage === 'payments' && <PaymentsPage />}
          {currentPage === 'settings' && <SettingsPage />}
        </AppLayout>
      )}
    </div>
  );
}
