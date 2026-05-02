'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  LayoutDashboard, MessageSquareText, CalendarDays, ShieldCheck, BarChart3, Globe,
  TrendingDown, TrendingUp, Users, Star, Quote, ArrowRight, ChevronRight,
  Link2, GraduationCap, ClipboardList, FileText, Video, Library, Trophy, CreditCard, UserCircle,
} from 'lucide-react';
import { useAppStore, type PageId } from '@/lib/store';
import { t, getDirection, type Locale } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { LandingNavbar } from '@/components/layout/landing-navbar';

/* ────────── Animated Section Wrapper ────────── */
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

/* ────────── Counter Animation ────────── */
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = Math.max(1, Math.floor(target / 40));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(start);
    }, 30);
    return () => clearInterval(timer);
  }, [inView, target]);
  return <span ref={ref}>{count}{suffix}</span>;
}

/* ────────── Hero Section ────────── */
function HeroSection() {
  const { locale, setCurrentPage } = useAppStore();
  return (
    <section dir={getDirection(locale)} className="relative min-h-screen flex items-center justify-center pt-16 bg-hero-gradient overflow-hidden">
      {/* Floating decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-brand-blue/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-brand-purple/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-cyan/5 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6"
          >
            {t(locale, 'landing.heroTitle')}{' '}
            <span className="text-gradient">{t(locale, 'landing.heroTitleHighlight')}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            {t(locale, 'landing.heroSubtitle')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              size="lg"
              onClick={() => setCurrentPage('login')}
              className="min-h-[52px] px-8 bg-gradient-to-r from-brand-blue to-brand-purple text-white rounded-2xl font-semibold shadow-lg shadow-brand-blue/25 hover:shadow-brand-blue/40 transition-shadow text-base"
            >
              {t(locale, 'landing.heroCta')}
              <ArrowRight className="ms-2 h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="min-h-[52px] px-8 rounded-2xl font-medium text-base border-border/50 hover:bg-accent/50"
            >
              {t(locale, 'landing.heroSecondary')}
            </Button>
          </motion.div>

          {/* Animated illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-16 relative"
          >
            <div className="mx-auto w-72 h-48 sm:w-96 sm:h-64 rounded-2xl bg-gradient-to-br from-brand-blue/20 via-brand-purple/15 to-brand-cyan/20 border border-border/30 animate-pulse-glow flex items-center justify-center">
              <div className="absolute inset-4 rounded-xl bg-gradient-to-br from-brand-blue/10 to-brand-purple/10 border border-border/20 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center mb-3">
                    <MessageSquareText className="h-8 w-8 text-white" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">AI-Powered Intelligence</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ────────── Trusted By ────────── */
function TrustedBySection() {
  const { locale } = useAppStore();
  const universities = t(locale, 'landing.universities').split('، ').length > 1
    ? t(locale, 'landing.universities').split('، ')
    : t(locale, 'landing.universities').split(', ');
  return (
    <FadeIn>
      <section dir={getDirection(locale)} className="py-12 border-y border-border/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-muted-foreground mb-8">{t(locale, 'landing.trustedBy')}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8">
            {universities.map((u, i) => (
              <div
                key={i}
                className="px-5 py-2.5 rounded-xl glass text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {u.trim()}
              </div>
            ))}
          </div>
        </div>
      </section>
    </FadeIn>
  );
}

/* ────────── Features Grid ────────── */
const featureIcons = [
  LayoutDashboard, MessageSquareText, CalendarDays, ShieldCheck,
  ClipboardList, FileText, BarChart3, Globe,
  Video, Library, Users, Trophy, CreditCard, Link2, GraduationCap,
];
const featureColors = [
  'from-blue-500/20 to-blue-600/10', 'from-purple-500/20 to-purple-600/10',
  'from-cyan-500/20 to-cyan-600/10', 'from-amber-500/20 to-amber-600/10',
  'from-emerald-500/20 to-emerald-600/10', 'from-rose-500/20 to-rose-600/10',
  'from-indigo-500/20 to-indigo-600/10', 'from-pink-500/20 to-pink-600/10',
  'from-red-500/20 to-red-600/10', 'from-teal-500/20 to-teal-600/10',
  'from-violet-500/20 to-violet-600/10', 'from-yellow-500/20 to-yellow-600/10',
  'from-orange-500/20 to-orange-600/10', 'from-sky-500/20 to-sky-600/10',
];
const iconColors = [
  'text-blue-400', 'text-purple-400', 'text-cyan-400', 'text-amber-400',
  'text-emerald-400', 'text-rose-400', 'text-indigo-400', 'text-pink-400',
  'text-red-400', 'text-teal-400', 'text-violet-400', 'text-yellow-400',
  'text-orange-400', 'text-sky-400',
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

function FeaturesSection() {
  const { locale } = useAppStore();
  return (
    <section id="features" dir={getDirection(locale)} className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t(locale, 'landing.featuresTitle')}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">{t(locale, 'landing.featuresSubtitle')}</p>
          </div>
        </FadeIn>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {featureKeys.map((f, i) => {
            const Icon = featureIcons[i];
            return (
              <FadeIn key={i} delay={i * 0.08}>
                <motion.div
                  whileHover={{ scale: 1.03, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="p-6 rounded-2xl glass hover:glow-blue transition-shadow cursor-default h-full"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${featureColors[i]} flex items-center justify-center mb-4`}>
                    <Icon className={`h-6 w-6 ${iconColors[i]}`} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{t(locale, f.title)}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{t(locale, f.desc)}</p>
                </motion.div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ────────── KPI Stats ────────── */
function KPISection() {
  const { locale } = useAppStore();
  const kpis = [
    { value: 25, suffix: '%', label: 'landing.kpi1Label', icon: TrendingDown },
    { value: 40, suffix: '%', label: 'landing.kpi2Label', icon: TrendingUp },
    { value: 35, suffix: '%', label: 'landing.kpi3Label', icon: CalendarDays },
    { value: 48, suffix: '/5', label: 'landing.kpi4Label', icon: Star, display: '4.8/5' },
  ];
  return (
    <FadeIn>
      <section dir={getDirection(locale)} className="py-24 bg-app-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t(locale, 'landing.kpiTitle')}</h2>
            <p className="text-muted-foreground">{t(locale, 'landing.kpiSubtitle')}</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {kpis.map((kpi, i) => {
              const Icon = kpi.icon;
              return (
                <FadeIn key={i} delay={i * 0.1}>
                  <div className="p-6 rounded-2xl glass text-center">
                    <Icon className="h-6 w-6 text-brand-blue-light mx-auto mb-3" />
                    <div className="text-3xl sm:text-4xl font-bold text-gradient mb-2">
                      {kpi.display || <><AnimatedCounter target={kpi.value} suffix={kpi.suffix} /></>}
                    </div>
                    <p className="text-sm text-muted-foreground">{t(locale, kpi.label)}</p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>
    </FadeIn>
  );
}

/* ────────── Testimonials ────────── */
const testimonialKeys = [
  { name: 'landing.t1Name', role: 'landing.t1Role', text: 'landing.t1Text' },
  { name: 'landing.t2Name', role: 'landing.t2Role', text: 'landing.t2Text' },
  { name: 'landing.t3Name', role: 'landing.t3Role', text: 'landing.t3Text' },
];

function TestimonialsSection() {
  const { locale } = useAppStore();
  return (
    <section id="about" dir={getDirection(locale)} className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t(locale, 'landing.testimonialTitle')}</h2>
            <p className="text-muted-foreground">{t(locale, 'landing.testimonialSubtitle')}</p>
          </div>
        </FadeIn>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonialKeys.map((tm, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="p-6 rounded-2xl glass hover:glow-blue transition-shadow h-full flex flex-col">
                <Quote className="h-8 w-8 text-brand-blue/40 mb-4" />
                <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
                  &ldquo;{t(locale, tm.text)}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-border/30">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center text-white text-sm font-bold">
                    {t(locale, tm.name).charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t(locale, tm.name)}</p>
                    <p className="text-xs text-muted-foreground">{t(locale, tm.role)}</p>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────── CTA Section ────────── */
function CTASection() {
  const { locale, setCurrentPage } = useAppStore();
  return (
    <FadeIn>
      <section dir={getDirection(locale)} className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan p-10 sm:p-16 text-center">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.1)_0%,transparent_70%)]" />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">{t(locale, 'landing.ctaTitle')}</h2>
              <p className="text-white/80 mb-8 max-w-xl mx-auto">{t(locale, 'landing.ctaSubtitle')}</p>
              <Button
                size="lg"
                onClick={() => setCurrentPage('login')}
                className="min-h-[52px] px-8 bg-white text-brand-blue rounded-2xl font-semibold hover:bg-white/90 transition-colors shadow-lg text-base"
              >
                {t(locale, 'landing.ctaButton')}
                <ChevronRight className="ms-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </FadeIn>
  );
}

/* ────────── Footer Link Handler ────────── */
const pageMap: Record<string, PageId> = {
  'nav.dashboard': 'login',
  'nav.aiMentor': 'login',
  'nav.schedule': 'login',
  'nav.analytics': 'login',
  'nav.about': 'about',
  'nav.contact': 'contact',
  'nav.features': 'landing',
  'nav.pricing': 'landing',
  'landing.footerPrivacy': 'privacy',
  'landing.footerTerms': 'terms',
  'landing.footerSupport': 'support',
};

function handleNavClick(key: string) {
  const target = pageMap[key];
  if (target) useAppStore.getState().setCurrentPage(target);
}

/* ────────── Footer ────────── */
function FooterSection() {
  const { locale } = useAppStore();
  const cols = [
    {
      title: 'landing.footerProduct',
      links: ['nav.dashboard', 'nav.aiMentor', 'nav.schedule', 'nav.analytics'],
    },
    {
      title: 'landing.footerCompany',
      links: ['nav.about', 'nav.contact'],
    },
    {
      title: 'landing.footerSupport',
      links: ['landing.footerSupport'],
    },
    {
      title: 'landing.footerLegal',
      links: ['landing.footerPrivacy', 'landing.footerTerms'],
    },
  ];
  return (
    <footer dir={getDirection(locale)} className="border-t border-border/30 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img src="/team/infronx-logo.png" alt="Infronx Team" className="h-8 w-auto" />
              <span className="logo-text text-gradient font-bold">Infronx Team</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{t(locale, 'landing.footerDesc')}</p>
          </div>
          {cols.map((col, i) => (
            <div key={i}>
              <h4 className="font-semibold text-sm mb-4">{t(locale, col.title)}</h4>
              <ul className="space-y-2">
                {col.links.map((key, j) => (
                  <li key={j}>
                    <span
                      className="text-sm text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                      onClick={() => handleNavClick(key)}
                    >
                      {t(locale, key)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-border/30 pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            © 2025 Taleb+ by Infronx Team — Innovation Division, Sultan Qaboos Academy for Police Sciences
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ────────── Landing Page ────────── */
export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />
      <HeroSection />
      <TrustedBySection />
      <FeaturesSection />
      <KPISection />
      <TestimonialsSection />
      <CTASection />
      <FooterSection />
    </div>
  );
}
