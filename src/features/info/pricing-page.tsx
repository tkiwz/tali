'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  ArrowRight, ArrowLeft, Check, X, Sparkles, GraduationCap, Building2, Crown,
  MessageCircle,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

/* ────────── Fade-in Wrapper ────────── */
function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ────────── Pricing Tiers Data ────────── */
function usePricingData() {
  const { locale } = useAppStore();
  const rtl = locale === 'ar';

  const studentFeatures = [
    t(locale, 'pricingPage.allFeatures'),
    t(locale, 'pricingPage.unlimitedAccess'),
    t(locale, 'pricingPage.aiMentor'),
    t(locale, 'pricingPage.smartSchedule'),
    t(locale, 'pricingPage.analytics'),
    t(locale, 'pricingPage.earlyWarning'),
  ];

  const institutionFeatures = [
    t(locale, 'pricingPage.allFeatures'),
    t(locale, 'pricingPage.unlimitedAccess'),
    t(locale, 'pricingPage.aiMentor'),
    t(locale, 'pricingPage.smartSchedule'),
    t(locale, 'pricingPage.analytics'),
    t(locale, 'pricingPage.earlyWarning'),
    t(locale, 'pricingPage.adminDashboard'),
    t(locale, 'pricingPage.bulkManagement'),
    t(locale, 'pricingPage.customIntegrations'),
    t(locale, 'pricingPage.prioritySupport'),
    t(locale, 'pricingPage.analyticsDashboard'),
  ];

  const enterpriseFeatures = [
    t(locale, 'pricingPage.allFeatures'),
    t(locale, 'pricingPage.unlimitedAccess'),
    t(locale, 'pricingPage.aiMentor'),
    t(locale, 'pricingPage.smartSchedule'),
    t(locale, 'pricingPage.analytics'),
    t(locale, 'pricingPage.earlyWarning'),
    t(locale, 'pricingPage.adminDashboard'),
    t(locale, 'pricingPage.bulkManagement'),
    t(locale, 'pricingPage.customIntegrations'),
    t(locale, 'pricingPage.prioritySupport'),
    t(locale, 'pricingPage.analyticsDashboard'),
    t(locale, 'pricingPage.customAI'),
    t(locale, 'pricingPage.whiteLabel'),
    t(locale, 'pricingPage.onPremise'),
    t(locale, 'pricingPage.dedicatedSupport'),
    t(locale, 'pricingPage.slaGuarantee'),
  ];

  return { studentFeatures, institutionFeatures, enterpriseFeatures, rtl };
}

