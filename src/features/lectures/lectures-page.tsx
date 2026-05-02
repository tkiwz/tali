'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  Hand,
  Send,
  TrendingUp,
  Activity,
  Flame,
  SmilePlus,
  Frown,
  HelpCircle,
  ChevronDown,
  ChevronUp,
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
  participationScore: 78,
  notesTaken: 23,
};

/* Engagement sparkline data (last 5 lectures) */
const engagementTrend = [62, 70, 65, 80, 78];

/* Attendance calendar data */
const attendanceDays: Record<number, 'present' | 'absent' | 'late' | 'future'> = {
  1: 'present', 2: 'present', 3: 'present', 4: 'late', 5: 'present',
  6: 'future', 7: 'future', 8: 'present', 9: 'present', 10: 'absent',
  11: 'present', 12: 'present', 13: 'future', 14: 'future', 15: 'late',
  16: 'present', 17: 'present', 18: 'present', 19: 'absent', 20: 'present',
  21: 'future', 22: 'future', 23: 'present', 24: 'present', 25: 'late',
  26: 'present', 27: 'absent', 28: 'present',
};

/* Live poll data */
const pollOptions = [
  { id: 'perfectly', pct: 45 },
  { id: 'mostly', pct: 35 },
  { id: 'partially', pct: 15 },
  { id: 'notAtAll', pct: 5 },
];

/* Reactions data */
const defaultReactions = { '👍': 18, '👎': 2, '🤔': 7, '❓': 5 };

/* Heatmap data: engagement per metric per lecture date */
const heatmapData: { date: string; watching: number; chat: number; questions: number; reactions: number }[] = [
  { date: 'Apr 22', watching: 85, chat: 60, questions: 40, reactions: 70 },
  { date: 'Apr 23', watching: 90, chat: 75, questions: 55, reactions: 80 },
  { date: 'Apr 24', watching: 70, chat: 45, questions: 30, reactions: 50 },
  { date: 'Apr 25', watching: 95, chat: 80, questions: 65, reactions: 90 },
  { date: 'Apr 26', watching: 88, chat: 70, questions: 50, reactions: 75 },
  { date: 'Apr 27', watching: 82, chat: 55, questions: 45, reactions: 60 },
];

/* ──── Helper ──── */
function formatDate(dateStr: string, locale: Locale): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString(locale === 'ar' ? 'ar-OM' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function heatmapColor(value: number): string {
  if (value >= 80) return 'bg-emerald-500';
  if (value >= 60) return 'bg-emerald-400/80';
  if (value >= 40) return 'bg-yellow-400/80';
  if (value >= 20) return 'bg-orange-400/70';
  return 'bg-red-400/60';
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

/* ──── Mini Sparkline ──── */
function MiniSparkline({ data, color = '#2563EB' }: { data: number[]; color?: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const h = 32;
  const w = 80;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = h - ((v - min) / range) * (h - 4) - 2;
        return <circle key={i} cx={x} cy={y} r={2.5} fill={color} />;
      })}
    </svg>
  );
}

