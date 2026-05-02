'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, ArrowLeft, Target, Eye, Lightbulb, Shield, Sparkles, Users } from 'lucide-react';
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

/* ────────── Team Member Data ────────── */
const teamMembers = [
  {
    img: '/team/member-lead.png',
    name: 'Turki Al-Balushi',
    roleKey: 'info.teamRole1',
    bio: 'Leads the Infronx Team with expertise in full-stack development and a vision for transforming education through technology.',
  },
  {
    img: '/team/member-designer.png',
    name: 'Design Lead',
    roleKey: 'info.teamRole2',
    bio: 'Creates intuitive, beautiful interfaces that prioritize student experience and accessibility across all platforms.',
  },
  {
    img: '/team/member-developer.png',
    name: 'Developer',
    roleKey: 'info.teamRole3',
    bio: 'Builds robust backend and frontend systems ensuring Taleb+ runs smoothly and efficiently for thousands of users.',
  },
  {
    img: '/team/member-ai.png',
    name: 'AI Specialist',
    roleKey: 'info.teamRole4',
    bio: 'Integrates cutting-edge AI models to power the academic mentor, early warning system, and smart recommendations.',
  },
];

const valueIcons = [Lightbulb, Sparkles, Users, Shield];
const valueKeys = [
  { title: 'info.innovation', desc: 'info.innovationDesc' },
  { title: 'info.quality', desc: 'info.qualityDesc' },
  { title: 'info.userCentric', desc: 'info.userCentricDesc' },
  { title: 'info.security', desc: 'info.securityDesc' },
];

export function AboutPage() {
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
        <span className="text-sm font-semibold">{t(locale, 'info.about')}</span>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <FadeIn>
          <section className="relative rounded-3xl overflow-hidden mb-12">
            <div className="relative bg-gradient-to-br from-brand-blue via-brand-purple to-brand-cyan p-8 md:p-12 text-center">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_0%,transparent_70%)]" />
              <div className="relative z-10">
                <motion.img
                  src="/team/team-photo.png"
                  alt="Infronx Team"
                  className="w-24 h-24 md:w-32 md:h-32 rounded-full mx-auto mb-6 border-4 border-white/20 object-cover shadow-2xl"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                />
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
                  {t(locale, 'info.aboutTitle')}
                </h1>
                <p className="text-white/80 text-sm md:text-base max-w-2xl mx-auto mb-2">
                  {t(locale, 'info.aboutSubtitle')}
                </p>
                <p className="text-white/60 text-sm max-w-xl mx-auto">
                  {t(locale, 'info.aboutDesc')}
                </p>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <FadeIn delay={0.1}>
            <div className="p-6 rounded-2xl glass hover:glow-blue transition-shadow h-full">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 flex items-center justify-center mb-4">
                <Target className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{t(locale, 'info.mission')}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(locale, 'info.missionText')}
              </p>
            </div>
          </FadeIn>
          <FadeIn delay={0.2}>
            <div className="p-6 rounded-2xl glass hover:glow-purple transition-shadow h-full">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center mb-4">
                <Eye className="h-6 w-6 text-purple-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{t(locale, 'info.vision')}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(locale, 'info.visionText')}
              </p>
            </div>
          </FadeIn>
        </div>

        {/* Team Members Section */}
        <FadeIn>
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">{t(locale, 'info.ourTeam')}</h2>
            <p className="text-muted-foreground mb-8">Infronx Team — {t(locale, 'info.aboutSubtitle')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {teamMembers.map((member, i) => (
                <FadeIn key={i} delay={i * 0.1}>
                  <motion.div
                    whileHover={{ scale: 1.03, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="p-6 rounded-2xl glass hover:glow-blue transition-shadow text-center"
                  >
                    <div className="w-20 h-20 rounded-full mx-auto mb-4 overflow-hidden border-2 border-border/30">
                      <img
                        src={member.img}
                        alt={member.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="font-semibold text-sm mb-1">{member.name}</h4>
                    <p className="text-xs text-brand-blue-light font-medium mb-3">{t(locale, member.roleKey)}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {locale === 'ar'
                        ? member.bio.replace('Leads the Infronx Team with expertise in full-stack development and a vision for transforming education through technology.', 'يقود فريق Infronx بخبرة واسعة في تطوير Full-Stack ورؤية لتحويل التعليم من خلال التكنولوجيا.').replace('Creates intuitive, beautiful interfaces that prioritize student experience and accessibility across all platforms.', 'يصمم واجهات بديهية وجميلة تعطي الأولوية لتجربة الطالب وسهولة الوصول عبر جميع المنصات.').replace('Builds robust backend and frontend systems ensuring Taleb+ runs smoothly and efficiently for thousands of users.', 'يبني أنظمة خلفية وأمامية قوية تضمن عمل Taleb+ بسلاسة وكفاءة لآلاف المستخدمين.').replace('Integrates cutting-edge AI models to power the academic mentor, early warning system, and smart recommendations.', 'يدمج نماذج ذكاء اصطناعي متطورة لتشغيل المرشد الأكاديمي ونظام الإنذار المبكر والتوصيات الذكية.')
                        : member.bio}
                    </p>
                  </motion.div>
                </FadeIn>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* Our Story Section */}
        <FadeIn>
          <section className="p-6 md:p-8 rounded-2xl glass mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">{t(locale, 'info.ourStory')}</h2>
            <div className="relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-blue to-brand-purple rounded-full" />
              <div className={`${rtl ? 'pr-6' : 'pl-6'}`}>
                <p className="text-muted-foreground leading-relaxed">
                  {t(locale, 'info.ourStoryText')}
                </p>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* Values Section */}
        <FadeIn>
          <section className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">{t(locale, 'info.ourValues')}</h2>
            <p className="text-muted-foreground mb-8">The principles that drive everything we do</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {valueKeys.map((v, i) => {
                const Icon = valueIcons[i];
                return (
                  <FadeIn key={i} delay={i * 0.1}>
                    <div className="p-6 rounded-2xl glass hover:glow-blue transition-shadow text-center">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-blue/20 to-brand-purple/10 flex items-center justify-center mb-4 mx-auto">
                        <Icon className="h-6 w-6 text-brand-blue-light" />
                      </div>
                      <h4 className="font-semibold text-sm mb-2">{t(locale, v.title)}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">{t(locale, v.desc)}</p>
                    </div>
                  </FadeIn>
                );
              })}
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