export function PricingPage() {
  const { locale } = useAppStore();
  const rtl = locale === 'ar';
  const BackArrow = rtl ? ArrowRight : ArrowLeft;
  const { studentFeatures, institutionFeatures, enterpriseFeatures } = usePricingData();

  const comparisonRows = [
    { key: 'pricingPage.allFeatures', student: true, institution: true, enterprise: true },
    { key: 'pricingPage.unlimitedAccess', student: true, institution: true, enterprise: true },
    { key: 'pricingPage.aiMentor', student: true, institution: true, enterprise: true },
    { key: 'pricingPage.smartSchedule', student: true, institution: true, enterprise: true },
    { key: 'pricingPage.analytics', student: true, institution: true, enterprise: true },
    { key: 'pricingPage.earlyWarning', student: true, institution: true, enterprise: true },
    { key: 'pricingPage.adminDashboard', student: false, institution: true, enterprise: true },
    { key: 'pricingPage.bulkManagement', student: false, institution: true, enterprise: true },
    { key: 'pricingPage.customIntegrations', student: false, institution: true, enterprise: true },
    { key: 'pricingPage.prioritySupport', student: false, institution: true, enterprise: true },
    { key: 'pricingPage.analyticsDashboard', student: false, institution: true, enterprise: true },
    { key: 'pricingPage.customAI', student: false, institution: false, enterprise: true },
    { key: 'pricingPage.whiteLabel', student: false, institution: false, enterprise: true },
    { key: 'pricingPage.onPremise', student: false, institution: false, enterprise: true },
    { key: 'pricingPage.dedicatedSupport', student: false, institution: false, enterprise: true },
    { key: 'pricingPage.slaGuarantee', student: false, institution: false, enterprise: true },
  ];

  return (
    <div dir={getDirection(locale)} className="min-h-screen bg-background">
      {/* Navbar with back button */}
      <nav className="glass-strong border-b border-border/30 px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => useAppStore.getState().setCurrentPage('landing')}>
          <BackArrow className="h-4 w-4" />
        </Button>
        <span className="text-sm font-semibold">{t(locale, 'nav.pricing')}</span>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <FadeIn>
          <section className="relative rounded-3xl overflow-hidden mb-12">
            <div className="relative bg-gradient-to-br from-brand-blue via-brand-purple to-brand-cyan p-8 md:p-12 text-center">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_0%,transparent_70%)]" />
              <div className="relative z-10">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                  <Crown className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
                  {t(locale, 'pricingPage.title')}
                </h1>
                <p className="text-white/80 text-sm md:text-base max-w-2xl mx-auto">
                  {t(locale, 'pricingPage.subtitle')}
                </p>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* Choose Plan Title */}
        <FadeIn delay={0.1}>
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">{t(locale, 'pricingPage.choosePlan')}</h2>
          </div>
        </FadeIn>

        {/* Pricing Cards */}
        <FadeIn delay={0.2}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {/* Student Tier */}
            <motion.div
              whileHover={{ scale: 1.02, y: -4 }}
              transition={{ duration: 0.2 }}
              className="relative p-6 md:p-8 rounded-2xl glass border-2 border-brand-blue/30 hover:glow-blue transition-shadow flex flex-col"
            >
              {/* Popular badge */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-brand-blue to-brand-purple text-white text-xs font-semibold rounded-full">
                {t(locale, 'pricingPage.popular')}
              </div>
              <div className="text-center mb-6 mt-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-blue/20 to-brand-blue/5 flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="h-7 w-7 text-brand-blue-light" />
                </div>
                <h3 className="text-xl font-bold mb-1">{t(locale, 'pricingPage.student')}</h3>
                <p className="text-xs text-muted-foreground mb-4">{t(locale, 'pricingPage.studentDesc')}</p>
                <div className="flex items-baseline justify-center gap-1 mb-1">
                  <span className="text-4xl font-bold text-gradient">{t(locale, 'pricingPage.free')}</span>
                </div>
                <span className="text-xs text-muted-foreground">{t(locale, 'pricingPage.forever')}</span>
              </div>
              <ul className="space-y-3 flex-1 mb-6">
                {studentFeatures.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <Check className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full min-h-[44px] bg-gradient-to-r from-brand-blue to-brand-purple text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-brand-blue/25 transition-shadow"
                onClick={() => useAppStore.getState().setCurrentPage('login')}
              >
                {t(locale, 'pricingPage.getStarted')}
              </Button>
            </motion.div>

            {/* Institution Tier */}
            <motion.div
              whileHover={{ scale: 1.02, y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-6 md:p-8 rounded-2xl glass hover:glow-purple transition-shadow flex flex-col"
            >
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-purple/20 to-brand-purple/5 flex items-center justify-center mx-auto mb-4">
                  <Building2 className="h-7 w-7 text-brand-purple" />
                </div>
                <h3 className="text-xl font-bold mb-1">{t(locale, 'pricingPage.institution')}</h3>
                <p className="text-xs text-muted-foreground mb-4">{t(locale, 'pricingPage.institutionDesc')}</p>
                <div className="flex items-baseline justify-center gap-1 mb-1">
                  <span className="text-4xl font-bold text-gradient">{t(locale, 'pricingPage.custom')}</span>
                </div>
                <span className="text-xs text-muted-foreground">{t(locale, 'pricingPage.perStudent')}</span>
              </div>
              <ul className="space-y-3 flex-1 mb-6">
                {institutionFeatures.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <Check className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                className="w-full min-h-[44px] rounded-xl font-semibold border-brand-purple/30 hover:bg-brand-purple/10 hover:text-brand-purple transition-colors"
                onClick={() => useAppStore.getState().setCurrentPage('contact')}
              >
                {t(locale, 'pricingPage.contactSales')}
              </Button>
            </motion.div>

            {/* Enterprise Tier */}
            <motion.div
              whileHover={{ scale: 1.02, y: -4 }}
              transition={{ duration: 0.2 }}
              className="relative p-6 md:p-8 rounded-2xl bg-gradient-to-b from-accent/80 to-transparent border border-border/40 hover:glow-blue transition-shadow flex flex-col"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-brand-purple/5 to-brand-cyan/5 pointer-events-none" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="text-center mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-cyan/20 to-brand-cyan/5 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="h-7 w-7 text-brand-cyan" />
                  </div>
                  <h3 className="text-xl font-bold mb-1">{t(locale, 'pricingPage.enterprise')}</h3>
                  <p className="text-xs text-muted-foreground mb-4">{t(locale, 'pricingPage.enterpriseDesc')}</p>
                  <div className="flex items-baseline justify-center gap-1 mb-1">
                    <span className="text-4xl font-bold text-gradient">{t(locale, 'pricingPage.custom')}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{t(locale, 'pricingPage.custom')}</span>
                </div>
                <ul className="space-y-3 flex-1 mb-6">
                  {enterpriseFeatures.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm">
                      <Check className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="outline"
                  className="w-full min-h-[44px] rounded-xl font-semibold border-brand-cyan/30 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors"
                  onClick={() => useAppStore.getState().setCurrentPage('contact')}
                >
                  {t(locale, 'pricingPage.contactSales')}
                </Button>
              </div>
            </motion.div>
          </div>
        </FadeIn>

        {/* Feature Comparison Table */}
        <FadeIn delay={0.3}>
          <section className="mb-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-2 text-center">{t(locale, 'pricingPage.features')}</h2>
            <p className="text-muted-foreground text-center text-sm mb-8">{t(locale, 'pricingPage.choosePlan')}</p>
            <div className="overflow-x-auto rounded-2xl glass border border-border/30">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30">
                    <th className="text-start p-4 font-semibold">{t(locale, 'pricingPage.features')}</th>
                    <th className="p-4 font-semibold text-center">
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="h-4 w-4 text-brand-blue-light" />
                        {t(locale, 'pricingPage.student')}
                      </span>
                    </th>
                    <th className="p-4 font-semibold text-center">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-4 w-4 text-brand-purple" />
                        {t(locale, 'pricingPage.institution')}
                      </span>
                    </th>
                    <th className="p-4 font-semibold text-center">
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-brand-cyan" />
                        {t(locale, 'pricingPage.enterprise')}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, i) => (
                    <tr key={i} className="border-b border-border/10 last:border-0">
                      <td className="p-4 text-muted-foreground">{t(locale, row.key)}</td>
                      <td className="p-4 text-center">
                        {row.student ? (
                          <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                        )}
                      </td>
                      <td className="p-4 text-center">
                        {row.institution ? (
                          <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                        )}
                      </td>
                      <td className="p-4 text-center">
                        {row.enterprise ? (
                          <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </FadeIn>

        {/* Need Help CTA */}
        <FadeIn delay={0.4}>
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan p-8 sm:p-12 text-center mb-8">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.1)_0%,transparent_70%)]" />
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-7 w-7 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">{t(locale, 'pricingPage.needHelp')}</h2>
              <p className="text-white/80 mb-6 max-w-xl mx-auto text-sm">{t(locale, 'pricingPage.needHelpDesc')}</p>
              <Button
                size="lg"
                onClick={() => useAppStore.getState().setCurrentPage('contact')}
                className="min-h-[48px] px-8 bg-white text-brand-blue rounded-2xl font-semibold hover:bg-white/90 transition-colors shadow-lg"
              >
                {t(locale, 'pricingPage.contactSales')}
                <ArrowRight className="ms-2 h-4 w-4" />
              </Button>
            </div>
          </section>
        </FadeIn>

        {/* Back to Home */}
        <FadeIn>
          <div className="text-center pt-4 pb-8">
            <Button
              variant="outline"
              onClick={() => useAppStore.getState().setCurrentPage('landing')}
              className="min-h-[44px] px-6 rounded-2xl border-border/50 hover:bg-accent/50"
            >
              <BackArrow className="h-4 w-4 me-2" />
              {t(locale, 'info.backToHome')}
            </Button>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
