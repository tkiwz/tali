'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy, Flame, Star, Lock, Award, Zap, Users,
  Crown, Medal, Target, BookOpen, Code, MessageSquare, Heart,
  TrendingUp, CheckCircle2, Sparkles, Shield, Gem, Coffee,
  Rocket, Gift, Coins, Palette, Clock, Bot, Frame, Library,
  GraduationCap, ChevronUp,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

/* ════════════════════════════════════════════════════════════
   DATA TYPES & STATIC DATA
   ════════════════════════════════════════════════════════════ */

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

type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';

interface BadgeItem {
  id: string;
  name: string;
  nameAr: string;
  icon: typeof Trophy;
  rarity: BadgeRarity;
  earned: boolean;
  category: string;
}

interface Challenge {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  icon: typeof Trophy;
  current: number;
  target: number;
  xpReward: number;
  deadline: string;
  deadlineAr: string;
  color: string;
}

interface RewardItem {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  icon: typeof Trophy;
  cost: number;
  color: string;
  bg: string;
}

/* ──── Achievements Data ──── */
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

/* ──── Badge Collection Data ──── */
const badges: BadgeItem[] = [
  { id: 'b1', name: "Dean's List", nameAr: 'قائمة العميد', icon: GraduationCap, rarity: 'legendary', earned: true, category: 'academic' },
  { id: 'b2', name: 'Perfect GPA', nameAr: 'معدل مثالي', icon: Trophy, rarity: 'epic', earned: true, category: 'academic' },
  { id: 'b3', name: 'Course Master', nameAr: 'خبير المقررات', icon: BookOpen, rarity: 'rare', earned: true, category: 'academic' },
  { id: 'b4', name: 'Research Star', nameAr: 'نجم البحث', icon: Star, rarity: 'rare', earned: false, category: 'academic' },
  { id: 'b5', name: 'Community Leader', nameAr: 'قائد المجتمع', icon: Shield, rarity: 'epic', earned: true, category: 'social' },
  { id: 'b6', name: 'Mentor', nameAr: 'مرشد', icon: Heart, rarity: 'rare', earned: true, category: 'social' },
  { id: 'b7', name: 'Team Spirit', nameAr: 'روح الفريق', icon: Users, rarity: 'common', earned: true, category: 'social' },
  { id: 'b8', name: 'Collaborator', nameAr: 'متعاون', icon: Sparkles, rarity: 'common', earned: false, category: 'social' },
  { id: 'b9', name: 'Night Owl', nameAr: 'بومة الليل', icon: Coffee, rarity: 'rare', earned: true, category: 'special' },
  { id: 'b10', name: 'Speed Reader', nameAr: 'قارئ سريع', icon: Rocket, rarity: 'epic', earned: true, category: 'special' },
  { id: 'b11', name: 'First Login', nameAr: 'أول تسجيل دخول', icon: Gem, rarity: 'common', earned: true, category: 'special' },
  { id: 'b12', name: 'Beta Tester', nameAr: 'مختبر تجريبي', icon: Zap, rarity: 'legendary', earned: false, category: 'special' },
];

