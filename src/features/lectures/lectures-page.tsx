'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Radio,
  Calendar,
  Clock,
  MapPin,
  Play,
  Eye,
  Bell,
  BellRing,
  BookOpen,
  FileText,
  GraduationCap,
  BarChart3,
  Download,
  ChevronRight,
  Users,
  MessageSquare,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection, type Locale } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Mock Data ──── */

interface LiveLecture {
  id: string;
  courseCode: string;
  courseName: string;
  courseNameAr: string;
  instructor: string;
  instructorAr: string;
  room: string;
  startedAt: string;
  viewersCount: number;
  topic: string;
  topicAr: string;
}

interface UpcomingLecture {
  id: string;
  courseCode: string;
  courseName: string;
  courseNameAr: string;
  instructor: string;
  instructorAr: string;
  date: string;
  time: string;
  room: string;
  topic: string;
  topicAr: string;
}

interface RecordedLecture {
  id: string;
  courseCode: string;
  courseName: string;
  courseNameAr: string;
  instructor: string;
  instructorAr: string;
  date: string;
  duration: string;
  views: number;
  gradient: string;
  hasNotes: boolean;
  hasSlides: boolean;
}

interface CourseMaterial {
  id: string;
  courseCode: string;
  courseName: string;
  courseNameAr: string;
  slidesCount: number;
  notesCount: number;
  lastUpdated: string;
}

const liveLecture: LiveLecture = {
  id: 'live-1',
  courseCode: 'CS340',
  courseName: 'Database Systems',
  courseNameAr: 'أنظمة قواعد البيانات',
  instructor: 'Dr. Al-Balushi',
  instructorAr: 'د. البلوشي',
  room: 'B2-204',
  startedAt: '10:00',
  viewersCount: 42,
  topic: 'SQL Joins & Subqueries',
  topicAr: 'عمليات الربط والاستعلامات الفرعية في SQL',
};

const upcomingLectures: UpcomingLecture[] = [
  {
    id: 'up-1',
    courseCode: 'CS210',
    courseName: 'Data Structures',
    courseNameAr: 'هياكل البيانات',
    instructor: 'Dr. Al-Kindi',
    instructorAr: 'د. الكندي',
    date: '2026-05-04',
    time: '08:00 - 09:30',
    room: 'B1-105',
    topic: 'AVL Trees & Red-Black Trees',
    topicAr: 'أشجار AVL وأشجار الأحمر والأسود',
  },
  {
    id: 'up-2',
    courseCode: 'SE301',
    courseName: 'Software Engineering',
    courseNameAr: 'هندسة البرمجيات',
    instructor: 'Dr. Al-Habsi',
    instructorAr: 'د. الحبسي',
    date: '2026-05-04',
    time: '10:00 - 11:30',
    room: 'C3-301',
    topic: 'Design Patterns - Singleton & Factory',
    topicAr: 'أنماط التصميم - النمط المفرد والمصنع',
  },
  {
    id: 'up-3',
    courseCode: 'MATH301',
    courseName: 'Linear Algebra',
    courseNameAr: 'الجبر الخطي',
    instructor: 'Dr. Al-Rawahi',
    instructorAr: 'د. الرواحي',
    date: '2026-05-05',
    time: '08:00 - 09:30',
    room: 'A1-102',
    topic: 'Eigenvalues & Eigenvectors',
    topicAr: 'القيم الذاتية والمتجهات الذاتية',
  },
  {
    id: 'up-4',
    courseCode: 'IS301',
    courseName: 'Information Systems',
    courseNameAr: 'أنظمة المعلومات',
    instructor: 'Ms. Smith',
    instructorAr: 'أ. سميث',
    date: '2026-05-05',
    time: '10:00 - 11:30',
    room: 'D1-103',
    topic: 'ERP Systems & Business Process Modeling',
    topicAr: 'أنظمة تخطيط الموارد ونمذجة العمليات',
  },
  {
    id: 'up-5',
    courseCode: 'ENG201',
    courseName: 'Technical Writing',
    courseNameAr: 'الكتابة التقنية',
    instructor: 'Dr. Al-Siyabi',
    instructorAr: 'د. السيابي',
    date: '2026-05-06',
    time: '10:00 - 11:30',
    room: 'A2-201',
    topic: 'Research Paper Structure & Citations',
    topicAr: 'هيكل ورقة البحث والاستشهادات',
  },
];

