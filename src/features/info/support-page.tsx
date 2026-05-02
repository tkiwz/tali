'use client';

import { useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Search, ChevronDown, HelpCircle, BookOpen, MessageCircle, Headphones } from 'lucide-react';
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

/* ────────── FAQ Data ────────── */
const faqItems = [
  { q: 'info.faq1q', a: 'info.faq1a' },
  { q: 'info.faq2q', a: 'info.faq2a' },
  { q: 'info.faq3q', a: 'info.faq3a' },
  { q: 'info.faq4q', a: 'info.faq4a' },
  { q: 'info.faq5q', a: 'info.faq5a' },
  { q: 'info.faq6q', a: 'info.faq6a' },
];

/* ────────── FAQ Item Component ────────── */
function FaqItem({ questionKey, answerKey, index }: { questionKey: string; answerKey: string; index: number }) {
  const { locale } = useAppStore();
  const [open, setOpen] = useState(false);
  const rtl = locale === 'ar';

  return (
    <div className="border border-border/30 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-start hover:bg-accent/30 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 flex-1">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-blue/20 to-brand-purple/10 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-brand-blue-light">{index + 1}</span>
          </div>
          <span className="text-sm font-medium">{t(locale, questionKey)}</span>
        </div>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">
              <div className={`${rtl ? 'pr-11' : 'pl-11'}`}>
                <p className="text-sm text-muted-foreground leading-relaxed">{t(locale, answerKey)}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SupportPage() {
  const { locale } = useAppStore();
  const rtl = locale === 'ar';
  const BackArrow = rtl ? ArrowRight : ArrowLeft;
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFaqs = faqItems.filter((item) => {
    if (!searchQuery) return true;
    const q = t(locale, item.q).toLowerCase();
    const a = t(locale, item.a).toLowerCase();
    return q.includes(searchQuery.toLowerCase()) || a.includes(searchQuery.toLowerCase());
  });

  const quickLinks = [
    { icon: BookOpen, label: 'Documentation', key: 'nav.features' },
    { icon: HelpCircle, label: 'FAQ', key: 'info.faq' },
    { icon: MessageCircle, label: 'Contact', key: 'nav.contact' },
    { icon: Headphones, label: 'Support', key: 'info.support' },
  ];

  return (
    <div dir={getDirection(locale)} className="min-h-screen bg-background">
      {/* Simple navbar with back button */}
      <nav className="glass-strong border-b border-border/30 px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => useAppStore.getState().setCurrentPage('landing')}>
          <BackArrow className="h-4 w-4" />
        </Button>
        <span className="text-sm font-semibold">{t(locale, 'info.support')}</span>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">{t(locale, 'info.supportTitle')}</h1>
            <p className="text-muted-foreground max-w-lg mx-auto">{t(locale, 'info.supportSubtitle')}</p>
          </div>
        </FadeIn>

        {/* Search FAQ */}
        <FadeIn delay={0.1}>
          <div className="relative max-w-xl mx-auto mb-10">
            <Search className={`absolute top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground ${rtl ? 'right-3' : 'left-3'}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(locale, 'info.searchFaq')}
              className="w-full px-10 py-3 rounded-2xl glass border border-border/30 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue/50 transition-colors"
            />
          </div>
        </FadeIn>

        {/* Quick Links */}
        <FadeIn delay={0.15}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {quickLinks.map((link, i) => {
              const Icon = link.icon;
              return (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.03, y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 rounded-xl glass text-center cursor-pointer hover:glow-blue transition-shadow"
                  onClick={() => {
                    const { setCurrentPage } = useAppStore.getState();
                    if (link.key === 'nav.contact') setCurrentPage('contact');
                  }}
                >
                  <Icon className="h-5 w-5 text-brand-blue-light mx-auto mb-2" />
                  <span className="text-xs font-medium">{link.label}</span>
                </motion.div>
              );
            })}
          </div>
        </FadeIn>

        {/* FAQ Section */}
        <FadeIn delay={0.2}>
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">{t(locale, 'info.faq')}</h2>
            <div className="space-y-3">
              {filteredFaqs.map((item, i) => (
                <FaqItem key={i} questionKey={item.q} answerKey={item.a} index={i} />
              ))}
              {filteredFaqs.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No results found
                </div>
              )}
            </div>
          </div>
        </FadeIn>

        {/* Contact Support Card */}
        <FadeIn delay={0.3}>
          <div className="p-8 rounded-2xl bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan text-center mb-12">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_0%,transparent_70%)] rounded-2xl" />
            <div className="relative z-10">
              <Headphones className="h-10 w-10 text-white mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">{t(locale, 'info.stillNeedHelp')}</h3>
              <p className="text-white/70 text-sm mb-6 max-w-md mx-auto">{t(locale, 'info.stillNeedHelpDesc')}</p>
              <Button
                onClick={() => useAppStore.getState().setCurrentPage('contact')}
                className="min-h-[44px] px-8 bg-white text-brand-blue rounded-xl font-semibold hover:bg-white/90 transition-colors"
              >
                {t(locale, 'info.contactSupport')}
              </Button>
            </div>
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
