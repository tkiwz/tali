'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, TrendingUp, TrendingDown, Users, GraduationCap, BookOpen,
  Brain, Target, PieChart, Activity, AlertTriangle, CheckCircle2,
  Zap, ArrowUpRight, ArrowDownRight, Minus, Eye, Download,
  Filter, Calendar, Sparkles, University, Lightbulb
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart as RCPieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { useAppStore } from '@/lib/store';
import { t, isRTL } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/* ─── Animation ─── */
const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };
const stagger = { animate: { transition: { staggerChildren: 0.05 } } };

/* ─── Mock Data ─── */
const collegeKPIs = [
  { labelEn: 'Total Students', labelAr: 'إجمالي الطلاب', value: '2,847', change: '+12%', up: true, icon: Users, color: 'text-brand-blue' },
  { labelEn: 'Avg GPA', labelAr: 'المعدل المتوسط', value: '3.12', change: '+0.08', up: true, icon: GraduationCap, color: 'text-emerald-400' },
  { labelEn: 'Pass Rate', labelAr: 'نسبة النجاح', value: '87.3%', change: '+2.1%', up: true, icon: CheckCircle2, color: 'text-brand-cyan' },
  { labelEn: 'At-Risk Students', labelAr: 'طلاب معرضون للخطر', value: '186', change: '-34', up: false, icon: AlertTriangle, color: 'text-amber-400' },
  { labelEn: 'Avg Engagement', labelAr: 'متوسط التفاعل', value: '72%', change: '+5%', up: true, icon: Activity, color: 'text-brand-purple' },
  { labelEn: 'Course Completion', labelAr: 'إكمال المساقات', value: '91.2%', change: '+1.3%', up: true, icon: BookOpen, color: 'text-pink-400' },
];

const departmentPerformance = [
  { deptEn: 'Computer Science', deptAr: 'علوم الحاسوب', students: 320, avgGpa: 3.25, passRate: 89, risk: 18, color: '#2563EB' },
  { deptEn: 'Engineering', deptAr: 'الهندسة', students: 280, avgGpa: 3.08, passRate: 85, risk: 24, color: '#7C3AED' },
  { deptEn: 'Mathematics', deptAr: 'الرياضيات', students: 150, avgGpa: 2.95, passRate: 82, risk: 15, color: '#06B6D4' },
  { deptEn: 'Business', deptAr: 'الأعمال', students: 410, avgGpa: 3.18, passRate: 88, risk: 22, color: '#10B981' },
  { deptEn: 'Science', deptAr: 'العلوم', students: 200, avgGpa: 3.01, passRate: 84, risk: 12, color: '#F59E0B' },
  { deptEn: 'IT', deptAr: 'تقنية المعلومات', students: 350, avgGpa: 3.15, passRate: 86, risk: 20, color: '#EC4899' },
];

const semesterTrend = [
  { semesterEn: 'Fall 22', semesterAr: 'خريف 22', gpa: 2.95, passRate: 81, engagement: 62, riskCount: 245 },
  { semesterEn: 'Spring 23', semesterAr: 'ربيع 23', gpa: 2.98, passRate: 82, engagement: 64, riskCount: 230 },
  { semesterEn: 'Fall 23', semesterAr: 'خريف 23', gpa: 3.02, passRate: 84, engagement: 67, riskCount: 215 },
  { semesterEn: 'Spring 24', semesterAr: 'ربيع 24', gpa: 3.08, passRate: 85, engagement: 70, riskCount: 198 },
  { semesterEn: 'Fall 24', semesterAr: 'خريف 24', gpa: 3.12, passRate: 87, engagement: 72, riskCount: 186 },
];

