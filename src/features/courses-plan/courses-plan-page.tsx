'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, BookOpen, CheckCircle2, Clock, AlertCircle,
  Sparkles, Calculator, TrendingUp, Calendar, ChevronDown,
  GitBranch, Map, Lightbulb, Plus, User, FileText, ExternalLink,
  Lock, Circle, ArrowDown, Zap,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

/* ════════════════════════════════════════════════════════════════
   DATA
   ════════════════════════════════════════════════════════════════ */

type CourseStatus = 'completed' | 'in-progress' | 'remaining' | 'suggested';
type PrereqStatus = 'met' | 'current' | 'locked' | 'blocking';
type Difficulty = 'Easy' | 'Medium' | 'Hard';

interface Course {
  code: string;
  name: string;
  nameAr: string;
  credits: number;
  status: CourseStatus;
  prereqs: string[];
  prereqStatus: PrereqStatus;
  description: { en: string; ar: string };
  instructor: string;
  schedule: string;
  difficulty?: Difficulty;
}

const coreCourses: Course[] = [
  { code: 'CS101', name: 'Introduction to CS', nameAr: 'مقدمة في علوم الحاسوب', credits: 3, status: 'completed', prereqs: [], prereqStatus: 'met', description: { en: 'Fundamentals of computer science, programming concepts, and problem-solving.', ar: 'أساسيات علوم الحاسوب ومفاهيم البرمجة وحل المشكلات.' }, instructor: 'Dr. Al-Balushi', schedule: 'Sun/Tue 10:00-11:30' },
  { code: 'CS201', name: 'Data Structures', nameAr: 'هياكل البيانات', credits: 4, status: 'completed', prereqs: ['CS101'], prereqStatus: 'met', description: { en: 'Arrays, linked lists, trees, graphs, sorting, and searching algorithms.', ar: 'المصفوفات والقوائم المترابطة والأشجار والرسوم البيانية وخوارزميات الفرز والبحث.' }, instructor: 'Dr. Al-Kindi', schedule: 'Mon/Wed 09:00-10:30' },
  { code: 'MATH201', name: 'Discrete Mathematics', nameAr: 'الرياضيات المتقطعة', credits: 3, status: 'completed', prereqs: [], prereqStatus: 'met', description: { en: 'Logic, set theory, combinatorics, graph theory, and proof techniques.', ar: 'المنطق ونظرية المجموعات والتوافيق ونظرية الرسوم وتقنيات الإثبات.' }, instructor: 'Dr. Al-Rawahi', schedule: 'Sun/Tue 14:00-15:30' },
  { code: 'CS301', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات', credits: 3, status: 'completed', prereqs: ['CS201'], prereqStatus: 'met', description: { en: 'Relational databases, SQL, normalization, and database design.', ar: 'قواعد البيانات العلائقية وSQL والتسوية وتصميم قواعد البيانات.' }, instructor: 'Dr. Al-Habsi', schedule: 'Mon/Wed 11:00-12:30' },
  { code: 'CS340', name: 'Operating Systems', nameAr: 'أنظمة التشغيل', credits: 3, status: 'in-progress', prereqs: ['CS201', 'MATH201'], prereqStatus: 'met', description: { en: 'Process management, memory management, file systems, and concurrency.', ar: 'إدارة العمليات وإدارة الذاكرة وأنظمة الملفات والتزامن.' }, instructor: 'Dr. Al-Siyabi', schedule: 'Tue/Thu 10:00-11:30' },
  { code: 'SE301', name: 'Software Engineering', nameAr: 'هندسة البرمجيات', credits: 3, status: 'in-progress', prereqs: ['CS201', 'MATH201'], prereqStatus: 'met', description: { en: 'Software development methodologies, requirements, design, testing, and project management.', ar: 'منهجيات تطوير البرمجيات والمتطلبات والتصميم والاختبار وإدارة المشاريع.' }, instructor: 'Dr. Al-Balushi', schedule: 'Sun/Wed 13:00-14:30' },
  { code: 'CS401', name: 'Computer Networks', nameAr: 'شبكات الحاسوب', credits: 3, status: 'remaining', prereqs: ['CS340'], prereqStatus: 'current', description: { en: 'Network architectures, protocols, TCP/IP, routing, and security.', ar: 'معماريات الشبكات والبروتوكولات وTCP/IP والتوجيه والأمان.' }, instructor: 'Dr. Al-Kindi', schedule: 'Mon/Wed 10:00-11:30' },
  { code: 'CS490', name: 'Capstone Project', nameAr: 'مشروع التخرج', credits: 4, status: 'remaining', prereqs: ['SE301', 'CS301'], prereqStatus: 'current', description: { en: 'A comprehensive team-based project applying all learned concepts.', ar: 'مشروع جماعي شامل يطبق جميع المفاهيم المكتسبة.' }, instructor: 'Dr. Al-Habsi', schedule: 'Thu 14:00-17:00' },
];

const electiveCourses: Course[] = [
  { code: 'CS350', name: 'Artificial Intelligence', nameAr: 'الذكاء الاصطناعي', credits: 3, status: 'completed', prereqs: ['CS201', 'MATH201'], prereqStatus: 'met', description: { en: 'Search algorithms, knowledge representation, machine learning basics.', ar: 'خوارزميات البحث وتمثيل المعرفة وأساسيات التعلم الآلي.' }, instructor: 'Dr. Al-Kindi', schedule: 'Tue/Thu 13:00-14:30' },
  { code: 'CS360', name: 'Web Development', nameAr: 'تطوير الويب', credits: 3, status: 'in-progress', prereqs: ['CS101'], prereqStatus: 'met', description: { en: 'Full-stack web development with modern frameworks and best practices.', ar: 'تطوير ويب شامل باستخدام أطر عمل حديثة وأفضل الممارسات.' }, instructor: 'Ms. Smith', schedule: 'Sun/Tue 16:00-17:30' },
  { code: 'IS310', name: 'Information Security', nameAr: 'أمن المعلومات', credits: 3, status: 'remaining', prereqs: ['CS301'], prereqStatus: 'met', description: { en: 'Cryptography, network security, application security, and ethical hacking.', ar: 'التشفير وأمن الشبكات وأمن التطبيقات والاختراق الأخلاقي.' }, instructor: 'Dr. Al-Siyabi', schedule: 'Mon/Wed 14:00-15:30' },
  { code: 'CS410', name: 'Cloud Computing', nameAr: 'الحوسبة السحابية', credits: 3, status: 'remaining', prereqs: ['CS401'], prereqStatus: 'locked', description: { en: 'Cloud architectures, virtualization, containerization, and DevOps.', ar: 'معماريات السحابة والافتراضية والتعبئة وDevOps.' }, instructor: 'Dr. Al-Balushi', schedule: 'Tue/Thu 09:00-10:30' },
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

/* Prerequisite tree chains */
interface PrereqNode {
  code: string;
  name: string;
  nameAr: string;
  status: PrereqStatus;
  children: PrereqNode[];
}

const prereqTree: PrereqNode[] = [
  {
    code: 'CS201', name: 'Data Structures', nameAr: 'هياكل البيانات', status: 'met',
    children: [
      {
        code: 'CS340', name: 'Operating Systems', nameAr: 'أنظمة التشغيل', status: 'current',
        children: [
          { code: 'CS401', name: 'Computer Networks', nameAr: 'شبكات الحاسوب', status: 'locked', children: [] },
        ],
      },
      {
        code: 'CS301', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات', status: 'met',
        children: [
          { code: 'CS450', name: 'Advanced DB', nameAr: 'قواعد بيانات متقدمة', status: 'locked', children: [] },
        ],
      },
    ],
  },
  {
    code: 'MATH201', name: 'Calculus II', nameAr: 'التفاضل والتكامل ٢', status: 'met',
    children: [
      { code: 'MATH301', name: 'Linear Algebra', nameAr: 'الجبر الخطي', status: 'locked', children: [] },
    ],
  },
  {
    code: 'CS201', name: 'Data Structures', nameAr: 'هياكل البيانات', status: 'met',
    children: [
      {
        code: 'CS350', name: 'Algorithms', nameAr: 'الخوارزميات', status: 'met',
        children: [
          { code: 'CS401', name: 'Computer Networks', nameAr: 'شبكات الحاسوب', status: 'locked', children: [] },
        ],
      },
    ],
  },
  {
    code: 'SE301', name: 'Software Engineering', nameAr: 'هندسة البرمجيات', status: 'current',
    children: [],
  },
];

/* Semester roadmap data */
interface SemesterPlan {
  name: string;
  nameAr: string;
  season: string;
  year: string;
  status: 'completed' | 'in-progress' | 'planned';
  courses: { code: string; name: string; nameAr: string; credits: number }[];
  gpa?: number;
}

const semesterRoadmap: SemesterPlan[] = [
  {
    name: 'Fall 2024', nameAr: 'خريف ٢٠٢٤', season: 'fall', year: '2024', status: 'completed',
    courses: [
      { code: 'CS101', name: 'Intro to CS', nameAr: 'مقدمة في الحاسوب', credits: 3 },
      { code: 'MATH201', name: 'Discrete Math', nameAr: 'رياضيات متقطعة', credits: 3 },
      { code: 'ENG101', name: 'Technical Writing', nameAr: 'الكتابة التقنية', credits: 3 },
      { code: 'CS110', name: 'Programming Lab', nameAr: 'معمل البرمجة', credits: 1 },
    ],
    gpa: 3.65,
  },
  {
    name: 'Spring 2025', nameAr: 'ربيع ٢٠٢٥', season: 'spring', year: '2025', status: 'completed',
    courses: [
      { code: 'CS201', name: 'Data Structures', nameAr: 'هياكل البيانات', credits: 4 },
      { code: 'CS350', name: 'AI', nameAr: 'الذكاء الاصطناعي', credits: 3 },
      { code: 'CS301', name: 'Database Systems', nameAr: 'قواعد البيانات', credits: 3 },
      { code: 'STAT201', name: 'Statistics', nameAr: 'الإحصاء', credits: 3 },
    ],
    gpa: 3.52,
  },
  {
    name: 'Fall 2025', nameAr: 'خريف ٢٠٢٥', season: 'fall', year: '2025', status: 'in-progress',
    courses: [
      { code: 'CS340', name: 'Operating Systems', nameAr: 'أنظمة التشغيل', credits: 3 },
      { code: 'SE301', name: 'Software Eng.', nameAr: 'هندسة البرمجيات', credits: 3 },
      { code: 'CS360', name: 'Web Dev', nameAr: 'تطوير الويب', credits: 3 },
      { code: 'ETH301', name: 'Computer Ethics', nameAr: 'أخلاقيات الحاسوب', credits: 3 },
    ],
  },
  {
    name: 'Spring 2026', nameAr: 'ربيع ٢٠٢٦', season: 'spring', year: '2026', status: 'planned',
    courses: [
      { code: 'CS401', name: 'Computer Networks', nameAr: 'شبكات الحاسوب', credits: 3 },
      { code: 'IS310', name: 'Info Security', nameAr: 'أمن المعلومات', credits: 3 },
      { code: 'CS370', name: 'Machine Learning', nameAr: 'التعلم الآلي', credits: 3 },
      { code: 'CS490', name: 'Capstone', nameAr: 'مشروع التخرج', credits: 4 },
    ],
  },
];

/* Recommended courses data */
interface RecommendedCourse {
  code: string;
  name: string;
  nameAr: string;
  credits: number;
  reason: { en: string; ar: string };
  prereqMet: boolean;
  difficulty: Difficulty;
  weeklyHours: number;
  matchScore: number;
}

const recommendedCourses: RecommendedCourse[] = [
  { code: 'CS401', name: 'Computer Networks', nameAr: 'شبكات الحاسوب', credits: 3, reason: { en: 'Aligns with your interest in AI & distributed systems', ar: 'يتوافق مع اهتمامك بالذكاء الاصطناعي والأنظمة الموزعة' }, prereqMet: false, difficulty: 'Medium', weeklyHours: 8, matchScore: 94 },
  { code: 'IS310', name: 'Information Security', nameAr: 'أمن المعلومات', credits: 3, reason: { en: 'Required for your Cybersecurity specialization', ar: 'مطلوب لتخصصك في أمن المعلومات' }, prereqMet: true, difficulty: 'Hard', weeklyHours: 10, matchScore: 88 },
  { code: 'CS370', name: 'Machine Learning', nameAr: 'التعلم الآلي', credits: 3, reason: { en: 'Strong match with your AI career goals', ar: 'تطابق قوي مع أهدافك المهنية في الذكاء الاصطناعي' }, prereqMet: true, difficulty: 'Hard', weeklyHours: 12, matchScore: 96 },
  { code: 'CS410', name: 'Cloud Computing', nameAr: 'الحوسبة السحابية', credits: 3, reason: { en: 'High demand skill for your career track', ar: 'مهارة مطلوبة بشدة لمسارك المهني' }, prereqMet: false, difficulty: 'Medium', weeklyHours: 7, matchScore: 82 },
];

const gradeOptions = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F'];

function gpaFromLetter(grade: string): number {
  const map: Record<string, number> = { 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'F': 0 };
  return map[grade] ?? 0;
}

/* ════════════════════════════════════════════════════════════════
   CIRCULAR PROGRESS
   ════════════════════════════════════════════════════════════════ */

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

/* ════════════════════════════════════════════════════════════════
   STATUS BADGE
   ════════════════════════════════════════════════════════════════ */

function StatusBadge({ status, locale }: { status: string; locale: 'en' | 'ar' }) {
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

/* ════════════════════════════════════════════════════════════════
   PREREQUISITE BADGE
   ════════════════════════════════════════════════════════════════ */

function PrereqBadge({ status, locale }: { status: PrereqStatus; locale: 'en' | 'ar' }) {
  const rtl = locale === 'ar';
  const configs: Record<PrereqStatus, { label: string; color: string; icon: typeof CheckCircle2 }> = {
    'met': { label: t(locale, 'coursesPlan.prereqMet'), color: 'text-emerald-400', icon: CheckCircle2 },
    'current': { label: t(locale, 'coursesPlan.prereqCurrent'), color: 'text-brand-blue-light', icon: Clock },
    'locked': { label: t(locale, 'coursesPlan.prereqLocked'), color: 'text-muted-foreground', icon: Lock },
    'blocking': { label: t(locale, 'coursesPlan.prereqBlocking'), color: 'text-amber-400', icon: AlertCircle },
  };
  const cfg = configs[status];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-medium ${cfg.color}`}>
      <Icon className="h-3 w-3" />
      {cfg.label}
    </span>
  );
}

/* ════════════════════════════════════════════════════════════════
   ENHANCED COURSE ROW (with expand + prereq indicator)
   ════════════════════════════════════════════════════════════════ */

function CourseRow({ course, locale, index }: { course: Course; locale: 'en' | 'ar'; index: number }) {
  const rtl = locale === 'ar';
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="w-full">
        <motion.div
          initial={{ opacity: 0, x: rtl ? 12 : -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.04 }}
          className="flex items-center justify-between p-3 rounded-xl bg-accent/20 hover:bg-accent/40 transition-colors cursor-pointer"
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
              <div className="flex items-center gap-3 mt-0.5">
                <p className="text-xs text-muted-foreground">{course.credits} {t(locale, 'coursesPlan.credits')}</p>
                <PrereqBadge status={course.prereqStatus} locale={locale} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={course.status} locale={locale} />
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </div>
        </motion.div>
      </CollapsibleTrigger>
      <AnimatePresence>
        {open && (
          <CollapsibleContent forceMount>
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="ms-6 mt-1 p-4 rounded-xl bg-accent/10 border border-border/20 space-y-3">
                {/* Description */}
                <div>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">{t(locale, 'coursesPlan.courseDescription')}</p>
                  <p className="text-xs text-foreground/80">{rtl ? course.description.ar : course.description.en}</p>
                </div>
                {/* Info grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    <div>
                      <p className="text-[10px] text-muted-foreground">{t(locale, 'coursesPlan.instructor')}</p>
                      <p className="text-xs font-medium">{course.instructor}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                    <div>
                      <p className="text-[10px] text-muted-foreground">{t(locale, 'coursesPlan.schedule')}</p>
                      <p className="text-xs font-medium">{course.schedule}</p>
                    </div>
                  </div>
                </div>
                {/* Prerequisites chain */}
                {course.prereqs.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">{t(locale, 'coursesPlan.prerequisites')}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {course.prereqs.map((p, i) => (
                        <span key={p} className="inline-flex items-center gap-1">
                          {i > 0 && <ArrowDown className="h-3 w-3 text-muted-foreground rotate-[-90deg]" />}
                          <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20">{p} ✓</Badge>
                        </span>
                      ))}
                      <ArrowDown className="h-3 w-3 text-muted-foreground rotate-[-90deg]" />
                      <Badge variant="outline" className="text-[10px]">{course.code}</Badge>
                    </div>
                  </div>
                )}
                {/* Syllabus link */}
                <div className="flex items-center gap-1.5 pt-1 border-t border-border/10">
                  <FileText className="h-3.5 w-3.5 text-brand-blue-light" />
                  <span className="text-xs text-brand-blue-light font-medium cursor-pointer hover:underline">
                    {t(locale, 'coursesPlan.syllabus')} (PDF)
                  </span>
                  <ExternalLink className="h-3 w-3 text-brand-blue-light" />
                </div>
              </div>
            </motion.div>
          </CollapsibleContent>
        )}
      </AnimatePresence>
    </Collapsible>
  );
}

/* ════════════════════════════════════════════════════════════════
   PREREQUISITE TREE VISUALIZATION
   ════════════════════════════════════════════════════════════════ */

function PrereqTreeVisualization({ locale }: { locale: 'en' | 'ar' }) {
  const rtl = locale === 'ar';

  const statusColors: Record<PrereqStatus, string> = {
    'met': 'border-emerald-400 bg-emerald-500/10 text-emerald-400',
    'current': 'border-brand-blue bg-brand-blue/10 text-brand-blue-light',
    'locked': 'border-muted-foreground/30 bg-muted/20 text-muted-foreground',
    'blocking': 'border-amber-400 bg-amber-500/10 text-amber-400',
  };

  const dotColors: Record<PrereqStatus, string> = {
    'met': 'bg-emerald-400',
    'current': 'bg-brand-blue',
    'locked': 'bg-muted-foreground/40',
    'blocking': 'bg-amber-400',
  };

  function renderNode(node: PrereqNode, depth: number = 0) {
    return (
      <div key={`${node.code}-${depth}`} className="flex flex-col items-start">
        <div className="flex items-center gap-3">
          {/* Connector line for children */}
          {depth > 0 && (
            <div className={`w-6 h-px ${dotColors[node.status].replace('bg-', 'bg-')} opacity-40`} 
                 style={{ backgroundColor: node.status === 'met' ? '#34d399' : node.status === 'current' ? '#2563EB' : node.status === 'blocking' ? '#fbbf24' : '#71717a' }} />
          )}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: depth * 0.15 }}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${statusColors[node.status]} text-xs font-medium transition-all hover:scale-105`}
          >
            {node.status === 'met' && <CheckCircle2 className="h-3.5 w-3.5" />}
            {node.status === 'current' && <Clock className="h-3.5 w-3.5" />}
            {node.status === 'locked' && <Lock className="h-3.5 w-3.5" />}
            {node.status === 'blocking' && <AlertCircle className="h-3.5 w-3.5" />}
            <div>
              <p className="font-semibold">{node.code}</p>
              <p className="text-[10px] opacity-80">{rtl ? node.nameAr : node.name}</p>
            </div>
          </motion.div>
        </div>
        {/* Vertical connector + children */}
        {node.children.length > 0 && (
          <div className="ms-5 relative">
            <div className={`absolute start-[-6px] top-0 bottom-4 w-px`}
                 style={{ backgroundColor: node.status === 'met' ? 'rgba(52,211,153,0.3)' : node.status === 'current' ? 'rgba(37,99,235,0.3)' : 'rgba(113,113,122,0.2)' }} />
            <div className="flex flex-col gap-4 mt-2">
              {node.children.map(child => renderNode(child, depth + 1))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap">
        {([
          { status: 'met' as const, icon: CheckCircle2, label: t(locale, 'coursesPlan.prereqCompleted') },
          { status: 'current' as const, icon: Clock, label: t(locale, 'coursesPlan.prereqCurrent') },
          { status: 'locked' as const, icon: Lock, label: t(locale, 'coursesPlan.prereqLocked') },
          { status: 'blocking' as const, icon: AlertCircle, label: t(locale, 'coursesPlan.prereqBlocking') },
        ]).map(item => (
          <div key={item.status} className="flex items-center gap-1.5">
            <item.icon className={`h-3.5 w-3.5 ${
              item.status === 'met' ? 'text-emerald-400' :
              item.status === 'current' ? 'text-brand-blue' :
              item.status === 'blocking' ? 'text-amber-400' :
              'text-muted-foreground/50'
            }`} />
            <span className="text-[10px] text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
      {/* Tree */}
      <div className="space-y-6 max-h-80 overflow-y-auto pe-2" style={{ scrollbarWidth: 'thin' }}>
        {prereqTree.map(root => renderNode(root, 0))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   SEMESTER ROADMAP
   ════════════════════════════════════════════════════════════════ */

function SemesterRoadmap({ locale }: { locale: 'en' | 'ar' }) {
  const rtl = locale === 'ar';

  const statusConfig = {
    'completed': { label: t(locale, 'coursesPlan.completed'), color: 'border-emerald-400', dot: 'bg-emerald-400', glow: '' },
    'in-progress': { label: t(locale, 'coursesPlan.inProgress'), color: 'border-brand-blue', dot: 'bg-brand-blue', glow: 'shadow-[0_0_20px_rgba(37,99,235,0.3)] ring-1 ring-brand-blue/30' },
    'planned': { label: t(locale, 'coursesPlan.planned'), color: 'border-muted-foreground/30', dot: 'bg-muted-foreground/40', glow: '' },
  };

  return (
    <div className="relative">
      {/* Timeline vertical line */}
      <div className="absolute start-4 top-0 bottom-0 w-px bg-border/30" />

      <div className="space-y-6">
        {semesterRoadmap.map((sem, i) => {
          const cfg = statusConfig[sem.status];
          const totalCredits = sem.courses.reduce((s, c) => s + c.credits, 0);
          return (
            <motion.div
              key={sem.name}
              initial={{ opacity: 0, x: rtl ? 16 : -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12 }}
              className="relative flex gap-4"
            >
              {/* Timeline dot */}
              <div className="relative z-10 flex flex-col items-center shrink-0" style={{ width: '32px' }}>
                <div className={`w-3.5 h-3.5 rounded-full ${cfg.dot} ${sem.status === 'in-progress' ? 'ring-4 ring-brand-blue/20' : ''} mt-5`} />
              </div>

              {/* Card */}
              <div className={`flex-1 rounded-2xl border bg-card/50 backdrop-blur-sm p-4 transition-all ${cfg.glow} ${sem.status === 'in-progress' ? 'bg-brand-blue/5 border-brand-blue/30' : 'border-border/30'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-2">
                      <Map className="h-4 w-4 text-brand-blue-light" />
                      {rtl ? sem.nameAr : sem.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className={`text-[10px] ${
                        sem.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        sem.status === 'in-progress' ? 'bg-brand-blue/10 text-brand-blue-light border-brand-blue/20' :
                        'bg-muted/30 text-muted-foreground border-border/30'
                      }`}>
                        {cfg.label}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">{totalCredits} {t(locale, 'coursesPlan.semesterCredits')}</span>
                    </div>
                  </div>
                  {sem.gpa && (
                    <div className="text-end">
                      <p className="text-[10px] text-muted-foreground">{t(locale, 'coursesPlan.gpaAchieved')}</p>
                      <p className="text-lg font-bold text-gradient">{sem.gpa.toFixed(2)}</p>
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  {sem.courses.map(c => (
                    <div key={c.code} className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-accent/20">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground font-mono">{c.code}</span>
                        <span>{rtl ? c.nameAr : c.name}</span>
                      </div>
                      <span className="text-muted-foreground">{c.credits}cr</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   COURSE RECOMMENDATION ENGINE
   ════════════════════════════════════════════════════════════════ */

function CourseRecommendationEngine({ locale }: { locale: 'en' | 'ar' }) {
  const rtl = locale === 'ar';
  const [addedCourses, setAddedCourses] = useState<Set<string>>(new Set());

  const difficultyColor = (d: Difficulty) => {
    if (d === 'Easy') return 'text-emerald-400 bg-emerald-500/10';
    if (d === 'Medium') return 'text-amber-400 bg-amber-500/10';
    return 'text-red-400 bg-red-500/10';
  };

  const toggleAdd = (code: string) => {
    setAddedCourses(prev => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code); else next.add(code);
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="p-3 rounded-xl bg-gradient-to-r from-brand-purple/10 to-brand-cyan/10 border border-brand-purple/20">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-brand-purple-light" />
          <p className="text-xs text-brand-purple-light font-semibold">{t(locale, 'coursesPlan.recommendedCourses')}</p>
        </div>
        <p className="text-[11px] text-muted-foreground mt-1">{t(locale, 'coursesPlan.recommendDesc')}</p>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pe-1" style={{ scrollbarWidth: 'thin' }}>
        {recommendedCourses.map((rec, i) => (
          <motion.div
            key={rec.code}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`p-3 rounded-xl border transition-all ${addedCourses.has(rec.code) ? 'border-brand-blue/40 bg-brand-blue/5' : 'border-border/20 bg-accent/20 hover:bg-accent/30'}`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  <span className="text-muted-foreground me-1.5">{rec.code}</span>
                  {rtl ? rec.nameAr : rec.name}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{rec.credits} {t(locale, 'coursesPlan.credits')}</p>
              </div>
              {/* Match score circle */}
              <div className="relative shrink-0">
                <svg width="40" height="40" className="transform -rotate-90">
                  <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-border/20" />
                  <circle cx="20" cy="20" r="16" fill="none" stroke="#7C3AED" strokeWidth="3"
                    strokeDasharray={2 * Math.PI * 16} strokeDashoffset={2 * Math.PI * 16 * (1 - rec.matchScore / 100)}
                    strokeLinecap="round" className="transition-all duration-700" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-brand-purple-light">
                  {rec.matchScore}%
                </span>
              </div>
            </div>

            {/* Reason */}
            <div className="flex items-start gap-1.5 mb-2">
              <Lightbulb className="h-3 w-3 text-amber-400 mt-0.5 shrink-0" />
              <p className="text-[11px] text-foreground/70">{rtl ? rec.reason.ar : rec.reason.en}</p>
            </div>

            {/* Meta row */}
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <Badge variant="outline" className={`text-[10px] ${rec.prereqMet ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                {rec.prereqMet ? t(locale, 'coursesPlan.prereqMet') : t(locale, 'coursesPlan.prereqNotMet')}
              </Badge>
              <Badge variant="outline" className={`text-[10px] ${difficultyColor(rec.difficulty)}`}>
                {t(locale, `coursesPlan.${rec.difficulty.toLowerCase()}`)}
              </Badge>
              <span className="text-[10px] text-muted-foreground">
                <Clock className="h-3 w-3 inline-block me-0.5" />
                {rec.weeklyHours}h/{rtl ? 'أسبوع' : 'wk'}
              </span>
            </div>

            {/* Add to plan button */}
            <Button
              size="sm"
              variant={addedCourses.has(rec.code) ? 'outline' : 'default'}
              className={`w-full text-xs h-8 transition-all ${addedCourses.has(rec.code) ? 'border-brand-blue/40 text-brand-blue-light bg-brand-blue/10' : 'bg-gradient-to-r from-brand-blue to-brand-purple text-white'}`}
              onClick={() => toggleAdd(rec.code)}
            >
              {addedCourses.has(rec.code) ? (
                <><CheckCircle2 className={`h-3.5 w-3.5 ${rtl ? 'ml-1.5' : 'mr-1.5'}`} />{t(locale, 'app.confirm')}</>
              ) : (
                <><Plus className={`h-3.5 w-3.5 ${rtl ? 'ml-1.5' : 'mr-1.5'}`} />{t(locale, 'coursesPlan.addToPlan')}</>
              )}
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   WHAT-IF CALCULATOR
   ════════════════════════════════════════════════════════════════ */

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

/* ════════════════════════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════════════════════════ */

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

      {/* ── Degree Plan Progress ── */}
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

      {/* ── Stats Row ── */}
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

      {/* ── Courses + GPA Calculator + Recommendations ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Core & Elective Courses (with expanded tabs) */}
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="glass rounded-2xl p-5">
              <Tabs defaultValue="current">
                <TabsList className="mb-4 bg-accent/30 w-full flex-wrap">
                  <TabsTrigger value="current" className="text-xs flex-1">{t(locale, 'coursesPlan.currentPlan')}</TabsTrigger>
                  <TabsTrigger value="suggested" className="text-xs gap-1 flex-1">
                    <Sparkles className="h-3 w-3" />
                    {t(locale, 'coursesPlan.suggestedPlan')}
                  </TabsTrigger>
                  <TabsTrigger value="roadmap" className="text-xs gap-1 flex-1">
                    <Map className="h-3 w-3" />
                    {t(locale, 'coursesPlan.semesterRoadmap')}
                  </TabsTrigger>
                </TabsList>

                {/* ── Current Plan Tab ── */}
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

                {/* ── AI Suggested Plan Tab ── */}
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
                      <CourseRow key={c.code} course={{ ...c, prereqs: [], prereqStatus: 'met', description: { en: '', ar: '' }, instructor: '', schedule: '' }} locale={locale} index={i} />
                    ))}
                  </div>
                </TabsContent>

                {/* ── Semester Roadmap Tab ── */}
                <TabsContent value="roadmap" className="mt-0">
                  <div className="p-3 rounded-xl bg-brand-blue/5 border border-brand-blue/20 mb-4">
                    <div className="flex items-center gap-2">
                      <Map className="h-4 w-4 text-brand-blue-light" />
                      <p className="text-xs text-brand-blue-light font-medium">{t(locale, 'coursesPlan.timeline')}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{t(locale, 'coursesPlan.roadmapDesc')}</p>
                  </div>
                  <SemesterRoadmap locale={locale} />
                </TabsContent>
              </Tabs>
            </Card>
          </motion.div>
        </div>

        {/* Right Column: GPA Calculator */}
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

      {/* ── Prerequisite Tree + Recommendations ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Prerequisite Tree */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'coursesPlan.prereqTree')}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">{t(locale, 'coursesPlan.prereqDesc')}</p>
            </CardHeader>
            <CardContent className="p-0">
              <PrereqTreeVisualization locale={locale} />
            </CardContent>
          </Card>
        </motion.div>

        {/* Course Recommendation Engine */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-brand-purple-light" />
                {t(locale, 'coursesPlan.recommended')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <CourseRecommendationEngine locale={locale} />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   SKELETON
   ════════════════════════════════════════════════════════════════ */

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
        <div className="lg:col-span-2"><Skeleton className="h-[600px] rounded-2xl" /></div>
        <Skeleton className="h-[600px] rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-[400px] rounded-2xl" />
        <Skeleton className="h-[400px] rounded-2xl" />
      </div>
    </div>
  );
}
