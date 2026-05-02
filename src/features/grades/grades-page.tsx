'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap, Award, TrendingUp, ShieldCheck, BookOpen,
  ChevronDown, Download, Trophy, BarChart3,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts';
import { t, getDirection } from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { Skeleton } from '@/components/ui/skeleton';

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */
interface CourseGrade {
  code: string;
  name: string;
  nameAr: string;
  midterm: number;
  final: number;
  assignment: number;
  project: number;
  participation: number;
  total: number;
  letterGrade: string;
  gradePoints: number;
  credits: number;
}

interface SemesterData {
  id: string;
  label: string;
  labelAr: string;
  semesterGPA: number;
  cumulativeGPA: number;
  courses: CourseGrade[];
}

/* ═══════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════ */
function getGradeColor(letter: string): string {
  if (letter.startsWith('A')) return 'text-emerald-400';
  if (letter.startsWith('B')) return 'text-brand-blue-light';
  if (letter.startsWith('C')) return 'text-amber-400';
  return 'text-red-400';
}

function getGradeBg(letter: string): string {
  if (letter.startsWith('A')) return 'bg-emerald-500/15 border-emerald-500/20';
  if (letter.startsWith('B')) return 'bg-brand-blue/15 border-brand-blue/20';
  if (letter.startsWith('C')) return 'bg-amber-500/15 border-amber-500/20';
  return 'bg-red-500/15 border-red-500/20';
}

function getGradeBadgeColor(letter: string): string {
  if (letter.startsWith('A')) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
  if (letter.startsWith('B')) return 'bg-brand-blue/15 text-brand-blue-light border-brand-blue/20';
  if (letter.startsWith('C')) return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
  return 'bg-red-500/15 text-red-400 border-red-500/20';
}

function getGradeProgressColor(total: number): string {
  if (total >= 90) return '#10B981';
  if (total >= 80) return '#2563EB';
  if (total >= 70) return '#F59E0B';
  return '#EF4444';
}

function letterToPoints(letter: string): number {
  const map: Record<string, number> = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'F': 0.0,
  };
  return map[letter] ?? 0;
}

/* ═══════════════════════════════════════════
   Mock Data
   ═══════════════════════════════════════════ */
