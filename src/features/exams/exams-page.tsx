'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  FileQuestion,
  ChevronDown,
  ChevronUp,
  Play,
  BookOpen,
  CheckCircle2,
  XCircle,
  Eye,
  Timer,
  Target,
  BarChart3,
  Brain,
  Zap,
  Filter,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

/* ────────────────────────────────────────
   Mock Data
   ──────────────────────────────────────── */

const upcomingExams = [
  {
    id: 'e1',
    courseKey: 'databaseSystems',
    course: 'Database Systems',
    courseAr: 'أنظمة قواعد البيانات',
    code: 'CS340',
    date: '2025-01-28',
    time: '09:00 AM',
    duration: 90,
    questionCount: 40,
    type: 'mcq' as const,
    instructor: 'drAlBalushi',
    color: '#10B981',
  },
  {
    id: 'e2',
    courseKey: 'linearAlgebra',
    course: 'Linear Algebra',
    courseAr: 'الجبر الخطي',
    code: 'MATH301',
    date: '2025-02-01',
    time: '02:00 PM',
    duration: 120,
    questionCount: 25,
    type: 'essay' as const,
    instructor: 'drAlRawahi',
    color: '#F59E0B',
  },
  {
    id: 'e3',
    courseKey: 'softwareEngineering',
    course: 'Software Engineering',
    courseAr: 'هندسة البرمجيات',
    code: 'SE301',
    date: '2025-02-05',
    time: '10:00 AM',
    duration: 60,
    questionCount: 30,
    type: 'mcq' as const,
    instructor: 'drAlKindi',
    color: '#7C3AED',
  },
];

const pastExams = [
  {
    id: 'p1',
    courseKey: 'dataStructures',
    course: 'Data Structures',
    courseAr: 'هياكل البيانات',
    code: 'CS210',
    date: '2024-12-15',
    score: 92,
    totalScore: 100,
    passed: true,
    type: 'mcq' as const,
    questionCount: 35,
    color: '#3B82F6',
  },
  {
    id: 'p2',
    courseKey: 'technicalWriting',
    course: 'Technical Writing',
    courseAr: 'الكتابة التقنية',
    code: 'ENG201',
    date: '2024-12-18',
    score: 88,
    totalScore: 100,
    passed: true,
    type: 'essay' as const,
    questionCount: 5,
    color: '#06B6D4',
  },
  {
    id: 'p3',
    courseKey: 'informationSystems',
    course: 'Information Systems',
    courseAr: 'أنظمة المعلومات',
    code: 'IS301',
    date: '2024-12-20',
    score: 95,
    totalScore: 100,
    passed: true,
    type: 'mcq' as const,
    questionCount: 40,
    color: '#EC4899',
  },
  {
    id: 'p4',
    courseKey: 'computerNetworks',
    course: 'Computer Networks',
    courseAr: 'شبكات الحاسوب',
    code: 'CN301',
    date: '2024-12-22',
    score: 45,
    totalScore: 100,
    passed: false,
    type: 'mcq' as const,
    questionCount: 50,
    color: '#EF4444',
  },
  {
    id: 'p5',
    courseKey: 'operatingSystems',
    course: 'Operating Systems',
    courseAr: 'أنظمة التشغيل',
    code: 'OS301',
    date: '2024-12-25',
    score: 78,
    totalScore: 100,
    passed: true,
    type: 'mcq' as const,
    questionCount: 45,
    color: '#8B5CF6',
  },
  {
    id: 'p6',
    courseKey: 'webDevelopment',
    course: 'Web Development',
    courseAr: 'تطوير الويب',
    code: 'WD301',
    date: '2024-12-28',
    score: 91,
    totalScore: 100,
    passed: true,
    type: 'essay' as const,
    questionCount: 8,
    color: '#14B8A6',
  },
  {
    id: 'p7',
    courseKey: 'artificialIntelligence',
    course: 'Artificial Intelligence',
    courseAr: 'الذكاء الاصطناعي',
    code: 'AI301',
    date: '2025-01-05',
    score: 84,
    totalScore: 100,
    passed: true,
    type: 'mcq' as const,
    questionCount: 35,
    color: '#F97316',
  },
  {
    id: 'p8',
    courseKey: 'linearAlgebra',
    course: 'Linear Algebra',
    courseAr: 'الجبر الخطي',
    code: 'MATH301',
    date: '2025-01-10',
    score: 62,
    totalScore: 100,
    passed: true,
    type: 'essay' as const,
    questionCount: 6,
    color: '#F59E0B',
  },
];

