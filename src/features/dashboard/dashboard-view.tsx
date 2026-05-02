'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen, TrendingUp, Award, Clock, ChevronRight,
  ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, isRTL, type Locale } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';

interface StudentData {
  name: string;
  nameAr: string;
  gpa: number;
  totalCredits: number;
  earnedCredits: number;
  attendance: number;
}

interface Enrollment {
  course: {
    code: string;
    name: string;
    nameAr: string;
    credits: number;
    instructor: string;
    color: string;
  };
  grade: number | null;
  attendance: number;
  status: string;
}

export function DashboardView() {
  const { locale } = useAppStore();
  const rtl = isRTL(locale);
  const [student, setStudent] = useState<StudentData | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/student');
        const data = await res.json();
        setStudent(data.student);
        setEnrollments(data.enrollments || []);
      } catch {
        // Use fallback data
        setStudent({
          name: 'Turki albalushi', nameAr: 'تركي البلوشي',
          gpa: 3.42, totalCredits: 132, earnedCredits: 96, attendance: 87.5
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const gpaData = [
    { semester: locale === 'ar' ? 'فصل 1' : 'Sem 1', gpa: 3.1 },
    { semester: locale === 'ar' ? 'فصل 2' : 'Sem 2', gpa: 3.25 },
    { semester: locale === 'ar' ? 'فصل 3' : 'Sem 3', gpa: 3.35 },
    { semester: locale === 'ar' ? 'فصل 4' : 'Sem 4', gpa: 3.28 },
    { semester: locale === 'ar' ? 'فصل 5' : 'Sem 5', gpa: 3.42 },
  ];

  const courseGradeData = enrollments.map(e => ({
    name: e.course.code,
    grade: e.grade || 0,
    color: e.course.color,
    status: e.status,
  }));

  const creditPercentage = student ? Math.round((student.earnedCredits / student.totalCredits) * 100) : 0;

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-2xl lg:text-3xl font-bold text-foreground">
          {t(locale, 'dashboard.welcome')},{' '}
          <span className="bg-gradient-to-r from-indigo-light to-emerald-light bg-clip-text text-transparent">
            {rtl ? student?.nameAr : student?.name}
          </span>
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          {t(locale, 'dashboard.thisSemester')}
        </p>
      </motion.div>

      {/* KPI Cards - Bento Box */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* GPA Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <Card className="glass hover:glow-indigo transition-all duration-300 group overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {t(locale, 'dashboard.gpa')}
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-foreground">{student?.gpa.toFixed(2)}</span>
                    <span className="text-xs font-medium text-emerald flex items-center gap-0.5">
                      <ArrowUpRight className="w-3 h-3" /> +0.14
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">/ 4.00</p>
                </div>
                <div className="relative w-14 h-14">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="4" />
                    <circle
                      cx="28" cy="28" r="24" fill="none" stroke="#6366F1" strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${(student?.gpa || 0) / 4 * 150.8} 150.8`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <Award className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-indigo-light" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Attendance Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="glass hover:glow-emerald transition-all duration-300 group overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {t(locale, 'dashboard.attendance')}
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-foreground">{student?.attendance.toFixed(1)}%</span>
                    <span className="text-xs font-medium text-amber-500 flex items-center gap-0.5">
                      <ArrowDownRight className="w-3 h-3" /> -2.3%
                    </span>
                  </div>
                  <Progress
                    value={student?.attendance || 0}
                    className="mt-3 h-2 bg-muted"
                  />
                </div>
                <div className="relative w-14 h-14">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(16,185,129,0.15)" strokeWidth="4" />
                    <circle
                      cx="28" cy="28" r="24" fill="none"
                      stroke={student && student.attendance >= 85 ? '#10B981' : student && student.attendance >= 75 ? '#F59E0B' : '#EF4444'}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${(student?.attendance || 0) / 100 * 150.8} 150.8`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <Clock className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-emerald-light" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Credit Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <Card className="glass hover:glow-indigo transition-all duration-300 group overflow-hidden sm:col-span-2 lg:col-span-1">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {t(locale, 'dashboard.creditProgress')}
                  </p>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-foreground">{student?.earnedCredits}</span>
                    <span className="text-sm text-muted-foreground">
                      {t(locale, 'dashboard.of')} {student?.totalCredits}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {creditPercentage}% {t(locale, 'dashboard.credits')}
                  </p>
                </div>
                <div className="relative w-14 h-14">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="4" />
                    <circle
                      cx="28" cy="28" r="24" fill="none"
                      stroke={creditPercentage >= 70 ? '#6366F1' : creditPercentage >= 50 ? '#F59E0B' : '#EF4444'}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${creditPercentage / 100 * 150.8} 150.8`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <BookOpen className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-indigo-light" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* GPA Trend */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="glass">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">
                  {t(locale, 'dashboard.semesterGPA')}
                </h3>
                <TrendingUp className="w-4 h-4 text-emerald" />
              </div>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={gpaData}>
                    <defs>
                      <linearGradient id="gpaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="semester" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[2.5, 4]} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(15,23,42,0.9)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#F1F5F9'
                      }}
                    />
                    <Area type="monotone" dataKey="gpa" stroke="#6366F1" strokeWidth={2.5} fill="url(#gpaGradient)" dot={{ fill: '#6366F1', strokeWidth: 0, r: 4 }} activeDot={{ r: 6, fill: '#818CF8' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Course Performance */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <Card className="glass">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">
                  {t(locale, 'dashboard.coursePerformance')}
                </h3>
                <BookOpen className="w-4 h-4 text-indigo-light" />
              </div>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseGradeData} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(15,23,42,0.9)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#F1F5F9'
                      }}
                    />
                    <Bar dataKey="grade" radius={[6, 6, 0, 0]}>
                      {courseGradeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Current Courses */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <Card className="glass">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">
                {t(locale, 'dashboard.currentCourses')}
              </h3>
              <span className="text-xs text-muted-foreground bg-accent px-2 py-1 rounded-full">
                {enrollments.length} {t(locale, 'dashboard.activeCourses')}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {enrollments.map((enr, idx) => (
                <motion.div
                  key={enr.course.code}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * idx }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="group relative p-4 rounded-xl border border-glass-border bg-card/50 hover:bg-card/80 transition-all duration-200 cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: enr.course.color }}
                        />
                        <span className="text-xs font-semibold text-muted-foreground">
                          {enr.course.code}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-foreground mt-1 truncate">
                        {rtl ? enr.course.nameAr : enr.course.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {enr.course.credits} {t(locale, 'dashboard.credits')} &middot; {enr.course.instructor}
                      </p>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-muted-foreground flex-shrink-0 mt-1 ${rtl ? 'rotate-180' : ''}`} />
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">{enr.attendance}%</span>
                        <span
                          className={`font-medium ${
                            enr.status === 'active' ? 'text-emerald' :
                            enr.status === 'warning' ? 'text-amber-500' :
                            'text-destructive'
                          }`}
                        >
                          {enr.grade ? `${enr.grade}%` : 'N/A'}
                        </span>
                      </div>
                      <Progress
                        value={enr.attendance}
                        className={`h-1.5 ${
                          enr.status === 'active' ? '[&>div]:bg-emerald' :
                          enr.status === 'warning' ? '[&>div]:bg-amber-500' :
                          '[&>div]:bg-destructive'
                        }`}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="glass">
            <CardContent className="p-5 space-y-3">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-2 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1, 2].map(i => (
          <Card key={i} className="glass">
            <CardContent className="p-5 space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-[200px] w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
