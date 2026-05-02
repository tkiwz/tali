'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquarePlus } from 'lucide-react';
import { useAppStore } from '@/lib/store';

export function FloatingActionButton() {
  const { activeView, setActiveView } = useAppStore();

  if (activeView === 'ai-chat') return null;

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={() => setActiveView('ai-chat')}
      className="fixed bottom-20 right-4 z-40 lg:hidden w-14 h-14 rounded-full bg-gradient-to-br from-indigo to-indigo-light text-white shadow-lg flex items-center justify-center glow-indigo-strong min-h-[44px] min-w-[44px]"
    >
      <MessageSquarePlus className="w-6 h-6" />
    </motion.button>
  );
}
