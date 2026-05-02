'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search, BookOpen, FileText, Library, GraduationCap,
  Star, BookmarkPlus, Eye, BookMarked, Sparkles, TrendingUp,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Types ──── */
type ResourceType = 'book' | 'paper' | 'journal' | 'material';
type Category = 'all' | 'book' | 'paper' | 'journal' | 'material';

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
}

/* ──── Data ──── */
const allResources: Resource[] = [
  {
    id: 'r1', title: 'Introduction to Algorithms', titleAr: 'مقدمة في الخوارزميات',
    author: 'Thomas H. Cormen', authorAr: 'توماس كورمن',
    type: 'book', year: 2022, pages: 1312,
    category: 'Computer Science', categoryAr: 'علوم الحاسوب',
  },
  {
    id: 'r2', title: 'Database System Concepts', titleAr: 'مفاهيم أنظمة قواعد البيانات',
    author: 'Avi Silberschatz', authorAr: 'آفي سيلبرشاتز',
    type: 'book', year: 2021, pages: 780,
    category: 'Computer Science', categoryAr: 'علوم الحاسوب',
  },
  {
    id: 'r3', title: 'Attention Is All You Need', titleAr: 'الانتباه هو كل ما تحتاجه',
    author: 'Vaswani et al.', authorAr: 'فاسواني وآخرون',
    type: 'paper', year: 2017, pages: 15,
    category: 'AI Research', categoryAr: 'أبحاث الذكاء الاصطناعي',
  },
  {
    id: 'r4', title: 'Clean Code', titleAr: 'كود نظيف',
    author: 'Robert C. Martin', authorAr: 'روبرت مارتن',
    type: 'book', year: 2020, pages: 464,
    category: 'Software Engineering', categoryAr: 'هندسة البرمجيات',
  },
  {
    id: 'r5', title: 'IEEE Trans. on Software Eng.', titleAr: 'مجلة IEEE لهندسة البرمجيات',
    author: 'IEEE', authorAr: 'IEEE',
    type: 'journal', year: 2024, pages: 120,
    category: 'Software Engineering', categoryAr: 'هندسة البرمجيات',
  },
  {
    id: 'r6', title: 'CS340 Lecture Notes', titleAr: 'ملاحظات محاضرة CS340',
    author: 'Dr. Al-Balushi', authorAr: 'د. البلوشي',
    type: 'material', year: 2024, pages: 85,
    category: 'Database Systems', categoryAr: 'أنظمة قواعد البيانات',
  },
  {
    id: 'r7', title: 'Deep Learning', titleAr: 'التعلم العميق',
    author: 'Ian Goodfellow', authorAr: 'إيان غودفلو',
    type: 'book', year: 2023, pages: 800,
    category: 'AI Research', categoryAr: 'أبحاث الذكاء الاصطناعي',
  },
  {
    id: 'r8', title: 'Computer Networking: A Top-Down Approach', titleAr: 'شبكات الحاسوب: نهج من الأعلى للأسفل',
    author: 'Kurose & Ross', authorAr: 'كوروز وروس',
    type: 'book', year: 2021, pages: 816,
    category: 'Computer Networks', categoryAr: 'شبكات الحاسوب',
  },
  {
    id: 'r9', title: 'Linear Algebra Done Right', titleAr: 'الجبر الخطي بالطريقة الصحيحة',
    author: 'Sheldon Axler', authorAr: 'شيلدون أكسلر',
    type: 'book', year: 2019, pages: 368,
    category: 'Mathematics', categoryAr: 'الرياضيات',
  },
  {
    id: 'r10', title: 'ACM Computing Surveys', titleAr: 'استطلاعات ACM للحوسبة',
    author: 'ACM', authorAr: 'ACM',
    type: 'journal', year: 2024, pages: 96,
    category: 'Computer Science', categoryAr: 'علوم الحاسوب',
  },
  {
    id: 'r11', title: 'BERT: Pre-training of Deep Bidirectional Transformers', titleAr: 'BERT: التدريب المسبق لمحولات ثنائية الاتجاه عميقة',
    author: 'Devlin et al.', authorAr: 'ديفلن وآخرون',
    type: 'paper', year: 2019, pages: 24,
    category: 'NLP Research', categoryAr: 'أبحاث معالجة اللغات الطبيعية',
  },
  {
    id: 'r12', title: 'CS210 Data Structures Lab Manual', titleAr: 'دليل مختبر هياكل البيانات CS210',
    author: 'Dr. Al-Kindi', authorAr: 'د. الكندي',
    type: 'material', year: 2024, pages: 64,
    category: 'Data Structures', categoryAr: 'هياكل البيانات',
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

/* ──── Resource Card ──── */
function ResourceCard({ resource, locale, onBookshelfToggle, index }: {
  resource: Resource; locale: 'en' | 'ar'; onBookshelfToggle: (id: string) => void; index: number;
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
      <Card className="glass rounded-2xl p-4 h-full flex flex-col hover:glow-blue transition-shadow">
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
            onClick={() => onBookshelfToggle(resource.id)}
          >
            {isInBookshelf ? (
              <BookMarked className={`h-3.5 w-3.5 text-amber-400`} />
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

/* ──── Page ──── */
export function LibraryPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [resources, setResources] = useState<Resource[]>(allResources);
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
            ].map(tab => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs">{tab.label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </motion.div>

      {/* Recommended For You */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <h2 className="text-base font-semibold">{t(locale, 'library.recommended')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {recommended.map((r, i) => (
            <ResourceCard key={r.id} resource={r} locale={locale} onBookshelfToggle={handleBookshelfToggle} index={i} />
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
            <ResourceCard key={r.id} resource={r} locale={locale} onBookshelfToggle={handleBookshelfToggle} index={i} />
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
            <ResourceCard key={r.id} resource={r} locale={locale} onBookshelfToggle={handleBookshelfToggle} index={i} />
          ))}
        </div>
      </motion.div>
    </div>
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
        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8 w-20 rounded-lg" />)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)}
      </div>
    </div>
  );
}
