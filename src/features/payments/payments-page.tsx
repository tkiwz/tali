'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet, CreditCard, Building2, Smartphone, Download, Receipt,
  CheckCircle2, Clock, AlertTriangle, ArrowRight, Sparkles,
  GraduationCap, Beaker, BookOpen, PartyPopper, Shield, ChevronRight,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

/* ──── Types ──── */
type PaymentStatus = 'Paid' | 'Pending' | 'Overdue';
type PaymentMethod = 'credit' | 'bank' | 'ewallet';

interface FeeItem {
  key: string;
  icon: React.ElementType;
  color: string;
  barColor: string;
  amount: number;
  isMain?: boolean;
}

interface Transaction {
  id: string;
  invoiceNumber: string;
  date: string;
  dateAr: string;
  description: string;
  descriptionAr: string;
  amount: number;
  status: PaymentStatus;
}

/* ──── Mock Data ──── */
const FEE_BREAKDOWN: FeeItem[] = [
  { key: 'tuition', icon: GraduationCap, color: 'text-brand-blue-light', barColor: '#2563EB', amount: 900, isMain: true },
  { key: 'labFees', icon: Beaker, color: 'text-brand-purple-light', barColor: '#7C3AED', amount: 120 },
  { key: 'libraryFees', icon: BookOpen, color: 'text-brand-cyan-light', barColor: '#06B6D4', amount: 60 },
  { key: 'activityFees', icon: PartyPopper, color: 'text-amber-400', barColor: '#F59E0B', amount: 120 },
];

const TRANSACTIONS: Transaction[] = [
  { id: '1', invoiceNumber: 'INV-2024-0147', date: '2024-12-15', dateAr: '١٥ ديسمبر ٢٠٢٤', description: 'Semester Tuition - Spring 2025', descriptionAr: 'الرسوم الدراسية - الفصل الثاني ٢٠٢٥', amount: 450, status: 'Paid' },
  { id: '2', invoiceNumber: 'INV-2024-0139', date: '2024-11-20', dateAr: '٢٠ نوفمبر ٢٠٢٤', description: 'Lab Fees - Computer Science', descriptionAr: 'رسوم المختبرات - علوم الحاسوب', amount: 120, status: 'Paid' },
  { id: '3', invoiceNumber: 'INV-2024-0135', date: '2024-11-10', dateAr: '١٠ نوفمبر ٢٠٢٤', description: 'Library Fees - Annual', descriptionAr: 'رسوم المكتبة - سنوية', amount: 60, status: 'Paid' },
  { id: '4', invoiceNumber: 'INV-2024-0131', date: '2024-11-01', dateAr: '١ نوفمبر ٢٠٢٤', description: 'Activity Fees - Student Union', descriptionAr: 'رسوم الأنشطة - اتحاد الطلاب', amount: 120, status: 'Paid' },
  { id: '5', invoiceNumber: 'INV-2024-0148', date: '2025-01-15', dateAr: '١٥ يناير ٢٠٢٥', description: 'Remaining Tuition Balance', descriptionAr: 'رصيد الرسوم الدراسية المتبقي', amount: 150, status: 'Pending' },
  { id: '6', invoiceNumber: 'INV-2024-0125', date: '2024-09-30', dateAr: '٣٠ سبتمبر ٢٠٢٤', description: 'Late Registration Surcharge', descriptionAr: 'رسوم التسجيل المتأخر', amount: 50, status: 'Overdue' },
];

const TOTAL_FEES = 1200;
const PAID_AMOUNT = 900;
const REMAINING = TOTAL_FEES - PAID_AMOUNT;
const PROGRESS_PCT = Math.round((PAID_AMOUNT / TOTAL_FEES) * 100);
const MAX_FEE = Math.max(...FEE_BREAKDOWN.map((f) => f.amount));

