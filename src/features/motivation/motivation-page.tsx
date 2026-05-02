'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy, Flame, Star, Lock, Award, Zap, Users,
  Crown, Medal, Target, BookOpen, Code, MessageSquare, Heart,
  TrendingUp, CheckCircle2, Sparkles,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Data ──── */
interface Achievement {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  icon: typeof Trophy;
  color: string;
  bg: string;
  earned: boolean;
  earnedDate?: string;
  earnedDateAr?: string;
}

const achievements: Achievement[] = [
  {
    id: 'a1', name: 'Perfect Attendance', nameAr: 'حضور مثالي',
    description: 'Attended all classes for 30 days', descriptionAr: 'حضور جميع الحصص لمدة 30 يوم',
    icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10',
    earned: true, earnedDate: 'Dec 15, 2024', earnedDateAr: '15 ديسمبر 2024',
  },
  {
    id: 'a2', name: 'Top Grader', nameAr: 'متفوق درجات',
    description: 'Achieved A in 3+ courses in one semester', descriptionAr: 'الحصول على تقدير A في 3+ مقررات في فصل واحد',
    icon: Medal, color: 'text-amber-400', bg: 'bg-amber-500/10',
    earned: true, earnedDate: 'Nov 28, 2024', earnedDateAr: '28 نوفمبر 2024',
  },
  {
    id: 'a3', name: 'Helpful Peer', nameAr: 'زميل مُساعد',
    description: 'Answered 50+ questions in discussions', descriptionAr: 'الإجابة على 50+ سؤال في النقاشات',
    icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10',
    earned: true, earnedDate: 'Dec 1, 2024', earnedDateAr: '1 ديسمبر 2024',
  },
  {
    id: 'a4', name: 'Early Bird', nameAr: 'الطائر المبكر',
    description: 'Logged in before 7 AM for 10 days', descriptionAr: 'تسجيل الدخول قبل الساعة 7 صباحاً لمدة 10 أيام',
    icon: Zap, color: 'text-brand-blue-light', bg: 'bg-brand-blue/10',
    earned: true, earnedDate: 'Dec 10, 2024', earnedDateAr: '10 ديسمبر 2024',
  },
  {
    id: 'a5', name: 'Bookworm', nameAr: 'القارئ النهم',
    description: 'Read 20 resources from the library', descriptionAr: 'قراءة 20 مصدر من المكتبة',
    icon: BookOpen, color: 'text-cyan-400', bg: 'bg-cyan-500/10',
    earned: true, earnedDate: 'Dec 5, 2024', earnedDateAr: '5 ديسمبر 2024',
  },
  {
    id: 'a6', name: 'Team Player', nameAr: 'لاعب فريق',
    description: 'Joined 3+ study groups and contributed', descriptionAr: 'الانضمام لـ 3+ مجموعات دراسة والمساهمة',
    icon: Users, color: 'text-brand-purple-light', bg: 'bg-brand-purple/10',
    earned: true, earnedDate: 'Dec 12, 2024', earnedDateAr: '12 ديسمبر 2024',
  },
  {
    id: 'a7', name: 'Code Master', nameAr: 'محترف البرمجة',
    description: 'Completed all coding assignments with A grade', descriptionAr: 'إكمال جميع واجبات البرمجة بتقدير A',
    icon: Code, color: 'text-green-400', bg: 'bg-green-500/10',
    earned: false,
  },
  {
    id: 'a8', name: 'Discussion King', nameAr: 'ملك النقاشات',
    description: 'Start 10+ discussions with 20+ replies each', descriptionAr: 'بدء 10+ نقاشات بـ 20+ رد لكل منها',
    icon: MessageSquare, color: 'text-orange-400', bg: 'bg-orange-500/10',
    earned: false,
  },
  {
    id: 'a9', name: 'Streak Legend', nameAr: 'أسطورة السلاسل',
    description: 'Maintain a 30-day login streak', descriptionAr: 'الحفاظ على سلسلة تسجيل دخول 30 يوم',
    icon: Flame, color: 'text-red-400', bg: 'bg-red-500/10',
    earned: false,
  },
];

interface LeaderboardEntry {
  rank: number;
  name: string;
  nameAr: string;
  points: number;
  level: number;
  isMe?: boolean;
}

