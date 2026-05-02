'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search, BookOpen, FileText, Library, GraduationCap,
  Star, BookmarkPlus, Eye, BookMarked, Sparkles, TrendingUp,
  Clock, CalendarDays, ArrowUpDown, RotateCcw, X,
  BookCopy, Flame, ChevronRight, Play,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

/* ──── Types ──── */
type ResourceType = 'book' | 'paper' | 'journal' | 'material';
type Category = 'all' | 'book' | 'paper' | 'journal' | 'material';
type BorrowStatus = 'active' | 'dueSoon' | 'overdue';

interface Resource {
  id: string;
  title: string;
  titleAr: string;
  author: string;
  authorAr: string;
  type: ResourceType;
  year: number;
  pages: number;
  category: string;
  categoryAr: string;
  inBookshelf?: boolean;
  publisher?: string;
  isbn?: string;
  description?: string;
  descriptionAr?: string;
  matchPercent?: number;
  isNewInCourses?: boolean;
  becauseYouReadId?: string;
}

interface BorrowedItem {
  id: string;
  resource: Resource;
  borrowDate: string;
  dueDate: string;
  daysRemaining: number;
  status: BorrowStatus;
  progress: number;
  gradientFrom: string;
  gradientTo: string;
}

interface CurrentlyReading {
  resource: Resource;
  progress: number;
  lastRead: string;
  lastReadAr: string;
  estimatedTime: string;
  estimatedTimeAr: string;
  gradientFrom: string;
  gradientTo: string;
}

interface BookReview {
  name: string;
  nameAr: string;
  rating: number;
  comment: string;
  commentAr: string;
  date: string;
}

