'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Users, Send, Plus, Circle, Search,
  ChevronRight, UserPlus, LogOut, MessageCircle, HelpCircle,
  ChevronUp, ChevronDown, CheckCircle2, Pin, AlertTriangle,
  Link2, CheckCheck, Tag, FileText, BookmarkPlus, MoreHorizontal,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Data Interfaces ──── */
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
  isPinned?: boolean;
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

interface QAItem {
  id: string;
  question: string;
  questionAr: string;
  course: string;
  courseAr: string;
  askedBy: string;
  askedByAr: string;
  upvotes: number;
  downvotes: number;
  answers: number;
  hasBestAnswer: boolean;
  tags: string[];
  time: string;
}

/* ──── Data ──── */
const discussions: Discussion[] = [
  {
    id: 'd1', title: 'Best resources for Database Design?', titleAr: 'أفضل مصادر لتصميم قواعد البيانات؟',
    course: 'CS340', courseAr: 'CS340', author: 'Sara Al-Habsi', authorAr: 'سارة الحبسي',
    replies: 24, lastActivity: '2h ago', isJoined: true, isPinned: true,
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
    replies: 56, lastActivity: '3h ago', isPinned: true,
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

const qaItems: QAItem[] = [
  {
    id: 'q1',
    question: 'What is the difference between 3NF and BCNF in database normalization?',
    questionAr: 'ما الفرق بين النموذج الثالث العادي (3NF) وBCNF في تطبيع قواعد البيانات؟',
    course: 'CS340', courseAr: 'CS340',
    askedBy: 'Sara Al-Habsi', askedByAr: 'سارة الحبسي',
    upvotes: 24, downvotes: 2, answers: 5, hasBestAnswer: true,
    tags: ['database', 'normalization', 'sql'],
    time: '2h ago',
  },
  {
    id: 'q2',
    question: 'How do I implement a binary search tree in Java?',
    questionAr: 'كيف أُنفّذ شجرة البحث الثنائية في Java؟',
    course: 'CS210', courseAr: 'CS210',
    askedBy: 'Ahmed Al-Balushi', askedByAr: 'أحمد البلوشي',
    upvotes: 18, downvotes: 0, answers: 3, hasBestAnswer: true,
    tags: ['data-structures', 'java', 'trees'],
    time: '4h ago',
  },
  {
    id: 'q3',
    question: 'Can someone explain eigenvalues and eigenvectors simply?',
    questionAr: 'هل يمكن لشخص أن يشرح القيم الذاتية والمتجهات الذاتية ببساطة؟',
    course: 'MATH301', courseAr: 'MATH301',
    askedBy: 'Fatma Al-Rawahi', askedByAr: 'فاطمة الرواحي',
    upvotes: 31, downvotes: 1, answers: 7, hasBestAnswer: true,
    tags: ['linear-algebra', 'matrices'],
    time: '1d ago',
  },
  {
    id: 'q4',
    question: 'What are the main principles of SOLID design in OOP?',
    questionAr: 'ما هي المبادئ الرئيسية لتصميم SOLID في البرمجة كائنية التوجه؟',
    course: 'SE301', courseAr: 'SE301',
    askedBy: 'Khalid Al-Siyabi', askedByAr: 'خالد السيابي',
    upvotes: 15, downvotes: 3, answers: 4, hasBestAnswer: false,
    tags: ['oop', 'design-patterns', 'solid'],
    time: '6h ago',
  },
  {
    id: 'q5',
    question: 'How does TCP ensure reliable data transmission?',
    questionAr: 'كيف يضمن TCP نقل البيانات بشكل موثوق؟',
    course: 'CS401', courseAr: 'CS401',
    askedBy: 'Noor Al-Kindi', askedByAr: 'نور الكندي',
    upvotes: 12, downvotes: 1, answers: 0, hasBestAnswer: false,
    tags: ['networking', 'tcp', 'protocols'],
    time: '3h ago',
  },
  {
    id: 'q6',
    question: 'What is the time complexity of merge sort and when should I use it?',
    questionAr: 'ما هو تعقيد الوقت لخوارزمية الدمج ومتى يجب أن أستخدمها؟',
    course: 'CS210', courseAr: 'CS210',
    askedBy: 'Sara Al-Habsi', askedByAr: 'سارة الحبسي',
    upvotes: 9, downvotes: 0, answers: 2, hasBestAnswer: false,
    tags: ['algorithms', 'sorting', 'complexity'],
    time: '12h ago',
  },
  {
    id: 'q7',
    question: 'How do you design a REST API for a university management system?',
    questionAr: 'كيف تصمم واجهة REST API لنظام إدارة جامعي؟',
    course: 'SE301', courseAr: 'SE301',
    askedBy: 'Ahmed Al-Balushi', askedByAr: 'أحمد البلوشي',
    upvotes: 27, downvotes: 2, answers: 6, hasBestAnswer: true,
    tags: ['rest-api', 'web-dev', 'backend'],
    time: '1d ago',
  },
  {
    id: 'q8',
    question: 'What is the difference between process and thread in operating systems?',
    questionAr: 'ما الفرق بين العملية والخيط في أنظمة التشغيل؟',
    course: 'CS405', courseAr: 'CS405',
    askedBy: 'Fatma Al-Rawahi', askedByAr: 'فاطمة الرواحي',
    upvotes: 20, downvotes: 0, answers: 0, hasBestAnswer: false,
    tags: ['os', 'processes', 'threads'],
    time: '8h ago',
  },
  {
    id: 'q9',
    question: 'How do I calculate the determinant of a 4x4 matrix?',
    questionAr: 'كيف أحسب محدد مصفوفة 4×4؟',
    course: 'MATH301', courseAr: 'MATH301',
    askedBy: 'Khalid Al-Siyabi', askedByAr: 'خالد السيابي',
    upvotes: 7, downvotes: 0, answers: 3, hasBestAnswer: false,
    tags: ['linear-algebra', 'matrices', 'determinants'],
    time: '2d ago',
  },
  {
    id: 'q10',
    question: 'What are ACID properties in database transactions?',
    questionAr: 'ما هي خصائص ACID في معاملات قواعد البيانات؟',
    course: 'CS340', courseAr: 'CS340',
    askedBy: 'Noor Al-Kindi', askedByAr: 'نور الكندي',
    upvotes: 14, downvotes: 1, answers: 0, hasBestAnswer: false,
    tags: ['database', 'transactions', 'acid'],
    time: '5h ago',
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

/* ──── Check Icon ──── */
function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/* ──── Context Menu (Moderation) ──── */
function ModerationMenu({
  isOpen,
  onClose,
  rtl,
  locale,
  onPin,
  onReport,
  onShare,
  onMarkAnswered,
  isPinned,
  hasBestAnswer,
  showMarkAnswered,
}: {
  isOpen: boolean;
  onClose: () => void;
  rtl: boolean;
  locale: 'en' | 'ar';
  onPin?: () => void;
  onReport?: () => void;
  onShare?: () => void;
  onMarkAnswered?: () => void;
  isPinned?: boolean;
  hasBestAnswer?: boolean;
  showMarkAnswered?: boolean;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.9, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -4 }}
          transition={{ duration: 0.15 }}
          className={`absolute top-full ${rtl ? 'left-0' : 'right-0'} mt-1 z-50 w-44 rounded-xl glass-strong border border-border/50 shadow-xl overflow-hidden`}
        >
          <button
            onClick={() => { onPin?.(); onClose(); }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-foreground hover:bg-accent/50 transition-colors"
          >
            <Pin className={`h-3.5 w-3.5 ${isPinned ? 'fill-brand-blue text-brand-blue' : 'text-muted-foreground'}`} />
            <span>{isPinned ? (rtl ? 'إلغاء التثبيت' : 'Unpin') : t(locale, 'interaction.pin')}</span>
          </button>
          {showMarkAnswered && (
            <button
              onClick={() => { onMarkAnswered?.(); onClose(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-foreground hover:bg-accent/50 transition-colors"
            >
              <CheckCheck className={`h-3.5 w-3.5 ${hasBestAnswer ? 'text-emerald-500' : 'text-muted-foreground'}`} />
              <span>{t(locale, 'interaction.markAsAnswered')}</span>
            </button>
          )}
          <button
            onClick={() => { onReport?.(); onClose(); }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-foreground hover:bg-accent/50 transition-colors"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            <span>{t(locale, 'interaction.report')}</span>
          </button>
          <button
            onClick={() => { onShare?.(); onClose(); }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-foreground hover:bg-accent/50 transition-colors border-t border-border/30"
          >
            <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{t(locale, 'interaction.share')}</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ──── Stats Bar ──── */
function StatsBar({ locale, rtl }: { locale: 'en' | 'ar'; rtl: boolean }) {
  const stats = [
    { key: 'totalDiscussions', value: 156, icon: MessageSquare, color: 'brand-blue' },
    { key: 'activeGroups', value: 24, icon: Users, color: 'brand-purple' },
    { key: 'questionsAnswered', value: 89, icon: HelpCircle, color: 'brand-cyan' },
    { key: 'resourcesShared', value: 342, icon: FileText, color: 'amber-500' },
  ];

  const colorMap: Record<string, string> = {
    'brand-blue': 'text-brand-blue-light',
    'brand-purple': 'text-brand-purple-light',
    'brand-cyan': 'text-brand-cyan',
    'amber-500': 'text-amber-400',
  };
  const bgMap: Record<string, string> = {
    'brand-blue': 'bg-brand-blue/10',
    'brand-purple': 'bg-brand-purple/10',
    'brand-cyan': 'bg-brand-cyan/10',
    'amber-500': 'bg-amber-500/10',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="grid grid-cols-2 md:grid-cols-4 gap-3"
    >
      {stats.map((stat, i) => (
        <motion.div
          key={stat.key}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.06 + i * 0.04 }}
        >
          <div className="glass rounded-xl p-3 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${bgMap[stat.color]} flex items-center justify-center shrink-0`}>
              <stat.icon className={`h-4 w-4 ${colorMap[stat.color]}`} />
            </div>
            <div className="min-w-0">
              <p className="text-base font-bold leading-tight">{stat.value}</p>
              <p className="text-[10px] text-muted-foreground truncate">
                {t(locale, `interaction.${stat.key}`)}
              </p>
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

/* ──── Q&A Sort Bar ──── */
function QASortBar({
  locale,
  rtl,
  sortBy,
  onSortChange,
}: {
  locale: 'en' | 'ar';
  rtl: boolean;
  sortBy: string;
  onSortChange: (s: string) => void;
}) {
  const sorts = [
    { value: 'recent', label: t(locale, 'interaction.mostRecent') },
    { value: 'voted', label: t(locale, 'interaction.mostVoted') },
    { value: 'unanswered', label: t(locale, 'interaction.unanswered') },
  ];

  return (
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <Button
        onClick={() => {}}
        className="h-8 rounded-lg text-xs gap-1.5 bg-gradient-to-r from-brand-blue to-brand-cyan text-white hover:opacity-90"
      >
        <Plus className="h-3.5 w-3.5" />
        {t(locale, 'interaction.askQuestion')}
      </Button>
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] text-muted-foreground">{t(locale, 'interaction.sortBy')}:</span>
        {sorts.map(s => (
          <button
            key={s.value}
            onClick={() => onSortChange(s.value)}
            className={`px-2.5 py-1 rounded-md text-[10px] font-medium transition-colors ${
              sortBy === s.value
                ? 'bg-brand-blue/15 text-brand-blue-light'
                : 'text-muted-foreground hover:bg-accent/50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ──── Q&A Card ──── */
function QACard({
  item,
  index,
  locale,
  rtl,
  voteState,
  onUpvote,
  onDownvote,
  onMenuOpen,
}: {
  item: QAItem;
  index: number;
  locale: 'en' | 'ar';
  rtl: boolean;
  voteState: { upvoted: boolean; downvoted: boolean };
  onUpvote: () => void;
  onDownvote: () => void;
  onMenuOpen: () => void;
}) {
  const effectiveUpvotes = item.upvotes + (voteState.upvoted ? 1 : 0) - (voteState.downvoted ? 0 : 0);
  const effectiveDownvotes = item.downvotes + (voteState.downvoted ? 1 : 0) - (voteState.upvoted ? 0 : 0);
  const netVotes = effectiveUpvotes - effectiveDownvotes;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
    >
      <Card className="glass rounded-2xl p-4 hover:glow-cyan transition-shadow">
        <div className="flex gap-3">
          {/* Vote column */}
          <div className="flex flex-col items-center gap-0.5 shrink-0">
            <button
              onClick={onUpvote}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                voteState.upvoted
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'bg-accent/30 text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-400'
              }`}
              aria-label={t(locale, 'interaction.upvote')}
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            <span className={`text-xs font-bold ${netVotes > 0 ? 'text-emerald-400' : netVotes < 0 ? 'text-red-400' : 'text-muted-foreground'}`}>
              {netVotes}
            </span>
            <button
              onClick={onDownvote}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                voteState.downvoted
                  ? 'bg-red-500/15 text-red-500'
                  : 'bg-accent/30 text-muted-foreground hover:bg-red-500/10 hover:text-red-400'
              }`}
              aria-label={t(locale, 'interaction.downvote')}
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="text-sm font-semibold leading-snug">{rtl ? item.questionAr : item.question}</h3>
                </div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Badge variant="secondary" className="text-[10px]">{item.course}</Badge>
                  {item.hasBestAnswer && (
                    <Badge className="text-[10px] bg-emerald-500/15 text-emerald-500 border-emerald-500/20 gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {t(locale, 'interaction.bestAnswer')}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-[10px] text-muted-foreground">
                    {t(locale, 'interaction.asked')} {rtl ? item.askedByAr : item.askedBy}
                  </span>
                  <span className="text-[10px] text-muted-foreground">•</span>
                  <span className={`text-[10px] ${item.answers > 0 ? 'text-brand-cyan' : 'text-muted-foreground'}`}>
                    {item.answers} {item.answers === 1 ? t(locale, 'interaction.answer') : t(locale, 'interaction.answers')}
                  </span>
                  <span className="text-[10px] text-muted-foreground">•</span>
                  <span className="text-[10px] text-muted-foreground">{item.time}</span>
                </div>
                {/* Tags */}
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  <Tag className="h-3 w-3 text-muted-foreground/50" />
                  {item.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-accent/40 text-[9px] text-muted-foreground font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Moderation menu trigger */}
              <div className="relative">
                <button
                  onClick={onMenuOpen}
                  className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-accent/50 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

/* ──── Page ──── */
export function InteractionPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [discData, setDiscData] = useState<Discussion[]>(discussions);
  const [groupData, setGroupData] = useState<StudyGroup[]>(studyGroups);
  const [qaSort, setQaSort] = useState('recent');
  const [qaVoteState, setQaVoteState] = useState<Record<string, { upvoted: boolean; downvoted: boolean }>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [fabOpen, setFabOpen] = useState(false);
  const rtl = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Close FAB when clicking outside
  const fabRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (fabRef.current && !fabRef.current.contains(e.target as Node)) {
        setFabOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

  const togglePinDiscussion = (id: string) => {
    setDiscData(prev => prev.map(d => d.id === id ? { ...d, isPinned: !d.isPinned } : d));
  };

  const handleQAVote = (id: string, type: 'up' | 'down') => {
    setQaVoteState(prev => {
      const current = prev[id] || { upvoted: false, downvoted: false };
      if (type === 'up') {
        if (current.upvoted) return { ...prev, [id]: { upvoted: false, downvoted: false } };
        return { ...prev, [id]: { upvoted: true, downvoted: false } };
      } else {
        if (current.downvoted) return { ...prev, [id]: { upvoted: false, downvoted: false } };
        return { ...prev, [id]: { upvoted: false, downvoted: true } };
      }
    });
  };

  const getSortedQA = () => {
    let sorted = [...qaItems];
    if (qaSort === 'voted') {
      sorted.sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes));
    } else if (qaSort === 'unanswered') {
      sorted = sorted.filter(q => q.answers === 0);
    }
    return sorted;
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

      {/* Stats Bar */}
      <StatsBar locale={locale} rtl={rtl} />

      {/* Tabs */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Tabs defaultValue="discussions">
          <TabsList className="bg-accent/30 w-full flex">
            <TabsTrigger value="discussions" className="text-xs gap-1 flex-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {t(locale, 'interaction.discussions')}
            </TabsTrigger>
            <TabsTrigger value="groups" className="text-xs gap-1 flex-1">
              <Users className="h-3.5 w-3.5" />
              {t(locale, 'interaction.studyGroups')}
            </TabsTrigger>
            <TabsTrigger value="messages" className="text-xs gap-1 relative flex-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {t(locale, 'interaction.messages')}
              <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-red-500 text-[9px] text-white flex items-center justify-center font-bold">3</span>
            </TabsTrigger>
            <TabsTrigger value="qa" className="text-xs gap-1 flex-1">
              <HelpCircle className="h-3.5 w-3.5" />
              {t(locale, 'interaction.qa')}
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
                <Card className={`glass rounded-2xl p-4 hover:glow-blue transition-shadow ${disc.isPinned ? 'ring-1 ring-brand-blue/20' : ''}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        {disc.isPinned && (
                          <Pin className="h-3 w-3 text-brand-blue-light fill-brand-blue shrink-0" />
                        )}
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
                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Moderation menu */}
                      <div className="relative">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === `disc-${disc.id}` ? null : `disc-${disc.id}`)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-accent/50 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        <ModerationMenu
                          isOpen={openMenuId === `disc-${disc.id}`}
                          onClose={() => setOpenMenuId(null)}
                          rtl={rtl}
                          locale={locale}
                          isPinned={disc.isPinned}
                          onPin={() => togglePinDiscussion(disc.id)}
                          onReport={() => {}}
                          onShare={() => {}}
                        />
                      </div>
                      <Button
                        variant={disc.isJoined ? 'secondary' : 'outline'}
                        size="sm"
                        className={`min-h-[36px] rounded-xl text-xs ${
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

          {/* ── Q&A Tab ── */}
          <TabsContent value="qa" className="mt-4 space-y-3">
            <QASortBar locale={locale} rtl={rtl} sortBy={qaSort} onSortChange={setQaSort} />
            <div className="space-y-3">
              {getSortedQA().map((item, i) => (
                <div key={item.id} className="relative">
                  <QACard
                    item={item}
                    index={i}
                    locale={locale}
                    rtl={rtl}
                    voteState={qaVoteState[item.id] || { upvoted: false, downvoted: false }}
                    onUpvote={() => handleQAVote(item.id, 'up')}
                    onDownvote={() => handleQAVote(item.id, 'down')}
                    onMenuOpen={() => setOpenMenuId(openMenuId === `qa-${item.id}` ? null : `qa-${item.id}`)}
                  />
                  <div className="absolute top-14 end-4 z-50">
                    <ModerationMenu
                      isOpen={openMenuId === `qa-${item.id}`}
                      onClose={() => setOpenMenuId(null)}
                      rtl={rtl}
                      locale={locale}
                      hasBestAnswer={item.hasBestAnswer}
                      showMarkAnswered
                      onPin={() => {}}
                      onReport={() => {}}
                      onShare={() => {}}
                      onMarkAnswered={() => {}}
                    />
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Floating Action Button with Dropdown */}
      <div ref={fabRef} className="fixed bottom-20 lg:bottom-6 end-4 md:end-8 flex flex-col items-end gap-2 z-40">
        {/* Dropdown items */}
        <AnimatePresence>
          {fabOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-2 mb-2"
            >
              {[
                { icon: MessageSquare, label: t(locale, 'interaction.createDiscussion'), color: 'brand-blue' },
                { icon: Users, label: t(locale, 'interaction.createGroup'), color: 'brand-purple' },
                { icon: HelpCircle, label: t(locale, 'interaction.askQuestion'), color: 'brand-cyan' },
                { icon: BookmarkPlus, label: t(locale, 'interaction.shareResource'), color: 'amber-500' },
              ].map((item, i) => (
                <motion.button
                  key={item.label}
                  initial={{ opacity: 0, x: rtl ? -10 : 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setFabOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass-strong shadow-lg text-xs font-medium text-foreground hover:bg-accent/50 transition-colors whitespace-nowrap"
                >
                  <div className={`w-7 h-7 rounded-lg bg-${item.color}/10 flex items-center justify-center`}>
                    <item.icon className={`h-3.5 w-3.5 text-${item.color === 'brand-blue' ? 'brand-blue-light' : item.color === 'brand-purple' ? 'brand-purple-light' : item.color === 'brand-cyan' ? 'brand-cyan' : 'amber-400'}`} />
                  </div>
                  {item.label}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main FAB */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            className="w-12 h-12 rounded-full bg-gradient-to-r from-brand-blue to-brand-purple text-white shadow-lg glow-blue"
            size="icon"
            onClick={() => setFabOpen(!fabOpen)}
          >
            <motion.div animate={{ rotate: fabOpen ? 45 : 0 }} transition={{ duration: 0.2 }}>
              <Plus className="h-5 w-5" />
            </motion.div>
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

/* ──── Skeleton ──── */
function InteractionSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48 mb-2" />
      <Skeleton className="h-4 w-72" />
      {/* Stats bar skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
      </div>
      <div className="flex gap-2">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-9 w-24 rounded-lg" />)}
      </div>
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
    </div>
  );
}