const recordedLectures: RecordedLecture[] = [
  {
    id: 'rec-1',
    courseCode: 'CS340',
    courseName: 'Database Systems',
    courseNameAr: 'أنظمة قواعد البيانات',
    instructor: 'Dr. Al-Balushi',
    instructorAr: 'د. البلوشي',
    date: '2026-04-27',
    duration: '1:32:15',
    views: 38,
    gradient: 'from-brand-blue to-brand-purple',
    hasNotes: true,
    hasSlides: true,
  },
  {
    id: 'rec-2',
    courseCode: 'CS210',
    courseName: 'Data Structures',
    courseNameAr: 'هياكل البيانات',
    instructor: 'Dr. Al-Kindi',
    instructorAr: 'د. الكندي',
    date: '2026-04-26',
    duration: '1:28:40',
    views: 45,
    gradient: 'from-brand-purple to-brand-cyan',
    hasNotes: true,
    hasSlides: true,
  },
  {
    id: 'rec-3',
    courseCode: 'SE301',
    courseName: 'Software Engineering',
    courseNameAr: 'هندسة البرمجيات',
    instructor: 'Dr. Al-Habsi',
    instructorAr: 'د. الحبسي',
    date: '2026-04-25',
    duration: '1:15:20',
    views: 33,
    gradient: 'from-brand-cyan to-emerald-500',
    hasNotes: false,
    hasSlides: true,
  },
  {
    id: 'rec-4',
    courseCode: 'MATH301',
    courseName: 'Linear Algebra',
    courseNameAr: 'الجبر الخطي',
    instructor: 'Dr. Al-Rawahi',
    instructorAr: 'د. الرواحي',
    date: '2026-04-24',
    duration: '1:40:05',
    views: 29,
    gradient: 'from-amber-500 to-orange-500',
    hasNotes: true,
    hasSlides: false,
  },
  {
    id: 'rec-5',
    courseCode: 'IS301',
    courseName: 'Information Systems',
    courseNameAr: 'أنظمة المعلومات',
    instructor: 'Ms. Smith',
    instructorAr: 'أ. سميث',
    date: '2026-04-23',
    duration: '1:22:30',
    views: 41,
    gradient: 'from-pink-500 to-brand-purple',
    hasNotes: true,
    hasSlides: true,
  },
  {
    id: 'rec-6',
    courseCode: 'ENG201',
    courseName: 'Technical Writing',
    courseNameAr: 'الكتابة التقنية',
    instructor: 'Dr. Al-Siyabi',
    instructorAr: 'د. السيابي',
    date: '2026-04-22',
    duration: '1:05:55',
    views: 36,
    gradient: 'from-brand-blue to-brand-cyan',
    hasNotes: true,
    hasSlides: true,
  },
];

const courseMaterials: CourseMaterial[] = [
  {
    id: 'mat-1',
    courseCode: 'CS340',
    courseName: 'Database Systems',
    courseNameAr: 'أنظمة قواعد البيانات',
    slidesCount: 12,
    notesCount: 8,
    lastUpdated: '2026-05-02',
  },
  {
    id: 'mat-2',
    courseCode: 'CS210',
    courseName: 'Data Structures',
    courseNameAr: 'هياكل البيانات',
    slidesCount: 10,
    notesCount: 6,
    lastUpdated: '2026-04-30',
  },
  {
    id: 'mat-3',
    courseCode: 'SE301',
    courseName: 'Software Engineering',
    courseNameAr: 'هندسة البرمجيات',
    slidesCount: 9,
    notesCount: 5,
    lastUpdated: '2026-04-29',
  },
  {
    id: 'mat-4',
    courseCode: 'MATH301',
    courseName: 'Linear Algebra',
    courseNameAr: 'الجبر الخطي',
    slidesCount: 14,
    notesCount: 10,
    lastUpdated: '2026-05-01',
  },
];

/* ──── Stats Data ──── */
const lectureStats = {
  totalAttended: 24,
  totalLectures: 28,
  questionsAsked: 15,
  avgWatchTime: 42,
};

