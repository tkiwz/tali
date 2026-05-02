'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen, TrendingUp, Clock, Bell, AlertTriangle, CheckCircle2, ArrowRight,
  Sparkles, Calendar, BarChart2, GraduationCap, FileText,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts';
import { useAppStore } from '@/lib/store';
import { t, getDirection, type Locale } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Demo Data ──── */
const gpaTrend = [
  { semester: 'S1', gpa: 3.10 },
  { semester: 'S2', gpa: 3.25 },
  { semester: 'S3', gpa: 3.18 },
  { semester: 'S4', gpa: 3.28 },
  { semester: 'S5', gpa: 3.42 },
];

const courseGrades = [
  { code: 'CS340', grade: 88, color: '#10B981' },
  { code: 'CS210', grade: 82, color: '#10B981' },
  { code: 'MATH301', grade: 72, color: '#F59E0B' },
  { code: 'SE301', grade: 78, color: '#F59E0B' },
  { code: 'ENG201', grade: 91, color: '#10B981' },
  { code: 'IS301', grade: 85, color: '#10B981' },
];

const courses = [
  { code: 'CS340', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات', instructor: 'Dr. Al-Balushi', credits: 3, grade: 'B+', attendance: 92, status: 'onTrack' as const, color: '#10B981' },
  { code: 'CS210', name: 'Data Structures', nameAr: 'هياكل البيانات', instructor: 'Dr. Al-Kindi', credits: 4, grade: 'B', attendance: 88, status: 'onTrack' as const, color: '#3B82F6' },
  { code: 'MATH301', name: 'Linear Algebra', nameAr: 'الجبر الخطي', instructor: 'Dr. Al-Rawahi', credits: 3, grade: 'C+', attendance: 72, status: 'support' as const, color: '#F59E0B' },
  { code: 'SE301', name: 'Software Engineering', nameAr: 'هندسة البرمجيات', instructor: 'Dr. Al-Habsi', credits: 3, grade: 'B-', attendance: 80, status: 'support' as const, color: '#7C3AED' },
  { code: 'ENG201', name: 'Technical Writing', nameAr: 'الكتابة التقنية', instructor: 'Ms. Smith', credits: 2, grade: 'A-', attendance: 95, status: 'onTrack' as const, color: '#06B6D4' },
  { code: 'IS301', name: 'Information Systems', nameAr: 'أنظمة المعلومات', instructor: 'Dr. Al-Siyabi', credits: 3, grade: 'B', attendance: 85, status: 'onTrack' as const, color: '#EC4899' },
];

const todaySchedule = [
  { code: 'CS340', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات', time: '08:00 - 09:30', room: 'B2-204', color: '#10B981' },
  { code: 'MATH301', name: 'Linear Algebra', nameAr: 'الجبر الخطي', time: '10:00 - 11:30', room: 'A1-102', color: '#F59E0B' },
  { code: 'SE301', name: 'Software Engineering', nameAr: 'هندسة البرمجيات', time: '13:00 - 14:30', room: 'C3-301', color: '#7C3AED' },
];

const assignments = [
  { code: 'CS340', title: 'ER Diagram Assignment', dueDays: 2, priority: 'high' as const },
  { code: 'MATH301', title: 'Problem Set #7', dueDays: 5, priority: 'medium' as const },
  { code: 'SE301', title: 'SRS Document Draft', dueDays: 3, priority: 'medium' as const },
  { code: 'ENG201', title: 'Technical Report', dueDays: 7, priority: 'low' as const },
];

const notifications = [
  { icon: Bell, message: 'New announcement in CS340', time: '2h ago', color: 'text-brand-blue-light' },
  { icon: AlertTriangle, message: 'Linear Algebra attendance below threshold', time: '1d ago', color: 'text-amber-400' },
  { icon: CheckCircle2, message: 'Assignment submitted successfully', time: '2d ago', color: 'text-emerald-400' },
];

/* ──── SVG Progress Ring ──── */
function ProgressRing({ value, max, size = 80, strokeWidth = 6, color = '#2563EB' }: {
  value: number; max: number; size?: number; strokeWidth?: number; color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / max) * circumference;
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={strokeWidth} className="text-border/30" />
      <circle
        cx={size / 2} cy={size / 2} r={radius} fill="none"
        stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference} strokeDashoffset={circumference - progress}
        strokeLinecap="round"
        className="transition-all duration-700"
      />
    </svg>
  );
}

/* ──── Dark Tooltip ──── */
function DarkTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; color?: string }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-sm shadow-lg">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-semibold text-foreground">{payload[0].value}</p>
    </div>
  );
}