/* ──── Data ──── */
const allResources: Resource[] = [
  {
    id: 'r1', title: 'Introduction to Algorithms', titleAr: 'مقدمة في الخوارزميات',
    author: 'Thomas H. Cormen', authorAr: 'توماس كورمن',
    type: 'book', year: 2022, pages: 1312,
    category: 'Computer Science', categoryAr: 'علوم الحاسوب',
    publisher: 'MIT Press', isbn: '978-0-262-04630-5',
    description: 'A comprehensive textbook covering a broad range of algorithms in depth, yet makes their design and analysis accessible to all levels of readers.',
    descriptionAr: 'كتاب مرجعي شامل يغطي مجموعة واسعة من الخوارزميات بعمق، مع جعل تصميمها وتحليلها في متناول جميع المستويات.',
    matchPercent: 95, becauseYouReadId: 'r3',
  },
  {
    id: 'r2', title: 'Database System Concepts', titleAr: 'مفاهيم أنظمة قواعد البيانات',
    author: 'Avi Silberschatz', authorAr: 'آفي سيلبرشاتز',
    type: 'book', year: 2021, pages: 780,
    category: 'Computer Science', categoryAr: 'علوم الحاسوب',
    publisher: 'McGraw-Hill', isbn: '978-0-07-802215-9',
    description: 'The leading text on database systems, providing a broad yet detailed presentation of the fundamental concepts.',
    descriptionAr: 'الكتاب المرجعي الرائد في أنظمة قواعد البيانات، يقدم عرضاً شاملاً ومفصلاً للمفاهيم الأساسية.',
  },
  {
    id: 'r3', title: 'Attention Is All You Need', titleAr: 'الانتباه هو كل ما تحتاجه',
    author: 'Vaswani et al.', authorAr: 'فاسواني وآخرون',
    type: 'paper', year: 2017, pages: 15,
    category: 'AI Research', categoryAr: 'أبحاث الذكاء الاصطناعي',
    description: 'The seminal paper introducing the Transformer architecture that revolutionized natural language processing.',
    descriptionAr: 'الورقة البحثية الرائدة التي قدمت بنية المحول التي أحدثت ثورة في معالجة اللغات الطبيعية.',
    matchPercent: 88,
  },
  {
    id: 'r4', title: 'Clean Code', titleAr: 'كود نظيف',
    author: 'Robert C. Martin', authorAr: 'روبرت مارتن',
    type: 'book', year: 2020, pages: 464,
    category: 'Software Engineering', categoryAr: 'هندسة البرمجيات',
    publisher: 'Prentice Hall', isbn: '978-0-13-235088-4',
    description: 'A handbook of agile software craftsmanship that teaches programmers how to write clean, maintainable code.',
    descriptionAr: 'دليل حرفية البرمجيات الرشيقة يعلم المبرمجين كيفية كتابة كود نظيف وقابل للصيانة.',
    matchPercent: 76,
  },
  {
    id: 'r5', title: 'IEEE Trans. on Software Eng.', titleAr: 'مجلة IEEE لهندسة البرمجيات',
    author: 'IEEE', authorAr: 'IEEE',
    type: 'journal', year: 2024, pages: 120,
    category: 'Software Engineering', categoryAr: 'هندسة البرمجيات',
    description: 'The flagship journal of the IEEE Computer Society covering all aspects of software engineering.',
    descriptionAr: 'المجلة الرئيسية لجمعية الحاسوب IEEE تغطي جميع جوانب هندسة البرمجيات.',
  },
  {
    id: 'r6', title: 'CS340 Lecture Notes', titleAr: 'ملاحظات محاضرة CS340',
    author: 'Dr. Al-Balushi', authorAr: 'د. البلوشي',
    type: 'material', year: 2024, pages: 85,
    category: 'Database Systems', categoryAr: 'أنظمة قواعد البيانات',
    description: 'Comprehensive lecture notes for CS340 covering relational databases, SQL, normalization, and indexing.',
    descriptionAr: 'ملاحظات محاضرة شاملة لـ CS340 تغطي قواعد البيانات العلائقية وSQL والتطبيع والفهرسة.',
    isNewInCourses: true,
  },
  {
    id: 'r7', title: 'Deep Learning', titleAr: 'التعلم العميق',
    author: 'Ian Goodfellow', authorAr: 'إيان غودفلو',
    type: 'book', year: 2023, pages: 800,
    category: 'AI Research', categoryAr: 'أبحاث الذكاء الاصطناعي',
    publisher: 'MIT Press', isbn: '978-0-262-03561-3',
    description: 'The definitive textbook on deep learning, written by leading experts in the field.',
    descriptionAr: 'الكتاب المرجعي النهائي عن التعلم العميق، من تأليف خبراء بارزين في المجال.',
    matchPercent: 82, becauseYouReadId: 'r3',
  },
  {
    id: 'r8', title: 'Computer Networking: A Top-Down Approach', titleAr: 'شبكات الحاسوب: نهج من الأعلى للأسفل',
    author: 'Kurose & Ross', authorAr: 'كوروز وروس',
    type: 'book', year: 2021, pages: 816,
    category: 'Computer Networks', categoryAr: 'شبكات الحاسوب',
    publisher: 'Pearson', isbn: '978-0-13-668155-5',
    description: 'An engaging and contemporary approach to networking that starts from the application layer.',
    descriptionAr: 'نهج عصري وجذاب للشبكات يبدأ من طبقة التطبيق.',
  },
  {
    id: 'r9', title: 'Linear Algebra Done Right', titleAr: 'الجبر الخطي بالطريقة الصحيحة',
    author: 'Sheldon Axler', authorAr: 'شيلدون أكسلر',
    type: 'book', year: 2019, pages: 368,
    category: 'Mathematics', categoryAr: 'الرياضيات',
    publisher: 'Springer', isbn: '978-3-030-23606-1',
    description: 'A focused approach to linear algebra that emphasizes understanding over computation.',
    descriptionAr: 'نهج مركز للجبر الخطي يركز على الفهم بدلاً من الحساب.',
  },
  {
    id: 'r10', title: 'ACM Computing Surveys', titleAr: 'استطلاعات ACM للحوسبة',
    author: 'ACM', authorAr: 'ACM',
    type: 'journal', year: 2024, pages: 96,
    category: 'Computer Science', categoryAr: 'علوم الحاسوب',
    description: 'Peer-reviewed survey and tutorial papers covering the entire field of computer science.',
    descriptionAr: 'أوراق استطلاع وبرامج تعليمية محكمة تغطي مجال علوم الحاسوب بالكامل.',
  },
  {
    id: 'r11', title: 'BERT: Pre-training of Deep Bidirectional Transformers', titleAr: 'BERT: التدريب المسبق لمحولات ثنائية الاتجاه عميقة',
    author: 'Devlin et al.', authorAr: 'ديفلن وآخرون',
    type: 'paper', year: 2019, pages: 24,
    category: 'NLP Research', categoryAr: 'أبحاث معالجة اللغات الطبيعية',
    description: 'The paper introducing BERT, which achieved state-of-the-art results on 11 NLP tasks.',
    descriptionAr: 'الورقة التي قدمت BERT، والتي حققت نتائج متطورة في 11 مهمة من مهام معالجة اللغات الطبيعية.',
  },
  {
    id: 'r12', title: 'CS210 Data Structures Lab Manual', titleAr: 'دليل مختبر هياكل البيانات CS210',
    author: 'Dr. Al-Kindi', authorAr: 'د. الكندي',
    type: 'material', year: 2024, pages: 64,
    category: 'Data Structures', categoryAr: 'هياكل البيانات',
    description: 'Lab exercises and practical implementations for CS210 data structures course.',
    descriptionAr: 'تمارين مختبرية وتطبيقات عملية لمقرر هياكل البيانات CS210.',
    isNewInCourses: true,
  },
];

const recommendedIds = ['r1', 'r3', 'r7', 'r4'];
const popularIds = ['r2', 'r5', 'r8', 'r9'];
const bookshelfIds = ['r1', 'r6', 'r7'];

