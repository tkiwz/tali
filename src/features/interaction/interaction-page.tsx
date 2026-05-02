'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Users, Send, Plus, Circle, Search,
  ChevronRight, UserPlus, LogOut, MessageCircle,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Data ──── */
interface Discussion {
  id: string;
  title: string;
  titleAr: string;
  course: string;
  courseAr: string;
  author: string;
  authorAr: string;
  replies: number;
  lastActivity: string;
  isJoined?: boolean;
}

interface StudyGroup {
  id: string;
  name: string;
  nameAr: string;
  course: string;
  courseAr: string;
  members: number;
  maxMembers: number;
  isJoined?: boolean;
  avatars: string[];
}

interface Conversation {
  id: string;
  name: string;
  nameAr: string;
  lastMessage: string;
  lastMessageAr: string;
  time: string;
  unread: number;
  online: boolean;
}

const discussions: Discussion[] = [
  {
    id: 'd1', title: 'Best resources for Database Design?', titleAr: 'أفضل مصادر لتصميم قواعد البيانات؟',
    course: 'CS340', courseAr: 'CS340', author: 'Sara Al-Habsi', authorAr: 'سارة الحبسي',
    replies: 24, lastActivity: '2h ago', isJoined: true,
  },
  {
    id: 'd2', title: 'Study tips for Linear Algebra final', titleAr: 'نصائح مذاكرة نهائي الجبر الخطي',
    course: 'MATH301', courseAr: 'MATH301', author: 'Khalid Al-Siyabi', authorAr: 'خالد السيابي',
    replies: 18, lastActivity: '5h ago',
  },
  {
    id: 'd3', title: 'Agile vs Waterfall: Which one is better?', titleAr: 'أجايل مقابل الشلال: أيهما أفضل؟',
    course: 'SE301', courseAr: 'SE301', author: 'Fatma Al-Rawahi', authorAr: 'فاطمة الرواحي',
    replies: 42, lastActivity: '1d ago', isJoined: true,
  },
  {
    id: 'd4', title: 'How to prepare for technical interviews?', titleAr: 'كيف تستعد للمقابلات التقنية؟',
    course: 'General', courseAr: 'عام', author: 'Ahmed Al-Balushi', authorAr: 'أحمد البلوشي',
    replies: 56, lastActivity: '3h ago',
  },
  {
    id: 'd5', title: 'Data Structures project ideas', titleAr: 'أفكار مشاريع هياكل البيانات',
    course: 'CS210', courseAr: 'CS210', author: 'Noor Al-Kindi', authorAr: 'نور الكندي',
    replies: 12, lastActivity: '8h ago',
  },
];

const studyGroups: StudyGroup[] = [
  {
    id: 'g1', name: 'Database Warriors', nameAr: 'محاربو قواعد البيانات',
    course: 'CS340', courseAr: 'CS340', members: 8, maxMembers: 10, isJoined: true,
    avatars: ['#2563EB', '#7C3AED', '#06B6D4', '#F59E0B'],
  },
  {
    id: 'g2', name: 'Algebra Study Circle', nameAr: 'حلقة دراسة الجبر',
    course: 'MATH301', courseAr: 'MATH301', members: 5, maxMembers: 8,
    avatars: ['#10B981', '#EF4444', '#EC4899'],
  },
  {
    id: 'g3', name: 'Code Review Club', nameAr: 'نادي مراجعة الكود',
    course: 'SE301', courseAr: 'SE301', members: 12, maxMembers: 15, isJoined: true,
    avatars: ['#2563EB', '#F59E0B', '#10B981', '#7C3AED', '#06B6D4'],
  },
  {
    id: 'g4', name: 'Network Nerds', nameAr: 'أنشطة الشبكات',
    course: 'CS401', courseAr: 'CS401', members: 3, maxMembers: 10,
    avatars: ['#F59E0B', '#EF4444'],
  },
];

