'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User, Shield, Bell, Globe, Palette, Lock, Smartphone,
  Mail, MonitorSmartphone, ChevronRight, ChevronLeft,
  LogOut, Download, Trash2, Key, Eye, EyeOff
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, isRTL } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

/* ─── Animation ─── */
const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };
const stagger = { animate: { transition: { staggerChildren: 0.05 } } };

/* ─── Skeleton ─── */
function SettingsSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-32 rounded-xl bg-accent/30" />
      ))}
    </div>
  );
}

/* ─── Setting Row ─── */
function SettingRow({ icon: Icon, iconColor, label, description, children }: {
  icon: React.ElementType; iconColor: string; label: string; description: string; children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`p-2 rounded-lg ${iconColor}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

/* ─── Main Settings Page ─── */
export function SettingsPage() {
  const { locale, user, logout } = useAppStore();
  const rtl = isRTL(locale);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);
  const [aiNotif, setAiNotif] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <SettingsSkeleton />;

  const Arrow = rtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Header */}
      <motion.div {...fadeUp}>
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 border border-brand-blue/20">
            <User className="h-5 w-5 text-brand-blue" />
          </div>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold">
          {locale === 'en' ? 'Settings' : 'الإعدادات'}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {locale === 'en'
            ? 'Manage your account, preferences, and privacy settings'
            : 'أدر حسابك وتفضيلاتك وإعدادات الخصوصية'}
        </p>
      </motion.div>

      {/* Profile Card */}
      <motion.div {...fadeUp} transition={{ delay: 0.05 }}>
        <Card className="glass-card">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 shrink-0">
                <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-purple text-white text-xl font-bold">
                  {user?.name?.charAt(0) || 'T'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold">{locale === 'en' ? user?.name : user?.nameAr}</h3>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge variant="secondary" className="text-xs">{user?.studentId}</Badge>
                  <Badge variant="secondary" className="text-xs">{user?.major}</Badge>
                  <Badge variant="secondary" className="text-xs">{user?.university}</Badge>
                </div>
              </div>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs shrink-0">
                {locale === 'en' ? 'Edit Profile' : 'تعديل الملف'}
                <Arrow className="h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Academic Information */}
      <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <MonitorSmartphone className="h-4 w-4 text-brand-blue" />
              {locale === 'en' ? 'Academic Information' : 'المعلومات الأكاديمية'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-0">
            {[
              { labelEn: 'Student ID', labelAr: 'الرقم الجامعي', value: user?.studentId || 'N/A' },
              { labelEn: 'University', labelAr: 'الجامعة', value: 'UTAS' },
              { labelEn: 'Major', labelAr: 'التخصص', value: user?.major || 'N/A' },
              { labelEn: 'Academic Year', labelAr: 'السنة الدراسية', value: 'Year 3' },
              { labelEn: 'Current Semester', labelAr: 'الفصل الحالي', value: 'Spring 2025' },
              { labelEn: 'GPA', labelAr: 'المعدل التراكمي', value: '3.42 / 4.00' },
              { labelEn: 'Credits Completed', labelAr: 'الساعات المكتملة', value: '96 / 132' },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-sm text-muted-foreground">{locale === 'en' ? item.labelEn : item.labelAr}</span>
                  <span className="text-sm font-medium">{item.value}</span>
                </div>
                {i < 6 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Notification Preferences */}
      <motion.div {...fadeUp} transition={{ delay: 0.15 }}>
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand-purple" />
              {locale === 'en' ? 'Notification Preferences' : 'تفضيلات الإشعارات'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SettingRow
              icon={Smartphone}
              iconColor="bg-brand-blue/10 text-brand-blue"
              label={locale === 'en' ? 'Push Notifications' : 'الإشعارات الفورية'}
              description={locale === 'en' ? 'Receive instant alerts on your device' : 'استلام تنبيهات فورية على جهازك'}
            >
              <Switch checked={pushNotif} onCheckedChange={setPushNotif} />
            </SettingRow>
            <Separator />
            <SettingRow
              icon={Mail}
              iconColor="bg-brand-purple/10 text-brand-purple"
              label={locale === 'en' ? 'Email Notifications' : 'إشعارات البريد الإلكتروني'}
              description={locale === 'en' ? 'Receive updates via email' : 'استلام التحديثات عبر البريد'}
            >
              <Switch checked={emailNotif} onCheckedChange={setEmailNotif} />
            </SettingRow>
            <Separator />
            <SettingRow
              icon={Globe}
              iconColor="bg-cyan-500/10 text-cyan-400"
              label={locale === 'en' ? 'AI Smart Alerts' : 'تنبيهات الذكاء الاصطناعي'}
              description={locale === 'en' ? 'AI-powered recommendations and warnings' : 'توصيات وتحذيرات مدعومة بالذكاء'}
            >
              <Switch checked={aiNotif} onCheckedChange={setAiNotif} />
            </SettingRow>
          </CardContent>
        </Card>
      </motion.div>

      {/* Security */}
      <motion.div {...fadeUp} transition={{ delay: 0.2 }}>
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              {locale === 'en' ? 'Security' : 'الأمان'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Change Password */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                {locale === 'en' ? 'Change Password' : 'تغيير كلمة المرور'}
              </Label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  defaultValue="********"
                  className="text-sm pr-10"
                  readOnly
                />
                <button
                  className="absolute top-1/2 -translate-y-1/2 p-2"
                  style={rtl ? { left: 4 } : { right: 4 }}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </button>
              </div>
            </div>
            <Separator />
            <SettingRow
              icon={Key}
              iconColor="bg-amber-500/10 text-amber-400"
              label={locale === 'en' ? 'Two-Factor Authentication' : 'المصادقة الثنائية'}
              description={locale === 'en' ? 'Add extra security to your account' : 'أضف أماناً إضافياً لحسابك'}
            >
              <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
            </SettingRow>
            <Separator />
            <SettingRow
              icon={Lock}
              iconColor="bg-emerald-500/10 text-emerald-400"
              label={locale === 'en' ? 'Active Sessions' : 'الجلسات النشطة'}
              description={locale === 'en' ? 'Manage your logged-in devices' : 'أدر الأجهزة المسجلة الدخول'}
            >
              <Button variant="outline" size="sm" className="text-xs gap-1">
                {locale === 'en' ? 'Manage' : 'إدارة'}
                <Arrow className="h-3 w-3" />
              </Button>
            </SettingRow>
          </CardContent>
        </Card>
      </motion.div>

      {/* Appearance */}
      <motion.div {...fadeUp} transition={{ delay: 0.25 }}>
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Palette className="h-4 w-4 text-brand-cyan" />
              {locale === 'en' ? 'Appearance' : 'المظهر'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SettingRow
              icon={MonitorSmartphone}
              iconColor="bg-brand-blue/10 text-brand-blue"
              label={locale === 'en' ? 'Dark Mode' : 'الوضع الداكن'}
              description={locale === 'en' ? 'Currently active' : 'مفعّل حالياً'}
            >
              <Switch checked={darkMode} onCheckedChange={setDarkMode} />
            </SettingRow>
          </CardContent>
        </Card>
      </motion.div>

      {/* Data & Privacy */}
      <motion.div {...fadeUp} transition={{ delay: 0.3 }}>
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand-purple" />
              {locale === 'en' ? 'Data & Privacy' : 'البيانات والخصوصية'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <SettingRow
              icon={Download}
              iconColor="bg-brand-blue/10 text-brand-blue"
              label={locale === 'en' ? 'Download My Data' : 'تنزيل بياناتي'}
              description={locale === 'en' ? 'Export all your academic data' : 'تصدير جميع بياناتك الأكاديمية'}
            >
              <Button variant="outline" size="sm" className="text-xs gap-1">
                {locale === 'en' ? 'Export' : 'تصدير'}
                <Download className="h-3 w-3" />
              </Button>
            </SettingRow>
            <Separator />
            <SettingRow
              icon={Trash2}
              iconColor="bg-red-500/10 text-red-400"
              label={locale === 'en' ? 'Delete Account' : 'حذف الحساب'}
              description={locale === 'en' ? 'Permanently delete your account and data' : 'حذف حسابك وبياناتك نهائياً'}
            >
              <Button variant="outline" size="sm" className="text-xs gap-1 text-red-400 border-red-500/20 hover:bg-red-500/10">
                {locale === 'en' ? 'Delete' : 'حذف'}
                <Trash2 className="h-3 w-3" />
              </Button>
            </SettingRow>
          </CardContent>
        </Card>
      </motion.div>

      {/* Logout */}
      <motion.div {...fadeUp} transition={{ delay: 0.35 }}>
        <Button
          variant="outline"
          className="w-full gap-2 text-red-400 border-red-500/20 hover:bg-red-500/10 hover:text-red-400 min-h-[48px]"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          {locale === 'en' ? 'Sign Out' : 'تسجيل الخروج'}
        </Button>
      </motion.div>

      {/* App Version */}
      <motion.div {...fadeUp} transition={{ delay: 0.4 }} className="text-center pb-4">
        <p className="text-[10px] text-muted-foreground">
          Taleb+ v2.0 — {locale === 'en' ? 'Powered by AI' : 'مدعوم بالذكاء الاصطناعي'}
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {locale === 'en' ? '© 2026 All rights reserved.' : '© 2026 جميع الحقوق محفوظة.'}
        </p>
      </motion.div>
    </div>
  );
}
