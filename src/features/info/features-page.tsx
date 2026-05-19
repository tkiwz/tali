'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  ArrowRight, ArrowLeft, LayoutDashboard, MessageSquareText, CalendarDays, BarChart3,
  ClipboardList, FileText, GraduationCap, BookOpen,
  Video, Library, Users,
  Link2, Bell, CreditCard, Sparkles, CheckCircle2,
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

/* ────────── Feature Data ────────── */
const featureIcons = [
  LayoutDashboard, MessageSquareText, CalendarDays, BarChart3,  // Core
  ClipboardList, FileText, GraduationCap, BookOpen,              // Academic
  Video, Library, Users,                                         // Campus
  Link2, Bell, CreditCard,                                        // System
];

const featureColors = [
  'from-blue-500/20 to-blue-600/10', 'from-purple-500/20 to-purple-600/10',
  'from-cyan-500/20 to-cyan-600/10', 'from-amber-500/20 to-amber-600/10',
  'from-emerald-500/20 to-emerald-600/10', 'from-rose-500/20 to-rose-600/10',
  'from-indigo-500/20 to-indigo-600/10', 'from-pink-500/20 to-pink-600/10',
  'from-red-500/20 to-red-600/10', 'from-teal-500/20 to-teal-600/10',
  'from-violet-500/20 to-violet-600/10', 'from-yellow-500/20 to-yellow-600/10',
  'from-orange-500/20 to-orange-600/10',
];

const iconColors = [
  'text-blue-400', 'text-purple-400', 'text-cyan-400', 'text-amber-400',
  'text-emerald-400', 'text-rose-400', 'text-indigo-400', 'text-pink-400',
  'text-red-400', 'text-teal-400', 'text-violet-400', 'text-yellow-400',
  'text-orange-400',
];

const featureKeys = [
  { title: 'landing.feature1Title', desc: 'landing.feature1Desc' },
  { title: 'landing.feature2Title', desc: 'landing.feature2Desc' },
  { title: 'landing.feature3Title', desc: 'landing.feature3Desc' },
  { title: 'landing.feature4Title', desc: 'landing.feature4Desc' },
  { title: 'landing.feature5Title', desc: 'landing.feature5Desc' },
  { title: 'landing.feature6Title', desc: 'landing.feature6Desc' },
  { title: 'landing.feature7Title', desc: 'landing.feature7Desc' },
  { title: 'landing.feature8Title', desc: 'landing.feature8Desc' },
  { title: 'landing.feature9Title', desc: 'landing.feature9Desc' },
  { title: 'landing.feature10Title', desc: 'landing.feature10Desc' },
  { title: 'landing.feature11Title', desc: 'landing.feature11Desc' },
  { title: 'landing.feature12Title', desc: 'landing.feature12Desc' },
  { title: 'landing.feature13Title', desc: 'landing.feature13Desc' },
];

const categories = [
  { nameEn: 'Core', nameAr: 'الأساسية', range: [0, 3] as const },
  { nameEn: 'Academic', nameAr: 'الأكاديمية', range: [4, 7] as const },
  { nameEn: 'Campus', nameAr: 'الحرم الجامعي', range: [8, 10] as const },
  { nameEn: 'System', nameAr: 'النظام', range: [11, 12] as const },
];