const conversations: Conversation[] = [
  {
    id: 'c1', name: 'Sara Al-Habsi', nameAr: 'سارة الحبسي',
    lastMessage: 'Did you finish the ER diagram?', lastMessageAr: 'هل أنهيت مخطط ER؟',
    time: '2m', unread: 3, online: true,
  },
  {
    id: 'c2', name: 'Khalid Al-Siyabi', nameAr: 'خالد السيابي',
    lastMessage: 'The study session is at 4pm', lastMessageAr: 'جلسة الدراسة في الساعة 4 عصراً',
    time: '15m', unread: 0, online: true,
  },
  {
    id: 'c3', name: 'Fatma Al-Rawahi', nameAr: 'فاطمة الرواحي',
    lastMessage: 'Thanks for the notes!', lastMessageAr: 'شكراً على الملاحظات!',
    time: '1h', unread: 0, online: false,
  },
];

/* ──── Avatar Stack ──── */
function AvatarStack({ colors, max = 4 }: { colors: string[]; max?: number }) {
  const shown = colors.slice(0, max);
  const extra = colors.length - max;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((color, i) => (
        <div
          key={i}
          className="w-6 h-6 rounded-full border-2 border-background flex items-center justify-center text-[8px] font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {String.fromCharCode(65 + i)}
        </div>
      ))}
      {extra > 0 && (
        <div className="w-6 h-6 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[8px] font-semibold text-muted-foreground">
          +{extra}
        </div>
      )}
    </div>
  );
}