/* ──── Progress Ring ──── */
function ProgressRing({ value, size = 56, strokeWidth = 5, color = '#2563EB' }: { value: number; size?: number; strokeWidth?: number; color?: string }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={strokeWidth} className="text-muted/20" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ──── Main Component ──── */
export function LecturesPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [reminded, setReminded] = useState<Set<string>>(new Set());

  /* Live interaction state */
  const [showLivePanel, setShowLivePanel] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [selectedVote, setSelectedVote] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [reactions, setReactions] = useState(defaultReactions);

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

  const toggleReaction = useCallback((emoji: string) => {
    setReactions((prev) => ({
      ...prev,
      [emoji]: (prev[emoji as keyof typeof prev] || 0) + 1,
    }));
  }, []);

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

      {/* ─── LIVE INTERACTION PANEL ─── */}
      <AnimatePresence>
        {showLivePanel && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ delay: 0.08 }}
          >
            <Card className="glass-strong rounded-2xl overflow-hidden border-red-500/20">
              {/* Panel header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <div className="flex items-center gap-2">
                  <PulsingDot />
                  <h3 className="text-sm font-bold">{t(locale, 'lectures.liveInteraction')}</h3>
                  <Badge className="bg-red-500/20 text-red-400 text-[10px] border-0">
                    {liveLecture.viewersCount} {rtl ? 'مشاهد' : 'viewers'}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowLivePanel(false)}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </div>

              <CardContent className="px-5 pb-5 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Left: Raise Hand + Reactions */}
                  <div className="space-y-4">
                    {/* Raise Hand */}
                    <Button
                      variant={handRaised ? 'default' : 'outline'}
                      size="lg"
                      className={`w-full rounded-xl h-14 transition-all font-semibold ${
                        handRaised
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40'
                          : 'border-border/50 hover:border-amber-500/30'
                      }`}
                      onClick={() => setHandRaised(!handRaised)}
                    >
                      <Hand className={`h-5 w-5 me-2 ${handRaised ? 'animate-bounce' : ''}`} />
                      {handRaised
                        ? t(locale, 'lectures.handsRaised')
                        : t(locale, 'lectures.raiseHand')}
                      {handRaised && (
                        <Badge className="ms-2 bg-white/20 text-white border-0 text-xs">
                          {liveLecture.viewersCount + 1}
                        </Badge>
                      )}
                    </Button>

                    {/* Reactions */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-2 font-medium">{t(locale, 'lectures.reactions')}</p>
                      <div className="flex gap-2">
                        {Object.entries(reactions).map(([emoji, count]) => (
                          <motion.button
                            key={emoji}
                            whileTap={{ scale: 0.85 }}
                            whileHover={{ scale: 1.15 }}
                            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-sm"
                            onClick={() => toggleReaction(emoji)}
                          >
                            <span className="text-base">{emoji}</span>
                            <span className="text-xs text-muted-foreground font-medium">{count}</span>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Live Chat Mini Input */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-2 font-medium">{t(locale, 'lectures.liveChat')}</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder={rtl ? 'اكتب رسالة سريعة...' : 'Type a quick message...'}
                          className="flex-1 min-w-0 rounded-xl bg-muted/50 border border-border/30 px-3 py-2.5 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue/30 transition-all"
                        />
                        <Button
                          size="sm"
                          className="rounded-xl h-10 w-10 p-0 bg-gradient-to-r from-brand-blue to-brand-cyan text-white shrink-0"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Right: Live Poll */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Activity className="h-4 w-4 text-brand-purple-light" />
                      <p className="text-xs font-semibold">{t(locale, 'lectures.livePoll')}</p>
                      <Badge className="bg-brand-purple/15 text-brand-purple-light text-[10px] border-0">
                        {t(locale, 'lectures.activePoll')}
                      </Badge>
                    </div>
                    <p className="text-sm mb-3 font-medium">
                      {rtl ? 'ما مدى فهمك للموضوع الأخير؟' : 'How well did you understand the last topic?'}
                    </p>
                    <div className="space-y-2">
                      {pollOptions.map((opt) => {
                        const labelKey = `lectures.${opt.id}` as const;
                        const label = t(locale, labelKey);
                        const isSelected = selectedVote === opt.id;
                        return (
                          <motion.button
                            key={opt.id}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedVote(opt.id)}
                            className={`w-full relative rounded-xl px-4 py-2.5 text-start text-sm transition-all border ${
                              isSelected
                                ? 'border-brand-blue/40 bg-brand-blue/10'
                                : 'border-border/30 bg-muted/30 hover:border-brand-blue/20 hover:bg-muted/50'
                            }`}
                          >
                            {/* Bar fill */}
                            <div
                              className="absolute inset-y-0 start-0 rounded-xl bg-brand-blue/8 transition-all duration-500"
                              style={{ width: `${opt.pct}%` }}
                            />
                            <div className="relative flex items-center justify-between">
                              <span className="font-medium">{label}</span>
                              <span className="text-xs text-muted-foreground ms-2 shrink-0">{opt.pct}%</span>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                    {selectedVote && (
                      <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                        <Badge className="mt-2 bg-emerald-500/15 text-emerald-400 text-xs border-0">
                          ✓ {t(locale, 'lectures.voted')}
                        </Badge>
                      </motion.div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsed live panel button */}
      {!showLivePanel && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Button
            variant="outline"
            className="w-full rounded-xl border-red-500/20 hover:border-red-500/40 text-red-400 h-10"
            onClick={() => setShowLivePanel(true)}
          >
            <ChevronUp className="h-4 w-4 me-2" />
            <PulsingDot />
            <span className="ms-2 text-xs font-medium">{t(locale, 'lectures.liveInteraction')}</span>
          </Button>
        </motion.div>
      )}

      {/* ─── ENHANCED LECTURE STATS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Attendance */}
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

        {/* Participation Score with Ring */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <Flame className="h-4 w-4 text-orange-400" />
                {t(locale, 'lectures.participationScore')}
              </CardTitle>
              <Badge className="bg-orange-500/15 text-orange-400 text-xs">
                {rtl ? 'جيد' : 'Good'}
              </Badge>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center">
                <ProgressRing value={lectureStats.participationScore} color="#F97316" />
                <span className="absolute text-lg font-bold">{lectureStats.participationScore}</span>
              </div>
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{rtl ? 'الأسئلة' : 'Questions'}</span>
                  <span className="font-medium">{lectureStats.questionsAsked}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{rtl ? 'الملاحظات' : 'Notes'}</span>
                  <span className="font-medium">{lectureStats.notesTaken}</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Avg Watch Time + Engagement Trend */}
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
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-emerald-400" />
                {t(locale, 'lectures.engagementTrend')}
              </span>
              <MiniSparkline data={engagementTrend} color="#06B6D4" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ─── SMART ATTENDANCE TRACKING ─── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
        <Card className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-brand-blue-light" />
              <h2 className="text-lg font-bold">{t(locale, 'lectures.attendanceCalendar')}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">{lectureStats.totalAttended}/{lectureStats.totalLectures}</span>
              <Badge className="bg-emerald-500/15 text-emerald-400 text-xs">
                86%
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            {/* Calendar grid */}
            <div className="flex-1 min-w-[260px]">
              <div className="grid grid-cols-7 gap-1.5">
                {/* Day headers */}
                {[...Array(7)].map((_, i) => (
                  <div key={`h-${i}`} className="text-center text-[10px] text-muted-foreground font-medium py-1">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'][i]}
                  </div>
                ))}
                {/* Days grid — start offset for the 1st */}
                {[...Array(3)].map((_, i) => (
                  <div key={`e-${i}`} />
                ))}
                {Object.entries(attendanceDays).map(([day, status]) => {
                  const colorMap = {
                    present: 'bg-emerald-500/80 text-white',
                    absent: 'bg-red-500/70 text-white',
                    late: 'bg-amber-400/80 text-white',
                    future: 'bg-muted/40 text-muted-foreground/50',
                  };
                  return (
                    <div
                      key={`d-${day}`}
                      className={`aspect-square flex items-center justify-center rounded-lg text-xs font-semibold ${colorMap[status]}`}
                      title={`${t(locale, `lectures.${status}` as const)} — ${day}`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend + stats */}
            <div className="flex flex-col justify-center gap-3 shrink-0">
              {[
                { label: t(locale, 'lectures.present'), color: 'bg-emerald-500/80', count: 20 },
                { label: t(locale, 'lectures.absent'), color: 'bg-red-500/70', count: 3 },
                { label: t(locale, 'lectures.late'), color: 'bg-amber-400/80', count: 4 },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs">
                  <div className={`w-3 h-3 rounded ${item.color}`} />
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-semibold ms-1">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ─── ENGAGEMENT HEATMAP ─── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
        <Card className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-5 w-5 text-brand-purple-light" />
            <h2 className="text-lg font-bold">{t(locale, 'lectures.engagementHeatmap')}</h2>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[420px]">
              {/* Heatmap grid */}
              <div className="space-y-2">
                {/* Header row: dates */}
                <div className="flex items-center gap-2 ps-24">
                  {heatmapData.map((d) => (
                    <div key={d.date} className="flex-1 text-center text-[10px] text-muted-foreground font-medium">
                      {d.date}
                    </div>
                  ))}
                </div>

                {/* Metric rows */}
                {[
                  { key: 'watching', label: t(locale, 'lectures.watching'), icon: <Eye className="h-3 w-3" /> },
                  { key: 'chat', label: t(locale, 'lectures.questioning'), icon: <MessageSquare className="h-3 w-3" /> },
                  { key: 'questions', label: t(locale, 'lectures.engagementMetrics'), icon: <HelpCircle className="h-3 w-3" /> },
                  { key: 'reactions', label: t(locale, 'lectures.reacting'), icon: <SmilePlus className="h-3 w-3" /> },
                ].map((row) => (
                  <div key={row.key} className="flex items-center gap-2">
                    <div className="w-24 shrink-0 flex items-center gap-1.5 text-xs text-muted-foreground truncate">
                      {row.icon}
                      <span className="truncate">{row.label}</span>
                    </div>
                    {heatmapData.map((d) => {
                      const value = d[row.key as keyof typeof d] as number;
                      return (
                        <div
                          key={`${row.key}-${d.date}`}
                          className={`flex-1 h-8 rounded-md ${heatmapColor(value)} flex items-center justify-center text-[10px] text-white/90 font-medium`}
                        >
                          {value}%
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Legend */}
              <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-border/30">
                <span className="text-[10px] text-muted-foreground">{rtl ? 'التفاوت' : 'Engagement'}</span>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-red-400/60" />
                  <div className="w-3 h-3 rounded bg-orange-400/70" />
                  <div className="w-3 h-3 rounded bg-yellow-400/80" />
                  <div className="w-3 h-3 rounded bg-emerald-400/80" />
                  <div className="w-3 h-3 rounded bg-emerald-500" />
                </div>
                <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                  <span>{rtl ? 'منخفض' : 'Low'}</span>
                  <span className="mx-1">—</span>
                  <span>{rtl ? 'مرتفع' : 'High'}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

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

      {/* Live Interaction */}
      <Skeleton className="h-56 rounded-2xl" />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>

      {/* Attendance Calendar */}
      <Skeleton className="h-44 rounded-2xl" />

      {/* Heatmap */}
      <Skeleton className="h-40 rounded-2xl" />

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