const difficultyRanking = [
  { courseEn: 'Calculus III', courseAr: 'تفاضل وتكامل 3', failRate: 28, avgGrade: 62, deptEn: 'Mathematics', deptAr: 'الرياضيات' },
  { courseEn: 'Data Structures', courseAr: 'هياكل البيانات', failRate: 24, avgGrade: 65, deptEn: 'Computer Science', deptAr: 'علوم الحاسوب' },
  { courseEn: 'Physics II', courseAr: 'فيزياء 2', failRate: 22, avgGrade: 66, deptEn: 'Science', deptAr: 'العلوم' },
  { courseEn: 'Linear Algebra', courseAr: 'الجبر الخطي', failRate: 19, avgGrade: 68, deptEn: 'Mathematics', deptAr: 'الرياضيات' },
  { courseEn: 'Thermodynamics', courseAr: 'الديناميكا الحرارية', failRate: 17, avgGrade: 70, deptEn: 'Engineering', deptAr: 'الهندسة' },
  { courseEn: 'Database Systems', courseAr: 'أنظمة قواعد البيانات', failRate: 15, avgGrade: 72, deptEn: 'Computer Science', deptAr: 'علوم الحاسوب' },
  { courseEn: 'Software Eng.', courseAr: 'هندسة البرمجيات', failRate: 14, avgGrade: 73, deptEn: 'Computer Science', deptAr: 'علوم الحاسوب' },
  { courseEn: 'Accounting', courseAr: 'المحاسبة', failRate: 12, avgGrade: 75, deptEn: 'Business', deptAr: 'الأعمال' },
];

const gradeDistribution = [
  { grade: 'A', count: 420, color: '#10B981' },
  { grade: 'B', count: 680, color: '#2563EB' },
  { grade: 'C', count: 520, color: '#F59E0B' },
  { grade: 'D', count: 180, color: '#F97316' },
  { grade: 'F', count: 80, color: '#EF4444' },
];

const engagementByHour = [
  { hourEn: '8AM', hourAr: '8ص', activity: 85 },
  { hourEn: '9AM', hourAr: '9ص', activity: 92 },
  { hourEn: '10AM', hourAr: '10ص', activity: 88 },
  { hourEn: '11AM', hourAr: '11ص', activity: 78 },
  { hourEn: '12PM', hourAr: '12م', activity: 45 },
  { hourEn: '1PM', hourAr: '1م', activity: 38 },
  { hourEn: '2PM', hourAr: '2م', activity: 55 },
  { hourEn: '3PM', hourAr: '3م', activity: 62 },
  { hourEn: '4PM', hourAr: '4م', activity: 70 },
  { hourEn: '5PM', hourAr: '5م', activity: 58 },
  { hourEn: '6PM', hourAr: '6م', activity: 48 },
  { hourEn: '7PM', hourAr: '7م', activity: 82 },
  { hourEn: '8PM', hourAr: '8م', activity: 95 },
  { hourEn: '9PM', hourAr: '9م', activity: 88 },
  { hourEn: '10PM', hourAr: '10م', activity: 65 },
];

const aiInsights = [
  {
    type: 'warning' as const,
    titleEn: 'Calculus III needs review',
    titleAr: 'مقرر تفاضل وتكامل 3 يحتاج مراجعة',
    descEn: '28% failure rate — highest across all departments. Recommend reviewing teaching methodology and providing additional tutoring sessions.',
    descAr: 'نسبة رسوب 28% — الأعلى عبر جميع الأقسام. يُنصح بمراجعة طريقة التدريس وتوفير حصص دعم إضافية.',
    icon: AlertTriangle,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  },
  {
    type: 'positive' as const,
    titleEn: 'Engagement trending upward',
    titleAr: 'التفاعل في ارتفاع مستمر',
    descEn: 'Student engagement increased 10% over 3 semesters, correlating with a 2.1% improvement in pass rates. Gamification features are driving this improvement.',
    descAr: 'ارتفع تفاعل الطلاب 10% خلال 3 فصول، مرتبط بتحسن 2.1% في نسب النجاح. ميزات التحفيز تقود هذا التحسن.',
    icon: TrendingUp,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    type: 'info' as const,
    titleEn: 'AI early warnings are working',
    titleAr: 'تنبيهات الإنذار المبكر تعمل بفعالية',
    descEn: 'Of 186 at-risk students flagged this semester, 142 (76%) improved their standing after receiving targeted interventions through the EWS.',
    descAr: 'من 186 طالب معرض للخطر هذا الفصل، 142 (76%) حسّنوا وضعهم بعد تلقي تدخلات مستهدفة عبر نظام الإنذار المبكر.',
    icon: Brain,
    color: 'text-brand-blue bg-brand-blue/10 border-brand-blue/20',
  },
  {
    type: 'positive' as const,
    titleEn: 'Computer Science department excelling',
    titleAr: 'قسم علوم الحاسوب يتفوق',
    descEn: 'Highest average GPA (3.25) and second-highest pass rate (89%) among 6 departments. Low risk count (18) indicates strong academic support.',
    descAr: 'أعلى معدل تراكمي (3.25) وثاني أعلى نسبة نجاح (89%) بين 6 أقسام. انخفاض عدد المعرضين للخطر (18) يدل على دعم أكاديمي قوي.',
    icon: GraduationCap,
    color: 'text-brand-cyan bg-cyan-500/10 border-cyan-500/20',
  },
];