/* ──── Helper ──── */
function formatDate(dateStr: string, locale: Locale): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString(locale === 'ar' ? 'ar-OM' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/* ──── Pulsing Red Dot ──── */
function PulsingDot() {
  return (
    <span className="relative flex h-3 w-3 shrink-0">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
      <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
    </span>
  );
}

/* ──── Main Component ──── */
export function LecturesPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [reminded, setReminded] = useState<Set<string>>(new Set());

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  const toggleReminder = (id: string) => {
    setReminded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (loading) return <LecturesSkeleton />;

  const rtl = locale === 'ar';

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">{t(locale, 'lectures.title')}</h1>
        <p className="text-sm text-muted-foreground">{t(locale, 'lectures.subtitle')}</p>
      </motion.div>

      {/* ─── LIVE NOW BANNER ─── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <Card className="relative overflow-hidden rounded-2xl border-red-500/30 glow-red-live">
          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent pointer-events-none" />
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-red-500/5 to-transparent pointer-events-none" />

          <CardContent className="relative p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Left: Live badge + info */}
              <div className="flex items-start gap-4 flex-1 min-w-0">
                {/* Live indicator */}
                <div className="flex items-center gap-2.5 shrink-0 mt-0.5">
                  <PulsingDot />
                  <Badge className="bg-red-500/20 text-red-400 border-red-500/30 font-semibold text-xs uppercase tracking-wider">
                    {t(locale, 'lectures.live')}
                  </Badge>
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className="text-xs bg-brand-blue/15 text-brand-blue-light">
                      {liveLecture.courseCode}
                    </Badge>
                    <h2 className="text-lg font-bold truncate">
                      {rtl ? liveLecture.courseNameAr : liveLecture.courseName}
                    </h2>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {rtl ? liveLecture.topicAr : liveLecture.topic}
                  </p>
                  <div className="flex items-center gap-4 flex-wrap text-xs text-muted-foreground mt-1">
                    <span className="flex items-center gap-1.5">
                      <GraduationCap className="h-3.5 w-3.5" />
                      {rtl ? liveLecture.instructorAr : liveLecture.instructor}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {liveLecture.room}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      {liveLecture.viewersCount} {rtl ? 'مشاهد' : 'viewing'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Join button */}
              <Button
                size="lg"
                className="min-h-[48px] rounded-xl bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold shadow-lg shadow-red-500/25 transition-all hover:shadow-red-500/40 hover:scale-[1.03] shrink-0"
              >
                <Radio className="h-4 w-4 me-2" />
                {t(locale, 'lectures.joinLecture')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── LECTURE STATS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'lectures.attendance')}
              </CardTitle>
              <Badge className="bg-emerald-500/15 text-emerald-400 text-xs">
                {Math.round((lectureStats.totalAttended / lectureStats.totalLectures) * 100)}%
              </Badge>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold">{lectureStats.totalAttended}</span>
              <span className="text-muted-foreground text-sm">/ {lectureStats.totalLectures}</span>
            </div>
            <Progress value={(lectureStats.totalAttended / lectureStats.totalLectures) * 100} className="mt-3 h-2" />
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-brand-purple-light" />
                {t(locale, 'lectures.questionsAsked')}
              </CardTitle>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold">{lectureStats.questionsAsked}</span>
              <span className="text-muted-foreground text-sm">{rtl ? 'سؤال' : 'questions'}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-0.5">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-purple/60" />
                ))}
              </div>
              {rtl ? 'متوسط 3 أسئلة لكل محاضرة' : 'Avg. 3 questions per lecture'}
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-cyan" />
                {rtl ? 'متوسط وقت المشاهدة' : 'Avg. Watch Time'}
              </CardTitle>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold">{lectureStats.avgWatchTime}</span>
              <span className="text-muted-foreground text-sm">{rtl ? 'دقيقة' : 'min'}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
              <div className="h-1.5 flex-1 rounded-full bg-border/50 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-brand-cyan to-brand-blue" style={{ width: '70%' }} />
              </div>
              <span>{rtl ? 'من 60 دقيقة' : 'of 60min'}</span>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ─── UPCOMING LECTURES ─── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-brand-blue-light" />
            <h2 className="text-lg font-bold">{t(locale, 'lectures.upcoming')}</h2>
            <Badge variant="secondary" className="text-xs">{upcomingLectures.length}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {upcomingLectures.map((lecture, idx) => (
            <motion.div
              key={lecture.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.05 }}
              whileHover={{ y: -2 }}
            >
              <Card className="glass rounded-2xl p-5 h-full flex flex-col hover:border-brand-blue/20 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="text-xs bg-brand-purple/15 text-brand-purple-light">
                    {lecture.courseCode}
                  </Badge>
                  <h3 className="text-sm font-semibold truncate">
                    {rtl ? lecture.courseNameAr : lecture.courseName}
                  </h3>
                </div>

                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                  {rtl ? lecture.topicAr : lecture.topic}
                </p>

                <div className="space-y-1.5 text-xs text-muted-foreground flex-1">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                    <span>{rtl ? lecture.instructorAr : lecture.instructor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>{formatDate(lecture.date, locale)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{lecture.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{lecture.room}</span>
                  </div>
                </div>

                <Button
                  variant={reminded.has(lecture.id) ? 'secondary' : 'outline'}
                  size="sm"
                  className="min-h-[40px] rounded-xl mt-4 w-full border-border/50 hover:border-brand-blue/30 transition-all"
                  onClick={() => toggleReminder(lecture.id)}
                >
                  {reminded.has(lecture.id) ? (
                    <>
                      <BellRing className="h-3.5 w-3.5 me-2 text-brand-blue-light" />
                      {rtl ? 'تم التذكير' : 'Reminder Set'}
                    </>
                  ) : (
                    <>
                      <Bell className="h-3.5 w-3.5 me-2" />
                      {rtl ? 'ضبط تذكير' : 'Set Reminder'}
                    </>
                  )}
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ─── RECORDED LECTURES ─── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Play className="h-5 w-5 text-brand-cyan" />
            <h2 className="text-lg font-bold">{t(locale, 'lectures.recordings')}</h2>
            <Badge variant="secondary" className="text-xs">{recordedLectures.length}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recordedLectures.map((lecture, idx) => (
            <motion.div
              key={lecture.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 + idx * 0.05 }}
              whileHover={{ y: -2 }}
            >
              <Card className="glass rounded-2xl overflow-hidden group hover:border-brand-cyan/20 transition-colors">
                {/* Thumbnail */}
                <div className={`relative h-36 bg-gradient-to-br ${lecture.gradient} flex items-center justify-center cursor-pointer`}>
                  <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 group-hover:bg-white/30 transition-all">
                    <Play className="h-6 w-6 text-white fill-white ms-0.5" />
                  </div>
                  {/* Duration badge */}
                  <Badge className="absolute bottom-2 end-2 bg-black/50 text-white text-[10px] border-0 backdrop-blur-sm">
                    {lecture.duration}
                  </Badge>
                  {/* Materials indicators */}
                  <div className="absolute top-2 start-2 flex gap-1">
                    {lecture.hasSlides && (
                      <Badge className="bg-black/50 text-white text-[10px] border-0 backdrop-blur-sm">
                        {rtl ? 'شرائح' : 'Slides'}
                      </Badge>
                    )}
                    {lecture.hasNotes && (
                      <Badge className="bg-black/50 text-white text-[10px] border-0 backdrop-blur-sm">
                        {rtl ? 'ملاحظات' : 'Notes'}
                      </Badge>
                    )}
                  </div>
                </div>

                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {lecture.courseCode}
                    </Badge>
                    <h3 className="text-sm font-semibold truncate">
                      {rtl ? lecture.courseNameAr : lecture.courseName}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <GraduationCap className="h-3 w-3" />
                        {rtl ? lecture.instructorAr : lecture.instructor}
                      </span>
                    </div>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {lecture.views}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(lecture.date, locale)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="min-h-[32px] text-brand-cyan hover:text-brand-cyan-light hover:bg-brand-cyan/10 px-2"
                    >
                      {t(locale, 'lectures.watchRecording')}
                      <ChevronRight className="h-3.5 w-3.5 ms-0.5 rtl:rotate-180" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ─── LECTURE MATERIALS ─── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="h-5 w-5 text-brand-purple-light" />
          <h2 className="text-lg font-bold">{t(locale, 'lectures.materials')}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {courseMaterials.map((material, idx) => (
            <motion.div
              key={material.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + idx * 0.05 }}
              whileHover={{ y: -1 }}
            >
              <Card className="glass rounded-2xl p-5 hover:border-brand-purple/20 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-purple/20 to-brand-blue/20 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-brand-purple-light" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {material.courseCode}
                        </Badge>
                        <h3 className="text-sm font-semibold truncate">
                          {rtl ? material.courseNameAr : material.courseName}
                        </h3>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <BookOpen className="h-3 w-3" />
                          {material.slidesCount} {rtl ? 'شريحة' : 'slides'}
                        </span>
                        <span className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          {material.notesCount} {rtl ? 'ملاحظة' : 'notes'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="ghost" size="sm" className="min-h-[40px] rounded-xl hover:bg-brand-blue/10">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      className="min-h-[40px] rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-semibold"
                    >
                      {t(locale, 'lectures.slides')}
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/* ──── Loading Skeleton ──── */
function LecturesSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>

      {/* Live Now */}
      <Skeleton className="h-32 rounded-2xl" />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>

      {/* Upcoming */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      </div>

      {/* Recordings */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      </div>

      {/* Materials */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