/* ──── Badge Rarity Config ──── */
const rarityConfig: Record<BadgeRarity, { color: string; bg: string; border: string; glow: string }> = {
  common: { color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20', glow: '' },
  rare: { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', glow: 'hover:glow-blue' },
  epic: { color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', glow: 'hover:glow-purple' },
  legendary: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', glow: 'hover:glow-gold' },
};

/* ──── Challenge Data ──── */
const dailyChallenges: Challenge[] = [
  {
    id: 'dc1',
    title: 'Complete 2 assignments', titleAr: 'أكمل واجبين',
    description: 'Submit any 2 pending assignments', descriptionAr: 'سلّم واجبين معلقين',
    icon: CheckCircle2, current: 1, target: 2, xpReward: 50,
    deadline: 'Today 11:59 PM', deadlineAr: 'اليوم 11:59 م',
    color: '#10B981',
  },
  {
    id: 'dc2',
    title: 'Attend all classes today', titleAr: 'احضر جميع الحصص اليوم',
    description: 'Be present in every scheduled class', descriptionAr: 'كن حاضراً في كل حصة مجدولة',
    icon: BookOpen, current: 3, target: 4, xpReward: 75,
    deadline: 'Today 11:59 PM', deadlineAr: 'اليوم 11:59 م',
    color: '#2563EB',
  },
  {
    id: 'dc3',
    title: 'Answer 5 discussion questions', titleAr: 'أجب على 5 أسئلة نقاش',
    description: 'Reply to 5 questions in discussion forums', descriptionAr: 'رد على 5 أسئلة في المنتديات',
    icon: MessageSquare, current: 2, target: 5, xpReward: 60,
    deadline: 'Today 11:59 PM', deadlineAr: 'اليوم 11:59 م',
    color: '#7C3AED',
  },
];

const weeklyChallenges: Challenge[] = [
  {
    id: 'wc1',
    title: '7-day login streak', titleAr: 'سلسلة دخول 7 أيام',
    description: 'Log in every day this week', descriptionAr: 'سجّل الدخول كل يوم هذا الأسبوع',
    icon: Flame, current: 5, target: 7, xpReward: 200,
    deadline: 'Saturday 11:59 PM', deadlineAr: 'السبت 11:59 م',
    color: '#EF4444',
  },
  {
    id: 'wc2',
    title: 'Read 5 library resources', titleAr: 'اقرأ 5 مصادر من المكتبة',
    description: 'Open and read 5 resources from digital library', descriptionAr: 'افتح واقرأ 5 مصادر من المكتبة الرقمية',
    icon: BookOpen, current: 3, target: 5, xpReward: 150,
    deadline: 'Saturday 11:59 PM', deadlineAr: 'السبت 11:59 م',
    color: '#06B6D4',
  },
];

/* ──── Rewards Store Data ──── */
const rewards: RewardItem[] = [
  {
    id: 'r1', name: 'Profile Themes', nameAr: 'سمات الملف الشخصي',
    description: 'Unlock custom profile colors', descriptionAr: 'افتح ألوان ملف شخصي مخصصة',
    icon: Palette, cost: 50, color: 'text-pink-400', bg: 'bg-pink-500/10',
  },
  {
    id: 'r2', name: 'Extended Deadline Pass', nameAr: 'تمديد الموعد النهائي',
    description: 'Get a 24h extension on one assignment', descriptionAr: 'احصل على تمديد 24 ساعة لواجب واحد',
    icon: Clock, cost: 200, color: 'text-amber-400', bg: 'bg-amber-500/10',
  },
  {
    id: 'r3', name: 'AI Mentor Priority', nameAr: 'أولوية المرشد الذكي',
    description: 'Skip the queue for AI mentor responses', descriptionAr: 'تجاوز الانتظار لردود المرشد الذكي',
    icon: Bot, cost: 100, color: 'text-cyan-400', bg: 'bg-cyan-500/10',
  },
  {
    id: 'r4', name: 'Custom Badge Frame', nameAr: 'إطار شارة مخصص',
    description: 'Add a decorative frame to your badges', descriptionAr: 'أضف إطاراً زخرفياً لشاراتك',
    icon: Frame, cost: 150, color: 'text-purple-400', bg: 'bg-purple-500/10',
  },
  {
    id: 'r5', name: 'Library Premium Access', nameAr: 'وصول مكتبة مميز',
    description: 'Unlock premium library resources', descriptionAr: 'افتح مصادر المكتبة المميزة',
    icon: Library, cost: 300, color: 'text-emerald-400', bg: 'bg-emerald-500/10',
  },
];

/* ──── Leaderboard Data ──── */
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

/* ──── Points Breakdown Data ──── */
const pointsBreakdown = [
  { label: t('en', 'motivation.attendancePoints'), labelAr: 'الحضور', points: 820, color: '#10B981', icon: CheckCircle2 },
  { label: t('en', 'motivation.discussionPoints'), labelAr: 'النقاشات', points: 540, color: '#7C3AED', icon: MessageSquare },
  { label: t('en', 'motivation.studyGroupPoints'), labelAr: 'مجموعات الدراسة', points: 380, color: '#2563EB', icon: Users },
  { label: t('en', 'motivation.assignmentPoints'), labelAr: 'الواجبات', points: 460, color: '#F59E0B', icon: Star },
  { label: t('en', 'motivation.streakBonus'), labelAr: 'مكافأة السلسلة', points: 150, color: '#EF4444', icon: Flame },
  { label: t('en', 'motivation.otherBonus'), labelAr: 'مكافآت أخرى', points: 100, color: '#06B6D4', icon: Sparkles },
];

/* ════════════════════════════════════════════════════════════
   HELPER: Level Title
   ════════════════════════════════════════════════════════════ */
function getLevelTitle(level: number, locale: string): string {
  if (level <= 5) return t(locale, 'motivation.freshman');
  if (level <= 10) return t(locale, 'motivation.scholar');
  if (level <= 15) return t(locale, 'motivation.expert');
  return t(locale, 'motivation.master');
}

/* ════════════════════════════════════════════════════════════
   HELPER: Rank Badge
   ════════════════════════════════════════════════════════════ */
function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-5 w-5 text-amber-400" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-slate-300" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return <span className="text-sm font-bold text-muted-foreground w-5 text-center">{rank}</span>;
}

/* ════════════════════════════════════════════════════════════
   SECTION: Badge Collection
   ════════════════════════════════════════════════════════════ */
function BadgeCollectionSection({ locale, rtl }: { locale: string; rtl: boolean }) {
  const earnedCount = badges.filter(b => b.earned).length;
  const totalCount = badges.length;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
      <Card className="glass rounded-2xl p-5">
        <CardHeader className="p-0 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-brand-purple-light" />
              <CardTitle className="text-base font-semibold">{t(locale, 'motivation.badgeCollection')}</CardTitle>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              {earnedCount}/{totalCount} {t(locale, 'motivation.badgesCollected')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {badges.map((badge, i) => {
              const rc = rarityConfig[badge.rarity];
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.04 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Card className={`rounded-2xl p-3 text-center h-full border transition-shadow ${
                    badge.earned
                      ? `glass ${rc.glow} ${rc.border}`
                      : 'glass-subtle opacity-40 border-border/20'
                  }`}>
                    <div className={`w-10 h-10 rounded-full ${badge.earned ? rc.bg : 'bg-muted/30'} flex items-center justify-center mx-auto mb-2`}>
                      {badge.earned ? (
                        <badge.icon className={`h-5 w-5 ${rc.color}`} />
                      ) : (
                        <Lock className="h-4 w-4 text-muted-foreground/50" />
                      )}
                    </div>
                    <h4 className={`text-[11px] font-semibold mb-1 ${badge.earned ? '' : 'text-muted-foreground'}`}>
                      {rtl ? badge.nameAr : badge.name}
                    </h4>
                    <Badge
                      variant="outline"
                      className={`text-[8px] px-1.5 py-0 ${
                        badge.earned ? `${rc.color} ${rc.border}` : 'text-muted-foreground/40 border-border/20'
                      }`}
                    >
                      {t(locale, `motivation.${badge.rarity}` as keyof typeof import('@/lib/i18n/en.json').motivation)}
                    </Badge>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════
   SECTION: Challenges & Missions
   ════════════════════════════════════════════════════════════ */
function ChallengesSection({ locale, rtl }: { locale: string; rtl: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}>
      <Card className="glass rounded-2xl p-5">
        <CardHeader className="p-0 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-400" />
              <CardTitle className="text-base font-semibold">{t(locale, 'motivation.challenges')}</CardTitle>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              {t(locale, 'motivation.activeChallenges')}: {dailyChallenges.length + weeklyChallenges.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs defaultValue="daily">
            <TabsList className="mb-4 bg-accent/30 w-full sm:w-auto">
              <TabsTrigger value="daily" className="text-xs flex-1 sm:flex-initial">
                {t(locale, 'motivation.dailyChallenges')}
              </TabsTrigger>
              <TabsTrigger value="weekly" className="text-xs flex-1 sm:flex-initial">
                {t(locale, 'motivation.weeklyChallenges')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="daily" className="mt-0">
              <div className="space-y-3">
                {dailyChallenges.map((challenge, i) => {
                  const pct = (challenge.current / challenge.target) * 100;
                  return (
                    <motion.div
                      key={challenge.id}
                      initial={{ opacity: 0, x: rtl ? 8 : -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.06 }}
                    >
                      <Card className="glass-strong rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <div
                            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${challenge.color}15` }}
                          >
                            <challenge.icon className="h-4.5 w-4.5" style={{ color: challenge.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="text-sm font-semibold truncate">
                                {rtl ? challenge.titleAr : challenge.title}
                              </h4>
                              <div className="flex items-center gap-1 shrink-0 ms-2">
                                <Sparkles className="h-3 w-3 text-amber-400" />
                                <span className="text-[10px] font-bold text-amber-400">+{challenge.xpReward} XP</span>
                              </div>
                            </div>
                            <p className="text-[11px] text-muted-foreground mb-2">
                              {rtl ? challenge.descriptionAr : challenge.description}
                            </p>
                            <div className="flex items-center gap-2">
                              <Progress value={pct} className="h-1.5 flex-1" />
                              <span className="text-[10px] font-semibold text-muted-foreground shrink-0">
                                {challenge.current}/{challenge.target}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 mt-1.5">
                              <Clock className="h-3 w-3 text-muted-foreground/60" />
                              <span className="text-[9px] text-muted-foreground/60">
                                {t(locale, 'motivation.deadline')}: {rtl ? challenge.deadlineAr : challenge.deadline}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="weekly" className="mt-0">
              <div className="space-y-3">
                {weeklyChallenges.map((challenge, i) => {
                  const pct = (challenge.current / challenge.target) * 100;
                  return (
                    <motion.div
                      key={challenge.id}
                      initial={{ opacity: 0, x: rtl ? 8 : -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.06 }}
                    >
                      <Card className="glass-strong rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <div
                            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${challenge.color}15` }}
                          >
                            <challenge.icon className="h-4.5 w-4.5" style={{ color: challenge.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="text-sm font-semibold truncate">
                                {rtl ? challenge.titleAr : challenge.title}
                              </h4>
                              <div className="flex items-center gap-1 shrink-0 ms-2">
                                <Sparkles className="h-3 w-3 text-amber-400" />
                                <span className="text-[10px] font-bold text-amber-400">+{challenge.xpReward} XP</span>
                              </div>
                            </div>
                            <p className="text-[11px] text-muted-foreground mb-2">
                              {rtl ? challenge.descriptionAr : challenge.description}
                            </p>
                            <div className="flex items-center gap-2">
                              <Progress value={pct} className="h-1.5 flex-1" />
                              <span className="text-[10px] font-semibold text-muted-foreground shrink-0">
                                {challenge.current}/{challenge.target}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 mt-1.5">
                              <Clock className="h-3 w-3 text-muted-foreground/60" />
                              <span className="text-[9px] text-muted-foreground/60">
                                {t(locale, 'motivation.deadline')}: {rtl ? challenge.deadlineAr : challenge.deadline}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════
   SECTION: Rewards Store
   ════════════════════════════════════════════════════════════ */
function RewardsStoreSection({ locale, rtl }: { locale: string; rtl: boolean }) {
  const availableCoins = 350;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }}>
      <Card className="glass rounded-2xl p-5">
        <CardHeader className="p-0 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-amber-400" />
              <CardTitle className="text-base font-semibold">{t(locale, 'motivation.rewardsStore')}</CardTitle>
            </div>
            <div className="flex items-center gap-1.5">
              <Coins className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-bold text-amber-400">{availableCoins.toLocaleString()}</span>
              <span className="text-[10px] text-muted-foreground">{t(locale, 'motivation.coins')}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {rewards.map((reward, i) => {
              const canAfford = availableCoins >= reward.cost;
              return (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.45 + i * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <Card className="glass-strong rounded-xl p-4 h-full">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg ${reward.bg} flex items-center justify-center shrink-0`}>
                        <reward.icon className={`h-5 w-5 ${reward.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold mb-0.5">
                          {rtl ? reward.nameAr : reward.name}
                        </h4>
                        <p className="text-[10px] text-muted-foreground mb-2.5 leading-relaxed">
                          {rtl ? reward.descriptionAr : reward.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Coins className="h-3 w-3 text-amber-400" />
                            <span className="text-xs font-bold text-amber-400">{reward.cost}</span>
                          </div>
                          <Button
                            size="sm"
                            variant={canAfford ? 'default' : 'outline'}
                            disabled={!canAfford}
                            className={`text-[10px] h-7 px-3 ${
                              canAfford
                                ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white'
                                : 'text-muted-foreground/50'
                            }`}
                          >
                            {canAfford
                              ? t(locale, 'motivation.redeem')
                              : t(locale, 'motivation.notEnoughCoins')
                            }
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════════════════════════ */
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
  const nextLevel = currentLevel + 1;
  const currentStreak = 7;
  const longestStreak = 21;

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold">
          <span className="text-gradient">{t(locale, 'motivation.title')}</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{t(locale, 'motivation.subtitle')}</p>
      </motion.div>

      {/* ── Profile Card + Streaks ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Profile Card with Level Progression */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass rounded-2xl p-5 glow-blue border-gradient h-full">
            <div className="flex flex-col items-center text-center">
              {/* Level Badge Circle */}
              <div className="relative mb-3">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-blue via-brand-purple to-cyan-400 flex items-center justify-center">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <motion.div
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -bottom-1 -end-1 w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center border-2 border-background shadow-lg"
                >
                  <span className="text-[10px] font-black text-white">{currentLevel}</span>
                </motion.div>
              </div>
              <h3 className="text-lg font-bold">{rtl ? 'تركي البلوشي' : 'Turki albalushi'}</h3>
              <div className="flex items-center gap-1.5 mb-1">
                <Badge variant="outline" className="text-[10px] border-brand-purple/30 text-brand-purple-light">
                  {getLevelTitle(currentLevel, locale)}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                {t(locale, 'motivation.level')} {currentLevel}
              </p>

              {/* XP Progress */}
              <div className="w-full space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{t(locale, 'motivation.xpToNextLevel')}</span>
                  <span className="font-semibold">{totalXp} / {maxXp}</span>
                </div>
                <Progress value={(totalXp / maxXp) * 100} className="h-2.5" />
                <p className="text-[10px] text-brand-blue-light">
                  {maxXp - totalXp} XP {rtl ? 'المتبقية' : 'remaining'}
                </p>
              </div>

              {/* Next Level Preview */}
              <div className="mt-4 w-full p-2.5 rounded-xl bg-accent/20 border border-border/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ChevronUp className="h-3.5 w-3.5 text-brand-cyan" />
                    <span className="text-[10px] text-muted-foreground">
                      {t(locale, 'motivation.nextLevelPreview')}
                    </span>
                  </div>
                  <Badge variant="secondary" className="text-[9px] bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20">
                    {t(locale, 'motivation.level')} {nextLevel} — {getLevelTitle(nextLevel, locale)}
                  </Badge>
                </div>
              </div>

              {/* Points Badge */}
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
              <p className="text-3xl font-bold text-gradient mt-1">
                {currentStreak} <span className="text-sm text-muted-foreground font-normal">{t(locale, 'motivation.days')}</span>
              </p>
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
              <p className="text-3xl font-bold text-gradient mt-1">
                {longestStreak} <span className="text-sm text-muted-foreground font-normal">{t(locale, 'motivation.days')}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <Star className="h-3 w-3 text-amber-400" />
                {rtl ? 'رقم شخصي' : 'Personal Record'}
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ── Achievements Grid ── */}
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

      {/* ── Badge Collection ── */}
      <BadgeCollectionSection locale={locale} rtl={rtl} />

      {/* ── Leaderboard + Points Breakdown ── */}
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
                                    <Badge className={`ms-2 text-[9px] bg-brand-blue/15 text-brand-blue-light border-brand-blue/20`}>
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

      {/* ── Challenges & Missions ── */}
      <ChallengesSection locale={locale} rtl={rtl} />

      {/* ── Rewards Store ── */}
      <RewardsStoreSection locale={locale} rtl={rtl} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SKELETON LOADING
   ════════════════════════════════════════════════════════════ */
function MotivationSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48 mb-2" />
      <Skeleton className="h-4 w-72" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
      </div>
      <Skeleton className="h-6 w-48" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[...Array(9)].map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
      </div>
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-64 rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2"><Skeleton className="h-96 rounded-2xl" /></div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-80 rounded-2xl" />
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}