const semesters: SemesterData[] = [
  {
    id: 'spring-2025',
    label: 'Spring 2025',
    labelAr: 'ربيع 2025',
    semesterGPA: 3.52,
    cumulativeGPA: 3.42,
    courses: [
      {
        code: 'CS340', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات',
        midterm: 36, final: 42, assignment: 18, project: 17, participation: 9,
        total: 88, letterGrade: 'B+', gradePoints: 3.3, credits: 3,
      },
      {
        code: 'CS210', name: 'Data Structures', nameAr: 'هياكل البيانات',
        midterm: 34, final: 38, assignment: 16, project: 19, participation: 8,
        total: 82, letterGrade: 'B', gradePoints: 3.0, credits: 4,
      },
      {
        code: 'MATH301', name: 'Linear Algebra', nameAr: 'الجبر الخطي',
        midterm: 28, final: 32, assignment: 14, project: 16, participation: 7,
        total: 72, letterGrade: 'C+', gradePoints: 2.3, credits: 3,
      },
      {
        code: 'SE301', name: 'Software Engineering', nameAr: 'هندسة البرمجيات',
        midterm: 32, final: 36, assignment: 15, project: 20, participation: 8,
        total: 78, letterGrade: 'B-', gradePoints: 2.7, credits: 3,
      },
      {
        code: 'ENG201', name: 'Technical Writing', nameAr: 'الكتابة التقنية',
        midterm: 38, final: 46, assignment: 19, project: 18, participation: 10,
        total: 91, letterGrade: 'A-', gradePoints: 3.7, credits: 2,
      },
      {
        code: 'IS301', name: 'Information Systems', nameAr: 'أنظمة المعلومات',
        midterm: 35, final: 40, assignment: 17, project: 19, participation: 9,
        total: 85, letterGrade: 'B+', gradePoints: 3.3, credits: 3,
      },
    ],
  },
  {
    id: 'fall-2024',
    label: 'Fall 2024',
    labelAr: 'خريف 2024',
    semesterGPA: 3.42,
    cumulativeGPA: 3.38,
    courses: [
      {
        code: 'CS330', name: 'Computer Networks', nameAr: 'شبكات الحاسوب',
        midterm: 35, final: 40, assignment: 17, project: 18, participation: 9,
        total: 85, letterGrade: 'B+', gradePoints: 3.3, credits: 3,
      },
      {
        code: 'CS250', name: 'Operating Systems', nameAr: 'أنظمة التشغيل',
        midterm: 30, final: 34, assignment: 15, project: 16, participation: 8,
        total: 76, letterGrade: 'B-', gradePoints: 2.7, credits: 3,
      },
      {
        code: 'MATH250', name: 'Discrete Mathematics', nameAr: 'الرياضيات المتقطعة',
        midterm: 38, final: 44, assignment: 18, project: 19, participation: 9,
        total: 92, letterGrade: 'A-', gradePoints: 3.7, credits: 3,
      },
      {
        code: 'SE200', name: 'OOP Fundamentals', nameAr: 'أساسيات البرمجة الكائنية',
        midterm: 34, final: 38, assignment: 16, project: 20, participation: 10,
        total: 84, letterGrade: 'B', gradePoints: 3.0, credits: 4,
      },
      {
        code: 'ENG102', name: 'Academic English II', nameAr: 'الإنجليزية الأكاديمية II',
        midterm: 36, final: 42, assignment: 19, project: 17, participation: 9,
        total: 87, letterGrade: 'B+', gradePoints: 3.3, credits: 2,
      },
    ],
  },
  {
    id: 'spring-2024',
    label: 'Spring 2024',
    labelAr: 'ربيع 2024',
    semesterGPA: 3.18,
    cumulativeGPA: 3.25,
    courses: [
      {
        code: 'CS200', name: 'Programming II', nameAr: 'البرمجة II',
        midterm: 33, final: 36, assignment: 17, project: 18, participation: 8,
        total: 80, letterGrade: 'B-', gradePoints: 2.7, credits: 4,
      },
      {
        code: 'MATH201', name: 'Calculus II', nameAr: 'التفاضل والتكامل II',
        midterm: 26, final: 30, assignment: 13, project: 15, participation: 7,
        total: 68, letterGrade: 'C+', gradePoints: 2.3, credits: 3,
      },
      {
        code: 'CS220', name: 'Web Development', nameAr: 'تطوير الويب',
        midterm: 37, final: 43, assignment: 18, project: 20, participation: 10,
        total: 94, letterGrade: 'A', gradePoints: 4.0, credits: 3,
      },
      {
        code: 'SE101', name: 'Intro to Software Eng.', nameAr: 'مقدمة هندسة البرمجيات',
        midterm: 30, final: 35, assignment: 15, project: 17, participation: 8,
        total: 76, letterGrade: 'B-', gradePoints: 2.7, credits: 3,
      },
    ],
  },
  {
    id: 'fall-2023',
    label: 'Fall 2023',
    labelAr: 'خريف 2023',
    semesterGPA: 3.25,
    cumulativeGPA: 3.25,
    courses: [
      {
        code: 'CS101', name: 'Programming I', nameAr: 'البرمجة I',
        midterm: 35, final: 40, assignment: 17, project: 18, participation: 9,
        total: 85, letterGrade: 'B+', gradePoints: 3.3, credits: 4,
      },
      {
        code: 'MATH101', name: 'Calculus I', nameAr: 'التفاضل والتكامل I',
        midterm: 32, final: 36, assignment: 16, project: 15, participation: 8,
        total: 78, letterGrade: 'B-', gradePoints: 2.7, credits: 3,
      },
      {
        code: 'ENG101', name: 'Academic English I', nameAr: 'الإنجليزية الأكاديمية I',
        midterm: 37, final: 42, assignment: 18, project: 19, participation: 10,
        total: 90, letterGrade: 'A-', gradePoints: 3.7, credits: 2,
      },
      {
        code: 'IT100', name: 'IT Fundamentals', nameAr: 'أساسيات تقنية المعلومات',
        midterm: 36, final: 44, assignment: 19, project: 20, participation: 9,
        total: 93, letterGrade: 'A', gradePoints: 4.0, credits: 3,
      },
    ],
  },
];