/* ──── Status Badge ──── */
function StatusBadge({ status }: { status: PaymentStatus }) {
  const cfg = {
    Paid: { cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20', icon: CheckCircle2 },
    Pending: { cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20', icon: Clock },
    Overdue: { cls: 'bg-red-500/15 text-red-400 border-red-500/20', icon: AlertTriangle },
  }[status];
  const Icon = cfg.icon;

  return (
    <Badge variant="outline" className={`text-[11px] font-medium gap-1 px-2 py-0.5 ${cfg.cls}`}>
      <Icon className="h-3 w-3" />
      {t(status === 'Paid' ? 'en' : 'en', `payments.${status.toLowerCase()}`) && status}
    </Badge>
  );
}

/* ──── Payment Method Card ──── */
function MethodCard({
  icon: Icon,
  labelKey,
  color,
  bgColor,
  selected,
  onClick,
}: {
  icon: React.ElementType;
  labelKey: string;
  color: string;
  bgColor: string;
  selected: boolean;
  onClick: () => void;
}) {
  const { locale } = useAppStore();
  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <button
        onClick={onClick}
        className={`w-full text-start rounded-2xl p-4 transition-all duration-200 cursor-pointer ${
          selected
            ? `${bgColor} border-2 shadow-lg`
            : 'glass border border-border hover:border-border/60'
        }`}
        style={selected ? { borderColor: color === 'text-brand-blue-light' ? '#2563EB' : color === 'text-brand-purple-light' ? '#7C3AED' : '#06B6D4' } : undefined}
      >
        <div className="flex items-center gap-3">
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${selected ? 'bg-background/20' : 'bg-accent/30'}`}>
            <Icon className={`h-5 w-5 ${selected ? color : 'text-muted-foreground'}`} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-semibold ${selected ? 'text-foreground' : 'text-muted-foreground'}`}>
              {t(locale, labelKey)}
            </p>
          </div>
          <div
            className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${
              selected ? 'border-current' : 'border-muted-foreground/40'
            }`}
            style={selected ? { borderColor: color === 'text-brand-blue-light' ? '#2563EB' : color === 'text-brand-purple-light' ? '#7C3AED' : '#06B6D4' } : undefined}
          >
            {selected && (
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color === 'text-brand-blue-light' ? '#2563EB' : color === 'text-brand-purple-light' ? '#7C3AED' : '#06B6D4' }}
              />
            )}
          </div>
        </div>
      </button>
    </motion.div>
  );
}

/* ──── Currency Helper ──── */
function omr(amount: number) {
  return `${amount.toFixed(3)} OMR`;
}

/* ──── Payments Page ──── */
export function PaymentsPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('credit');
  const [showHistory, setShowHistory] = useState(false);
  const rtl = locale === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <PaymentsSkeleton />;

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            <span className="text-gradient">{t(locale, 'payments.title')}</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{t(locale, 'payments.subtitle')}</p>
        </div>
        <Badge variant="secondary" className="bg-brand-blue/10 text-brand-blue-light text-xs mt-1 shrink-0">
          {t(locale, 'payments.semesterFees')} — 2024/2025
        </Badge>
      </motion.div>

      {/* ── Balance Overview ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
        <Card className="glass rounded-2xl p-6 border-gradient">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Total Fees */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-brand-blue/10 flex items-center justify-center">
                  <Receipt className="h-4 w-4 text-brand-blue-light" />
                </div>
                <span className="text-sm text-muted-foreground">{t(locale, 'payments.totalFees')}</span>
              </div>
              <p className="text-2xl font-bold">{omr(TOTAL_FEES)}</p>
            </div>

            {/* Paid */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>
                <span className="text-sm text-muted-foreground">{t(locale, 'payments.paidAmount')}</span>
              </div>
              <p className="text-2xl font-bold text-emerald-400">{omr(PAID_AMOUNT)}</p>
            </div>

            {/* Remaining */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <Wallet className="h-4 w-4 text-amber-400" />
                </div>
                <span className="text-sm text-muted-foreground">{t(locale, 'payments.remainingAmount')}</span>
              </div>
              <p className="text-2xl font-bold text-amber-400">{omr(REMAINING)}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{t(locale, 'payments.paidAmount')}</span>
              <span className="font-semibold text-brand-blue-light">{PROGRESS_PCT}%</span>
            </div>
            <Progress value={PROGRESS_PCT} className="h-3" />
          </div>
        </Card>
      </motion.div>

      {/* ── Quick Actions ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="flex flex-wrap gap-3">
        <Button
          className="bg-brand-blue hover:bg-brand-blue-dark text-white rounded-xl min-h-[44px] gap-2"
        >
          <CreditCard className="h-4 w-4" />
          {t(locale, 'payments.makePayment')}
        </Button>
        <Button variant="outline" className="rounded-xl min-h-[44px] gap-2 border-border hover:bg-accent/30">
          <Download className="h-4 w-4" />
          {t(locale, 'payments.downloadInvoice')}
        </Button>
      </motion.div>

      {/* ── Fee Breakdown + Scholarship ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Fee Breakdown */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="lg:col-span-2">
          <Card className="glass rounded-2xl p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Receipt className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'payments.feeBreakdown')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              {FEE_BREAKDOWN.map((fee, i) => {
                const Icon = fee.icon;
                const barPct = Math.round((fee.amount / MAX_FEE) * 100);
                return (
                  <motion.div
                    key={fee.key}
                    initial={{ opacity: 0, x: rtl ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.22 + i * 0.06 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-accent/30 flex items-center justify-center">
                          <Icon className={`h-4 w-4 ${fee.color}`} />
                        </div>
                        <span className="text-sm font-medium">{t(locale, `payments.${fee.key}`)}</span>
                        {fee.isMain && (
                          <Badge variant="secondary" className="text-[10px] bg-brand-blue/10 text-brand-blue-light">
                            {t(locale, 'payments.semesterFees')}
                          </Badge>
                        )}
                      </div>
                      <span className="text-sm font-semibold tabular-nums">{omr(fee.amount)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-accent/20 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: fee.barColor }}
                        initial={{ width: 0 }}
                        animate={{ width: `${barPct}%` }}
                        transition={{ delay: 0.3 + i * 0.08, duration: 0.6, ease: 'easeOut' }}
                      />
                    </div>
                  </motion.div>
                );
              })}

              {/* Total Line */}
              <div className="flex items-center justify-between pt-3 border-t border-border">
                <span className="text-sm font-semibold">{t(locale, 'app.total')}</span>
                <span className="text-base font-bold text-gradient">{omr(TOTAL_FEES)}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Scholarship / Discount Card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
          <Card className="glass rounded-2xl p-5 glow-purple border-purple-500/15 h-full">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brand-purple-light" />
                {t(locale, 'payments.scholarship')} & {t(locale, 'payments.discount')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              {/* Scholarship info */}
              <div className="p-4 rounded-xl bg-brand-purple/10 border border-brand-purple/15">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-brand-purple-light" />
                  <span className="text-sm font-semibold text-brand-purple-light">{t(locale, 'payments.scholarship')}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {rtl
                    ? 'مبروك! تم منحك منحة التفوق الأكاديمي بنسبة 15% على الرسوم الدراسية للفصل الحالي.'
                    : 'Congratulations! You have been awarded an Academic Excellence Scholarship of 15% off tuition fees for the current semester.'}
                </p>
                <Badge variant="secondary" className="mt-3 bg-emerald-500/15 text-emerald-400 text-xs">
                  <CheckCircle2 className="h-3 w-3 me-1" />
                  {rtl ? 'نشطة' : 'Active'}
                </Badge>
              </div>

              {/* Discount info */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/15">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span className="text-sm font-semibold text-amber-400">{t(locale, 'payments.discount')}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {rtl
                    ? 'خصم دفع مبكر: 5% عند سداد الرسوم المتبقية قبل 15 فبراير 2025.'
                    : 'Early payment discount: 5% off when settling the remaining balance before Feb 15, 2025.'}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <Clock className="h-3 w-3 text-amber-400" />
                  <span className="text-muted-foreground">
                    {rtl ? 'صالح حتى: ١٥ فبراير ٢٠٢٥' : 'Valid until: Feb 15, 2025'}
                  </span>
                </div>
              </div>

              {/* Savings */}
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 text-center">
                <p className="text-xs text-muted-foreground mb-1">{rtl ? 'إجمالي التوفير' : 'Total Savings'}</p>
                <p className="text-xl font-bold text-emerald-400">OMR 180.000</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Payment History ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}>
        <Card className="glass rounded-2xl p-5">
          <CardHeader className="p-0 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Wallet className="h-4 w-4 text-brand-blue-light" />
                {t(locale, 'payments.paymentHistory')}
              </CardTitle>
              <Badge variant="secondary" className="text-xs">
                {TRANSACTIONS.length} {rtl ? 'معاملة' : 'transactions'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className={`text-start py-3 px-3 text-xs font-medium text-muted-foreground ${rtl ? 'text-right' : 'text-left'}`}>
                      {t(locale, 'payments.invoiceNumber')}
                    </th>
                    <th className={`text-start py-3 px-3 text-xs font-medium text-muted-foreground ${rtl ? 'text-right' : 'text-left'}`}>
                      {t(locale, 'payments.invoiceDate')}
                    </th>
                    <th className={`text-start py-3 px-3 text-xs font-medium text-muted-foreground ${rtl ? 'text-right' : 'text-left'}`}>
                      {t(locale, 'app.description') || (rtl ? 'الوصف' : 'Description')}
                    </th>
                    <th className={`text-start py-3 px-3 text-xs font-medium text-muted-foreground ${rtl ? 'text-right' : 'text-left'}`}>
                      {t(locale, 'payments.amount')}
                    </th>
                    <th className={`text-start py-3 px-3 text-xs font-medium text-muted-foreground ${rtl ? 'text-right' : 'text-left'}`}>
                      {t(locale, 'payments.status')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {TRANSACTIONS.slice(0, showHistory ? undefined : 5).map((tx, i) => (
                    <motion.tr
                      key={tx.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35 + i * 0.04 }}
                      className="border-b border-border/50 hover:bg-accent/20 transition-colors"
                    >
                      <td className="py-3 px-3 font-mono text-xs text-brand-blue-light">{tx.invoiceNumber}</td>
                      <td className="py-3 px-3 text-xs text-muted-foreground">{rtl ? tx.dateAr : tx.date}</td>
                      <td className="py-3 px-3 text-xs">{rtl ? tx.descriptionAr : tx.description}</td>
                      <td className="py-3 px-3 text-xs font-semibold tabular-nums">{omr(tx.amount)}</td>
                      <td className="py-3 px-3">
                        <StatusBadge status={tx.status} />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {TRANSACTIONS.slice(0, showHistory ? undefined : 5).map((tx, i) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 + i * 0.04 }}
                  className="p-3 rounded-xl bg-accent/20 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-brand-blue-light">{tx.invoiceNumber}</span>
                    <StatusBadge status={tx.status} />
                  </div>
                  <p className="text-sm font-medium">{rtl ? tx.descriptionAr : tx.description}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{rtl ? tx.dateAr : tx.date}</span>
                    <span className="font-semibold text-foreground tabular-nums">{omr(tx.amount)}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Show More */}
            {TRANSACTIONS.length > 5 && !showHistory && (
              <Button
                variant="ghost"
                className="w-full mt-3 text-sm text-brand-blue-light hover:text-brand-blue min-h-[44px] gap-1"
                onClick={() => setShowHistory(true)}
              >
                {t(locale, 'common.showMore')}
                <ChevronRight className={`h-4 w-4 ${rtl ? 'rotate-180' : ''}`} />
              </Button>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Payment Methods ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}>
        <Card className="glass rounded-2xl p-5">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-brand-blue-light" />
              {t(locale, 'payments.paymentMethod')}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <MethodCard
                icon={CreditCard}
                labelKey="payments.creditCard"
                color="text-brand-blue-light"
                bgColor="bg-brand-blue/10"
                selected={selectedMethod === 'credit'}
                onClick={() => setSelectedMethod('credit')}
              />
              <MethodCard
                icon={Building2}
                labelKey="payments.bankTransfer"
                color="text-brand-purple-light"
                bgColor="bg-brand-purple/10"
                selected={selectedMethod === 'bank'}
                onClick={() => setSelectedMethod('bank')}
              />
              <MethodCard
                icon={Smartphone}
                labelKey="payments.wallet"
                color="text-brand-cyan-light"
                bgColor="bg-brand-cyan/10"
                selected={selectedMethod === 'ewallet'}
                onClick={() => setSelectedMethod('ewallet')}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

/* ──── Loading Skeleton ──── */
function PaymentsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Skeleton className="h-8 w-56 mb-2" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-6 w-40 mt-1" />
      </div>

      {/* Balance Card */}
      <Skeleton className="h-48 rounded-2xl" />

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Skeleton className="h-11 w-40 rounded-xl" />
        <Skeleton className="h-11 w-44 rounded-xl" />
      </div>

      {/* Fee Breakdown + Scholarship */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Skeleton className="h-80 lg:col-span-2 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>

      {/* Payment History */}
      <Skeleton className="h-96 rounded-2xl" />

      {/* Payment Methods */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
    </div>
  );
}