const questionBankCourses = [
  { key: 'all', name: 'All Courses', nameAr: 'جميع المقررات', count: 150 },
  { key: 'databaseSystems', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات', count: 32 },
  { key: 'dataStructures', name: 'Data Structures', nameAr: 'هياكل البيانات', count: 28 },
  { key: 'linearAlgebra', name: 'Linear Algebra', nameAr: 'الجبر الخطي', count: 24 },
  { key: 'softwareEngineering', name: 'Software Engineering', nameAr: 'هندسة البرمجيات', count: 20 },
  { key: 'computerNetworks', name: 'Computer Networks', nameAr: 'شبكات الحاسوب', count: 18 },
  { key: 'operatingSystems', name: 'Operating Systems', nameAr: 'أنظمة التشغيل', count: 28 },
];

const sampleQuestion = {
  text: 'Which of the following is the correct SQL command to create an index on the "email" column of the "users" table?',
  textAr: 'أي مما يلي هو أمر SQL الصحيح لإنشاء فهرس على عمود "email" في جدول "users"؟',
  options: [
    { id: 'A', text: 'CREATE INDEX idx_email ON users(email);', textAr: 'CREATE INDEX idx_email ON users(email);' },
    { id: 'B', text: 'ADD INDEX idx_email ON users(email);', textAr: 'ADD INDEX idx_email ON users(email);' },
    { id: 'C', text: 'SET INDEX idx_email ON users(email);', textAr: 'SET INDEX idx_email ON users(email);' },
    { id: 'D', text: 'INSERT INDEX idx_email ON users(email);', textAr: 'INSERT INDEX idx_email ON users(email);' },
  ],
};

/* ────────────────────────────────────────
   Animations
   ──────────────────────────────────────── */

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

/* ────────────────────────────────────────
   Component
   ──────────────────────────────────────── */

export function ExamsPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [sampleExpanded, setSampleExpanded] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('all');

  const isAr = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <ExamsSkeleton />;

  const totalPast = pastExams.length;
  const totalUpcoming = upcomingExams.length;
  const avgScore = Math.round(pastExams.reduce((s, e) => s + e.score, 0) / totalPast);
  const passRate = Math.round((pastExams.filter((e) => e.passed).length / totalPast) * 100);

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* ──── Header ──── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">{t(locale, 'exams.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t(locale, 'exams.subtitle')}</p>
      </motion.div>

      {/* ──── Quick Stats ──── */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {/* Upcoming */}
        <motion.div variants={item}>
          <Card className="glass rounded-2xl p-4 sm:p-5 h-full glow-cyan border-cyan-500/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-cyan-400" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">{t(locale, 'exams.upcomingCount')}</span>
            </div>
            <p className="text-3xl font-bold text-cyan-400">{totalUpcoming}</p>
            <p className="text-xs text-muted-foreground mt-1">{t(locale, 'exams.upcoming')}</p>
          </Card>
        </motion.div>

        {/* Past */}
        <motion.div variants={item}>
          <Card className="glass rounded-2xl p-4 sm:p-5 h-full">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-brand-purple/15 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-brand-purple-light" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">{t(locale, 'exams.pastCount')}</span>
            </div>
            <p className="text-3xl font-bold text-brand-purple-light">{totalPast}</p>
            <p className="text-xs text-muted-foreground mt-1">{t(locale, 'exams.pastExams')}</p>
          </Card>
        </motion.div>

        {/* Average Score */}
        <motion.div variants={item}>
          <Card className="glass rounded-2xl p-4 sm:p-5 h-full">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                <Target className="h-5 w-5 text-emerald-400" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">{t(locale, 'exams.averageScore')}</span>
            </div>
            <p className="text-3xl font-bold text-emerald-400">{avgScore}%</p>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={avgScore} className="h-1.5 flex-1" />
              <span className="text-[10px] text-muted-foreground">{passRate}% {t(locale, 'exams.passed')}</span>
            </div>
          </Card>
        </motion.div>

        {/* Question Bank */}
        <motion.div variants={item}>
          <Card className="glass rounded-2xl p-4 sm:p-5 h-full">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-brand-blue/15 flex items-center justify-center">
                <FileQuestion className="h-5 w-5 text-brand-blue-light" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">{t(locale, 'exams.questionBankCount')}</span>
            </div>
            <p className="text-3xl font-bold text-brand-blue-light">150+</p>
            <p className="text-xs text-muted-foreground mt-1">{t(locale, 'exams.practiceDesc')}</p>
          </Card>
        </motion.div>
      </motion.div>

      {/* ──── Upcoming Exams ──── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card className="glass rounded-2xl p-5 sm:p-6 border-gradient">
          <CardHeader className="p-0 pb-5">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-400" />
              {t(locale, 'exams.upcoming')}
              <Badge variant="secondary" className="bg-cyan-500/15 text-cyan-400 border-0 text-xs ms-auto">
                {totalUpcoming}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-3">
              {upcomingExams.map((exam, idx) => (
                <motion.div
                  key={exam.id}
                  initial={{ opacity: 0, x: isAr ? 12 : -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + idx * 0.07 }}
                >
                  <div className="group relative overflow-hidden rounded-xl bg-accent/30 p-4 hover:bg-accent/50 transition-colors">
                    {/* Color bar */}
                    <div
                      className="absolute top-0 start-0 w-1 h-full rounded-full"
                      style={{ backgroundColor: exam.color }}
                    />
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 ps-3">
                      {/* Left: Course Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">{isAr ? exam.courseAr : exam.course}</span>
                          <Badge variant="secondary" className="text-[10px] border-0 bg-muted/50">
                            {exam.code}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-2 flex-wrap">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {exam.date}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {exam.time}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Timer className="h-3 w-3" />
                            {exam.duration} {t(locale, 'exams.minutes')}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <FileQuestion className="h-3 w-3" />
                            {exam.questionCount} {t(locale, 'exams.questions').toLowerCase()}
                          </div>
                        </div>
                      </div>

                      {/* Right: Type + Action */}
                      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                        <Badge
                          variant="secondary"
                          className={`text-xs border-0 ${
                            exam.type === 'mcq'
                              ? 'bg-cyan-500/15 text-cyan-400'
                              : 'bg-brand-purple/15 text-brand-purple-light'
                          }`}
                        >
                          {exam.type === 'mcq' ? t(locale, 'exams.mcq') : t(locale, 'exams.essay')}
                        </Badge>
                        <Button
                          size="sm"
                          className="min-h-[36px] rounded-lg bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-medium text-xs"
                        >
                          <Play className="h-3 w-3 me-1.5" />
                          {t(locale, 'exams.startExam')}
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ──── Past Exam Results ──── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="glass rounded-2xl p-5 sm:p-6">
          <CardHeader className="p-0 pb-5">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-brand-purple-light" />
              {t(locale, 'exams.pastExams')}
              <Badge variant="secondary" className="bg-brand-purple/15 text-brand-purple-light border-0 text-xs ms-auto">
                {totalPast}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto custom-scrollbar pe-1">
              {pastExams.map((exam, idx) => (
                <motion.div
                  key={exam.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.35 + idx * 0.05 }}
                >
                  <div className="group relative overflow-hidden rounded-xl bg-accent/30 p-4 hover:bg-accent/50 transition-all">
                    {/* Top color bar */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: exam.color }} />
                        <span className="text-sm font-semibold truncate">{isAr ? exam.courseAr : exam.course}</span>
                        <Badge variant="secondary" className="text-[10px] border-0 bg-muted/50 shrink-0">
                          {exam.code}
                        </Badge>
                      </div>
                      <Badge
                        variant="secondary"
                        className={`text-[10px] border-0 shrink-0 ${
                          exam.passed
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-red-500/15 text-red-400'
                        }`}
                      >
                        {exam.passed ? (
                          <CheckCircle2 className="h-3 w-3 me-1" />
                        ) : (
                          <XCircle className="h-3 w-3 me-1" />
                        )}
                        {exam.passed ? t(locale, 'exams.passed') : t(locale, 'exams.failed')}
                      </Badge>
                    </div>

                    {/* Score */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold" style={{ color: exam.color }}>
                          {exam.score}
                        </span>
                        <span className="text-sm text-muted-foreground">/ {exam.totalScore}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {exam.date}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-1.5 rounded-full bg-border/30 overflow-hidden mb-3">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: exam.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${exam.score}%` }}
                        transition={{ duration: 0.8, delay: 0.4 + idx * 0.05 }}
                      />
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-[10px] border-0 bg-muted/40 text-muted-foreground">
                        {exam.type === 'mcq' ? t(locale, 'exams.mcq') : t(locale, 'exams.essay')} &middot; {exam.questionCount} {t(locale, 'exams.questions').toLowerCase()}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-brand-blue-light hover:text-brand-blue-light hover:bg-brand-blue/10 min-w-[32px]"
                      >
                        <Eye className="h-3 w-3 me-1" />
                        {t(locale, 'exams.review')}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ──── Question Bank Access ──── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <Card className="glass rounded-2xl p-5 sm:p-6 glow-blue-strong border-brand-blue/20">
          <CardHeader className="p-0 pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'exams.questionBank')}
              </CardTitle>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                  <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                    <SelectTrigger className="w-[160px] sm:w-[200px] h-9 rounded-lg text-xs bg-accent/30 border-border/50">
                      <SelectValue placeholder={t(locale, 'exams.courseFilter')} />
                    </SelectTrigger>
                    <SelectContent>
                      {questionBankCourses.map((c) => (
                        <SelectItem key={c.key} value={c.key} className="text-xs">
                          {isAr ? c.nameAr : c.name} ({c.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-accent/20 border border-brand-blue/10">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-blue/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Zap className="h-5 w-5 text-brand-blue-light" />
                </div>
                <div>
                  <p className="text-sm font-medium">{t(locale, 'exams.practiceMode')}</p>
                  <p className="text-xs text-muted-foreground mt-1">{t(locale, 'exams.practiceDesc')}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Sparkles className="h-3 w-3 text-brand-blue-light" />
                      {t(locale, 'exams.randomQuestions')}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <RotateCcw className="h-3 w-3 text-brand-cyan-light" />
                      {t(locale, 'exams.autoGraded')}
                    </div>
                  </div>
                </div>
              </div>
              <Button className="min-h-[40px] rounded-lg bg-gradient-to-r from-brand-blue to-brand-purple text-white font-semibold text-sm shrink-0">
                <Play className="h-4 w-4 me-2" />
                {t(locale, 'exams.startPractice')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ──── Sample Exam Interface ──── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
        <Card className="glass rounded-2xl overflow-hidden">
          {/* Collapsible Header */}
          <button
            onClick={() => setSampleExpanded(!sampleExpanded)}
            className="w-full flex items-center justify-between p-5 sm:p-6 hover:bg-accent/20 transition-colors text-start"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-purple/15 flex items-center justify-center">
                <Brain className="h-5 w-5 text-brand-purple-light" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{t(locale, 'exams.sampleInterface')}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{t(locale, 'exams.sampleInterfaceDesc')}</p>
              </div>
            </div>
            <motion.div
              animate={{ rotate: sampleExpanded ? 180 : 0 }}
              transition={{ duration: 0.25 }}
            >
              {isAr ? (
                sampleExpanded ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />
              ) : (
                sampleExpanded ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />
              )}
            </motion.div>
          </button>

          {/* Collapsible Content */}
          <AnimatePresence>
            {sampleExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                  <div className="border-t border-border/30 pt-5">
                    {/* Exam Header Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                      <div className="flex items-center gap-3">
                        <Timer className="h-4 w-4 text-red-400 animate-pulse" />
                        <span className="text-sm font-medium text-red-400">{t(locale, 'exams.examInProgress')}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">{t(locale, 'exams.timeRemaining')}:</span>
                          <Badge variant="secondary" className="bg-red-500/15 text-red-400 border-0 font-mono text-sm px-3">
                            01:23:45
                          </Badge>
                        </div>
                        <Badge variant="secondary" className="bg-brand-blue/15 text-brand-blue-light border-0 text-xs">
                          {t(locale, 'exams.question')} 7 {t(locale, 'exams.ofQuestions')} 40
                        </Badge>
                      </div>
                    </div>

                    {/* Question Card */}
                    <div className="rounded-xl bg-accent/30 border border-border/30 p-5">
                      {/* Question Number & Progress */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center">
                            <span className="text-xs font-bold text-white">7</span>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">{t(locale, 'exams.question')} 7 {t(locale, 'exams.ofQuestions')} 40</p>
                            <p className="text-[10px] text-muted-foreground">CS340 — {isAr ? 'أنظمة قواعد البيانات' : 'Database Systems'}</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-cyan-500/15 text-cyan-400 border-0 text-[10px]">
                          {t(locale, 'exams.mcq')} &middot; 1 {t(locale, 'exams.score').toLowerCase()}
                        </Badge>
                      </div>

                      {/* Question Text */}
                      <p className="text-sm leading-relaxed mb-5 font-medium">
                        {isAr ? sampleQuestion.textAr : sampleQuestion.text}
                      </p>

                      {/* MCQ Options */}
                      <div className="space-y-2.5">
                        {sampleQuestion.options.map((option, optIdx) => (
                          <motion.button
                            key={option.id}
                            initial={{ opacity: 0, x: isAr ? 10 : -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: optIdx * 0.08 }}
                            className="w-full flex items-start gap-3 p-3 rounded-lg border border-border/40 bg-accent/20 hover:bg-brand-blue/10 hover:border-brand-blue/30 transition-all group text-start"
                          >
                            <div className="w-7 h-7 rounded-lg bg-muted/50 group-hover:bg-brand-blue/20 flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                              <span className="text-xs font-semibold text-muted-foreground group-hover:text-brand-blue-light transition-colors">
                                {option.id}
                              </span>
                            </div>
                            <code className="text-xs font-mono leading-relaxed text-muted-foreground group-hover:text-foreground transition-colors pt-1">
                              {option.text}
                            </code>
                          </motion.button>
                        ))}
                      </div>

                      {/* Navigation Footer */}
                      <div className="flex items-center justify-between mt-5 pt-4 border-t border-border/30">
                        <Button variant="ghost" size="sm" className="rounded-lg text-xs text-muted-foreground">
                          <ChevronUp className={`h-4 w-4 ${isAr ? 'me-1.5 rotate-180' : 'me-1.5'}`} />
                          {t(locale, 'exams.previousQuestion')}
                        </Button>
                        <div className="flex items-center gap-1.5">
                          {/* Question dots */}
                          {[1, 2, 3, 4, 5, 6].map((q) => (
                            <div key={q} className="w-2 h-2 rounded-full bg-brand-blue/60" />
                          ))}
                          <div className="w-2 h-2 rounded-full bg-brand-blue ring-2 ring-brand-blue/30" />
                          {[8, 9, 10].map((q) => (
                            <div key={q} className="w-2 h-2 rounded-full bg-muted-foreground/20" />
                          ))}
                        </div>
                        <Button size="sm" className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-medium">
                          {t(locale, 'exams.nextQuestion')}
                          <ChevronUp className={`h-4 w-4 ${isAr ? 'ms-1.5 rotate-180' : 'ms-1.5'}`} />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}

/* ────────────────────────────────────────
   Skeleton
   ──────────────────────────────────────── */

function ExamsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-80" />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>

      {/* Upcoming */}
      <Skeleton className="h-64 rounded-2xl" />

      {/* Past Exams */}
      <Skeleton className="h-96 rounded-2xl" />

      {/* Question Bank */}
      <Skeleton className="h-48 rounded-2xl" />

      {/* Sample Interface */}
      <Skeleton className="h-20 rounded-2xl" />
    </div>
  );
}
