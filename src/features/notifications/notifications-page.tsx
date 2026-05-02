'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, BellRing, Clock, AlertTriangle, CheckCircle2, FileText, Calendar,
  GraduationCap, TrendingDown, MessageSquare, BookOpen, Sparkles,
  ChevronRight, ChevronLeft, Filter, CheckCheck, Trash2, Settings2,
  Mail, Smartphone, MonitorSmartphone, Zap, Info, XCircle, Star
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, isRTL } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';

/* ─── Animation ─── */
const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };
const stagger = { animate: { transition: { staggerChildren: 0.04 } } };

/* ─── Types ─── */
type NotifCategory = 'all' | 'assignments' | 'exams' | 'grades' | 'attendance' | 'ai' | 'system' | 'announcements';
type NotifPriority = 'urgent' | 'high' | 'normal' | 'low';
type DeliveryChannel = 'inApp' | 'email' | 'push';

interface Notification {
  id: string;
  category: NotifCategory;
  priority: NotifPriority;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  time: string;
  timeRaw: string;
  read: boolean;
  icon: React.ElementType;
  color: string;
  actionLabel?: string;
  actionPage?: string;
  aiGenerated?: boolean;
  channels: DeliveryChannel[];
}

/* ─── Mock Data ─── */
const notifications: Notification[] = [
  {
    id: 'n1', category: 'ai', priority: 'high', read: false,
    titleEn: 'Assignment due in 24 hours', titleAr: 'واجب يجب تسليمه خلال 24 ساعة',
    bodyEn: 'You have an ER Diagram Assignment for CS340 Database Systems due tomorrow. We recommend starting now — it typically takes 2-3 hours.', bodyAr: 'لديك واجب مخطط ER لمقرر أنظمة قواعد البيانات CS340 يجب تسليمه غداً. ننصح بالبدء الآن — يستغرق عادةً 2-3 ساعات.',
    time: '10 min ago', timeRaw: '2026-05-03T08:50:00',
    icon: Zap, color: 'text-amber-400', actionLabel: 'View Assignment', actionPage: 'assignments',
    aiGenerated: true, channels: ['inApp', 'push'],
  },
  {
    id: 'n2', category: 'attendance', priority: 'urgent', read: false,
    titleEn: 'Attendance drop detected in Linear Algebra', titleAr: 'انخفاض في الحضور في الجبر الخطي',
    bodyEn: 'Your attendance in MATH301 has dropped to 72%. This is below the required 75% threshold. Attend the next 3 lectures to avoid academic warning.', bodyAr: 'انخفض حضورك في MATH301 إلى 72%. هذا أقل من الحد المطلوب 75%. احضر المحاضرات الثلاث القادمة لتجنب الإنذار الأكاديمي.',
    time: '2 hours ago', timeRaw: '2026-05-03T07:00:00',
    icon: TrendingDown, color: 'text-red-400', actionLabel: 'View Analytics', actionPage: 'analytics',
    aiGenerated: true, channels: ['inApp', 'email', 'push'],
  },
  {
    id: 'n3', category: 'grades', priority: 'high', read: false,
    titleEn: 'Grade posted for SE301 Project', titleAr: 'تم نشر درجة مشروع هندسة البرمجيات',
    bodyEn: 'Your Software Engineering SRS Document has been graded. You scored 85/100. Dr. Al-Habsi left feedback: "Good structure, improve your use case diagrams."', bodyAr: 'تم تصحيح وثيقة SRS في هندسة البرمجيات. حصلت على 85/100. كتب د. الحبسي: "بنية جيدة، حسّن مخططات حالات الاستخدام."',
    time: '3 hours ago', timeRaw: '2026-05-03T06:00:00',
    icon: GraduationCap, color: 'text-brand-blue', actionLabel: 'View Grades', actionPage: 'grades',
    channels: ['inApp', 'email'],
  },
  {
    id: 'n4', category: 'exams', priority: 'high', read: false,
    titleEn: 'Exam tomorrow: Database Systems Midterm', titleAr: 'اختبار غداً: نصفي أنظمة قواعد البيانات',
    bodyEn: 'CS340 Database Systems midterm exam is scheduled tomorrow at 10:00 AM in Hall B2. Duration: 90 minutes. Coverage: Chapters 1-6. 45 MCQ questions.', bodyAr: 'اختبار أنظمة قواعد البيانات CS340 غداً الساعة 10:00 صباحاً في القاعة B2. المدة: 90 دقيقة. المحتوى: الفصول 1-6. 45 سؤال اختيار من متعدد.',
    time: '5 hours ago', timeRaw: '2026-05-03T04:00:00',
    icon: FileText, color: 'text-brand-purple', actionLabel: 'View Schedule', actionPage: 'exams',
    channels: ['inApp', 'email', 'push'],
  },
  {
    id: 'n5', category: 'announcements', priority: 'normal', read: true,
    titleEn: 'New course material available', titleAr: 'مادة مقرر جديدة متاحة',
    bodyEn: 'Dr. Al-Kindi uploaded new lecture notes for Data Structures — Chapter 8: Graph Algorithms. Available in the Digital Library.', bodyAr: 'رفع د. الكندي ملاحظات محاضرة جديدة لهياكل البيانات — الفصل 8: خوارزميات الرسوم البيانية. متاحة في المكتبة الرقمية.',
    time: '1 day ago', timeRaw: '2026-05-02T10:00:00',
    icon: BookOpen, color: 'text-brand-cyan', actionLabel: 'Open Library', actionPage: 'library',
    channels: ['inApp'],
  },
  {
    id: 'n6', category: 'ai', priority: 'normal', read: true,
    titleEn: 'Weekly performance summary', titleAr: 'ملخص الأداء الأسبوعي',
    bodyEn: 'Your engagement score improved by 12% this week. You completed all assignments on time and maintained 100% attendance in 4 out of 6 courses. Keep it up!', bodyAr: 'تحسنت درجة تفاعلك بنسبة 12% هذا الأسبوع. أكملت جميع الواجبات في وقتها وحافظت على حضور 100% في 4 من 6 مقررات. استمر!',
    time: '2 days ago', timeRaw: '2026-05-01T10:00:00',
    icon: Star, color: 'text-emerald-400',
    aiGenerated: true, channels: ['inApp'],
  },
  {
    id: 'n7', category: 'system', priority: 'low', read: true,
    titleEn: 'System maintenance scheduled', titleAr: 'صيانة النظام مجدولة',
    bodyEn: 'Taleb+ will undergo scheduled maintenance this Saturday from 2:00 AM to 4:00 AM. All services will be temporarily unavailable.', bodyAr: 'ستخضع طالب+ لصيانة مجدولة هذا السبت من 2:00 صباحاً حتى 4:00 صباحاً. جميع الخدمات ستكون غير متاحة مؤقتاً.',
    time: '3 days ago', timeRaw: '2026-04-30T10:00:00',
    icon: Settings2, color: 'text-muted-foreground',
    channels: ['inApp', 'email'],
  },
  {
    id: 'n8', category: 'assignments', priority: 'normal', read: true,
    titleEn: 'Assignment submitted successfully', titleAr: 'تم تسليم الواجب بنجاح',
    bodyEn: 'Your Problem Set #7 for Linear Algebra has been submitted. Plagiarism check passed (3% similarity). Pending instructor review.', bodyAr: 'تم تسليم مجموعة المسائل #7 في الجبر الخطي. اجتاز فحص الاقتباس (3% تشابه). في انتظار مراجعة المحاضر.',
    time: '3 days ago', timeRaw: '2026-04-30T08:00:00',
    icon: CheckCircle2, color: 'text-emerald-400', channels: ['inApp'],
  },
  {
    id: 'n9', category: 'ai', priority: 'low', read: true,
    titleEn: 'Study recommendation based on your performance', titleAr: 'توصية دراسية بناءً على أدائك',
    bodyEn: 'Based on your recent quiz results, we recommend reviewing Chapter 3 of Linear Algebra — Eigenvalues and Eigenvectors. Similar questions appeared in past exams.', bodyAr: 'بناءً على نتائج الاختبارات القصيرة الأخيرة، ننصح بمراجعة الفصل 3 من الجبر الخطي — القيم الذاتية والمتجهات الذاتية. ظهرت أسئلة مشابهة في اختبارات سابقة.',
    time: '4 days ago', timeRaw: '2026-04-29T12:00:00',
    icon: Sparkles, color: 'text-brand-cyan', actionLabel: 'Start Review', actionPage: 'ai-chat',
    aiGenerated: true, channels: ['inApp'],
  },
  {
    id: 'n10', category: 'announcements', priority: 'normal', read: true,
    titleEn: 'Study group invitation', titleAr: 'دعوة لمجموعة دراسة',
    bodyEn: 'Ahmed Al-Rawahi invited you to join "CS340 Exam Prep" study group. Currently 8/15 members. Exam is in 3 days.', bodyAr: 'دعاك أحمد الرواحي للانضمام إلى مجموعة "تحضير اختبار CS340". حالياً 8/15 أعضاء. الاختبار بعد 3 أيام.',
    time: '5 days ago', timeRaw: '2026-04-28T14:00:00',
    icon: MessageSquare, color: 'text-brand-purple', actionLabel: 'Join Group', actionPage: 'interaction',
    channels: ['inApp', 'push'],
  },
];