export function FeaturesPage() {
  const { locale } = useAppStore();
  const rtl = locale === 'ar';
  const BackArrow = rtl ? ArrowRight : ArrowLeft;

  return (
    <div dir={getDirection(locale)} className="min-h-screen bg-background">
      {/* Navbar with back button */}
      <nav className="glass-strong border-b border-border/30 px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => useAppStore.getState().setCurrentPage('landing')}>
          <BackArrow className="h-4 w-4" />
        </Button>
        <span className="text-sm font-semibold">{t(locale, 'nav.features')}</span>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <FadeIn>
          <section className="relative rounded-3xl overflow-hidden mb-12">
            <div className="relative bg-gradient-to-br from-brand-blue via-brand-purple to-brand-cyan p-8 md:p-12 text-center">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_0%,transparent_70%)]" />
              <div className="relative z-10">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
                  {t(locale, 'nav.features')}
                </h1>
                <p className="text-white/80 text-sm md:text-base max-w-2xl mx-auto">
                  {t(locale, 'landing.featuresSubtitle')}
                </p>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* Feature Categories */}
        {categories.map((cat, catIdx) => (
          <FadeIn key={catIdx} delay={catIdx * 0.1}>
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1.5 h-8 rounded-full bg-gradient-to-b from-brand-blue to-brand-purple" />
                <h2 className="text-xl md:text-2xl font-bold">
                  {locale === 'ar' ? cat.nameAr : cat.nameEn}
                </h2>
                <span className="text-xs text-muted-foreground bg-accent px-2.5 py-1 rounded-full">
                  {cat.range[1] - cat.range[0] + 1}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {Array.from({ length: cat.range[1] - cat.range[0] + 1 }, (_, i) => {
                  const idx = cat.range[0] + i;
                  const Icon = featureIcons[idx];
                  const f = featureKeys[idx];
                  return (
                    <motion.div
                      key={idx}
                      whileHover={{ scale: 1.03, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 rounded-2xl glass hover:glow-blue transition-shadow cursor-default h-full"
                    >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${featureColors[idx]} flex items-center justify-center mb-4`}>
                        <Icon className={`h-6 w-6 ${iconColors[idx]}`} />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{t(locale, f.title)}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">{t(locale, f.desc)}</p>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue-light bg-brand-blue/10 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="h-3 w-3" />
                        {t(locale, 'app.learnMore')}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          </FadeIn>
        ))}

        {/* Why Taleb+ Section */}
        <FadeIn delay={0.2}>
          <section className="p-6 md:p-8 rounded-2xl glass mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">
              {locale === 'ar' ? 'لماذا طالب+؟' : 'Why Taleb+?'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: locale === 'ar' ? '13 نظاماً متكاملاً' : '13 Integrated Systems',
                  desc: locale === 'ar'
                    ? 'كل ما تحتاجه في منصة واحدة — من الجدول إلى المدفوعات.'
                    : 'Everything you need in one platform — from schedule to payments.',
                  icon: LayoutDashboard,
                  color: 'from-brand-blue/20 to-brand-blue/5',
                  iconColor: 'text-brand-blue-light',
                },
                {
                  title: locale === 'ar' ? 'ذكاء اصطناعي متقدم' : 'Advanced AI',
                  desc: locale === 'ar'
                    ? 'نظام إنذار مبكر ومرشد أكاديمي ذكي يدعمك على مدار الساعة.'
                    : 'Early warning system and smart AI mentor available 24/7.',
                  icon: Sparkles,
                  color: 'from-brand-purple/20 to-brand-purple/5',
                  iconColor: 'text-brand-purple',
                },
                {
                  title: locale === 'ar' ? 'مجاني للطلاب' : 'Free for Students',
                  desc: locale === 'ar'
                    ? 'جميع الميزات متاحة مجاناً لكل طالب — بدون قيود.'
                    : 'All features available free for every student — no limitations.',
                  icon: CheckCircle2,
                  color: 'from-brand-cyan/20 to-brand-cyan/5',
                  iconColor: 'text-brand-cyan',
                },
              ].map((item, i) => (
                <div key={i} className="p-5 rounded-xl bg-gradient-to-br from-accent/50 to-transparent border border-border/20">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center mb-3`}>
                    <item.icon className={`h-5 w-5 ${item.iconColor}`} />
                  </div>
                  <h4 className="font-semibold text-sm mb-2">{item.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </FadeIn>

        {/* CTA Section */}
        <FadeIn>
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan p-8 sm:p-12 text-center mb-8">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.1)_0%,transparent_70%)]" />
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                {locale === 'ar' ? 'ابدأ رحلتك الأكاديمية الآن' : 'Start Your Academic Journey Now'}
              </h2>
              <p className="text-white/80 mb-6 max-w-xl mx-auto text-sm">
                {locale === 'ar'
                  ? 'انضم لآلاف الطلاب الذين يستخدمون طالب+ لتحقيق نجاحهم الأكاديمي.'
                  : 'Join thousands of students using Taleb+ to achieve academic success.'}
              </p>
              <Button
                size="lg"
                onClick={() => useAppStore.getState().setCurrentPage('login')}
                className="min-h-[48px] px-8 bg-white text-brand-blue rounded-2xl font-semibold hover:bg-white/90 transition-colors shadow-lg"
              >
                {t(locale, 'landing.ctaButton')}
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
