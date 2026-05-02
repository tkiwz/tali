'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Network, Shield, RefreshCw, Key, Database, ArrowRightLeft,
  Activity, CheckCircle2, XCircle, Clock, Zap, Lock,
  Server, Cpu, HardDrive, Globe, Layers, ChevronDown, ChevronUp,
  ArrowRight, ArrowLeft, Boxes, Workflow, Plug, Radio
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, isRTL } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

/* ─── Animation helpers ─── */
const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };
const stagger = { animate: { transition: { staggerChildren: 0.06 } } };

/* ─── Mock data ─── */
const connectedSystems = [
  { id: 'registration', nameEn: 'Course Registration', nameAr: 'تسجيل المقررات', status: 'active', icon: '📝', latency: '12ms' },
  { id: 'lms', nameEn: 'Learning Management (LMS)', nameAr: 'نظام إدارة التعلم', status: 'active', icon: '📚', latency: '8ms' },
  { id: 'attendance', nameEn: 'Attendance System', nameAr: 'نظام الحضور', status: 'active', icon: '✅', latency: '15ms' },
  { id: 'grades', nameEn: 'Grades System', nameAr: 'نظام الدرجات', status: 'active', icon: '📊', latency: '10ms' },
  { id: 'exams', nameEn: 'Exams System', nameAr: 'نظام الاختبارات', status: 'active', icon: '📝', latency: '11ms' },
  { id: 'finance', nameEn: 'Financial System', nameAr: 'النظام المالي', status: 'active', icon: '💰', latency: '14ms' },
  { id: 'library', nameEn: 'Digital Library', nameAr: 'المكتبة الرقمية', status: 'active', icon: '📖', latency: '9ms' },
  { id: 'notifications', nameEn: 'Notifications Engine', nameAr: 'محرك التنبيهات', status: 'active', icon: '🔔', latency: '5ms' },
];

const components = [
  {
    id: 'api-gateway',
    nameEn: 'API Gateway',
    nameAr: 'بوابة API',
    descEn: 'Single entry point for all system requests. Orchestrates communication between integrated systems, handles load balancing, rate limiting, and request routing.',
    descAr: 'نقطة الدخول الرئيسية لجميع الطلبات. تنظم الاتصال بين الأنظمة، وتوازن الأحمال، وتحد من الطلبات، وتوجيه المسارات.',
    icon: Globe,
    color: 'from-brand-blue to-blue-400',
    status: 'active',
    requests: '2.4M/day',
  },
  {
    id: 'data-transformer',
    nameEn: 'Data Transformer',
    nameAr: 'محول البيانات',
    descEn: 'Converts data from heterogeneous systems into a unified format. Handles schema mapping, data normalization, and format conversion in real-time.',
    descAr: 'يحول البيانات من أنظمة مختلفة إلى صيغة موحدة. يعالج تخطيط المخططات، وتسوية البيانات، وتحويل الصيغ في الوقت الفعلي.',
    icon: ArrowRightLeft,
    color: 'from-brand-purple to-purple-400',
    status: 'active',
    requests: '1.8M/day',
  },
  {
    id: 'sync-engine',
    nameEn: 'Data Sync Engine',
    nameAr: 'محرك المزامنة',
    descEn: 'Continuously updates and synchronizes data across all connected systems. Ensures data consistency with conflict resolution and real-time event streaming.',
    descAr: 'يحدّث البيانات بشكل مستمر ويزامنها عبر جميع الأنظمة المتصلة. يضمن اتساق البيانات مع حل التعارضات وبث الأحداث في الوقت الفعلي.',
    icon: RefreshCw,
    color: 'from-brand-cyan to-cyan-400',
    status: 'active',
    requests: '950K/day',
  },
  {
    id: 'auth-sso',
    nameEn: 'Authentication / SSO',
    nameAr: 'نظام التوثيق',
    descEn: 'Single Sign-On (SSO) with JWT authentication. Unified login experience with role-based access control, session management, and multi-factor security.',
    descAr: 'تسجيل دخول موحد مع مصادقة JWT. تجربة تسجيل دخول موحدة مع التحكم في الصلاحيات حسب الدور وإدارة الجلسات وأمان متعدد العوامل.',
    icon: Key,
    color: 'from-amber-500 to-orange-400',
    status: 'active',
    requests: '320K/day',
  },
  {
    id: 'unified-db',
    nameEn: 'Unified Data Layer',
    nameAr: 'قاعدة البيانات الموحدة',
    descEn: 'Centralized data storage after unification — the Single Source of Truth. All normalized data from connected systems is stored here for instant retrieval.',
    descAr: 'تخزين بيانات مركزي بعد التوحيد — مصدر واحد للحقيقة. جميع البيانات المسواة من الأنظمة المتصلة تُخزن هنا للاسترجاع الفوري.',
    icon: Database,
    color: 'from-emerald-500 to-green-400',
    status: 'active',
    requests: '4.1M/day',
  },
];

