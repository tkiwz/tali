'use client';

import { motion } from 'framer-motion';
import { Shield, Check, Lock, Eye, Server } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

export function PrivacyModal() {
  const { locale, setPrivacyConsented } = useAppStore();

  const sections = [
    {
      key: 'privacy.dataCollected',
      items: [
        'privacy.dataItems.academic',
        'privacy.dataItems.schedules',
        'privacy.dataItems.chatHistory',
        'privacy.dataItems.documents',
      ],
      icon: Eye,
    },
    {
      key: 'privacy.dataUsage',
      items: [
        'privacy.usageItems.personalize',
        'privacy.usageItems.aiMentoring',
        'privacy.usageItems.earlyWarning',
        'privacy.usageItems.improve',
      ],
      icon: Server,
    },
    {
      key: 'privacy.rights',
      items: [
        'privacy.rightsItems.access',
        'privacy.rightsItems.delete',
        'privacy.rightsItems.export',
        'privacy.rightsItems.withdraw',
      ],
      icon: Lock,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backdropFilter: 'blur(12px)', backgroundColor: 'rgba(0,0,0,0.6)' }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        dir={getDirection(locale)}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto glass-strong rounded-2xl p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center mb-4">
            <Shield className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-xl font-bold">{t(locale, 'privacy.title')}</h2>
          <p className="text-sm text-muted-foreground mt-2">{t(locale, 'privacy.description')}</p>
        </div>

        {/* Sections */}
        <div className="space-y-5 mb-6">
          {sections.map((section, sIdx) => {
            const SectionIcon = section.icon;
            return (
              <div key={sIdx}>
                <div className="flex items-center gap-2 mb-3">
                  <SectionIcon className="h-4 w-4 text-brand-blue-light" />
                  <h3 className="text-sm font-semibold">{t(locale, section.key)}</h3>
                </div>
                <ul className="space-y-2 ps-6">
                  {section.items.map((item, iIdx) => (
                    <li key={iIdx} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 mt-0.5 shrink-0" />
                      <span className="text-sm text-muted-foreground">{t(locale, item)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Compliance notice */}
        <div className="p-3 rounded-xl bg-brand-blue/5 border border-brand-blue/10 mb-6">
          <p className="text-xs text-muted-foreground text-center">
            <Shield className="inline h-3 w-3 me-1 text-brand-blue-light" />
            {t(locale, 'privacy.compliance')}
          </p>
        </div>

        {/* Accept Button */}
        <Button
          onClick={() => setPrivacyConsented(true)}
          className="w-full min-h-[48px] bg-gradient-to-r from-brand-blue to-brand-purple text-white rounded-xl font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-brand-blue/20 text-base"
        >
          {t(locale, 'privacy.accept')}
        </Button>
      </motion.div>
    </motion.div>
  );
}
