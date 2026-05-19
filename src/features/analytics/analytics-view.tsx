'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Shield, AlertTriangle, CheckCircle2,
  TrendingUp, BookOpen, Sparkles, ArrowRight
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, isRTL } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Cell
} from 'recharts';

interface Enrollment {
  course: {
    code: string;
    name: string;
    nameAr: string;
    color: string;
    credits: number;
  };
  grade: number | null;
  attendance: number;
  status: string;
}

interface StudentInfo {
  gpa: number;
  attendance: number;
}

export function AnalyticsView() {
  const { locale } = useAppStore();
  const rtl = isRTL(locale);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/student');
        const data = await res.json();
        setEnrollments(data.enrollments || []);
        setStudent({ gpa: data.student?.gpa || 0, attendance: data.student?.attendance || 0 });
      } catch {
        setEnrollments([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const gradeData = enrollments
    .filter(e => e.grade !== null)
    .map(e => ({
      name: e.course.code,
      grade: e.grade!,
      color: e.course.color,
      fullName: rtl ? e.course.nameAr : e.course.name,
      status: e.status,
    }));

  const attendanceData = enrollments.map(e => ({
    name: e.course.code,
    attendance: e.attendance,
    color: e.course.color,
    status: e.status,
  }));

  const attendanceTrendData = [
    { week: locale === 'ar' ? 'أسبوع 1' : 'Wk 1', rate: 92 },
    { week: locale === 'ar' ? 'أسبوع 2' : 'Wk 2', rate: 89 },
    { week: locale === 'ar' ? 'أسبوع 3' : 'Wk 3', rate: 91 },
    { week: locale === 'ar' ? 'أسبوع 4' : 'Wk 4', rate: 88 },
    { week: locale === 'ar' ? 'أسبوع 5' : 'Wk 5', rate: 85 },
    { week: locale === 'ar' ? 'أسبوع 6' : 'Wk 6', rate: 87.5 },
  ];

  const radarData = [
    { subject: locale === 'ar' ? 'المعدل' : 'GPA', value: ((student?.gpa || 0) / 4) * 100, fullMark: 100 },
    { subject: locale === 'ar' ? 'الحضور' : 'Attendance', value: student?.attendance || 0, fullMark: 100 },
    { subject: locale === 'ar' ? 'المقررات' : 'Courses', value: (enrollments.filter(e => e.status === 'active').length / enrollments.length) * 100, fullMark: 100 },
    { subject: locale === 'ar' ? 'المشاركة' : 'Engagement', value: 78, fullMark: 100 },
    { subject: locale === 'ar' ? 'المهام' : 'Assignments', value: 85, fullMark: 100 },
  ];

  const getSupportLevel = () => {
    const atRisk = enrollments.filter(e => e.status === 'at-risk').length;
    const warning = enrollments.filter(e => e.status === 'warning').length;
    if (atRisk > 0) return { level: 'high', label: t(locale, 'analytics.highRisk'), color: '#EF4444' };
    if (warning > 1) return { level: 'medium', label: t(locale, 'analytics.mediumRisk'), color: '#F59E0B' };
    if (warning > 0) return { level: 'low', label: t(locale, 'analytics.lowRisk'), color: '#F59E0B' };
    return { level: 'none', label: t(locale, 'analytics.noRisk'), color: '#10B981' };
  };

  const support = getSupportLevel();

  if (loading) return <AnalyticsSkeleton />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo to-indigo-light flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">{t(locale, 'analytics.title')}</h2>
          <p className="text-xs text-muted-foreground">{t(locale, 'analytics.subtitle')}</p>
        </div>
      </motion.div>

      {/* Support Level + AI Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Support Level Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="glass border-indigo/20 overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${support.color}20` }}
                >
                  <Shield className="w-6 h-6" style={{ color: support.color }} />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-foreground">{t(locale, 'analytics.earlyWarning')}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{t(locale, 'analytics.earlyWarningDesc')}</p>

                  <div className="mt-3 flex items-center gap-2">
                    <div
                      className="px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                      style={{ backgroundColor: support.color }}
                    >
                      {support.level === 'none' ? t(locale, 'analytics.onTrack') :
                       support.level === 'low' ? t(locale, 'analytics.goodProgress') :
                       t(locale, 'analytics.supportNeeded')}
                    </div>
                    <span className="text-xs text-muted-foreground">{support.label}</span>
                  </div>

                  {/* Per-course status */}
                  <div className="mt-4 space-y-2">
                    {enrollments.map(e => (
                      <div key={e.course.code} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: e.course.color }} />
                        <span className="text-xs text-muted-foreground flex-1">{e.course.code}</span>
                        <div
                          className="px-2 py-0.5 rounded text-[10px] font-semibold"
                          style={{
                            backgroundColor: e.status === 'active' ? 'rgba(16,185,129,0.15)' :
                              e.status === 'warning' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                            color: e.status === 'active' ? '#10B981' :
                              e.status === 'warning' ? '#F59E0B' : '#EF4444'
                          }}
                        >
                          {e.status === 'active' ? t(locale, 'analytics.onTrack') :
                           e.status === 'warning' ? t(locale, 'analytics.supportNeeded') :
                           t(locale, 'analytics.supportNeeded')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Recommendation */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="glass overflow-hidden h-full">
            <CardContent className="p-5 flex flex-col h-full">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-indigo-light" />
                <h3 className="text-sm font-bold text-foreground">{t(locale, 'analytics.recommendation')}</h3>
              </div>
              <div className="flex-1 bg-indigo/5 border border-indigo/10 rounded-xl p-4">
                <p className="text-sm text-foreground leading-relaxed">
                  {t(locale, 'analytics.recommendationText')}
                </p>
              </div>
              <div className="flex items-center gap-4 mt-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-indigo-light">{enrollments.filter(e => e.status === 'active').length}</p>
                  <p className="text-[10px] text-muted-foreground">{t(locale, 'analytics.onTrack')}</p>
                </div>
                <div className="w-px h-8 bg-glass-border" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-500">{enrollments.filter(e => e.status === 'warning').length}</p>
                  <p className="text-[10px] text-muted-foreground">{t(locale, 'analytics.supportNeeded')}</p>
                </div>
                <div className="w-px h-8 bg-glass-border" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-emerald">{enrollments.length}</p>
                  <p className="text-[10px] text-muted-foreground">{locale === 'ar' ? 'إجمالي' : 'Total'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Attendance Trend */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="glass">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">{t(locale, 'analytics.attendanceTrend')}</h3>
                <TrendingUp className="w-4 h-4 text-emerald" />
              </div>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={attendanceTrendData}>
                    <defs>
                      <linearGradient id="attendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[70, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(15,23,42,0.9)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#F1F5F9'
                      }}
                    />
                    <Line type="monotone" dataKey="rate" stroke="#10B981" strokeWidth={2.5} dot={{ fill: '#10B981', r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Radar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">{t(locale, 'analytics.overallPerformance')}</h3>
                <BookOpen className="w-4 h-4 text-indigo-light" />
              </div>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 8, fill: '#64748B' }} />
                    <Radar name="Performance" dataKey="value" stroke="#6366F1" fill="#6366F1" fillOpacity={0.2} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Grade Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <Card className="glass">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">{t(locale, 'analytics.gradeDistribution')}</h3>
              <BarChart3 className="w-4 h-4 text-indigo-light" />
            </div>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradeData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15,23,42,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F1F5F9'
                    }}
                    formatter={(value: number, _name: string, props: { payload: { fullName: string } }) => [`${value}%`, props.payload.fullName]}
                  />
                  <Bar dataKey="grade" radius={[8, 8, 0, 0]}>
                    {gradeData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        fillOpacity={entry.status === 'at-risk' ? 0.5 : entry.status === 'warning' ? 0.7 : 0.85}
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
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-xl" />
        <div className="space-y-1">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-60" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1, 2].map(i => (
          <Card key={i} className="glass">
            <CardContent className="p-5 space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-[120px] w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