const workflowSteps = [
  { step: 1, nameEn: 'User Request', nameAr: 'طلب المستخدم', descEn: 'User requests data (e.g., view schedule)', descAr: 'يقوم المستخدم بطلب (مثلاً: عرض الجدول)', icon: '👤' },
  { step: 2, nameEn: 'API Gateway', nameAr: 'بوابة API', descEn: 'Request routes through API Gateway', descAr: 'الطلب يذهب إلى بوابة API', icon: '🌐' },
  { step: 3, nameEn: 'Data Aggregation', nameAr: 'تجميع البيانات', descEn: 'System fetches data from registration, attendance, and learning systems', descAr: 'يستدعي البيانات من نظام التسجيل والحضور والتعلم', icon: '📊' },
  { step: 4, nameEn: 'Transform & Unify', nameAr: 'تحويل وتوحيد', descEn: 'Data is transformed and unified into a single format', descAr: 'يتم تحويل البيانات وتوحيدها بصيغة واحدة', icon: '🔄' },
  { step: 5, nameEn: 'Deliver to App', nameAr: 'إرسال للتطبيق', descEn: 'Structured data sent to the application interface', descAr: 'إرسالها إلى التطبيق بشكل منظم', icon: '📱' },
];

const securityFeatures = [
  { nameEn: 'Data Encryption', nameAr: 'تشفير البيانات', descEn: 'AES-256 encryption for all data in transit and at rest', descAr: 'تشفير AES-256 لجميع البيانات أثناء النقل والتخزين', icon: Lock },
  { nameEn: 'Access Control', nameAr: 'إدارة الصلاحيات', descEn: 'Role-based access control (RBAC) with fine-grained permissions', descAr: 'التحكم في الصلاحيات حسب الدور مع صلاحيات دقيقة', icon: Shield },
  { nameEn: 'API Rate Limiting', nameAr: 'تحديد معدل الطلبات', descEn: 'DDoS protection with intelligent request throttling', descAr: 'حماية DDoS مع تقييد ذكي للطلبات', icon: Zap },
  { nameEn: 'Audit Logging', nameAr: 'تسجيل العمليات', descEn: 'Complete audit trail of all data operations and API calls', descAr: 'سجل تدقيق كامل لجميع عمليات البيانات وطلبات API', icon: Activity },
];

const kpis = [
  { labelEn: 'Systems Connected', labelAr: 'أنظمة متصلة', value: '8', icon: Plug, color: 'text-brand-blue' },
  { labelEn: 'Daily API Calls', labelAr: 'طلبات يومية', value: '2.4M', icon: Activity, color: 'text-brand-purple' },
  { labelEn: 'Avg Latency', labelAr: 'زمن الاستجابة', value: '11ms', icon: Zap, color: 'text-brand-cyan' },
  { labelEn: 'Uptime', labelAr: 'وقت التشغيل', value: '99.97%', icon: CheckCircle2, color: 'text-emerald-400' },
];

