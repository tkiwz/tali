'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Sparkles, CheckCircle2, AlertTriangle, TrendingUp, TrendingDown, Brain, Target, Clock, BookOpen } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, Cell,
} from 'recharts';
import { useAppStore } from '@/lib/store';
import { t, getDirection, type Locale } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Demo Data ──── */
const courseStatuses = [
  { code: 'CS340', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات', status: 'onTrack' as const, grade: 88, attendance: 92, trend: 'up' as const },
  { code: 'CS210', name: 'Data Structures', nameAr: 'هياكل البيانات', status: 'onTrack' as const, grade: 82, attendance: 88, trend: 'stable' as const },
  { code: 'MATH301', name: 'Linear Algebra', nameAr: 'الجبر الخطي', status: 'support' as const, grade: 72, attendance: 72, trend: 'down' as const },
  { code: 'SE301', name: 'Software Engineering', nameAr: 'هندسة البرمجيات', status: 'support' as const, grade: 78, attendance: 80, trend: 'down' as const },
  { code: 'ENG201', name: 'Technical Writing', nameAr: 'الكتابة التقنية', status: 'onTrack' as const, grade: 91, attendance: 95, trend: 'up' as const },
  { code: 'IS301', name: 'Information Systems', nameAr: 'أنظمة المعلومات', status: 'onTrack' as const, grade: 85, attendance: 85, trend: 'stable' as const },
];

const attendanceTrend = [
  { week: 'W1', rate: 100 },
  { week: 'W2', rate: 95 },
  { week: 'W3', rate: 90 },
  { week: 'W4', rate: 88 },
  { week: 'W5', rate: 92 },
  { week: 'W6', rate: 85 },
  { week: 'W7', rate: 87 },
  { week: 'W8', rate: 90 },
];

const radarData = [
  { subject: 'GPA', value: 85 },
  { subject: 'Attendance', value: 78 },
  { subject: 'Assignments', value: 90 },
  { subject: 'Participation', value: 72 },
  { subject: 'Exams', value: 82 },
  { subject: 'Projects', value: 88 },
];

const gradeDistribution = [
  { range: '90-100', count: 2 },
  { range: '80-89', count: 4 },
  { range: '70-79', count: 3 },
  { range: '60-69', count: 1 },
  { range: '<60', count: 0 },
];

/* ──── Dark Tooltip ──── */
function DarkTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; color?: string }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-sm shadow-lg">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-semibold text-foreground">{payload[0].value}{payload[0].value < 100 ? '%' : ''}</p>
    </div>
  );
}

function RadarTooltip({ active, payload }: { active?: boolean; payload?: Array<{ value: number; name: string; color?: string }> }) {
  if (!active || !payload) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-sm shadow-lg">
      <p className="text-muted-foreground text-xs">{payload[0].name}</p>
      <p className="font-semibold text-foreground">{payload[0].value}%</p>
    </div>
  );
}

export function AnalyticsPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <AnalyticsSkeleton />;

  const onTrackCount = courseStatuses.filter((c) => c.status === 'onTrack').length;
  const supportCount = courseStatuses.filter((c) => c.status === 'support').length;

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">{t(locale, 'analytics.title')}</h1>
        <p className="text-sm text-muted-foreground">{t(locale, 'analytics.subtitle')}</p>
      </motion.div>

      {/* AI Prediction Card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="glass rounded-2xl p-5 border-gradient glow-blue-strong">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Brain className="h-4 w-4 text-brand-blue-light" />
              {t(locale, 'analytics.prediction')}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <p className="text-sm leading-relaxed mb-4">{t(locale, 'analytics.predictionText')}</p>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-amber-400" />
                <span className="text-sm">{t(locale, 'analytics.attendanceDropDetected')} MATH301</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-400" />
                <span className="text-sm">{t(locale, 'analytics.assignmentDelay')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Two Column: EWS + AI Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Early Warning System */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass rounded-2xl p-5 h-full">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Shield className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'analytics.earlyWarning')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              {courseStatuses.map((course) => {
                const rtl = locale === 'ar';
                return (
                  <div key={course.code} className="flex items-center justify-between p-3 rounded-xl bg-accent/30">
                    <div className="flex items-center gap-3 min-w-0">
                      <Badge
                        variant="secondary"
                        className={`text-xs shrink-0 ${
                          course.status === 'onTrack'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {course.status === 'onTrack' ? t(locale, 'analytics.onTrack') : t(locale, 'analytics.supportNeeded')}
                      </Badge>
                      <span className="text-sm font-medium truncate">{course.code}</span>
                      <span className="text-sm text-muted-foreground truncate hidden sm:inline">— {rtl ? course.nameAr : course.name}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-semibold">{course.grade}%</span>
                        {course.trend === 'up' && <TrendingUp className="h-3 w-3 text-emerald-400" />}
                        {course.trend === 'down' && <TrendingDown className="h-3 w-3 text-amber-400" />}
                      </div>
                      <div className="w-12 h-1.5 rounded-full bg-border/30 overflow-hidden hidden sm:block">
                        <div
                          className={`h-full rounded-full ${course.attendance > 85 ? 'bg-emerald-400' : course.attendance > 75 ? 'bg-amber-400' : 'bg-red-400'}`}
                          style={{ width: `${course.attendance}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Summary */}
              <div className="pt-3 border-t border-border/30">
                <p className="text-xs text-muted-foreground">
                  {onTrackCount} {t(locale, 'analytics.onTrack').toLowerCase()} · {supportCount} {t(locale, 'analytics.supportNeeded').toLowerCase()} · {courseStatuses.length} {t(locale, 'analytics.title').toLowerCase()}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Recommendation */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="glass rounded-2xl p-5 glow-cyan border-cyan-500/20 h-full">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                {t(locale, 'analytics.recommendation')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-sm leading-relaxed mb-4">{t(locale, 'analytics.recommendationText')}</p>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="text-sm">
                    <strong className="text-emerald-400">{onTrackCount}</strong> {t(locale, 'analytics.onTrack')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="text-sm">
                    <strong className="text-amber-400">{supportCount}</strong> {t(locale, 'analytics.supportNeeded')}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Attendance Trend */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'analytics.attendanceTrend')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={attendanceTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[70, 100]} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip content={<DarkTooltip />} />
                    <Line type="monotone" dataKey="rate" stroke="#2563EB" strokeWidth={2} dot={{ fill: '#2563EB', r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Performance Radar */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold">{t(locale, 'analytics.performanceOverview')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} />
                    <Radar name="Performance" dataKey="value" stroke="#2563EB" fill="#2563EB" fillOpacity={0.2} strokeWidth={2} />
                    <Tooltip content={<RadarTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Grade Distribution */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="glass rounded-2xl p-5">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base font-semibold">{t(locale, 'analytics.gradeDistribution')}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradeDistribution} barSize={48}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<DarkTooltip />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {gradeDistribution.map((_, i) => (
                      <Cell key={i} fill={['#10B981', '#2563EB', '#F59E0B', '#EF4444', '#94A3B8'][i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-72" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}
