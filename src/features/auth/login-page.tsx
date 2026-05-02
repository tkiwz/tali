'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export function LoginPage() {
  const { locale, login, setCurrentPage } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const handleLogin = () => {
    login();
  };

  return (
    <div dir={getDirection(locale)} className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        <div className="glass-strong rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="logo-container justify-center mb-4">
              <img src="/taleb-logo.png" alt="Taleb+" className="h-10 w-auto" />
              <span className="logo-text text-gradient text-xl">Taleb+</span>
            </div>
            <h1 className="text-2xl font-bold">{t(locale, 'auth.loginTitle')}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t(locale, 'auth.loginSubtitle')}</p>
          </div>

          {/* Form */}
          <div className="space-y-4">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">{t(locale, 'auth.email')}</Label>
              <div className="relative">
                <Mail className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t(locale, 'auth.universityEmail')}
                  className="min-h-[44px] ps-10 rounded-xl bg-background/50 border-border/50 focus:border-brand-blue"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">{t(locale, 'auth.password')}</Label>
              <div className="relative">
                <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-h-[44px] ps-10 pe-10 rounded-xl bg-background/50 border-border/50 focus:border-brand-blue"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember me + Forgot */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(v) => setRemember(v as boolean)}
                />
                <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                  {t(locale, 'auth.rememberMe')}
                </Label>
              </div>
              <button className="text-sm text-brand-blue-light hover:underline min-h-[44px] flex items-center">
                {t(locale, 'auth.forgotPassword')}
              </button>
            </div>

            {/* Sign In Button */}
            <Button
              onClick={handleLogin}
              className="w-full min-h-[48px] bg-gradient-to-r from-brand-blue to-brand-purple text-white rounded-xl font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-brand-blue/20 text-base"
            >
              {t(locale, 'auth.loginButton')}
            </Button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/30" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 bg-card text-muted-foreground">{t(locale, 'auth.orContinue')}</span>
              </div>
            </div>

            {/* Social login placeholder */}
            <Button variant="outline" className="w-full min-h-[44px] rounded-xl border-border/50">
              Google
            </Button>

            {/* Sign Up Link */}
            <p className="text-center text-sm text-muted-foreground pt-2">
              {t(locale, 'auth.noAccount')}{' '}
              <button
                onClick={() => setCurrentPage('login')}
                className="text-brand-blue-light hover:underline font-medium"
              >
                {t(locale, 'nav.signup')}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