const techStack = [
  'REST APIs', 'GraphQL', 'Microservices', 'JWT Auth', 'WebSocket', 'Kafka', 'Redis Cache', 'PostgreSQL', 'Docker', 'Kubernetes', 'Cloud Infrastructure', 'CI/CD Pipeline',
];

/* ─── Skeleton loader ─── */
function IntegrationSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-40 rounded-2xl bg-accent/30" />
      ))}
    </div>
  );
}

/* ─── Pulsing status dot ─── */
function StatusDot({ status }: { status: string }) {
  const isActive = status === 'active';
  return (
    <span className="relative flex h-2.5 w-2.5">
      {isActive && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
      )}
      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isActive ? 'bg-emerald-400' : 'bg-red-400'}`} />
    </span>
  );
}

/* ─── Animated data flow line ─── */
function DataFlowLine({ delay = 0 }: { delay?: number }) {
  return (
    <div className="relative h-1 w-full overflow-hidden rounded-full bg-border/20 my-1">
      <motion.div
        className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-brand-blue/60 to-transparent rounded-full"
        animate={{ x: ['-100%', '400%'] }}
        transition={{ duration: 2, delay, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}

/* ─── Main page ─── */
export function IntegrationPage() {
  const { locale } = useAppStore();
  const rtl = isRTL(locale);
  const [loading, setLoading] = useState(true);
  const [expandedComponent, setExpandedComponent] = useState<string | null>(null);
  const [liveMetrics, setLiveMetrics] = useState({ requests: 0, syncs: 0, latency: 0 });

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Simulate live metrics
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveMetrics(prev => ({
        requests: prev.requests + Math.floor(Math.random() * 50),
        syncs: prev.syncs + Math.floor(Math.random() * 20),
        latency: 8 + Math.floor(Math.random() * 8),
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <IntegrationSkeleton />;

  const ArrowIcon = rtl ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div {...fadeUp} className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 border border-brand-blue/20">
              <Network className="h-6 w-6 text-brand-blue" />
            </div>
            <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
              <StatusDot status="active" />
              <span className="ml-2">{locale === 'en' ? 'All Systems Operational' : 'جميع الأنظمة تعمل'}</span>
            </Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">
            {locale === 'en' ? 'Integration Layer' : 'نظام التكامل'}
          </h1>
          <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
            {locale === 'en'
              ? 'The backbone of Taleb+ — a middleware layer that transforms scattered systems into a unified smart ecosystem working with seamless, secure, and real-time data exchange.'
              : 'العمود الفقري لمنصة طالب+ — طبقة وسيطة تحول الأنظمة المتفرقة إلى منظومة ذكية متكاملة تعمل بتبادل بيانات سلس وآمن وفوري.'}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
          <span>{locale === 'en' ? 'Live Monitoring' : 'مراقبة مباشرة'}</span>
          <span className="font-mono text-foreground">
            {liveMetrics.requests.toLocaleString()} {locale === 'en' ? 'req' : 'طلب'}
          </span>
        </div>
      </motion.div>

      {/* KPIs */}
      <motion.div {...stagger} className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4" variants={stagger}>
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div key={i} variants={fadeUp}>
              <Card className="glass-card hover:scale-[1.02] transition-transform duration-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Icon className={`h-5 w-5 ${kpi.color}`} />
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{locale === 'en' ? 'Live' : 'مباشر'}</span>
                  </div>
                  <p className="text-2xl font-bold">{kpi.value}</p>
                  <p className="text-xs text-muted-foreground">{locale === 'en' ? kpi.labelEn : kpi.labelAr}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Core Architecture Diagram */}
      <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
        <Card className="glass-card overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-brand-purple" />
              <CardTitle className="text-lg">
                {locale === 'en' ? 'Core Architecture' : 'البنية الأساسية'}
              </CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              {locale === 'en'
                ? 'The integration layer acts as a "translator and data coordinator" between all connected systems'
                : 'طبقة التكامل تعمل كـ "مترجم ومنسق بيانات" بين جميع الأنظمة المتصلة'}
            </p>
          </CardHeader>
          <CardContent className="pb-6">
            {/* Visual Architecture Flow */}
            <div className="space-y-2">
              {/* Top: Connected Systems */}
              <div className="relative">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 font-semibold mb-2 text-center">
                  {locale === 'en' ? 'Connected University Systems' : 'أنظمة الجامعة المتصلة'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {connectedSystems.map((sys, i) => (
                    <motion.div
                      key={sys.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + i * 0.05 }}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent/40 border border-border/30 text-xs"
                    >
                      <span className="text-base">{sys.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="truncate font-medium">{locale === 'en' ? sys.nameEn : sys.nameAr}</p>
                        <div className="flex items-center gap-1.5">
                          <StatusDot status={sys.status} />
                          <span className="text-[10px] text-muted-foreground">{sys.latency}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Data Flow Lines */}
              <div className="flex justify-center">
                <div className="w-3/4 space-y-0.5">
                  <DataFlowLine delay={0} />
                  <DataFlowLine delay={0.3} />
                  <DataFlowLine delay={0.6} />
                </div>
              </div>

              {/* Middle: Integration Layer Components */}
              <div className="relative">
                <div className="rounded-xl bg-gradient-to-br from-brand-blue/5 via-brand-purple/5 to-brand-cyan/5 border border-brand-blue/10 p-4">
                  <p className="text-[10px] uppercase tracking-wider text-brand-blue font-bold mb-3 text-center">
                    {locale === 'en' ? 'INTEGRATION LAYER (MIDDLEWARE)' : 'طبقة التكامل (البرمجيات الوسيطة)'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {components.map((comp, i) => {
                      const Icon = comp.icon;
                      const isExpanded = expandedComponent === comp.id;
                      return (
                        <motion.button
                          key={comp.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 + i * 0.08 }}
                          onClick={() => setExpandedComponent(isExpanded ? null : comp.id)}
                          className="relative flex flex-col items-center gap-2 p-3 rounded-xl bg-background/60 border border-border/30 hover:border-brand-blue/30 transition-all text-center group"
                        >
                          <div className={`p-2 rounded-lg bg-gradient-to-br ${comp.color} shadow-lg`}>
                            <Icon className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold leading-tight">{locale === 'en' ? comp.nameEn : comp.nameAr}</p>
                            <p className="text-[9px] text-muted-foreground mt-0.5">{comp.requests}</p>
                          </div>
                          <StatusDot status={comp.status} />
                          <ChevronDown className={`h-3 w-3 text-muted-foreground absolute top-1 ${rtl ? 'left-1' : 'right-1'} transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Expanded Component Detail */}
                  <AnimatePresence>
                    {expandedComponent && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 overflow-hidden"
                      >
                        {(() => {
                          const comp = components.find(c => c.id === expandedComponent);
                          if (!comp) return null;
                          const Icon = comp.icon;
                          return (
                            <div className="p-4 rounded-xl bg-background/80 border border-brand-blue/20">
                              <div className="flex items-center gap-3 mb-2">
                                <div className={`p-2 rounded-lg bg-gradient-to-br ${comp.color}`}>
                                  <Icon className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                  <h4 className="font-semibold text-sm">{locale === 'en' ? comp.nameEn : comp.nameAr}</h4>
                                  <p className="text-xs text-muted-foreground">{comp.requests} — {locale === 'en' ? 'Active' : 'نشط'}</p>
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground leading-relaxed">
                                {locale === 'en' ? comp.descEn : comp.descAr}
                              </p>
                            </div>
                          );
                        })()}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Data Flow Lines Bottom */}
              <div className="flex justify-center">
                <div className="w-3/4 space-y-0.5">
                  <DataFlowLine delay={0.9} />
                  <DataFlowLine delay={1.2} />
                  <DataFlowLine delay={1.5} />
                </div>
              </div>

              {/* Bottom: Taleb+ Platform */}
              <div className="flex justify-center">
                <div className="w-full max-w-md">
                  <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-gradient-to-r from-brand-blue/10 via-brand-purple/10 to-brand-cyan/10 border border-brand-blue/20">
                    <Boxes className="h-6 w-6 text-brand-blue" />
                    <div className="text-center">
                      <p className="font-bold text-sm text-gradient">Taleb+ Platform</p>
                      <p className="text-[10px] text-muted-foreground">
                        {locale === 'en' ? 'Unified Smart Ecosystem' : 'منظومة ذكية متكاملة'}
                      </p>
                    </div>
                    <Boxes className="h-6 w-6 text-brand-cyan" />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Two-column: Workflow + Security */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Workflow */}
        <motion.div {...fadeUp} transition={{ delay: 0.15 }}>
          <Card className="glass-card h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Workflow className="h-5 w-5 text-brand-cyan" />
                <CardTitle className="text-lg">
                  {locale === 'en' ? 'How It Works' : 'آلية العمل'}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-0">
              {workflowSteps.map((step, i) => (
                <div key={step.step} className="flex gap-3">
                  {/* Timeline */}
                  <div className="flex flex-col items-center">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-brand-blue to-brand-purple text-white text-xs font-bold shrink-0">
                      {step.step}
                    </div>
                    {i < workflowSteps.length - 1 && (
                      <div className="w-px flex-1 min-h-[2rem] bg-gradient-to-b from-brand-blue/40 to-transparent my-1" />
                    )}
                  </div>
                  {/* Content */}
                  <div className="pb-4">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-base">{step.icon}</span>
                      <p className="text-sm font-semibold">{locale === 'en' ? step.nameEn : step.nameAr}</p>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {locale === 'en' ? step.descEn : step.descAr}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Security */}
        <motion.div {...fadeUp} transition={{ delay: 0.2 }}>
          <Card className="glass-card h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-emerald-400" />
                <CardTitle className="text-lg">
                  {locale === 'en' ? 'Security & Reliability' : 'الأمان والموثوقية'}
                </CardTitle>
              </div>
              <p className="text-xs text-muted-foreground">
                {locale === 'en'
                  ? 'Enterprise-grade security protecting all data exchanges'
                  : 'أمان على مستوى المؤسسات لحماية جميع عمليات تبادل البيانات'}
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {securityFeatures.map((feat, i) => {
                const Icon = feat.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.06 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-accent/30 border border-border/20"
                  >
                    <div className="p-2 rounded-lg bg-emerald-500/10 shrink-0">
                      <Icon className="h-4 w-4 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{locale === 'en' ? feat.nameEn : feat.nameAr}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{locale === 'en' ? feat.descEn : feat.descAr}</p>
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Before vs After */}
      <motion.div {...fadeUp} transition={{ delay: 0.25 }}>
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-brand-blue" />
              <CardTitle className="text-lg">
                {locale === 'en' ? 'The Transformation' : 'التحول'}
              </CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              {locale === 'en'
                ? 'Before integration vs. after — the difference is fundamental'
                : 'قبل التكامل مقابل بعده — الفرق جذري'}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Before */}
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="h-4 w-4 text-red-400" />
                  <p className="text-sm font-bold text-red-400">{locale === 'en' ? 'Before Integration' : 'قبل التكامل'}</p>
                </div>
                <ul className="space-y-2">
                  {[
                    locale === 'en' ? 'Systems operate independently' : 'الأنظمة تعمل بشكل منفصل',
                    locale === 'en' ? 'Student uses multiple platforms' : 'الطالب يستخدم عدة منصات',
                    locale === 'en' ? 'Data is not synchronized' : 'البيانات غير متزامنة',
                    locale === 'en' ? 'Repeated data entry' : 'تكرار إدخال البيانات',
                    locale === 'en' ? 'Difficult to extract accurate reports' : 'صعوبة استخراج تقارير دقيقة',
                    locale === 'en' ? 'Registration doesn\'t communicate with LMS' : 'نظام التسجيل لا يتحدث مع نظام التعلم',
                    locale === 'en' ? 'Attendance separate from evaluation' : 'نظام الحضور منفصل عن نظام التقييم',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span className="text-red-400 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {/* After */}
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <p className="text-sm font-bold text-emerald-400">{locale === 'en' ? 'After Integration' : 'بعد التكامل'}</p>
                </div>
                <ul className="space-y-2">
                  {[
                    locale === 'en' ? 'Unified system — everything in one place' : 'نظام موحد — كل شيء في مكان واحد',
                    locale === 'en' ? 'Single login for all services (SSO)' : 'تسجيل دخول واحد لجميع الخدمات',
                    locale === 'en' ? 'Real-time data synchronization' : 'مزامنة بيانات فورية',
                    locale === 'en' ? 'Auto-populated data across systems' : 'بيانات مملوءة تلقائياً عبر الأنظمة',
                    locale === 'en' ? 'Instant accurate reports & analytics' : 'تقارير وتحليلات دقيقة وفورية',
                    locale === 'en' ? 'AI-powered insights from unified data' : 'رؤى ذكية مدعومة بالذكاء الاصطناعي',
                    locale === 'en' ? 'Seamless student experience' : 'تجربة طالب سلسة',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span className="text-emerald-400 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Live Metrics + Tech Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Live System Metrics */}
        <motion.div {...fadeUp} transition={{ delay: 0.3 }}>
          <Card className="glass-card h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-brand-purple" />
                <CardTitle className="text-lg">
                  {locale === 'en' ? 'Live System Metrics' : 'مقاييس النظام المباشرة'}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {connectedSystems.map((sys, i) => (
                <div key={sys.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-accent/20">
                  <span className="text-lg">{sys.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{locale === 'en' ? sys.nameEn : sys.nameAr}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Progress value={85 + Math.random() * 15} className="h-1 flex-1" />
                      <span className="text-[10px] text-muted-foreground font-mono">{sys.latency}</span>
                    </div>
                  </div>
                  <StatusDot status={sys.status} />
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Technology Stack */}
        <motion.div {...fadeUp} transition={{ delay: 0.35 }}>
          <Card className="glass-card h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-brand-cyan" />
                <CardTitle className="text-lg">
                  {locale === 'en' ? 'Technology Stack' : 'المكدس التقني'}
                </CardTitle>
              </div>
              <p className="text-xs text-muted-foreground">
                {locale === 'en'
                  ? 'Modern, scalable infrastructure powering the integration layer'
                  : 'بنية تحتية حديثة وقابلة للتوسع تشغّل طبقة التكامل'}
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {techStack.map((tech, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.03 }}
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-accent/30 border border-border/20 text-xs"
                  >
                    <Server className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">{tech}</span>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Key Value Statement */}
      <motion.div {...fadeUp} transition={{ delay: 0.4 }}>
        <Card className="glass-card overflow-hidden">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-start">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-blue/20 via-brand-purple/20 to-brand-cyan/20 border border-brand-blue/20">
                <Network className="h-8 w-8 text-brand-blue" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold mb-1">
                  {locale === 'en'
                    ? 'The Integration Layer is the Backbone of Taleb+'
                    : 'نظام التكامل هو العمود الفقري لمنصة طالب+'}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {locale === 'en'
                    ? 'It transforms scattered systems into a unified ecosystem that operates with efficiency and intelligence. Without it, AI cannot function, data remains inaccurate, and performance analysis is impossible. 80% of digital transformation challenges stem from integration issues — making this the element that determines the project\'s success.'
                    : 'يحول الأنظمة المتفرقة إلى منظومة موحدة تعمل بكفاءة وذكاء. بدونه، لا يعمل الذكاء الاصطناعي، ولا توجد بيانات دقيقة، ولا يمكن تحليل الأداء. 80% من مشاكل التحول الرقمي سببها التكامل — وهو العنصر الذي يحدد نجاح المشروع.'}
                </p>
              </div>
              <Badge className="bg-brand-blue/10 text-brand-blue border-brand-blue/20 px-4 py-1.5 text-sm whitespace-nowrap">
                {locale === 'en' ? 'Single Source of Truth' : 'مصدر واحد للحقيقة'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