const categoryFilters: { key: NotifCategory; labelEn: string; labelAr: string; icon: React.ElementType }[] = [
  { key: 'all', labelEn: 'All', labelAr: 'الكل', icon: Bell },
  { key: 'ai', labelEn: 'AI Smart', labelAr: 'ذكي', icon: Sparkles },
  { key: 'assignments', labelEn: 'Assignments', labelAr: 'الواجبات', icon: FileText },
  { key: 'exams', labelEn: 'Exams', labelAr: 'الاختبارات', icon: GraduationCap },
  { key: 'grades', labelEn: 'Grades', labelAr: 'الدرجات', icon: Star },
  { key: 'attendance', labelEn: 'Attendance', labelAr: 'الحضور', icon: Calendar },
  { key: 'announcements', labelEn: 'Announcements', labelAr: 'الإعلانات', icon: Info },
  { key: 'system', labelEn: 'System', labelAr: 'النظام', icon: Settings2 },
];

const channelPrefs = [
  { key: 'assignments', labelEn: 'Assignment reminders', labelAr: 'تذكير الواجبات', inApp: true, email: true, push: true },
  { key: 'exams', labelEn: 'Exam alerts', labelAr: 'تنبيهات الاختبارات', inApp: true, email: true, push: true },
  { key: 'grades', labelEn: 'Grade notifications', labelAr: 'إشعارات الدرجات', inApp: true, email: true, push: false },
  { key: 'attendance', labelEn: 'Attendance warnings', labelAr: 'تحذيرات الحضور', inApp: true, email: true, push: true },
  { key: 'ai', labelEn: 'AI insights', labelAr: 'رؤى الذكاء الاصطناعي', inApp: true, email: false, push: false },
  { key: 'announcements', labelEn: 'Announcements', labelAr: 'الإعلانات', inApp: true, email: true, push: false },
  { key: 'system', labelEn: 'System updates', labelAr: 'تحديثات النظام', inApp: true, email: false, push: false },
];