const typeConfigs: Record<ResourceType, { icon: typeof BookOpen; color: string; bg: string; label: string; labelAr: string }> = {
  book: { icon: BookOpen, color: 'text-brand-blue-light', bg: 'bg-brand-blue/10', label: 'Book', labelAr: 'كتاب' },
  paper: { icon: FileText, color: 'text-brand-purple-light', bg: 'bg-brand-purple/10', label: 'Paper', labelAr: 'بحث' },
  journal: { icon: Library, color: 'text-cyan-400', bg: 'bg-cyan-500/10', label: 'Journal', labelAr: 'مجلة' },
  material: { icon: GraduationCap, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Material', labelAr: 'مادة' },
};

/* ──── Borrowed Data ──── */
const initialBorrowed: BorrowedItem[] = [
  {
    id: 'b1', resource: allResources[0],
    borrowDate: '2025-01-10', dueDate: '2025-02-10', daysRemaining: 14,
    status: 'active', progress: 45,
    gradientFrom: '#2563EB', gradientTo: '#7C3AED',
  },
  {
    id: 'b2', resource: allResources[3],
    borrowDate: '2025-01-15', dueDate: '2025-02-01', daysRemaining: 2,
    status: 'dueSoon', progress: 72,
    gradientFrom: '#7C3AED', gradientTo: '#EC4899',
  },
  {
    id: 'b3', resource: allResources[6],
    borrowDate: '2024-12-01', dueDate: '2025-01-15', daysRemaining: -3,
    status: 'overdue', progress: 30,
    gradientFrom: '#06B6D4', gradientTo: '#2563EB',
  },
  {
    id: 'b4', resource: allResources[7],
    borrowDate: '2025-01-20', dueDate: '2025-02-20', daysRemaining: 24,
    status: 'active', progress: 15,
    gradientFrom: '#10B981', gradientTo: '#06B6D4',
  },
];

/* ──── Currently Reading Data ──── */
const currentlyReading: CurrentlyReading[] = [
  {
    resource: allResources[0],
    progress: 45, lastRead: '2 hours ago', lastReadAr: 'منذ ساعتين',
    estimatedTime: '~8h remaining', estimatedTimeAr: '~8 ساعات متبقية',
    gradientFrom: '#2563EB', gradientTo: '#7C3AED',
  },
  {
    resource: allResources[3],
    progress: 72, lastRead: '1 day ago', lastReadAr: 'منذ يوم',
    estimatedTime: '~3h remaining', estimatedTimeAr: '~3 ساعات متبقية',
    gradientFrom: '#7C3AED', gradientTo: '#EC4899',
  },
  {
    resource: allResources[6],
    progress: 30, lastRead: '3 hours ago', lastReadAr: 'منذ 3 ساعات',
    estimatedTime: '~12h remaining', estimatedTimeAr: '~12 ساعة متبقية',
    gradientFrom: '#06B6D4', gradientTo: '#2563EB',
  },
];

/* ──── Reviews Data ──── */
const sampleReviews: BookReview[] = [
  {
    name: 'Ahmed Al-Habsi', nameAr: 'أحمد الحبسي', rating: 5,
    comment: 'Essential reading for any CS student. Clear explanations and excellent exercises.',
    commentAr: 'قراءة أساسية لكل طالب علوم حاسوب. شروحات واضحة وتمارين ممتازة.',
    date: '2025-01-20',
  },
  {
    name: 'Fatma Al-Siyabi', nameAr: 'فاطمة السيابي', rating: 4,
    comment: 'Comprehensive coverage of the topic. Some chapters are dense but rewarding.',
    commentAr: 'تغطية شاملة للموضوع. بعض الفصول كثيفة لكنها مجزية.',
    date: '2025-01-15',
  },
  {
    name: 'Khalid Al-Rawahi', nameAr: 'خالد الرواحي', rating: 5,
    comment: 'The gold standard textbook. I keep coming back to it as a reference.',
    commentAr: 'الكتاب المرجعي الذهبي. أعود إليه دائماً كمرجع.',
    date: '2025-01-10',
  },
];

/* ──── SVG Circular Progress ──── */
function CircularProgress({ value, size = 64, strokeWidth = 4, gradientFrom, gradientTo }: {
  value: number; size?: number; strokeWidth?: number; gradientFrom: string; gradientTo: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const center = size / 2;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <defs>
        <linearGradient id={`grad-${value}-${gradientFrom.replace('#', '')}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={gradientFrom} />
          <stop offset="100%" stopColor={gradientTo} />
        </linearGradient>
      </defs>
      <circle
        cx={center} cy={center} r={radius}
        fill="none" stroke="currentColor"
        className="text-muted-foreground/20"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={center} cy={center} r={radius}
        fill="none"
        stroke={`url(#grad-${value}-${gradientFrom.replace('#', '')})`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-all duration-700"
      />
      <text
        x={center} y={center}
        className="fill-foreground text-xs font-bold"
        textAnchor="middle"
        dominantBaseline="central"
        transform={`rotate(90 ${center} ${center})`}
      >
        {value}%
      </text>
    </svg>
  );
}

/* ──── Resource Card ──── */
function ResourceCard({ resource, locale, onBookshelfToggle, onDetail, index }: {
  resource: Resource; locale: 'en' | 'ar'; onBookshelfToggle: (id: string) => void;
  onDetail: (r: Resource) => void; index: number;
}) {
  const rtl = locale === 'ar';
  const tc = typeConfigs[resource.type];
  const isInBookshelf = resource.inBookshelf;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.01 }}
    >
      <Card
        className="glass rounded-2xl p-4 h-full flex flex-col hover:glow-blue transition-shadow cursor-pointer"
        onClick={() => onDetail(resource)}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg ${tc.bg} flex items-center justify-center`}>
              <tc.icon className={`h-4 w-4 ${tc.color}`} />
            </div>
            <Badge variant="outline" className={`text-[10px] ${tc.bg} ${tc.color} border-current/20`}>
              {rtl ? tc.labelAr : tc.label}
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground">{resource.year}</span>
        </div>

        <h3 className="text-sm font-semibold leading-snug mb-1 line-clamp-2">{rtl ? resource.titleAr : resource.title}</h3>
        <p className="text-xs text-muted-foreground mb-3">{rtl ? resource.authorAr : resource.author}</p>

        {/* Smart recommendation labels */}
        <div className="flex items-center gap-1.5 mb-2 flex-wrap">
          {resource.matchPercent && (
            <Badge variant="secondary" className="text-[10px] bg-emerald-500/15 text-emerald-400">
              {resource.matchPercent}{t(locale, 'library.matchPercent')}
            </Badge>
          )}
          {resource.isNewInCourses && (
            <Badge variant="secondary" className="text-[10px] bg-brand-purple/15 text-brand-purple-light">
              {t(locale, 'library.newInCourses')}
            </Badge>
          )}
          {resource.becauseYouReadId && (
            <span className="text-[10px] text-muted-foreground italic">
              {t(locale, 'library.becauseYouRead')}: {rtl ? allResources.find(r => r.id === resource.becauseYouReadId)?.titleAr : allResources.find(r => r.id === resource.becauseYouReadId)?.title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Badge variant="secondary" className="text-[10px]">
            {rtl ? resource.categoryAr : resource.category}
          </Badge>
          <span className="text-[10px] text-muted-foreground">{resource.pages} {t(locale, 'library.pages')}</span>
        </div>

        <div className="mt-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 min-h-[36px] rounded-xl text-xs text-brand-blue-light hover:text-brand-blue hover:bg-brand-blue/10"
          >
            <Eye className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
            {t(locale, 'library.readOnline')}
          </Button>
          <Button
            variant={isInBookshelf ? 'secondary' : 'ghost'}
            size="sm"
            className="min-h-[36px] rounded-xl text-xs"
            onClick={(e) => { e.stopPropagation(); onBookshelfToggle(resource.id); }}
          >
            {isInBookshelf ? (
              <BookMarked className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <BookmarkPlus className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
            )}
            {!isInBookshelf && <span className="hidden sm:inline">{t(locale, 'library.addToBookshelf')}</span>}
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

/* ──── Book Detail Dialog ──── */
function BookDetailDialog({ resource, locale, open, onClose }: {
  resource: Resource | null; locale: 'en' | 'ar'; open: boolean; onClose: () => void;
}) {
  const rtl = locale === 'ar';
  if (!resource) return null;
  const tc = typeConfigs[resource.type];
  const relatedResources = allResources.filter(r => r.id !== resource.id && (
    r.category === resource.category || r.type === resource.type
  )).slice(0, 3);

  const toc = [
    { ch: 1, title: 'Fundamentals & Introduction', titleAr: 'الأساسيات والمقدمة' },
    { ch: 2, title: 'Core Concepts', titleAr: 'المفاهيم الأساسية' },
    { ch: 3, title: 'Advanced Techniques', titleAr: 'التقنيات المتقدمة' },
    { ch: 4, title: 'Practical Applications', titleAr: 'التطبيقات العملية' },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-2xl max-h-[85vh] overflow-hidden p-0">
        <ScrollArea className="max-h-[85vh]">
          <div className="p-6 space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-8 h-8 rounded-lg ${tc.bg} flex items-center justify-center`}>
                  <tc.icon className={`h-4 w-4 ${tc.color}`} />
                </div>
                <Badge variant="outline" className={`text-[10px] ${tc.bg} ${tc.color} border-current/20`}>
                  {rtl ? tc.labelAr : tc.label}
                </Badge>
              </div>
              <DialogTitle className="text-xl leading-tight">
                {rtl ? resource.titleAr : resource.title}
              </DialogTitle>
              <DialogDescription className="text-sm">
                {rtl ? resource.authorAr : resource.author} &middot; {resource.year}
              </DialogDescription>
            </DialogHeader>

            {/* Meta info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: t(locale, 'library.publisher'), value: resource.publisher || '—' },
                { label: t(locale, 'library.year'), value: String(resource.year) },
                { label: t(locale, 'library.pages'), value: String(resource.pages) },
                { label: t(locale, 'library.isbn'), value: resource.isbn || '—' },
              ].map((m) => (
                <div key={m.label} className="glass rounded-xl p-3 text-center">
                  <p className="text-[10px] text-muted-foreground mb-0.5">{m.label}</p>
                  <p className="text-xs font-semibold truncate">{m.value}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            {resource.description && (
              <div>
                <h4 className="text-sm font-semibold mb-2">{t(locale, 'library.details')}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {rtl ? (resource.descriptionAr || resource.description) : resource.description}
                </p>
              </div>
            )}

            {/* Table of Contents */}
            <div>
              <h4 className="text-sm font-semibold mb-2">{t(locale, 'library.tableOfContents')}</h4>
              <div className="space-y-1.5">
                {toc.map((item) => (
                  <div key={item.ch} className="flex items-center gap-2 glass rounded-lg px-3 py-2">
                    <Badge variant="outline" className="text-[10px] min-w-[24px] justify-center">{item.ch}</Badge>
                    <span className="text-xs">{rtl ? item.titleAr : item.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button size="sm" className="rounded-xl text-xs bg-brand-blue hover:bg-brand-blue/90 text-white">
                <BookCopy className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
                {t(locale, 'library.borrowBook')}
              </Button>
              <Button size="sm" variant="outline" className="rounded-xl text-xs">
                <Eye className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
                {t(locale, 'library.readOnline')}
              </Button>
              <Button size="sm" variant="outline" className="rounded-xl text-xs">
                <Search className={`h-3.5 w-3.5 ${rtl ? 'ml-1' : 'mr-1'}`} />
                {t(locale, 'library.downloadBook')}
              </Button>
            </div>

            {/* Reviews */}
            <div>
              <h4 className="text-sm font-semibold mb-3">{t(locale, 'library.reviews')}</h4>
              <div className="space-y-3">
                {sampleReviews.map((review, i) => (
                  <div key={i} className="glass rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold">{rtl ? review.nameAr : review.name}</span>
                      <span className="text-[10px] text-muted-foreground">{review.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5 mb-1">
                      {[...Array(5)].map((_, s) => (
                        <Star
                          key={s}
                          className={`h-3 w-3 ${s < review.rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'}`}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {rtl ? review.commentAr : review.comment}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Related Resources */}
            {relatedResources.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-3">{t(locale, 'library.relatedResources')}</h4>
                <div className="space-y-2">
                  {relatedResources.map((rr) => {
                    const rrtc = typeConfigs[rr.type];
                    return (
                      <div key={rr.id} className="glass rounded-xl p-3 flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg ${rrtc.bg} flex items-center justify-center shrink-0`}>
                          <rrtc.icon className={`h-4 w-4 ${rrtc.color}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate">{rtl ? rr.titleAr : rr.title}</p>
                          <p className="text-[10px] text-muted-foreground">{rtl ? rr.authorAr : rr.author}</p>
                        </div>
                        <ChevronRight className={`h-4 w-4 text-muted-foreground shrink-0 ${rtl ? 'rotate-180' : ''}`} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

/* ──── Borrowed Item Card ──── */
function BorrowedCard({ item, locale, onReturn, onExtend }: {
  item: BorrowedItem; locale: 'en' | 'ar'; onReturn: (id: string) => void;
  onExtend: (id: string) => void;
}) {
  const rtl = locale === 'ar';
  const statusConfig = {
    active: { label: t(locale, 'library.active'), color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
    dueSoon: { label: t(locale, 'library.dueSoon'), color: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    overdue: { label: t(locale, 'library.overdue'), color: 'bg-red-500/15 text-red-400 border-red-500/30' },
  };
  const sc = statusConfig[item.status];

  return (
    <Card className="glass rounded-2xl p-4">
      <div className="flex gap-4">
        {/* Cover placeholder */}
        <div
          className="w-20 h-28 rounded-xl shrink-0 flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${item.gradientFrom}, ${item.gradientTo})` }}
        >
          <BookOpen className="h-8 w-8 text-white/80" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-1">
            <h3 className="text-sm font-semibold leading-snug line-clamp-1">
              {rtl ? item.resource.titleAr : item.resource.title}
            </h3>
            <Badge variant="outline" className={`text-[10px] shrink-0 ms-2 ${sc.color}`}>
              {sc.label}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-2">{rtl ? item.resource.authorAr : item.resource.author}</p>

          {/* Dates */}
          <div className="flex items-center gap-4 mb-2 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-1">
              <CalendarDays className="h-3 w-3" />
              <span>{t(locale, 'library.borrowDate')}: {item.borrowDate}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{t(locale, 'library.dueDate')}: {item.dueDate}</span>
            </div>
          </div>

          {/* Days remaining */}
          <p className={`text-[10px] font-medium mb-2 ${
            item.status === 'overdue' ? 'text-red-400' :
            item.status === 'dueSoon' ? 'text-amber-400' : 'text-emerald-400'
          }`}>
            {item.daysRemaining > 0
              ? `${item.daysRemaining} ${t(locale, 'library.daysRemaining')}`
              : `${Math.abs(item.daysRemaining)} ${t(locale, 'library.daysRemaining')}`
            }
          </p>

          {/* Progress */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-[10px] mb-1">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{item.progress}%</span>
            </div>
            <Progress value={item.progress} className="h-1.5" />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg text-[10px] text-red-400 border-red-500/30 hover:bg-red-500/10"
              onClick={() => onReturn(item.id)}
            >
              <RotateCcw className={`h-3 w-3 ${rtl ? 'ml-1' : 'mr-1'}`} />
              {t(locale, 'library.return')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg text-[10px] disabled:opacity-40"
              disabled={item.status === 'overdue'}
              onClick={() => onExtend(item.id)}
            >
              <ArrowUpDown className={`h-3 w-3 ${rtl ? 'ml-1' : 'mr-1'}`} />
              {t(locale, 'library.extend')}
            </Button>
            {item.status === 'active' && item.daysRemaining <= 5 && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-lg text-[10px] text-brand-blue-light border-brand-blue/30 hover:bg-brand-blue/10"
                onClick={() => onExtend(item.id)}
              >
                {t(locale, 'library.renew')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ──── Currently Reading Card ──── */
function ReadingCard({ item, locale }: { item: CurrentlyReading; locale: 'en' | 'ar' }) {
  const rtl = locale === 'ar';

  return (
    <Card className="glass rounded-2xl p-4">
      <div className="flex items-center gap-4">
        {/* Cover placeholder */}
        <div
          className="w-16 h-22 rounded-xl shrink-0 flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${item.gradientFrom}, ${item.gradientTo})`, height: 88 }}
        >
          <BookOpen className="h-7 w-7 text-white/80" />
        </div>

        {/* Circular Progress */}
        <div className="shrink-0">
          <CircularProgress
            value={item.progress}
            size={64}
            strokeWidth={4}
            gradientFrom={item.gradientFrom}
            gradientTo={item.gradientTo}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold leading-snug line-clamp-1 mb-0.5">
            {rtl ? item.resource.titleAr : item.resource.title}
          </h3>
          <p className="text-[10px] text-muted-foreground mb-1">
            {rtl ? item.resource.authorAr : item.resource.author}
          </p>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground mb-2">
            <span>{t(locale, 'library.lastRead')}: {rtl ? item.lastReadAr : item.lastRead}</span>
          </div>
          <p className="text-[10px] text-muted-foreground mb-2">
            {t(locale, 'library.estimatedTime')}: {rtl ? item.estimatedTimeAr : item.estimatedTime}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="h-7 rounded-lg text-[10px] text-brand-blue-light border-brand-blue/30 hover:bg-brand-blue/10"
          >
            <Play className={`h-3 w-3 ${rtl ? 'ml-1' : 'mr-1'}`} />
            {t(locale, 'library.continueReading')}
          </Button>
        </div>
      </div>
    </Card>
  );
}

/* ──── Page ──── */
export function LibraryPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [resources, setResources] = useState<Resource[]>(allResources);
  const [borrowed, setBorrowed] = useState<BorrowedItem[]>(initialBorrowed);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const rtl = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);


  const handleBookshelfToggle = (id: string) => {
    setResources(prev => prev.map(r =>
      r.id === id ? { ...r, inBookshelf: !r.inBookshelf } : r
    ));
  };

  const handleReturn = (id: string) => {
    setBorrowed(prev => prev.filter(b => b.id !== id));
  };

  const handleExtend = (id: string) => {
    setBorrowed(prev => prev.map(b =>
      b.id === id ? { ...b, daysRemaining: b.daysRemaining + 14, status: 'active' as BorrowStatus } : b
    ));
  };

  const handleDetail = (r: Resource) => {
    setSelectedResource(r);
    setDetailOpen(true);
  };

  const filterByCategory = (items: Resource[]) => {
    if (activeCategory === 'all') return items;
    return items.filter(r => r.type === activeCategory);
  };

  const filterBySearch = (items: Resource[]) => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(r =>
      r.title.toLowerCase().includes(q) ||
      r.titleAr.includes(q) ||
      r.author.toLowerCase().includes(q) ||
      r.authorAr.includes(q)
    );
  };

  const recommended = filterBySearch(filterByCategory(resources.filter(r => recommendedIds.includes(r.id))));
  const popular = filterBySearch(filterByCategory(resources.filter(r => popularIds.includes(r.id))));
  const bookshelf = resources.filter(r => bookshelfIds.includes(r.id) || r.inBookshelf);
  const bookshelfCount = bookshelf.length;

  const borrowedSummary = {
    active: borrowed.filter(b => b.status === 'active').length,
    dueSoon: borrowed.filter(b => b.status === 'dueSoon').length,
    overdue: borrowed.filter(b => b.status === 'overdue').length,
  };

  if (loading) return <LibrarySkeleton />;

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold">
          <span className="text-gradient">{t(locale, 'library.title')}</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{t(locale, 'library.subtitle')}</p>
      </motion.div>

      {/* Search + Stats */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t(locale, 'library.search')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="ps-9 min-h-[44px] rounded-xl glass"
          />
        </div>
        <div className="flex items-center gap-3">
          {[
            { label: t(locale, 'library.totalResources'), value: '245', color: 'text-brand-blue-light' },
            { label: t(locale, 'library.inMyBookshelf'), value: bookshelfCount.toString(), color: 'text-amber-400' },
            { label: t(locale, 'library.readThisMonth'), value: '5', color: 'text-emerald-400' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Category Tabs */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Tabs defaultValue="all" onValueChange={v => setActiveCategory(v as Category)}>
          <TabsList className="bg-accent/30">
            {[
              { value: 'all', label: t(locale, 'library.all') },
              { value: 'book', label: t(locale, 'library.books') },
              { value: 'paper', label: t(locale, 'library.papers') },
              { value: 'journal', label: t(locale, 'library.journals') },
              { value: 'material', label: t(locale, 'library.courseMaterials') },
              { value: 'borrowed', label: t(locale, 'library.borrowed') },
            ].map(tab => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs">{tab.label}</TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="mt-6 space-y-8">
            <ContentSections
              locale={locale}
              recommended={recommended}
              popular={popular}
              bookshelf={bookshelf}
              bookshelfCount={bookshelfCount}
              onBookshelfToggle={handleBookshelfToggle}
              onDetail={handleDetail}
              rtl={rtl}
            />
          </TabsContent>

          <TabsContent value="book" className="mt-6 space-y-8">
            <ContentSections
              locale={locale}
              recommended={recommended}
              popular={popular}
              bookshelf={bookshelf}
              bookshelfCount={bookshelfCount}
              onBookshelfToggle={handleBookshelfToggle}
              onDetail={handleDetail}
              rtl={rtl}
            />
          </TabsContent>

          <TabsContent value="paper" className="mt-6 space-y-8">
            <ContentSections
              locale={locale}
              recommended={recommended}
              popular={popular}
              bookshelf={bookshelf}
              bookshelfCount={bookshelfCount}
              onBookshelfToggle={handleBookshelfToggle}
              onDetail={handleDetail}
              rtl={rtl}
            />
          </TabsContent>

          <TabsContent value="journal" className="mt-6 space-y-8">
            <ContentSections
              locale={locale}
              recommended={recommended}
              popular={popular}
              bookshelf={bookshelf}
              bookshelfCount={bookshelfCount}
              onBookshelfToggle={handleBookshelfToggle}
              onDetail={handleDetail}
              rtl={rtl}
            />
          </TabsContent>

          <TabsContent value="material" className="mt-6 space-y-8">
            <ContentSections
              locale={locale}
              recommended={recommended}
              popular={popular}
              bookshelf={bookshelf}
              bookshelfCount={bookshelfCount}
              onBookshelfToggle={handleBookshelfToggle}
              onDetail={handleDetail}
              rtl={rtl}
            />
          </TabsContent>

          {/* Borrowed Tab */}
          <TabsContent value="borrowed" className="mt-6 space-y-6">
            <BorrowedSection
              locale={locale}
              borrowed={borrowed}
              borrowedSummary={borrowedSummary}
              onReturn={handleReturn}
              onExtend={handleExtend}
              rtl={rtl}
            />
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Reading Progress Dashboard */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex items-center gap-2 mb-4">
          <Flame className="h-4 w-4 text-orange-400" />
          <h2 className="text-base font-semibold">{t(locale, 'library.readingProgress')}</h2>
        </div>

        {/* Currently Reading */}
        <h3 className="text-sm font-medium mb-3">{t(locale, 'library.currentlyReading')}</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {currentlyReading.map((item, i) => (
            <motion.div
              key={item.resource.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.05 }}
            >
              <ReadingCard item={item} locale={locale} />
            </motion.div>
          ))}
        </div>

        {/* Reading Stats & Streak */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Reading Stats Card */}
          <Card className="glass rounded-2xl p-4 sm:col-span-2">
            <h3 className="text-sm font-semibold mb-3">{t(locale, 'library.readingStats')}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: t(locale, 'library.booksCompleted'), value: '3', icon: BookOpen, color: 'text-emerald-400' },
                { label: t(locale, 'library.pagesRead'), value: '245', icon: FileText, color: 'text-brand-blue-light' },
                { label: t(locale, 'library.readingTime'), value: '12.5h', icon: Clock, color: 'text-brand-purple-light' },
                { label: t(locale, 'library.avgSession'), value: '45 min', icon: Flame, color: 'text-orange-400' },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <stat.icon className={`h-5 w-5 ${stat.color} mx-auto mb-1`} />
                  <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Reading Streak Card */}
          <Card className="glass rounded-2xl p-4 bg-gradient-to-br from-orange-500/10 to-amber-500/5">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-10 rounded-full bg-orange-500/15 flex items-center justify-center">
                <Flame className="h-5 w-5 text-orange-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{t(locale, 'library.readingStreak')}</h3>
                <p className="text-2xl font-bold text-orange-400">5</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {t(locale, 'library.daysInRow')}
            </p>
            {/* Streak dots */}
            <div className="flex items-center gap-1.5 mt-3">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-medium ${
                    i < 5
                      ? 'bg-orange-500/20 text-orange-400'
                      : 'bg-muted/30 text-muted-foreground/50'
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Book Detail Dialog */}
      <BookDetailDialog
        resource={selectedResource}
        locale={locale}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
      />
    </div>
  );
}

/* ──── Content Sections (Recommended, Popular, Bookshelf) ──── */
function ContentSections({ locale, recommended, popular, bookshelf, bookshelfCount, onBookshelfToggle, onDetail, rtl }: {
  locale: 'en' | 'ar';
  recommended: Resource[];
  popular: Resource[];
  bookshelf: Resource[];
  bookshelfCount: number;
  onBookshelfToggle: (id: string) => void;
  onDetail: (r: Resource) => void;
  rtl: boolean;
}) {
  return (
    <>
      {/* Recommended For You */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <h2 className="text-base font-semibold">{t(locale, 'library.recommended')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {recommended.map((r, i) => (
            <ResourceCard key={r.id} resource={r} locale={locale} onBookshelfToggle={onBookshelfToggle} onDetail={onDetail} index={i} />
          ))}
        </div>
      </motion.div>

      {/* Most Popular */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-brand-purple-light" />
          <h2 className="text-base font-semibold">{t(locale, 'library.mostPopular')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {popular.map((r, i) => (
            <ResourceCard key={r.id} resource={r} locale={locale} onBookshelfToggle={onBookshelfToggle} onDetail={onDetail} index={i} />
          ))}
        </div>
      </motion.div>

      {/* My Bookshelf */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <div className="flex items-center gap-2 mb-4">
          <BookMarked className="h-4 w-4 text-amber-400" />
          <h2 className="text-base font-semibold">{t(locale, 'library.myBookshelf')}</h2>
          <Badge variant="secondary" className="text-[10px] bg-amber-500/15 text-amber-400">{bookshelfCount}</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {bookshelf.slice(0, 6).map((r, i) => (
            <ResourceCard key={r.id} resource={r} locale={locale} onBookshelfToggle={onBookshelfToggle} onDetail={onDetail} index={i} />
          ))}
        </div>
      </motion.div>
    </>
  );
}

/* ──── Borrowed Section ──── */
function BorrowedSection({ locale, borrowed, borrowedSummary, onReturn, onExtend, rtl }: {
  locale: 'en' | 'ar';
  borrowed: BorrowedItem[];
  borrowedSummary: { active: number; dueSoon: number; overdue: number };
  onReturn: (id: string) => void;
  onExtend: (id: string) => void;
  rtl: boolean;
}) {
  return (
    <>
      {/* Summary Card */}
      <Card className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookCopy className="h-4 w-4 text-brand-blue-light" />
            <h3 className="text-sm font-semibold">{t(locale, 'library.borrowedItems')}</h3>
          </div>
          <Badge variant="outline" className="text-[10px] bg-brand-blue/10 text-brand-blue-light border-brand-blue/30">
            {borrowed.length}/10 {t(locale, 'library.borrowLimit')}
          </Badge>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-xs text-muted-foreground">
              {borrowedSummary.active} {t(locale, 'library.active')}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-xs text-muted-foreground">
              {borrowedSummary.dueSoon} {t(locale, 'library.dueSoon')}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-400" />
            <span className="text-xs text-muted-foreground">
              {borrowedSummary.overdue} {t(locale, 'library.overdue')}
            </span>
          </div>
        </div>
      </Card>

      {/* Borrowed Items */}
      <div className="space-y-4">
        {borrowed.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.05 }}
          >
            <BorrowedCard item={item} locale={locale} onReturn={onReturn} onExtend={onExtend} />
          </motion.div>
        ))}
      </div>

      {borrowed.length === 0 && (
        <Card className="glass rounded-2xl p-8 text-center">
          <BookCopy className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">{t(locale, 'library.noResources')}</p>
        </Card>
      )}
    </>
  );
}

/* ──── Skeleton ──── */
function LibrarySkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48 mb-2" />
      <Skeleton className="h-4 w-72" />
      <Skeleton className="h-11 rounded-xl" />
      <div className="flex gap-2">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-8 w-20 rounded-lg" />)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)}
      </div>
      <Skeleton className="h-32 rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
    </div>
  );
}