const weeklyLeaderboard: LeaderboardEntry[] = [
  { rank: 1, name: 'Ahmed Al-Rawahi', nameAr: 'أحمد الرواحي', points: 4850, level: 15 },
  { rank: 2, name: 'Sara Al-Habsi', nameAr: 'سارة الحبسي', points: 4620, level: 14 },
  { rank: 3, name: 'Fatma Al-Kindi', nameAr: 'فاطمة الكندي', points: 4380, level: 14 },
  { rank: 4, name: 'Khalid Al-Siyabi', nameAr: 'خالد السيابي', points: 4100, level: 13 },
  { rank: 5, name: 'Turki albalushi', nameAr: 'تركي البلوشي', points: 3890, level: 12, isMe: true },
  { rank: 6, name: 'Noor Al-Balushi', nameAr: 'نور البلوشي', points: 3650, level: 12 },
  { rank: 7, name: 'Mohammed Al-Habsi', nameAr: 'محمد الحبسي', points: 3420, level: 11 },
  { rank: 8, name: 'Layla Al-Siyabi', nameAr: 'ليلى السيابي', points: 3200, level: 11 },
  { rank: 9, name: 'Omar Al-Rawahi', nameAr: 'عمر الرواحي', points: 2980, level: 10 },
  { rank: 10, name: 'Hind Al-Kindi', nameAr: 'هند الكندي', points: 2750, level: 10 },
];

const monthlyLeaderboard: LeaderboardEntry[] = [
  { rank: 1, name: 'Sara Al-Habsi', nameAr: 'سارة الحبسي', points: 18200, level: 14 },
  { rank: 2, name: 'Ahmed Al-Rawahi', nameAr: 'أحمد الرواحي', points: 17500, level: 15 },
  { rank: 3, name: 'Turki albalushi', nameAr: 'تركي البلوشي', points: 15800, level: 12, isMe: true },
  { rank: 4, name: 'Fatma Al-Kindi', nameAr: 'فاطمة الكندي', points: 15200, level: 14 },
  { rank: 5, name: 'Khalid Al-Siyabi', nameAr: 'خالد السيابي', points: 14800, level: 13 },
  { rank: 6, name: 'Noor Al-Balushi', nameAr: 'نور البلوشي', points: 13400, level: 12 },
  { rank: 7, name: 'Mohammed Al-Habsi', nameAr: 'محمد الحبسي', points: 12600, level: 11 },
  { rank: 8, name: 'Layla Al-Siyabi', nameAr: 'ليلى السيابي', points: 11200, level: 11 },
  { rank: 9, name: 'Omar Al-Rawahi', nameAr: 'عمر الرواحي', points: 10500, level: 10 },
  { rank: 10, name: 'Hind Al-Kindi', nameAr: 'هند الكندي', points: 9800, level: 10 },
];

const allTimeLeaderboard: LeaderboardEntry[] = [
  { rank: 1, name: 'Ahmed Al-Rawahi', nameAr: 'أحمد الرواحي', points: 52400, level: 15 },
  { rank: 2, name: 'Sara Al-Habsi', nameAr: 'سارة الحبسي', points: 48900, level: 14 },
  { rank: 3, name: 'Fatma Al-Kindi', nameAr: 'فاطمة الكندي', points: 45600, level: 14 },
  { rank: 4, name: 'Khalid Al-Siyabi', nameAr: 'خالد السيابي', points: 42300, level: 13 },
  { rank: 5, name: 'Turki albalushi', nameAr: 'تركي البلوشي', points: 38500, level: 12, isMe: true },
  { rank: 6, name: 'Noor Al-Balushi', nameAr: 'نور البلوشي', points: 35800, level: 12 },
  { rank: 7, name: 'Mohammed Al-Habsi', nameAr: 'محمد الحبسي', points: 32100, level: 11 },
  { rank: 8, name: 'Layla Al-Siyabi', nameAr: 'ليلى السيابي', points: 28400, level: 11 },
  { rank: 9, name: 'Omar Al-Rawahi', nameAr: 'عمر الرواحي', points: 25200, level: 10 },
  { rank: 10, name: 'Hind Al-Kindi', nameAr: 'هند الكندي', points: 22100, level: 10 },
];

const pointsBreakdown = [
  { label: t('en', 'motivation.attendancePoints'), labelAr: 'الحضور', points: 820, color: '#10B981', icon: CheckCircle2 },
  { label: t('en', 'motivation.discussionPoints'), labelAr: 'النقاشات', points: 540, color: '#7C3AED', icon: MessageSquare },
  { label: t('en', 'motivation.studyGroupPoints'), labelAr: 'مجموعات الدراسة', points: 380, color: '#2563EB', icon: Users },
  { label: t('en', 'motivation.assignmentPoints'), labelAr: 'الواجبات', points: 460, color: '#F59E0B', icon: Star },
  { label: t('en', 'motivation.streakBonus'), labelAr: 'مكافأة السلسلة', points: 150, color: '#EF4444', icon: Flame },
  { label: t('en', 'motivation.otherBonus'), labelAr: 'مكافآت أخرى', points: 100, color: '#06B6D4', icon: Sparkles },
];

