'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, ArrowLeft, FileText, CheckCircle, AlertTriangle, Scale, ShieldAlert, RefreshCw, MessageSquare } from 'lucide-react';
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

/* ────────── Section Data ────────── */
const sections = [
  { titleKey: 'info.acceptance', textKey: 'info.acceptanceText', icon: CheckCircle, color: 'from-blue-500/20 to-blue-600/10', iconColor: 'text-blue-400' },
  { titleKey: 'info.serviceDesc', textKey: 'info.serviceDescText', icon: FileText, color: 'from-purple-500/20 to-purple-600/10', iconColor: 'text-purple-400' },
  { titleKey: 'info.userResponsibilities', textKey: 'info.userResponsibilitiesText', icon: AlertTriangle, color: 'from-amber-500/20 to-amber-600/10', iconColor: 'text-amber-400' },
  { titleKey: 'info.intellectualProperty', textKey: 'info.intellectualPropertyText', icon: Scale, color: 'from-cyan-500/20 to-cyan-600/10', iconColor: 'text-cyan-400' },
  { titleKey: 'info.limitation', textKey: 'info.limitationText', icon: ShieldAlert, color: 'from-rose-500/20 to-rose-600/10', iconColor: 'text-rose-400' },
  { titleKey: 'info.modifications', textKey: 'info.modificationsText', icon: RefreshCw, color: 'from-emerald-500/20 to-emerald-600/10', iconColor: 'text-emerald-400' },
];

export function TermsPage() {
  const { locale } = useAppStore();
  const rtl = locale === 'ar';
  const BackArrow = rtl ? ArrowRight : ArrowLeft;

  return (
    <div dir={getDirection(locale)} className="min-h-screen bg-background">
      {/* Simple navbar with back button */}
      <nav className="glass-strong border-b border-border/30 px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => useAppStore.getState().setCurrentPage('landing')}>
          <BackArrow className="h-4 w-4" />
        </Button>
        <span className="text-sm font-semibold">{t(locale, 'info.terms')}</span>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{t(locale, 'info.termsTitle')}</h1>
            <p className="text-muted-foreground text-sm">{t(locale, 'info.termsSubtitle')}</p>
          </div>
        </FadeIn>

        {/* Introduction */}
        <FadeIn delay={0.1}>
          <div className="p-6 rounded-2xl glass mb-8">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t(locale, 'info.termsIntro')}
            </p>
          </div>
        </FadeIn>

        {/* Sections */}
        <div className="space-y-6 mb-12">
          {sections.map((section, i) => {
            const Icon = section.icon;
            return (
              <FadeIn key={i} delay={0.1 + i * 0.05}>
                <div className="p-6 rounded-2xl glass">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`h-5 w-5 ${section.iconColor}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-2">{t(locale, section.titleKey)}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {t(locale, section.textKey)}
                      </p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            );
          })}
        </div>

        {/* Contact Section */}
        <FadeIn>
          <div className="p-6 rounded-2xl glass text-center mb-12">
            <MessageSquare className="h-8 w-8 text-brand-blue-light mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">{t(locale, 'info.contact')}</p>
            <p className="text-xs text-muted-foreground">
              {t(locale, 'info.locationText')}
            </p>
          </div>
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