/* ──── Dashboard Page ──── */
export function DashboardPage() {
  const { locale, setCurrentPage } = useAppStore();
  const [loading, setLoading] = useState(true);
  const rtl = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <DashboardSkeleton />;

  const attendancePct = 87.5;
  const attendanceColor = attendancePct > 85 ? '#10B981' : attendancePct > 75 ? '#F59E0B' : '#EF4444';

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* Welcome Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold">
          {t(locale, 'dashboard.welcome')},{' '}
          <span className="text-gradient">{rtl ? 'تركي البلوشي' : 'Turki albalushi'}</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{t(locale, 'dashboard.thisSemester')}</p>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* GPA Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t(locale, 'dashboard.gpa')}</p>
                <p className="text-3xl font-bold">3.42</p>
                <Badge variant="secondary" className="mt-1 bg-emerald-500/15 text-emerald-400 text-xs">
                  +0.14
                </Badge>
              </div>
              <div className="relative">
                <ProgressRing value={3.42} max={4.0} color="#10B981" />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold">85.5%</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Attendance Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="glass rounded-2xl p-5">
            <div>
              <p className="text-sm text-muted-foreground mb-1">{t(locale, 'dashboard.attendance')}</p>
              <p className="text-3xl font-bold">87.5%</p>
              <div className="mt-3 space-y-1">
                <Progress value={87.5} className="h-2" />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Credit Progress Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t(locale, 'dashboard.creditProgress')}</p>
                <p className="text-3xl font-bold">96<span className="text-base text-muted-foreground font-normal">/132</span></p>
                <p className="text-xs text-muted-foreground mt-1">72.7%</p>
              </div>
              <div className="relative">
                <ProgressRing value={96} max={132} color="#7C3AED" />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold">73%</span>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Two Column: Schedule + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly Schedule Preview */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-brand-blue-light" />
                  {t(locale, 'dashboard.weeklySchedule')}
                </CardTitle>
                <Badge variant="secondary" className="text-xs">{t(locale, 'dashboard.today')}</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              {todaySchedule.map((cls, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-accent/30 hover:bg-accent/50 transition-colors">
                  <div className="w-1 h-full min-h-[40px] rounded-full mt-0.5" style={{ backgroundColor: cls.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {cls.code} — {rtl ? cls.nameAr : cls.name}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                      <Clock className="h-3 w-3" /> {cls.time}
                      <span className="text-border">|</span>
                      {cls.room}
                    </p>
                  </div>
                </div>
              ))}
              <Button
                variant="ghost"
                className="w-full text-sm text-brand-blue-light hover:text-brand-blue min-h-[44px]"
                onClick={() => setCurrentPage('schedule')}
              >
                {t(locale, 'dashboard.viewAll')}
                <ArrowRight className={`ms-1 h-3 w-3 ${rtl ? 'rotate-180' : ''}`} />
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Insights Panel */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="glass rounded-2xl p-5 glow-cyan border-cyan-500/20">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                {t(locale, 'dashboard.aiInsights')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              {[
                { text: `${t(locale, 'dashboard.improvingIn')} Database Systems`, color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: CheckCircle2 },
                { text: `${t(locale, 'dashboard.riskIn')} Linear Algebra`, color: 'text-amber-400', bg: 'bg-amber-500/10', icon: AlertTriangle },
                { text: `${t(locale, 'dashboard.recommendedStudy')}: 2${t(locale, 'dashboard.hours')}${t(locale, 'dashboard.perDay')}`, color: 'text-brand-blue-light', bg: 'bg-brand-blue/10', icon: Clock },
              ].map((insight, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${insight.bg}`}>
                  <insight.icon className={`h-4 w-4 ${insight.color} shrink-0`} />
                  <p className="text-sm">{insight.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Assignments + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <Card className="glass rounded-2xl p-5">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-blue-light" />
                  {t(locale, 'dashboard.assignments')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-2">
                {assignments.map((a, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-accent/30 hover:bg-accent/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${
                        a.priority === 'high' ? 'bg-red-400' : a.priority === 'medium' ? 'bg-amber-400' : 'bg-emerald-400'
                      }`} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{a.title}</p>
                        <p className="text-xs text-muted-foreground">{a.code}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {t(locale, 'dashboard.dueIn')} {a.dueDays} {t(locale, 'dashboard.days')}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Notifications */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Bell className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'dashboard.notifications')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              {notifications.map((n, i) => (
                <div key={i} className="flex items-start gap-3 p-2">
                  <n.icon className={`h-4 w-4 ${n.color} mt-0.5 shrink-0`} />
                  <div className="min-w-0">
                    <p className="text-sm leading-snug">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold">{t(locale, 'dashboard.semesterGPA')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={gpaTrend}>
                    <defs>
                      <linearGradient id="gpaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="semester" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[2.5, 4.0]} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip content={<DarkTooltip />} />
                    <Area type="monotone" dataKey="gpa" stroke="#2563EB" fill="url(#gpaGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold">{t(locale, 'dashboard.coursePerformance')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseGrades} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip content={<DarkTooltip />} />
                    <Bar dataKey="grade" radius={[6, 6, 0, 0]}>
                      {courseGrades.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Current Courses Grid */}
      <div>
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }} className="text-lg font-semibold mb-4 flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-brand-blue-light" />
          {t(locale, 'dashboard.currentCourses')}
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course, i) => (
            <motion.div
              key={course.code}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 + i * 0.05 }}
              whileHover={{ scale: 1.02 }}
            >
              <Card className="glass rounded-2xl p-4 hover:glow-blue transition-shadow h-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-8 rounded-full" style={{ backgroundColor: course.color }} />
                    <div>
                      <p className="text-xs text-muted-foreground">{course.code}</p>
                      <p className="text-sm font-semibold">{rtl ? course.nameAr : course.name}</p>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className={`text-[10px] ${
                      course.status === 'onTrack'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-amber-500/15 text-amber-400'
                    }`}
                  >
                    {course.status === 'onTrack' ? t(locale, 'analytics.onTrack') : t(locale, 'analytics.supportNeeded')}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-3">{course.instructor} · {course.credits} {t(locale, 'dashboard.credits')}</p>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">{t(locale, 'dashboard.attendance')}</span>
                  <span className="text-xs font-medium">{course.attendance}%</span>
                </div>
                <Progress value={course.attendance} className="h-1.5" />
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ──── Skeleton ──── */
function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
