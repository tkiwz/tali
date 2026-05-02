'use client';

import { motion } from 'framer-motion';
import { MessageSquarePlus } from 'lucide-react';
import { useAppStore } from '@/lib/store';

export function FAB() {
  const { currentPage, setCurrentPage } = useAppStore();
  const show = currentPage !== 'ai-chat';

  if (!show) return null;

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.3 }}
      onClick={() => setCurrentPage('ai-chat')}
      className="fixed bottom-20 right-4 z-30 lg:hidden min-h-[56px] min-w-[56px] rounded-full bg-gradient-to-br from-brand-purple to-brand-blue text-white shadow-lg shadow-brand-purple/30 flex items-center justify-center active:scale-95 transition-transform"
      aria-label="Open AI Chat"
    >
      <MessageSquarePlus className="h-6 w-6" />
    </motion.button>
  );
}
