'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, ArrowLeft, Mail, MapPin, Phone, Send, MessageSquare, Globe } from 'lucide-react';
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

export function ContactPage() {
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
        <span className="text-sm font-semibold">{t(locale, 'info.contact')}</span>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">{t(locale, 'info.contactTitle')}</h1>
            <p className="text-muted-foreground max-w-lg mx-auto">{t(locale, 'info.contactSubtitle')}</p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-12">
          {/* Contact Form */}
          <FadeIn delay={0.1}>
            <div className="lg:col-span-3">
              <div className="p-6 md:p-8 rounded-2xl glass">
                <h2 className="text-xl font-semibold mb-6">{t(locale, 'info.send')}</h2>
                <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">{t(locale, 'info.name')}</label>
                      <input
                        type="text"
                        placeholder={t(locale, 'info.name')}
                        className="w-full px-4 py-2.5 rounded-xl bg-background border border-border/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue/50 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">{t(locale, 'info.email')}</label>
                      <input
                        type="email"
                        placeholder={t(locale, 'info.email')}
                        className="w-full px-4 py-2.5 rounded-xl bg-background border border-border/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue/50 transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">{t(locale, 'info.subject')}</label>
                    <input
                      type="text"
                      placeholder={t(locale, 'info.subject')}
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">{t(locale, 'info.message')}</label>
                    <textarea
                      rows={5}
                      placeholder={t(locale, 'info.message')}
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue/50 transition-colors resize-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="min-h-[44px] px-8 bg-gradient-to-r from-brand-blue to-brand-purple text-white rounded-xl font-semibold shadow-lg shadow-brand-blue/25 hover:shadow-brand-blue/40 transition-shadow"
                  >
                    <Send className="h-4 w-4 me-2" />
                    {t(locale, 'info.send')}
                  </Button>
                </form>
              </div>
            </div>
          </FadeIn>

          {/* Contact Info */}
          <FadeIn delay={0.2}>
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 rounded-2xl glass">
                <h3 className="font-semibold mb-4">{t(locale, 'info.contactTitle')}</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 flex items-center justify-center flex-shrink-0">
                      <Mail className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-xs text-muted-foreground">infronx@academy.edu.om</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t(locale, 'info.location')}</p>
                      <p className="text-xs text-muted-foreground">{t(locale, 'info.locationText')}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 flex items-center justify-center flex-shrink-0">
                      <Phone className="h-5 w-5 text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-xs text-muted-foreground">+968 24XXXXXX</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Media */}
              <div className="p-6 rounded-2xl glass">
                <h3 className="font-semibold mb-4">Social Media</h3>
                <div className="flex gap-3">
                  {[Globe, MessageSquare, Mail].map((Icon, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-10 h-10 rounded-xl glass flex items-center justify-center hover:glow-blue transition-shadow cursor-pointer"
                    >
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>

        {/* Map Placeholder */}
        <FadeIn delay={0.3}>
          <div className="mb-12">
            <div className="h-64 rounded-2xl bg-gradient-to-br from-brand-blue/10 via-brand-purple/5 to-brand-cyan/10 border border-border/30 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="h-10 w-10 text-brand-blue-light mx-auto mb-3" />
                <p className="text-sm font-medium">{t(locale, 'info.locationText')}</p>
                <p className="text-xs text-muted-foreground mt-1">Muscat, Oman</p>
              </div>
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
