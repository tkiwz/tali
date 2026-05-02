'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap, BookOpen, CheckCircle2, Clock, AlertCircle,
  Sparkles, Calculator, TrendingUp, Calendar,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Data ──── */
const coreCourses = [
  { code: 'CS101', name: 'Introduction to CS', nameAr: 'مقدمة في علوم الحاسوب', credits: 3, status: 'completed' as const },
  { code: 'CS201', name: 'Data Structures', nameAr: 'هياكل البيانات', credits: 4, status: 'completed' as const },
  { code: 'MATH201', name: 'Discrete Mathematics', nameAr: 'الرياضيات المتقطعة', credits: 3, status: 'completed' as const },
  { code: 'CS301', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات', credits: 3, status: 'completed' as const },
  { code: 'CS340', name: 'Operating Systems', nameAr: 'أنظمة التشغيل', credits: 3, status: 'in-progress' as const },
  { code: 'SE301', name: 'Software Engineering', nameAr: 'هندسة البرمجيات', credits: 3, status: 'in-progress' as const },
  { code: 'CS401', name: 'Computer Networks', nameAr: 'شبكات الحاسوب', credits: 3, status: 'remaining' as const },
  { code: 'CS490', name: 'Capstone Project', nameAr: 'مشروع التخرج', credits: 4, status: 'remaining' as const },
];

const electiveCourses = [
  { code: 'CS350', name: 'Artificial Intelligence', nameAr: 'الذكاء الاصطناعي', credits: 3, status: 'completed' as const },
  { code: 'CS360', name: 'Web Development', nameAr: 'تطوير الويب', credits: 3, status: 'in-progress' as const },
  { code: 'IS310', name: 'Information Security', nameAr: 'أمن المعلومات', credits: 3, status: 'remaining' as const },
  { code: 'CS410', name: 'Cloud Computing', nameAr: 'الحوسبة السحابية', credits: 3, status: 'remaining' as const },
];

const aiSuggestedCourses = [
  { code: 'CS350', name: 'Artificial Intelligence', nameAr: 'الذكاء الاصطناعي', credits: 3, status: 'completed' as const },
  { code: 'CS360', name: 'Web Development', nameAr: 'تطوير الويب', credits: 3, status: 'in-progress' as const },
  { code: 'CS401', name: 'Computer Networks', nameAr: 'شبكات الحاسوب', credits: 3, status: 'suggested' as const },
  { code: 'CS370', name: 'Machine Learning', nameAr: 'التعلم الآلي', credits: 3, status: 'suggested' as const },
  { code: 'IS310', name: 'Information Security', nameAr: 'أمن المعلومات', credits: 3, status: 'suggested' as const },
  { code: 'CS410', name: 'Cloud Computing', nameAr: 'الحوسبة السحابية', credits: 3, status: 'suggested' as const },
  { code: 'CS490', name: 'Capstone Project', nameAr: 'مشروع التخرج', credits: 4, status: 'suggested' as const },
  { code: 'CS480', name: 'Distributed Systems', nameAr: 'الأنظمة الموزعة', credits: 3, status: 'suggested' as const },
];

const gradeOptions = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F'];

function gpaFromLetter(grade: string): number {
  const map: Record<string, number> = { 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'F': 0 };
  return map[grade] ?? 0;
}

/* ──── Circular Progress ──── */
function CircularProgress({ value, max, size = 140, strokeWidth = 10 }: {
  value: number; max: number; size?: number; strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = value / max;
  const offset = circumference - pct * circumference;
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={strokeWidth} className="text-border/20" />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="url(#creditGrad)" strokeWidth={strokeWidth}
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
        <defs>
          <linearGradient id="creditGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">{value}</span>
        <span className="text-xs text-muted-foreground">/ {max}</span>
        <span className="text-[10px] text-brand-blue-light font-semibold mt-0.5">{Math.round(pct * 100)}%</span>
      </div>
    </div>
  );
}

/* ──── Status Badge ──── */
function StatusBadge({ status, locale }: { status: string; locale: 'en' | 'ar' }) {
  const rtl = locale === 'ar';
  const configs: Record<string, { label: string; className: string }> = {
    'completed': { label: t(locale, 'coursesPlan.completed'), className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    'in-progress': { label: t(locale, 'coursesPlan.inProgress'), className: 'bg-brand-blue/15 text-brand-blue-light border-brand-blue/20' },
    'remaining': { label: t(locale, 'coursesPlan.remaining'), className: 'bg-muted text-muted-foreground border-border/50' },
    'suggested': { label: t(locale, 'coursesPlan.aiSuggested'), className: 'bg-brand-purple/15 text-brand-purple-light border-brand-purple/20' },
  };
  const cfg = configs[status] ?? configs['remaining'];
  return (
    <Badge variant="outline" className={`text-[10px] font-medium ${cfg.className}`}>
      {cfg.label}
    </Badge>
  );
}

/* ──── Course Row ──── */
function CourseRow({ course, locale, index }: { course: { code: string; name: string; nameAr: string; credits: number; status: string }; locale: 'en' | 'ar'; index: number }) {
  const rtl = locale === 'ar';
  return (
    <motion.div
      initial={{ opacity: 0, x: rtl ? 12 : -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="flex items-center justify-between p-3 rounded-xl bg-accent/20 hover:bg-accent/40 transition-colors"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-1.5 h-8 rounded-full shrink-0 ${
          course.status === 'completed' ? 'bg-emerald-400' :
          course.status === 'in-progress' ? 'bg-brand-blue' :
          course.status === 'suggested' ? 'bg-brand-purple' :
          'bg-muted-foreground/30'
        }`} />
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">
            <span className="text-muted-foreground me-2">{course.code}</span>
            {rtl ? course.nameAr : course.name}
          </p>
          <p className="text-xs text-muted-foreground">{course.credits} {t(locale, 'coursesPlan.credits')}</p>
        </div>
      </div>
      <StatusBadge status={course.status} locale={locale} />
    </motion.div>
  );
}

/* ──── What-If Calculator ──── */
function WhatIfCalculator({ locale }: { locale: 'en' | 'ar' }) {
  const rtl = locale === 'ar';
  const [whatIfGrades, setWhatIfGrades] = useState<Record<string, string>>({});
  const currentCourses = coreCourses.filter(c => c.status === 'in-progress');

  const totalGpa = currentCourses.reduce((sum, c) => {
    const g = whatIfGrades[c.code];
    return sum + (g ? gpaFromLetter(g) * c.credits : 0);
  }, 0);
  const totalCredits = currentCourses.reduce((sum, c) => sum + (whatIfGrades[c.code] ? c.credits : 0), 0);
  const projectedGpa = totalCredits > 0 ? (totalGpa / totalCredits) : 0;
  const allSet = currentCourses.every(c => whatIfGrades[c.code]);

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">{t(locale, 'coursesPlan.whatIfDesc')}</p>
      <div className="space-y-3">
        {currentCourses.map(c => (
          <div key={c.code} className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{c.code} — {rtl ? c.nameAr : c.name}</p>
              <p className="text-[10px] text-muted-foreground">{c.credits} {t(locale, 'coursesPlan.credits')}</p>
            </div>
            <select
              value={whatIfGrades[c.code] || ''}
              onChange={e => setWhatIfGrades(prev => ({ ...prev, [c.code]: e.target.value }))}
              className="min-h-[36px] rounded-lg border border-border/50 bg-background/50 px-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-blue/50"
            >
              <option value="">{t(locale, 'coursesPlan.grade')}</option>
              {gradeOptions.map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {allSet && projectedGpa > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-xl bg-brand-blue/10 border border-brand-blue/20">
          <p className="text-xs text-muted-foreground">{t(locale, 'coursesPlan.estimatedGpa')}</p>
          <p className="text-xl font-bold text-gradient mt-1">{projectedGpa.toFixed(2)}</p>
        </motion.div>
      )}
    </div>
  );
}

/* ──── Page ──── */
export function CoursesPlanPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const rtl = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <CoursesPlanSkeleton />;

  const completedCount = coreCourses.filter(c => c.status === 'completed').length
    + electiveCourses.filter(c => c.status === 'completed').length;
  const inProgressCount = coreCourses.filter(c => c.status === 'in-progress').length
    + electiveCourses.filter(c => c.status === 'in-progress').length;
  const remainingCount = 14;

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold">
          <span className="text-gradient">{t(locale, 'coursesPlan.title')}</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{t(locale, 'coursesPlan.subtitle')}</p>
      </motion.div>

      {/* Degree Plan Progress */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="glass rounded-2xl p-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <CircularProgress value={96} max={132} />
            <div className="flex-1 text-center md:text-start">
              <h2 className="text-lg font-semibold flex items-center justify-center md:justify-start gap-2">
                <GraduationCap className="h-5 w-5 text-brand-blue-light" />
                {t(locale, 'coursesPlan.degreePlan')}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">96 / 132 {t(locale, 'coursesPlan.credits')}</p>
              <Progress value={72.7} className="h-2 mt-3 max-w-xs mx-auto md:mx-0" />
            </div>
            <div className="flex flex-col gap-2">
              <Badge className="bg-gradient-to-r from-brand-blue to-brand-purple text-white text-xs px-3 py-1.5">
                <Sparkles className={`h-3 w-3 ${rtl ? 'ml-1' : 'mr-1'}`} />
                {t(locale, 'coursesPlan.aiSuggested')}
              </Badge>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                {t(locale, 'coursesPlan.graduationDate')}: <span className="text-foreground font-medium">June 2026</span>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: CheckCircle2, label: t(locale, 'coursesPlan.completedCourses'), value: completedCount.toString(), color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { icon: Clock, label: t(locale, 'coursesPlan.inProgress'), value: inProgressCount.toString(), color: 'text-brand-blue-light', bg: 'bg-brand-blue/10' },
          { icon: AlertCircle, label: t(locale, 'coursesPlan.remaining'), value: remainingCount.toString(), color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { icon: Calendar, label: t(locale, 'coursesPlan.graduationDate'), value: 'Jun 2026', color: 'text-brand-purple-light', bg: 'bg-brand-purple/10' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
            <Card className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Courses + GPA Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Core & Elective Courses */}
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="glass rounded-2xl p-5">
              <Tabs defaultValue="current">
                <TabsList className="mb-4 bg-accent/30">
                  <TabsTrigger value="current" className="text-xs">{t(locale, 'coursesPlan.currentPlan')}</TabsTrigger>
                  <TabsTrigger value="suggested" className="text-xs gap-1">
                    <Sparkles className="h-3 w-3" />
                    {t(locale, 'coursesPlan.suggestedPlan')}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="current" className="space-y-4 mt-0">
                  {/* Core Courses */}
                  <div>
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-brand-blue-light" />
                      {t(locale, 'coursesPlan.coreCourses')}
                    </h3>
                    <div className="space-y-2">
                      {coreCourses.map((c, i) => (
                        <CourseRow key={c.code} course={c} locale={locale} index={i} />
                      ))}
                    </div>
                  </div>

                  {/* Elective Courses */}
                  <div>
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-brand-purple-light" />
                      {t(locale, 'coursesPlan.electiveCourses')}
                    </h3>
                    <div className="space-y-2">
                      {electiveCourses.map((c, i) => (
                        <CourseRow key={c.code} course={c} locale={locale} index={i} />
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="suggested" className="mt-0">
                  <div className="p-3 rounded-xl bg-brand-purple/5 border border-brand-purple/10 mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-brand-purple-light" />
                      <p className="text-xs text-brand-purple-light font-medium">AI</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {rtl
                        ? 'تم تحسين هذه الخطة بناءً على أدائك الأكاديمي والأهداف المهنية'
                        : 'This plan is optimized based on your academic performance and career goals'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    {aiSuggestedCourses.map((c, i) => (
                      <CourseRow key={c.code} course={c} locale={locale} index={i} />
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </motion.div>
        </div>

        {/* GPA Calculator */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card className="glass rounded-2xl p-5 glow-purple h-full">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Calculator className="h-4 w-4 text-brand-purple-light" />
                {t(locale, 'coursesPlan.gpaCalculator')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              {/* Current GPA */}
              <div className="p-4 rounded-xl bg-accent/20 text-center">
                <p className="text-xs text-muted-foreground">{t(locale, 'coursesPlan.currentGpa')}</p>
                <p className="text-3xl font-bold text-gradient mt-1">3.42</p>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3 text-emerald-400" />
                  <span className="text-xs text-emerald-400">+0.14</span>
                </div>
              </div>

              <div className="border-t border-border/30 pt-4">
                <h4 className="text-sm font-semibold flex items-center gap-2 mb-3">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                  {t(locale, 'coursesPlan.whatIf')}
                </h4>
                <WhatIfCalculator locale={locale} />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

/* ──── Skeleton ──── */
function CoursesPlanSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-64 mb-2" />
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-48 rounded-2xl" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2"><Skeleton className="h-96 rounded-2xl" /></div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}