/* ─── Skeleton ─── */
function NotificationsSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-24 rounded-xl bg-accent/30" />
      ))}
    </div>
  );
}

/* ─── Main Page ─── */
export function NotificationsPage() {
  const { locale, setCurrentPage } = useAppStore();
  const rtl = isRTL(locale);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<NotifCategory>('all');
  const [notifList, setNotifList] = useState(notifications);
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState(channelPrefs);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const unreadCount = notifList.filter(n => !n.read).length;
  const aiCount = notifList.filter(n => n.aiGenerated).length;

  const filtered = activeFilter === 'all'
    ? notifList
    : notifList.filter(n => n.category === activeFilter);

  const markAllRead = () => {
    setNotifList(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setNotifList(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotif = (id: string) => {
    setNotifList(prev => prev.filter(n => n.id !== id));
  };

  const togglePref = (key: string, channel: string) => {
    setPrefs(prev => prev.map(p =>
      p.key === key ? { ...p, [channel]: !(p as Record<string, unknown>)[channel] } : p
    ));
  };

  if (loading) return <NotificationsSkeleton />;

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Header */}
      <motion.div {...fadeUp} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 border border-brand-blue/20">
              <BellRing className="h-5 w-5 text-brand-blue" />
            </div>
            {unreadCount > 0 && (
              <Badge className="bg-brand-blue/15 text-brand-blue border-brand-blue/20 text-xs">
                {unreadCount} {locale === 'en' ? 'unread' : 'غير مقروء'}
              </Badge>
            )}
            {aiCount > 0 && (
              <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-xs">
                <Sparkles className="h-3 w-3 me-1" />
                {aiCount} {locale === 'en' ? 'AI smart' : 'ذكية'}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">
            {locale === 'en' ? 'Smart Notifications' : 'التنبيهات الذكية'}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {locale === 'en'
              ? 'AI-powered alerts that keep you organized, on track, and ahead of deadlines'
              : 'تنبيهات مدعومة بالذكاء الاصطناعي تبقيك منظماً ومتابعاً ومسبقاً للمواعيد'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs min-h-[36px]" onClick={() => setShowPrefs(!showPrefs)}>
            <Settings2 className="h-3.5 w-3.5" />
            {locale === 'en' ? 'Preferences' : 'التخصيص'}
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs min-h-[36px]" onClick={markAllRead}>
            <CheckCheck className="h-3.5 w-3.5" />
            {locale === 'en' ? 'Mark All Read' : 'قراءة الكل'}
          </Button>
        </div>
      </motion.div>

      {/* Notification Preferences Panel */}
      <AnimatePresence>
        {showPrefs && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Settings2 className="h-4 w-4 text-brand-purple" />
                  {locale === 'en' ? 'Notification Preferences' : 'تفضيلات التنبيهات'}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {locale === 'en'
                    ? 'Choose which notifications to receive and through which channels'
                    : 'اختر التنبيهات التي تريد استلامها ومن أي قناة'}
                </p>
              </CardHeader>
              <CardContent>
                {/* Channel Headers */}
                <div className="grid grid-cols-4 gap-2 mb-3">
                  <div />
                  <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground uppercase tracking-wider">
                    <MonitorSmartphone className="h-3 w-3" />
                    {locale === 'en' ? 'In App' : 'التطبيق'}
                  </div>
                  <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground uppercase tracking-wider">
                    <Mail className="h-3 w-3" />
                    {locale === 'en' ? 'Email' : 'البريد'}
                  </div>
                  <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground uppercase tracking-wider">
                    <Smartphone className="h-3 w-3" />
                    {locale === 'en' ? 'Push' : 'فوري'}
                  </div>
                </div>
                <div className="space-y-2">
                  {prefs.map((pref) => (
                    <div key={pref.key} className="grid grid-cols-4 gap-2 items-center p-2 rounded-lg bg-accent/20">
                      <p className="text-xs font-medium">{locale === 'en' ? pref.labelEn : pref.labelAr}</p>
                      <div className="flex justify-center">
                        <Switch checked={pref.inApp} onCheckedChange={() => togglePref(pref.key, 'inApp')} className="scale-75" />
                      </div>
                      <div className="flex justify-center">
                        <Switch checked={pref.email} onCheckedChange={() => togglePref(pref.key, 'email')} className="scale-75" />
                      </div>
                      <div className="flex justify-center">
                        <Switch checked={pref.push} onCheckedChange={() => togglePref(pref.key, 'push')} className="scale-75" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Filter Tabs */}
      <motion.div {...stagger} className="flex gap-1.5 overflow-x-auto pb-1" variants={stagger}>
        {categoryFilters.map((cat) => {
          const Icon = cat.icon;
          const count = cat.key === 'all' ? notifList.length : notifList.filter(n => n.category === cat.key).length;
          const isActive = activeFilter === cat.key;
          return (
            <motion.button
              key={cat.key}
              variants={fadeUp}
              onClick={() => setActiveFilter(cat.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all min-h-[36px] ${
                isActive
                  ? 'bg-brand-blue/15 text-brand-blue-light border border-brand-blue/20 shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent border border-transparent'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{locale === 'en' ? cat.labelEn : cat.labelAr}</span>
              <Badge variant="secondary" className={`text-[10px] px-1.5 ${isActive ? 'bg-brand-blue/10' : ''}`}>
                {count}
              </Badge>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Stats Row */}
      <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { labelEn: 'Total', labelAr: 'إجمالي', value: notifList.length, icon: Bell, color: 'text-brand-blue' },
          { labelEn: 'Unread', labelAr: 'غير مقروء', value: unreadCount, icon: BellRing, color: 'text-amber-400' },
          { labelEn: 'AI Smart', labelAr: 'ذكية', value: aiCount, icon: Sparkles, color: 'text-cyan-400' },
          { labelEn: 'Urgent', labelAr: 'عاجل', value: notifList.filter(n => n.priority === 'urgent' || n.priority === 'high').length, icon: AlertTriangle, color: 'text-red-400' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="glass-card">
              <CardContent className="p-3 flex items-center gap-3">
                <Icon className={`h-5 w-5 ${stat.color}`} />
                <div>
                  <p className="text-lg font-bold">{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground">{locale === 'en' ? stat.labelEn : stat.labelAr}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </motion.div>

      {/* Notifications List */}
      <motion.div {...stagger} className="space-y-2" variants={stagger}>
        {filtered.length === 0 ? (
          <Card className="glass-card">
            <CardContent className="p-8 text-center">
              <Bell className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {locale === 'en' ? 'No notifications in this category' : 'لا توجد تنبيهات في هذا التصنيف'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filtered.map((notif) => {
            const Icon = notif.icon;
            return (
              <motion.div
                key={notif.id}
                variants={fadeUp}
                layout
                className={`group relative rounded-xl border transition-all cursor-pointer ${
                  notif.read
                    ? 'border-border/30 bg-accent/10 hover:bg-accent/20'
                    : 'border-brand-blue/20 bg-brand-blue/5 hover:bg-brand-blue/10'
                }`}
                onClick={() => markRead(notif.id)}
              >
                <div className="p-4 flex items-start gap-3">
                  {/* Unread indicator */}
                  {!notif.read && (
                    <div className="absolute top-4 left-4 w-2 h-2 rounded-full bg-brand-blue" />
                  )}

                  {/* Icon */}
                  <div className={`p-2.5 rounded-xl bg-accent/40 shrink-0 ${notif.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          {notif.aiGenerated && (
                            <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-[9px] px-1.5 py-0">
                              <Sparkles className="h-2.5 w-2.5 me-0.5" />
                              {locale === 'en' ? 'AI' : 'ذكي'}
                            </Badge>
                          )}
                          {notif.priority === 'urgent' && (
                            <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-[9px] px-1.5 py-0">
                              {locale === 'en' ? 'Urgent' : 'عاجل'}
                            </Badge>
                          )}
                        </div>
                        <p className={`text-sm font-semibold leading-snug ${!notif.read ? '' : 'text-muted-foreground'}`}>
                          {locale === 'en' ? notif.titleEn : notif.titleAr}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                          {locale === 'en' ? notif.bodyEn : notif.bodyAr}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {notif.time}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {notif.channels.map((ch) => {
                            if (ch === 'email') return <Mail key={ch} className="h-3 w-3 text-muted-foreground/50" />;
                            if (ch === 'push') return <Smartphone key={ch} className="h-3 w-3 text-muted-foreground/50" />;
                            return <MonitorSmartphone key={ch} className="h-3 w-3 text-muted-foreground/50" />;
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Action button */}
                    {notif.actionLabel && notif.actionPage && (
                      <div className="mt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-[10px] h-7 px-2.5"
                          onClick={(e) => {
                            e.stopPropagation();
                            markRead(notif.id);
                            setCurrentPage(notif.actionPage as 'assignments');
                          }}
                        >
                          {locale === 'en' ? notif.actionLabel : (notif.actionLabel)}
                          <ChevronRight className={`h-3 w-3 ${rtl ? 'rotate-180' : ''}`} />
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Delete */}
                  <button
                    className="absolute top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400"
                    style={rtl ? { left: 8 } : { right: 8 }}
                    onClick={(e) => { e.stopPropagation(); deleteNotif(notif.id); }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </motion.div>

      {/* Smart Summary */}
      <motion.div {...fadeUp} transition={{ delay: 0.3 }}>
        <Card className="glass-card overflow-hidden">
          <CardContent className="p-5">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/10 to-brand-blue/10 border border-cyan-500/10 shrink-0">
                <Sparkles className="h-6 w-6 text-cyan-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold mb-1">
                  {locale === 'en'
                    ? 'AI Notification Intelligence'
                    : 'ذكاء التنبيهات بالذكاء الاصطناعي'}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {locale === 'en'
                    ? 'Taleb+ doesn\'t just send notifications — it analyzes your academic behavior, detects patterns, and sends the right alert at the right time through the right channel. Smart notifications reduce noise and ensure you never miss what truly matters.'
                    : 'طالب+ لا ترسل إشعارات فقط — بل تحلل سلوكك الأكاديمي، تكتشف الأنماط، وترسل التنبيه المناسب في الوقت المناسب عبر القناة المناسبة. التنبيهات الذكية تقلل الضوضاء وتضمن عدم تفويت ما يهم حقاً.'}
                </p>
              </div>
              <div className="text-center shrink-0">
                <p className="text-2xl font-bold text-gradient">{aiCount}/{notifList.length}</p>
                <p className="text-[10px] text-muted-foreground">
                  {locale === 'en' ? 'AI-powered' : 'مدعومة بالذكاء'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