/* GPA trend data for AreaChart */
const gpaTrendData = semesters
  .slice()
  .reverse()
  .map((s) => ({
    semester: s.label,
    cumulative: s.cumulativeGPA,
    semesterGPA: s.semesterGPA,
  }));

/* Cumulative vs Semester comparison for BarChart */
const gpaComparisonData = semesters
  .slice()
  .reverse()
  .map((s) => ({
    semester: s.label,
    cumulative: s.cumulativeGPA,
    semester: s.semesterGPA,
  }));

/* ═══════════════════════════════════════════
   SVG Progress Ring
   ═══════════════════════════════════════════ */
function ProgressRing({
  value,
  max,
  size = 80,
  strokeWidth = 6,
  color = '#2563EB',
}: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / max) * circumference;
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-border/30"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={circumference - progress}
        strokeLinecap="round"
        className="transition-all duration-1000"
      />
    </svg>
  );
}

/* ═══════════════════════════════════════════
   Dark Tooltip
   ═══════════════════════════════════════════ */
function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; color?: string; name?: string }>;
  label?: string;
}) {
  if (!active || !payload) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-sm shadow-lg">
      <p className="text-muted-foreground text-xs mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold text-foreground" style={{ color: p.color }}>
          {p.name === 'cumulative' ? (typeof t === 'function' ? '' : '') : ''}{' '}
          {p.value?.toFixed(2)}
        </p>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Course Grade Card (mobile-friendly)
   ═══════════════════════════════════════════ */
function CourseGradeCard({
  course,
  index,
  rtl,
}: {
  course: CourseGrade;
  index: number;
  rtl: boolean;
}) {
  const progressColor = getGradeProgressColor(course.total);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ scale: 1.01 }}
    >
      <Card className={`glass rounded-2xl border ${getGradeBg(course.letterGrade)} overflow-hidden`}>
        {/* Header stripe */}
        <div
          className="h-1 w-full"
          style={{
            background: `linear-gradient(90deg, ${progressColor}, ${progressColor}88)`,
          }}
        />
        <CardContent className="p-4 sm:p-5">
          {/* Top row: course info + letter grade */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold"
                style={{
                  background: `${progressColor}18`,
                  color: progressColor,
                  border: `1px solid ${progressColor}30`,
                }}
              >
                {course.code.slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">
                  {rtl ? course.nameAr : course.name}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {course.code} · {course.credits} {t(rtl ? 'ar' : 'en', 'dashboard.credits')}
                </p>
              </div>
            </div>
            <div className="text-center">
              <span
                className={`text-2xl font-bold ${getGradeColor(course.letterGrade)}`}
              >
                {course.letterGrade}
              </span>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {course.gradePoints.toFixed(1)}
              </p>
            </div>
          </div>

          {/* Total progress */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-muted-foreground">{t(rtl ? 'ar' : 'en', 'grades.total')}</span>
              <span className="text-sm font-bold" style={{ color: progressColor }}>
                {course.total}%
              </span>
            </div>
            <div className="relative h-2 bg-accent/40 rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 start-0 rounded-full"
                style={{ background: progressColor }}
                initial={{ width: 0 }}
                animate={{ width: `${course.total}%` }}
                transition={{ duration: 1, delay: index * 0.06 + 0.3, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Component scores */}
          <div className="grid grid-cols-5 gap-2">
            {[
              { key: 'midterm', val: course.midterm, max: 40 },
              { key: 'final', val: course.final, max: 50 },
              { key: 'assignment', val: course.assignment, max: 20 },
              { key: 'project', val: course.project, max: 20 },
              { key: 'participation', val: course.participation, max: 10 },
            ].map((comp) => {
              const pct = Math.round((comp.val / comp.max) * 100);
              return (
                <div key={comp.key} className="text-center">
                  <p className="text-[10px] text-muted-foreground mb-1 truncate">
                    {t(rtl ? 'ar' : 'en', `grades.${comp.key}`)}
                  </p>
                  <p className="text-xs font-semibold">{comp.val}/{comp.max}</p>
                  <p className={`text-[10px] font-medium ${pct >= 80 ? 'text-emerald-400' : pct >= 65 ? 'text-amber-400' : 'text-red-400'}`}>
                    {pct}%
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════
   Grades Table (desktop)
   ═══════════════════════════════════════════ */
function GradesTable({
  courses,
  rtl,
  delay = 0,
}: {
  courses: CourseGrade[];
  rtl: boolean;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="hidden md:block"
    >
      <Card className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                {[
                  'grades.course',
                  'grades.midterm',
                  'grades.final',
                  'grades.assignment',
                  'grades.project',
                  'grades.participation',
                  'grades.total',
                  'grades.letterGrade',
                ].map((key, i) => (
                  <th
                    key={key}
                    className={`px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap ${
                      i === 0 ? 'text-start' : 'text-center'
                    }`}
                  >
                    {t(rtl ? 'ar' : 'en', key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {courses.map((course, i) => {
                const progressColor = getGradeProgressColor(course.total);
                return (
                  <motion.tr
                    key={course.code}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: delay + i * 0.06 }}
                    className="border-b border-border/30 hover:bg-accent/20 transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-1.5 h-9 rounded-full shrink-0"
                          style={{ backgroundColor: progressColor }}
                        />
                        <div>
                          <p className="font-medium text-sm whitespace-nowrap">
                            {rtl ? course.nameAr : course.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground">{course.code}</p>
                        </div>
                      </div>
                    </td>
                    {[
                      { val: course.midterm, max: 40 },
                      { val: course.final, max: 50 },
                      { val: course.assignment, max: 20 },
                      { val: course.project, max: 20 },
                      { val: course.participation, max: 10 },
                    ].map((comp, ci) => {
                      const pct = Math.round((comp.val / comp.max) * 100);
                      return (
                        <td key={ci} className="px-4 py-3.5 text-center">
                          <span className="text-sm">{comp.val}</span>
                          <span className="text-xs text-muted-foreground">/{comp.max}</span>
                          <p
                            className={`text-[10px] mt-0.5 ${
                              pct >= 80 ? 'text-emerald-400' : pct >= 65 ? 'text-amber-400' : 'text-red-400'
                            }`}
                          >
                            {pct}%
                          </p>
                        </td>
                      );
                    })}
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-sm font-bold" style={{ color: progressColor }}>
                          {course.total}%
                        </span>
                        <div className="w-12 h-1 rounded-full bg-accent/40 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${course.total}%`,
                              background: progressColor,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <Badge
                        variant="outline"
                        className={`text-xs font-bold px-2.5 py-0.5 ${getGradeBadgeColor(course.letterGrade)}`}
                      >
                        {course.letterGrade}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {course.gradePoints.toFixed(1)}
                      </p>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════
   Loading Skeleton
   ═══════════════════════════════════════════ */
function GradesSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Skeleton className="h-8 w-56 mb-2" />
        <Skeleton className="h-4 w-80" />
      </div>
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      {/* Tabs + Table */}
      <Skeleton className="h-10 w-80 rounded-xl" />
      <Skeleton className="h-[400px] rounded-2xl" />
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Grades Page
   ═══════════════════════════════════════════ */
export function GradesPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [activeSemester, setActiveSemester] = useState('spring-2025');
  const rtl = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <GradesSkeleton />;

  const currentSemester = semesters.find((s) => s.id === activeSemester) ?? semesters[0];
  const totalCredits = 96;
  const requiredCredits = 132;
  const creditPct = Math.round((totalCredits / requiredCredits) * 100);

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* ──── Header ──── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <GraduationCap className="h-7 w-7 text-brand-blue-light" />
            {t(locale, 'grades.title')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{t(locale, 'grades.subtitle')}</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass text-sm text-muted-foreground hover:text-foreground hover:bg-accent/40 transition-colors min-h-[44px] w-fit">
          <Download className="h-4 w-4" />
          {t(locale, 'grades.exportTranscript')}
        </button>
      </motion.div>

      {/* ──── Summary Cards ──── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* GPA Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass rounded-2xl p-4 sm:p-5 glow-blue h-full">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-brand-blue-light" />
                  {t(locale, 'dashboard.gpa')}
                </p>
                <p className="text-3xl font-bold text-gradient-blue">3.42</p>
                <Badge variant="secondary" className="mt-1.5 bg-emerald-500/15 text-emerald-400 text-[10px]">
                  +0.10
                </Badge>
              </div>
              <div className="relative">
                <ProgressRing value={3.42} max={4.0} color="#2563EB" size={64} strokeWidth={5} />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-brand-blue-light">
                  85.5%
                </span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Credits Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="glass rounded-2xl p-4 sm:p-5 h-full">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-brand-purple-light" />
                  {t(locale, 'dashboard.creditProgress')}
                </p>
                <p className="text-3xl font-bold">
                  {totalCredits}
                  <span className="text-base text-muted-foreground font-normal">/{requiredCredits}</span>
                </p>
                <p className="text-[10px] text-muted-foreground mt-1.5">{creditPct}%</p>
              </div>
              <div className="relative">
                <ProgressRing value={totalCredits} max={requiredCredits} color="#7C3AED" size={64} strokeWidth={5} />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-brand-purple-light">
                  73%
                </span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Class Rank Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass rounded-2xl p-4 sm:p-5 h-full">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  {t(locale, 'grades.rank')}
                </p>
                <p className="text-3xl font-bold">
                  #12<span className="text-base text-muted-foreground font-normal">/85</span>
                </p>
                <Badge variant="secondary" className="mt-1.5 bg-amber-500/15 text-amber-400 text-[10px]">
                  Top 14%
                </Badge>
              </div>
              <div className="relative">
                <ProgressRing value={12} max={85} color="#F59E0B" size={64} strokeWidth={5} />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-amber-400">
                  86th
                </span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Academic Standing Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="glass rounded-2xl p-4 sm:p-5 glow-cyan border-cyan-500/20 h-full">
            <div>
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                {t(locale, 'grades.academicStanding')}
              </p>
              <p className="text-lg font-bold text-emerald-400">{t(locale, 'grades.goodStanding')}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 h-2 rounded-full bg-emerald-500/20 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-emerald-400"
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1.2, delay: 0.5 }}
                  />
                </div>
                <Award className="h-4 w-4 text-emerald-400 shrink-0" />
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                {t(locale, 'grades.deansList')}: Eligible
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ──── Semester Tabs + Grades ──── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Tabs value={activeSemester} onValueChange={setActiveSemester} className="w-full">
          <TabsList className="glass rounded-xl p-1 h-auto w-full sm:w-auto flex flex-wrap">
            {semesters.map((sem, i) => (
              <TabsTrigger
                key={sem.id}
                value={sem.id}
                className="text-xs sm:text-sm rounded-lg px-3 py-2 data-[state=active]:bg-brand-blue data-[state=active]:text-white min-h-[40px]"
              >
                {rtl ? sem.labelAr : sem.label}
                {i === 0 && (
                  <Badge className="ms-1.5 h-4 px-1.5 text-[9px] bg-cyan-500/20 text-cyan-400 border-0">
                    {t(locale, 'grades.currentSemester')}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {semesters.map((sem) => (
            <TabsContent key={sem.id} value={sem.id} className="mt-5 space-y-5">
              {/* Semester GPA summary */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3 px-4 py-2.5 glass rounded-xl">
                  <span className="text-xs text-muted-foreground">{t(locale, 'dashboard.semesterGPA')}:</span>
                  <span className="text-lg font-bold text-brand-blue-light">{sem.semesterGPA.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-3 px-4 py-2.5 glass rounded-xl">
                  <span className="text-xs text-muted-foreground">{t(locale, 'grades.cumulative')}:</span>
                  <span className="text-lg font-bold text-brand-purple-light">{sem.cumulativeGPA.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-3 px-4 py-2.5 glass rounded-xl">
                  <span className="text-xs text-muted-foreground">{t(locale, 'app.total')} {t(locale, 'dashboard.credits')}:</span>
                  <span className="text-lg font-bold">{sem.courses.reduce((a, c) => a + c.credits, 0)}</span>
                </div>
              </div>

              {/* Desktop Table */}
              <GradesTable courses={sem.courses} rtl={rtl} delay={0.35} />

              {/* Mobile Cards */}
              <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sem.courses.map((course, i) => (
                  <CourseGradeCard key={course.code} course={course} index={i} rtl={rtl} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </motion.div>

      {/* ──── Charts Row ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* GPA Trend AreaChart */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'analytics.gpaTrend')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={gpaTrendData}>
                    <defs>
                      <linearGradient id="gpaCumGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gpaSemGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis
                      dataKey="semester"
                      tick={{ fontSize: 11, fill: '#94A3B8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[2.5, 4.0]}
                      tick={{ fontSize: 11, fill: '#94A3B8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="cumulative"
                      stroke="#7C3AED"
                      fill="url(#gpaCumGrad)"
                      strokeWidth={2.5}
                      name="cumulative"
                    />
                    <Area
                      type="monotone"
                      dataKey="semesterGPA"
                      stroke="#2563EB"
                      fill="url(#gpaSemGrad)"
                      strokeWidth={2}
                      strokeDasharray="6 3"
                      name="semester"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              {/* Legend */}
              <div className="flex items-center justify-center gap-6 mt-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 rounded-full bg-brand-purple" />
                  <span className="text-xs text-muted-foreground">{t(locale, 'grades.cumulative')} GPA</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 rounded-full bg-brand-blue opacity-70" style={{ borderTop: '2px dashed #2563EB', height: 0 }} />
                  <span className="text-xs text-muted-foreground">{t(locale, 'dashboard.semester')} GPA</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Cumulative vs Semester GPA BarChart */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-brand-cyan" />
                {t(locale, 'analytics.semesterComparison')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gpaComparisonData} barGap={4} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis
                      dataKey="semester"
                      tick={{ fontSize: 11, fill: '#94A3B8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 4.0]}
                      tick={{ fontSize: 11, fill: '#94A3B8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="cumulative" radius={[6, 6, 0, 0]} name="cumulative">
                      {gpaComparisonData.map((_, i) => (
                        <Cell key={`cum-${i}`} fill="#7C3AED" opacity={0.85} />
                      ))}
                    </Bar>
                    <Bar dataKey="semester" radius={[6, 6, 0, 0]} name="semester">
                      {gpaComparisonData.map((entry, i) => (
                        <Cell
                          key={`sem-${i}`}
                          fill={entry.semester >= entry.cumulative ? '#10B981' : '#2563EB'}
                          opacity={0.85}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {/* Legend */}
              <div className="flex items-center justify-center gap-6 mt-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-brand-purple/85" />
                  <span className="text-xs text-muted-foreground">{t(locale, 'grades.cumulative')} GPA</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-emerald-500/85" />
                  <span className="text-xs text-muted-foreground">{t(locale, 'dashboard.semester')} GPA</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ──── Grade Distribution Summary ──── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="glass rounded-2xl p-5">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base font-semibold">{t(locale, 'analytics.gradeDistribution')}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'A', count: currentSemester.courses.filter(c => c.letterGrade.startsWith('A')).length, color: '#10B981' },
                { label: 'B', count: currentSemester.courses.filter(c => c.letterGrade.startsWith('B')).length, color: '#2563EB' },
                { label: 'C', count: currentSemester.courses.filter(c => c.letterGrade.startsWith('C')).length, color: '#F59E0B' },
                { label: 'D/F', count: currentSemester.courses.filter(c => c.letterGrade.startsWith('D') || c.letterGrade === 'F').length, color: '#EF4444' },
              ].map((grade) => {
                const maxCourses = Math.max(currentSemester.courses.length, 1);
                return (
                  <div
                    key={grade.label}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl bg-accent/20"
                  >
                    <span
                      className="text-2xl font-bold"
                      style={{ color: grade.color }}
                    >
                      {grade.label}
                    </span>
                    <div className="w-full h-2 rounded-full bg-border/30 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: grade.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${(grade.count / maxCourses) * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.7 }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {grade.count} {t(locale, 'analytics.courseAnalysis').split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
