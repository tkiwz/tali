'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Globe, User, Settings, LogOut, ChevronDown,
  GraduationCap, Sparkles
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection, isRTL, type Locale } from '@/lib/i18n';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function Navbar() {
  const { locale, setLocale, activeView } = useAppStore();
  const dir = getDirection(locale);
  const rtl = isRTL(locale);

  const studentName = rtl ? 'تركي البلوشي' : 'Turki albalushi';
  const initials = 'TA';

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="sticky top-0 z-50 glass border-b border-glass-border"
      dir={dir}
    >
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2.5"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo to-indigo-light flex items-center justify-center glow-indigo">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <Sparkles className="absolute -top-1 -right-1 w-3 h-3 text-emerald-light" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-foreground tracking-tight">
                {t(locale, 'app.name')}
              </h1>
              <p className="text-[10px] text-muted-foreground -mt-0.5 hidden md:block">
                {t(locale, 'app.tagline')}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Center: Language Toggle */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent hover:bg-indigo/20 transition-all duration-200 min-h-[44px]"
        >
          <Globe className="w-4 h-4 text-indigo-light" />
          <span className="text-sm font-medium text-foreground">
            {locale === 'en' ? 'العربية' : 'English'}
          </span>
        </motion.button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.button
              whileHover={{ scale: 1.02 }}
              className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-accent transition-colors min-h-[44px]"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-gradient-to-br from-indigo to-emerald text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden sm:block text-sm font-medium text-foreground max-w-[120px] truncate">
                {studentName}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground hidden sm:block ${rtl ? 'rotate-180' : ''}`} />
            </motion.button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={rtl ? 'start' : 'end'} className="w-56 glass">
            <div className="px-3 py-2">
              <p className="text-sm font-semibold text-foreground">{studentName}</p>
              <p className="text-xs text-muted-foreground">STU-2024-0847</p>
            </div>
            <DropdownMenuSeparator className="bg-glass-border" />
            <DropdownMenuItem className="cursor-pointer">
              <User className="w-4 h-4 me-2 text-muted-foreground" />
              {t(locale, 'account.profile')}
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <Settings className="w-4 h-4 me-2 text-muted-foreground" />
              {t(locale, 'account.universitySettings')}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-glass-border" />
            <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive">
              <LogOut className="w-4 h-4 me-2" />
              {t(locale, 'account.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.header>
  );
}