/* ──── Page ──── */
export function InteractionPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [discData, setDiscData] = useState<Discussion[]>(discussions);
  const [groupData, setGroupData] = useState<StudyGroup[]>(studyGroups);
  const rtl = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const toggleJoinDiscussion = (id: string) => {
    setDiscData(prev => prev.map(d => d.id === id ? { ...d, isJoined: !d.isJoined } : d));
  };

  const toggleJoinGroup = (id: string) => {
    setGroupData(prev => prev.map(g => {
      if (g.id !== id) return g;
      const joined = !g.isJoined;
      return { ...g, isJoined: joined, members: joined ? g.members + 1 : g.members - 1 };
    }));
  };

  if (loading) return <InteractionSkeleton />;

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl sm:text-3xl font-bold">
            <span className="text-gradient">{t(locale, 'interaction.title')}</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{t(locale, 'interaction.subtitle')}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass text-xs">
            <Circle className="h-2 w-2 fill-emerald-400 text-emerald-400" />
            <span className="text-emerald-400 font-medium">24</span>
            <span className="text-muted-foreground">{t(locale, 'interaction.onlineMembers')}</span>
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Tabs defaultValue="discussions">
          <TabsList className="bg-accent/30">
            <TabsTrigger value="discussions" className="text-xs gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {t(locale, 'interaction.discussions')}
            </TabsTrigger>
            <TabsTrigger value="groups" className="text-xs gap-1">
              <Users className="h-3.5 w-3.5" />
              {t(locale, 'interaction.studyGroups')}
            </TabsTrigger>
            <TabsTrigger value="messages" className="text-xs gap-1 relative">
              <MessageCircle className="h-3.5 w-3.5" />
              {t(locale, 'interaction.messages')}
              <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-red-500 text-[9px] text-white flex items-center justify-center font-bold">3</span>
            </TabsTrigger>
          </TabsList>

          {/* ── Discussions Tab ── */}
          <TabsContent value="discussions" className="mt-4 space-y-3">
            {discData.map((disc, i) => (
              <motion.div
                key={disc.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="glass rounded-2xl p-4 hover:glow-blue transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="text-sm font-semibold truncate">{rtl ? disc.titleAr : disc.title}</h3>
                        <Badge variant="secondary" className="text-[10px] shrink-0">{disc.course}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {t(locale, 'interaction.startedBy')} {rtl ? disc.authorAr : disc.author}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {disc.replies} {t(locale, 'interaction.replies')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Circle className="h-2 w-2 text-muted-foreground/50" />
                          {disc.lastActivity}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant={disc.isJoined ? 'secondary' : 'outline'}
                      size="sm"
                      className={`min-h-[36px] rounded-xl text-xs shrink-0 ${
                        disc.isJoined
                          ? 'bg-brand-blue/15 text-brand-blue-light border-brand-blue/20'
                          : 'border-brand-blue/30 text-brand-blue-light hover:bg-brand-blue/10'
                      }`}
                      onClick={() => toggleJoinDiscussion(disc.id)}
                    >
                      {disc.isJoined ? (
                        <>
                          <CheckIcon className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
                          {rtl ? 'منضم' : 'Joined'}
                        </>
                      ) : (
                        <>
                          <UserPlus className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
                          {t(locale, 'interaction.join')}
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </TabsContent>

          {/* ── Study Groups Tab ── */}
          <TabsContent value="groups" className="mt-4 space-y-3">
            {groupData.map((group, i) => (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="glass rounded-2xl p-4 hover:glow-purple transition-shadow">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-brand-purple/10 flex items-center justify-center shrink-0">
                        <Users className="h-5 w-5 text-brand-purple-light" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold truncate">{rtl ? group.nameAr : group.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="secondary" className="text-[10px]">{group.course}</Badge>
                          <span className="text-[10px] text-muted-foreground">
                            {group.members}/{group.maxMembers} {t(locale, 'interaction.members')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <AvatarStack colors={group.avatars} />
                      <Button
                        variant={group.isJoined ? 'secondary' : 'outline'}
                        size="sm"
                        className={`min-h-[36px] rounded-xl text-xs shrink-0 ${
                          group.isJoined
                            ? 'bg-brand-purple/15 text-brand-purple-light border-brand-purple/20'
                            : 'border-brand-purple/30 text-brand-purple-light hover:bg-brand-purple/10'
                        }`}
                        onClick={() => toggleJoinGroup(group.id)}
                      >
                        {group.isJoined ? (
                          <>
                            <LogOut className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
                            {t(locale, 'interaction.leave')}
                          </>
                        ) : (
                          <>
                            <UserPlus className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
                            {t(locale, 'interaction.join')}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </TabsContent>

          {/* ── Messages Tab ── */}
          <TabsContent value="messages" className="mt-4 space-y-3">
            {conversations.map((conv, i) => (
              <motion.div
                key={conv.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.005 }}
              >
                <Card className="glass rounded-2xl p-4 hover:glow-cyan transition-shadow cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center text-white text-sm font-bold">
                        {rtl ? conv.nameAr.charAt(0) : conv.name.charAt(0)}
                      </div>
                      {conv.online && (
                        <div className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-background" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className="text-sm font-semibold truncate">{rtl ? conv.nameAr : conv.name}</h3>
                        <span className="text-[10px] text-muted-foreground shrink-0 ms-2">{conv.time}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground truncate">
                          {rtl ? conv.lastMessageAr : conv.lastMessage}
                        </p>
                        {conv.unread > 0 && (
                          <Badge className="bg-red-500 text-white text-[10px] min-w-[20px] h-5 flex items-center justify-center rounded-full shrink-0 ms-2">
                            {conv.unread}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <ChevronRight className={`h-4 w-4 text-muted-foreground shrink-0 ${rtl ? 'rotate-180' : ''}`} />
                  </div>
                </Card>
              </motion.div>
            ))}
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-20 lg:bottom-6 end-4 md:end-8 flex flex-col gap-2 z-40">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            className="w-12 h-12 rounded-full bg-gradient-to-r from-brand-blue to-brand-purple text-white shadow-lg glow-blue"
            size="icon"
          >
            <Plus className="h-5 w-5" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

/* ──── Check Icon ──── */
function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/* ──── Skeleton ──── */
function InteractionSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48 mb-2" />
      <Skeleton className="h-4 w-72" />
      <div className="flex gap-2">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-9 w-28 rounded-lg" />)}
      </div>
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
    </div>
  );
}