/* ─── Chart tooltip ─── */
function DarkTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey?: string; color?: string }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-sm shadow-lg">
      <p className="text-muted-foreground text-xs">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="font-semibold text-foreground" style={{ color: entry.color }}>
          {entry.dataKey}: {entry.value}
        </p>
      ))}
    </div>
  );
}

/* ─── Skeleton ─── */
function ReportsSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-52 rounded-xl bg-accent/30" />
      ))}
    </div>
  );
}

/* ─── Change indicator ─── */
function ChangeIndicator({ value, up }: { value: string; up: boolean }) {
  return (
    <span className={`flex items-center gap-0.5 text-xs font-medium ${up ? 'text-emerald-400' : 'text-red-400'}`}>
      {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {value}
    </span>
  );
}

/* ─── Main Page ─── */
export function ReportsPage() {
  const { locale } = useAppStore();
  const rtl = isRTL(locale);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState('current');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <ReportsSkeleton />;

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div {...fadeUp} className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-brand-purple/20 to-brand-cyan/20 border border-brand-purple/20">
              <Brain className="h-5 w-5 text-brand-purple" />
            </div>
            <Badge variant="secondary" className="bg-brand-purple/10 text-brand-purple border-brand-purple/20 text-xs">
              <Sparkles className="h-3 w-3 me-1" />
              {locale === 'en' ? 'AI-Powered' : 'مدعوم بالذكاء'}
            </Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">
            {locale === 'en' ? 'Smart Reports & Analytics' : 'التقارير والتحليلات الذكية'}
          </h1>
          <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
            {locale === 'en'
              ? 'The brain of Taleb+ — transforming academic and administrative data into intelligent insights that drive better decisions'
              : 'عقل منصة طالب+ — يحول البيانات الأكاديمية والإدارية إلى رؤى ذكية تصنع الفرق في القرارات'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs min-h-[36px]">
            <Calendar className="h-3.5 w-3.5" />
            {locale === 'en' ? 'Spring 2025' : 'ربيع 2025'}
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs min-h-[36px]">
            <Download className="h-3.5 w-3.5" />
            {locale === 'en' ? 'Export Report' : 'تصدير التقرير'}
          </Button>
        </div>
      </motion.div>

      {/* College-wide KPIs */}
      <motion.div {...stagger} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3" variants={stagger}>
        {collegeKPIs.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div key={i} variants={fadeUp}>
              <Card className="glass-card hover:scale-[1.02] transition-transform">
                <CardContent className="p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <Icon className={`h-4.5 w-4.5 ${kpi.color}`} />
                    <ChangeIndicator value={kpi.change} up={kpi.up} />
                  </div>
                  <p className="text-xl font-bold">{kpi.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{locale === 'en' ? kpi.labelEn : kpi.labelAr}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Tabs: Overview / Departments / Courses / AI Insights */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-accent/30 border border-border/30">
          <TabsTrigger value="overview" className="text-xs gap-1.5 data-[state=active]:bg-brand-blue/15 data-[state=active]:text-brand-blue-light">
            <PieChart className="h-3.5 w-3.5" />
            {locale === 'en' ? 'Overview' : 'نظرة عامة'}
          </TabsTrigger>
          <TabsTrigger value="departments" className="text-xs gap-1.5 data-[state=active]:bg-brand-purple/15 data-[state=active]:text-brand-purple-light">
            <University className="h-3.5 w-3.5" />
            {locale === 'en' ? 'Departments' : 'الأقسام'}
          </TabsTrigger>
          <TabsTrigger value="courses" className="text-xs gap-1.5 data-[state=active]:bg-brand-cyan/15 data-[state=active]:text-cyan-400">
            <BookOpen className="h-3.5 w-3.5" />
            {locale === 'en' ? 'Course Analysis' : 'تحليل المساقات'}
          </TabsTrigger>
          <TabsTrigger value="ai" className="text-xs gap-1.5 data-[state=active]:bg-amber-500/15 data-[state=active]:text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            {locale === 'en' ? 'AI Insights' : 'رؤى الذكاء'}
          </TabsTrigger>
        </TabsList>

        {/* Tab: Overview */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Semester Trend */}
            <motion.div {...fadeUp}>
              <Card className="glass-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-brand-blue" />
                    {locale === 'en' ? 'Semester Trend Analysis' : 'تحليل الاتجاه الفصلي'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={semesterTrend}>
                        <defs>
                          <linearGradient id="gpaGrad2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563EB" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#EF4444" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                          dataKey={locale === 'en' ? 'semesterEn' : 'semesterAr'}
                          tick={{ fontSize: 11, fill: '#94A3B8' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis domain={[2.8, 3.3]} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                        <Tooltip content={<DarkTooltip />} />
                        <Area type="monotone" dataKey="gpa" stroke="#2563EB" fill="url(#gpaGrad2)" strokeWidth={2} name={locale === 'en' ? 'Avg GPA' : 'المعدل'} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Grade Distribution */}
            <motion.div {...fadeUp} transition={{ delay: 0.05 }}>
              <Card className="glass-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-brand-purple" />
                    {locale === 'en' ? 'Grade Distribution' : 'توزيع الدرجات'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <RCPieChart>
                        <Pie
                          data={gradeDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={3}
                          dataKey="count"
                        >
                          {gradeDistribution.map((entry, i) => (
                            <Cell key={i} fill={entry.color} stroke="transparent" />
                          ))}
                        </Pie>
                        <Tooltip content={<DarkTooltip />} />
                      </RCPieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-3 mt-2 flex-wrap">
                    {gradeDistribution.map((g, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                        <span className="text-muted-foreground">{g.grade}</span>
                        <span className="font-medium">{g.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Risk vs Engagement Trend */}
            <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
              <Card className="glass-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Activity className="h-4 w-4 text-brand-cyan" />
                    {locale === 'en' ? 'At-Risk vs Engagement Trend' : 'اتجاه الخطر مقابل التفاعل'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={semesterTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                          dataKey={locale === 'en' ? 'semesterEn' : 'semesterAr'}
                          tick={{ fontSize: 11, fill: '#94A3B8' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                        <Tooltip content={<DarkTooltip />} />
                        <Line type="monotone" dataKey="riskCount" stroke="#EF4444" strokeWidth={2} dot={{ r: 4 }} name={locale === 'en' ? 'At-Risk' : 'معرضون للخطر'} />
                        <Line type="monotone" dataKey="engagement" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} name={locale === 'en' ? 'Engagement %' : 'التفاعل %'} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Peak Study Hours */}
            <motion.div {...fadeUp} transition={{ delay: 0.15 }}>
              <Card className="glass-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Target className="h-4 w-4 text-pink-400" />
                    {locale === 'en' ? 'Platform Activity by Hour' : 'نشاط المنصة حسب الساعة'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={engagementByHour}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                          dataKey={locale === 'en' ? 'hourEn' : 'hourAr'}
                          tick={{ fontSize: 10, fill: '#94A3B8' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                        <Tooltip content={<DarkTooltip />} />
                        <Bar dataKey="activity" radius={[4, 4, 0, 0]} name={locale === 'en' ? 'Activity' : 'النشاط'}>
                          {engagementByHour.map((entry, i) => (
                            <Cell
                              key={i}
                              fill={entry.activity >= 80 ? '#10B981' : entry.activity >= 60 ? '#2563EB' : entry.activity >= 40 ? '#F59E0B' : '#64748B'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {/* Tab: Departments */}
        <TabsContent value="departments" className="space-y-4">
          <motion.div {...fadeUp}>
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <University className="h-4 w-4 text-brand-blue" />
                  {locale === 'en' ? 'Department Performance Comparison' : 'مقارنة أداء الأقسام'}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {locale === 'en' ? 'Side-by-side analysis of all departments' : 'تحليل مقارن لجميع الأقسام'}
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departmentPerformance} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                      <YAxis
                        type="category"
                        dataKey={locale === 'en' ? 'deptEn' : 'deptAr'}
                        width={120}
                        tick={{ fontSize: 11, fill: '#94A3B8' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<DarkTooltip />} />
                      <Bar dataKey="passRate" name={locale === 'en' ? 'Pass Rate %' : 'نسبة النجاح'} radius={[0, 6, 6, 0]} barSize={12}>
                        {departmentPerformance.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Department detail cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {departmentPerformance.map((dept, i) => (
              <motion.div key={i} {...fadeUp} transition={{ delay: i * 0.04 }}>
                <Card className="glass-card">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: dept.color }} />
                      <p className="text-sm font-semibold">{locale === 'en' ? dept.deptEn : dept.deptAr}</p>
                    </div>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{locale === 'en' ? 'Students' : 'الطلاب'}</span>
                        <span className="font-medium">{dept.students}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{locale === 'en' ? 'Avg GPA' : 'المعدل'}</span>
                        <span className={`font-medium ${dept.avgGpa >= 3.1 ? 'text-emerald-400' : dept.avgGpa >= 2.95 ? 'text-amber-400' : 'text-red-400'}`}>
                          {dept.avgGpa.toFixed(2)}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">{locale === 'en' ? 'Pass Rate' : 'نسبة النجاح'}</span>
                          <span className="font-medium">{dept.passRate}%</span>
                        </div>
                        <Progress value={dept.passRate} className="h-1.5" />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{locale === 'en' ? 'At-Risk' : 'معرضون للخطر'}</span>
                        <span className={`font-medium ${dept.risk <= 15 ? 'text-emerald-400' : dept.risk <= 22 ? 'text-amber-400' : 'text-red-400'}`}>
                          {dept.risk}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* Tab: Course Analysis */}
        <TabsContent value="courses" className="space-y-4">
          <motion.div {...fadeUp}>
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  {locale === 'en' ? 'Course Difficulty Ranking — Highest Fail Rates' : 'ترتيب صعوبة المساقات — أعلى نسب رسوب'}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {locale === 'en'
                    ? 'AI identifies courses needing intervention based on failure rates and average grades'
                    : 'يحدد الذكاء الاصطناعي المساقات التي تحتاج تدخل بناءً على نسب الرسوب والمعدلات'}
                </p>
              </CardHeader>
              <CardContent className="space-y-2">
                {difficultyRanking.map((course, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-accent/20 hover:bg-accent/30 transition-colors">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                      i < 2 ? 'bg-red-500/15 text-red-400' : i < 5 ? 'bg-amber-500/15 text-amber-400' : 'bg-brand-blue/10 text-brand-blue'
                    }`}>
                      #{i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{locale === 'en' ? course.courseEn : course.courseAr}</p>
                      <p className="text-[10px] text-muted-foreground">{locale === 'en' ? course.deptEn : course.deptAr}</p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-center">
                        <p className={`text-sm font-bold ${course.failRate >= 20 ? 'text-red-400' : 'text-amber-400'}`}>
                          {course.failRate}%
                        </p>
                        <p className="text-[9px] text-muted-foreground">{locale === 'en' ? 'Fail Rate' : 'رسوب'}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium">{course.avgGrade}</p>
                        <p className="text-[9px] text-muted-foreground">{locale === 'en' ? 'Avg' : 'المتوسط'}</p>
                      </div>
                      <div className="w-16">
                        <Progress value={100 - course.failRate} className="h-1.5" />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Tab: AI Insights */}
        <TabsContent value="ai" className="space-y-4">
          <motion.div {...fadeUp}>
            <Card className="glass-card overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-brand-purple/20 to-brand-cyan/20 border border-brand-purple/20">
                    <Brain className="h-6 w-6 text-brand-purple" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold">
                      {locale === 'en' ? 'AI-Powered Institutional Insights' : 'رؤى مؤسسية مدعومة بالذكاء الاصطناعي'}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {locale === 'en'
                        ? 'Automated analysis of patterns, trends, and actionable recommendations'
                        : 'تحليل تلقائي للأنماط والاتجاهات وتوصيات قابلة للتنفيذ'}
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  {aiInsights.map((insight, i) => {
                    const Icon = insight.icon;
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className={`p-4 rounded-xl border ${insight.color}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-background/50 shrink-0 mt-0.5">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold">{locale === 'en' ? insight.titleEn : insight.titleAr}</p>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                              {locale === 'en' ? insight.descEn : insight.descAr}
                            </p>
                          </div>
                          <Badge
                            variant="secondary"
                            className={`text-[9px] shrink-0 ${
                              insight.type === 'warning' ? 'bg-amber-500/10 text-amber-400' :
                              insight.type === 'positive' ? 'bg-emerald-500/10 text-emerald-400' :
                              'bg-brand-blue/10 text-brand-blue'
                            }`}
                          >
                            {insight.type === 'warning' ? (locale === 'en' ? 'Action Needed' : 'يحتاج تدخل') :
                             insight.type === 'positive' ? (locale === 'en' ? 'Positive' : 'إيجابي') :
                             (locale === 'en' ? 'Insight' : 'رؤية')}
                          </Badge>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Predictive Summary */}
          <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-400" />
                  {locale === 'en' ? 'Predictive Analytics Summary' : 'ملخص التحليل التنبؤي'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-accent/30 border border-border/20">
                    <p className="text-xs text-muted-foreground mb-2">{locale === 'en' ? 'Predicted Pass Rate (Next Semester)' : 'نسبة النجاح المتوقعة (الفصل القادم)'}</p>
                    <div className="flex items-end gap-2">
                      <span className="text-3xl font-bold text-emerald-400">88.5%</span>
                      <span className="text-xs text-emerald-400 mb-1">+1.2%</span>
                    </div>
                    <Progress value={88.5} className="h-2 mt-2" />
                  </div>
                  <div className="p-4 rounded-xl bg-accent/30 border border-border/20">
                    <p className="text-xs text-muted-foreground mb-2">{locale === 'en' ? 'Predicted At-Risk Count' : 'عدد المعرضين للخطر المتوقع'}</p>
                    <div className="flex items-end gap-2">
                      <span className="text-3xl font-bold text-amber-400">165</span>
                      <span className="text-xs text-emerald-400 mb-1">-21</span>
                    </div>
                    <Progress value={100 - (165 / 2847 * 100)} className="h-2 mt-2" />
                  </div>
                  <div className="p-4 rounded-xl bg-accent/30 border border-border/20">
                    <p className="text-xs text-muted-foreground mb-2">{locale === 'en' ? 'EWS Intervention Success Rate' : 'نسبة نجاح تدخلات الإنذار المبكر'}</p>
                    <div className="flex items-end gap-2">
                      <span className="text-3xl font-bold text-brand-blue">76%</span>
                      <span className="text-xs text-emerald-400 mb-1">+8%</span>
                    </div>
                    <Progress value={76} className="h-2 mt-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Bottom: Key Value Statement */}
      <motion.div {...fadeUp} transition={{ delay: 0.3 }}>
        <Card className="glass-card overflow-hidden">
          <CardContent className="p-5">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-purple/20 to-brand-cyan/20 border border-brand-purple/20 shrink-0">
                <Brain className="h-7 w-7 text-brand-purple" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold mb-1">
                  {locale === 'en'
                    ? 'The Brain of Taleb+'
                    : 'عقل منصة طالب+'}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {locale === 'en'
                    ? 'This system doesn\'t just display data — it collects, analyzes, predicts, and guides. It transforms raw academic data into intelligent decisions that improve education quality, raise institutional efficiency, and accelerate digital transformation. 76% of at-risk students improved after AI-driven interventions.'
                    : 'هذا النظام لا يعرض البيانات فقط — بل يجمعها، يحللها، يتنبأ، ويوجّه. يحول البيانات الأكاديمية الخام إلى قرارات ذكية تحسن جودة التعليم، وترفع كفاءة المؤسسة، وتسرّع التحول الرقمي. 76% من الطلاب المعرضين للخطر حسّنوا أداءهم بعد التدخلات المدعومة بالذكاء.'}
                </p>
              </div>
              <Badge className="bg-brand-purple/10 text-brand-purple border-brand-purple/20 px-4 py-1.5 text-sm whitespace-nowrap">
                {locale === 'en' ? 'Data-Driven Decisions' : 'قرارات مبنية على البيانات'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
