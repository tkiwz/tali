'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection, isRTL } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

export function PrivacyModal() {
  const { locale, setPrivacyConsented } = useAppStore();
  const dir = getDirection(locale);
  const rtl = isRTL(locale);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      dir={dir}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="glass rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto custom-scrollbar"
      >
        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo/15 flex items-center justify-center">
              <Shield className="w-5 h-5 text-indigo-light" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">{t(locale, 'privacy.title')}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{t(locale, 'app.name')}</p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {t(locale, 'privacy.description')}
          </p>

          {/* Data Collected */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">{t(locale, 'privacy.dataCollected')}</h3>
            <ul className="space-y-1.5">
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.dataItems.academic')}
              </li>
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.dataItems.schedules')}
              </li>
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.dataItems.chatHistory')}
              </li>
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.dataItems.documents')}
              </li>
            </ul>
          </div>

          {/* Data Usage */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">{t(locale, 'privacy.dataUsage')}</h3>
            <ul className="space-y-1.5">
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.usageItems.personalize')}
              </li>
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.usageItems.aiMentoring')}
              </li>
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.usageItems.earlyWarning')}
              </li>
            </ul>
          </div>

          {/* Your Rights */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">{t(locale, 'privacy.rights')}</h3>
            <ul className="space-y-1.5">
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.rightsItems.access')}
              </li>
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                {t(locale, 'privacy.rightsItems.delete')}
              </li>
            </ul>
          </div>

          {/* Compliance */}
          <p className="text-xs text-muted-foreground bg-accent/50 rounded-lg p-3 border border-glass-border">
            {t(locale, 'privacy.compliance')}
          </p>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={() => setPrivacyConsented(true)}
              className="flex-1 bg-gradient-to-r from-indigo to-indigo-dark hover:opacity-90 text-white min-h-[44px]"
            >
              {t(locale, 'privacy.accept')}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