/* ──── Rank Badge ──── */
function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-5 w-5 text-amber-400" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-slate-300" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return <span className="text-sm font-bold text-muted-foreground w-5 text-center">{rank}</span>;
}

/* ──── Page ──── */
export function MotivationPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const rtl = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <MotivationSkeleton />;

  const totalXp = 2450;
  const maxXp = 3000;
  const currentLevel = 12;
  const currentStreak = 7;
  const longestStreak = 21;

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold">
          <span className="text-gradient">{t(locale, 'motivation.title')}</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{t(locale, 'motivation.subtitle')}</p>
      </motion.div>

      {/* Profile Card + Streaks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass rounded-2xl p-5 glow-blue border-gradient h-full">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-blue via-brand-purple to-cyan-400 flex items-center justify-center mb-3">
                <Trophy className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-lg font-bold">{rtl ? 'تركي البلوشي' : 'Turki albalushi'}</h3>
              <p className="text-xs text-muted-foreground mb-4">
                {t(locale, 'motivation.level')} {currentLevel}
              </p>
              <div className="w-full space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{t(locale, 'motivation.xpToNextLevel')}</span>
                  <span className="font-semibold">{totalXp} / {maxXp}</span>
                </div>
                <Progress value={(totalXp / maxXp) * 100} className="h-2.5" />
                <p className="text-[10px] text-brand-blue-light">{maxXp - totalXp} XP {rtl ? 'المتبقية' : 'remaining'}</p>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Badge className="bg-gradient-to-r from-brand-blue to-brand-purple text-white text-xs px-3 py-1">
                  <Star className={`h-3 w-3 ${rtl ? 'ml-1' : 'mr-1'}`} />
                  {totalXp.toLocaleString()} {t(locale, 'motivation.points')}
                </Badge>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Current Streak */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="glass rounded-2xl p-5 h-full">
            <div className="flex flex-col items-center text-center justify-center h-full">
              <div className="relative mb-3">
                <Flame className="h-14 w-14 text-orange-400 animate-pulse" />
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute -top-1 -end-1 w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center"
                >
                  <span className="text-[10px] font-bold text-orange-400">{currentStreak}</span>
                </motion.div>
              </div>
              <h3 className="text-base font-semibold">{t(locale, 'motivation.currentStreak')}</h3>
              <p className="text-3xl font-bold text-gradient mt-1">{currentStreak} <span className="text-sm text-muted-foreground font-normal">{t(locale, 'motivation.days')}</span></p>
              <p className="text-xs text-orange-400 mt-1 flex items-center gap-1">
                <Flame className="h-3 w-3" />
                {t(locale, 'motivation.streakFire')}
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Longest Streak */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass rounded-2xl p-5 h-full">
            <div className="flex flex-col items-center text-center justify-center h-full">
              <div className="relative mb-3">
                <Trophy className="h-14 w-14 text-amber-400" />
              </div>
              <h3 className="text-base font-semibold">{t(locale, 'motivation.longestStreak')}</h3>
              <p className="text-3xl font-bold text-gradient mt-1">{longestStreak} <span className="text-sm text-muted-foreground font-normal">{t(locale, 'motivation.days')}</span></p>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <Star className="h-3 w-3 text-amber-400" />
                {rtl ? 'رقم شخصي' : 'Personal Record'}
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Achievements Grid */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <div className="flex items-center gap-2 mb-4">
          <Award className="h-5 w-5 text-brand-blue-light" />
          <h2 className="text-base font-semibold">{t(locale, 'motivation.recentAchievements')}</h2>
          <Badge variant="secondary" className="text-[10px]">{achievements.filter(a => a.earned).length}/9</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {achievements.map((ach, i) => (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25 + i * 0.04 }}
              whileHover={{ scale: 1.03 }}
            >
              <Card className={`rounded-2xl p-4 text-center h-full transition-shadow ${
                ach.earned ? 'glass hover:glow-blue' : 'glass-subtle opacity-50'
              }`}>
                <div className={`w-12 h-12 rounded-xl ${ach.earned ? ach.bg : 'bg-muted/30'} flex items-center justify-center mx-auto mb-3`}>
                  {ach.earned ? (
                    <ach.icon className={`h-6 w-6 ${ach.color}`} />
                  ) : (
                    <Lock className="h-5 w-5 text-muted-foreground/50" />
                  )}
                </div>
                <h4 className={`text-xs font-semibold mb-1 ${ach.earned ? '' : 'text-muted-foreground'}`}>
                  {rtl ? ach.nameAr : ach.name}
                </h4>
                <p className="text-[10px] text-muted-foreground leading-relaxed mb-2">
                  {rtl ? ach.descriptionAr : ach.description}
                </p>
                {ach.earned && ach.earnedDate && (
                  <p className="text-[9px] text-muted-foreground/70">
                    {t(locale, 'motivation.earnedOn')} {rtl ? ach.earnedDateAr : ach.earnedDate}
                  </p>
                )}
                {!ach.earned && (
                  <Badge variant="outline" className="text-[9px] text-muted-foreground/50 border-border/30 mt-1">
                    {t(locale, 'motivation.locked')}
                  </Badge>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Leaderboard + Points Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Leaderboard */}
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="glass rounded-2xl p-5">
              <CardHeader className="p-0 pb-4">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-400" />
                  <CardTitle className="text-base font-semibold">{t(locale, 'motivation.leaderboard')}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Tabs defaultValue="weekly">
                  <TabsList className="mb-4 bg-accent/30 w-full sm:w-auto">
                    <TabsTrigger value="weekly" className="text-xs flex-1 sm:flex-initial">{t(locale, 'motivation.weekly')}</TabsTrigger>
                    <TabsTrigger value="monthly" className="text-xs flex-1 sm:flex-initial">{t(locale, 'motivation.monthly')}</TabsTrigger>
                    <TabsTrigger value="allTime" className="text-xs flex-1 sm:flex-initial">{t(locale, 'motivation.allTime')}</TabsTrigger>
                  </TabsList>

                  {(['weekly', 'monthly', 'allTime'] as const).map(period => {
                    const data = period === 'weekly' ? weeklyLeaderboard : period === 'monthly' ? monthlyLeaderboard : allTimeLeaderboard;
                    return (
                      <TabsContent key={period} value={period} className="mt-0">
                        <div className="space-y-1.5 max-h-96 overflow-y-auto custom-scrollbar">
                          {data.map((entry, i) => (
                            <motion.div
                              key={entry.rank}
                              initial={{ opacity: 0, x: rtl ? 8 : -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.03 }}
                              className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors ${
                                entry.isMe
                                  ? 'bg-brand-blue/10 border border-brand-blue/20'
                                  : 'hover:bg-accent/30'
                              }`}
                            >
                              <div className="w-7 flex justify-center shrink-0">
                                <RankBadge rank={entry.rank} />
                              </div>
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                entry.isMe
                                  ? 'bg-gradient-to-br from-brand-blue to-brand-purple text-white'
                                  : 'bg-accent/50 text-muted-foreground'
                              }`}>
                                {(rtl ? entry.nameAr : entry.name).charAt(0)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm font-medium truncate ${entry.isMe ? 'text-gradient' : ''}`}>
                                  {rtl ? entry.nameAr : entry.name}
                                  {entry.isMe && (
                                    <Badge className={`ms-2 text-[9px] bg-brand-blue/15 text-brand-blue-light border-brand-blue/20 ${rtl ? 'ml-2' : 'mr-2'}`}>
                                      {t(locale, 'nav.profile')}
                                    </Badge>
                                  )}
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                  {t(locale, 'motivation.level')} {entry.level}
                                </p>
                              </div>
                              <div className="text-end shrink-0">
                                <p className="text-sm font-bold text-gradient">{entry.points.toLocaleString()}</p>
                                <p className="text-[9px] text-muted-foreground">{t(locale, 'motivation.points')}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </TabsContent>
                    );
                  })}
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Points Breakdown */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card className="glass rounded-2xl p-5 h-full">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Target className="h-4 w-4 text-cyan-400" />
                {t(locale, 'motivation.pointsBreakdown')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              {pointsBreakdown.map((item, i) => {
                const maxPoints = 1000;
                const pct = Math.min((item.points / maxPoints) * 100, 100);
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: rtl ? 8 : -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.05 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <item.icon className="h-3.5 w-3.5" style={{ color: item.color }} />
                        <span className="text-xs">{rtl ? item.labelAr : item.label}</span>
                      </div>
                      <span className="text-xs font-semibold">{item.points.toLocaleString()}</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </motion.div>
                );
              })}
              <div className="mt-4 pt-4 border-t border-border/30">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{t(locale, 'motivation.totalPoints')}</span>
                  <span className="text-lg font-bold text-gradient">2,450</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

/* ──── Skeleton ──── */
function MotivationSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48 mb-2" />
      <Skeleton className="h-4 w-72" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[...Array(9)].map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2"><Skeleton className="h-96 rounded-2xl" /></div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}
