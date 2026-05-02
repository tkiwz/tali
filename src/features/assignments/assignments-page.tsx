'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Upload, Clock, CheckCircle2, AlertTriangle, GraduationCap,
  BookOpen, Presentation, FolderOpen, FileCheck, Shield, Send,
  CalendarDays, ChevronDown, Sparkles, Paperclip, Trash2, Eye,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useAppStore } from '@/lib/store';
import { t, getDirection, type Locale } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

/* ═══════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════ */
type AssignmentStatus = 'pending' | 'submitted' | 'graded' | 'overdue';
type AssignmentType = 'homework' | 'research' | 'project' | 'presentation';
type PlagiarismStatus = 'passed' | 'failed' | 'pending' | 'none';

interface Assignment {
  id: string;
  courseCode: string;
  courseName: string;
  courseNameAr: string;
  title: string;
  titleAr: string;
  type: AssignmentType;
  status: AssignmentStatus;
  dueDate: string;
  submissionDate?: string;
  plagiarism: PlagiarismStatus;
  similarityPercent?: number;
  grade?: number;
  maxGrade: number;
  feedback?: string;
  feedbackAr?: string;
  instructions?: string;
  files?: string[];
}

/* ═══════════════════════════════════════════════
   Mock Data — 10 assignments across 6 courses
   ═══════════════════════════════════════════════ */
const assignments: Assignment[] = [
  {
    id: 'a1',
    courseCode: 'CS340',
    courseName: 'Database Systems',
    courseNameAr: 'أنظمة قواعد البيانات',
    title: 'SQL Query Optimization Report',
    titleAr: 'تقرير تحسين استعلامات SQL',
    type: 'homework',
    status: 'pending',
    dueDate: '2025-02-15',
    plagiarism: 'none',
    maxGrade: 20,
    instructions: 'Write a 5-page report analyzing query performance on the provided dataset.',
    files: [],
  },
  {
    id: 'a2',
    courseCode: 'CS340',
    courseName: 'Database Systems',
    courseNameAr: 'أنظمة قواعد البيانات',
    title: 'Normalization Research Paper',
    titleAr: 'ورقة بحثية عن التسوية',
    type: 'research',
    status: 'graded',
    dueDate: '2025-01-28',
    submissionDate: '2025-01-27',
    plagiarism: 'passed',
    similarityPercent: 8,
    grade: 18,
    maxGrade: 20,
    feedback: 'Excellent analysis of BCNF decomposition. Minor formatting issues.',
    feedbackAr: 'تحليل ممتاز لتفكيك BCNF. مشاكل تنسيق بسيطة.',
    files: ['normalization_paper.pdf'],
  },
  {
    id: 'a3',
    courseCode: 'CS210',
    courseName: 'Data Structures',
    courseNameAr: 'هياكل البيانات',
    title: 'Binary Tree Implementation',
    titleAr: 'تنفيذ الشجرة الثنائية',
    type: 'homework',
    status: 'pending',
    dueDate: '2025-02-18',
    plagiarism: 'none',
    maxGrade: 15,
    instructions: 'Implement BST with insert, delete, search, and traversal operations.',
    files: [],
  },
  {
    id: 'a4',
    courseCode: 'CS210',
    courseName: 'Data Structures',
    courseNameAr: 'هياكل البيانات',
    title: 'Graph Algorithms Project',
    titleAr: 'مشروع خوارزميات الرسم البياني',
    type: 'project',
    status: 'submitted',
    dueDate: '2025-02-10',
    submissionDate: '2025-02-09',
    plagiarism: 'passed',
    similarityPercent: 12,
    maxGrade: 25,
    files: ['graph_project.zip', 'README.md'],
  },
  {
    id: 'a5',
    courseCode: 'MATH301',
    courseName: 'Linear Algebra',
    courseNameAr: 'الجبر الخطي',
    title: 'Matrix Decomposition Problem Set',
    titleAr: 'مسائل تفكيك المصفوفات',
    type: 'homework',
    status: 'overdue',
    dueDate: '2025-02-05',
    plagiarism: 'none',
    maxGrade: 10,
    instructions: 'Complete problems 1-12 from Chapter 5. Show all steps.',
    files: [],
  },
  {
    id: 'a6',
    courseCode: 'MATH301',
    courseName: 'Linear Algebra',
    courseNameAr: 'الجبر الخطي',
    title: 'Eigenvalues Research Presentation',
    titleAr: 'عرض تقديمي عن القيم الذاتية',
    type: 'presentation',
    status: 'graded',
    dueDate: '2025-01-20',
    submissionDate: '2025-01-20',
    plagiarism: 'passed',
    similarityPercent: 5,
    grade: 22,
    maxGrade: 25,
    feedback: 'Good mathematical proofs. Practice your delivery timing.',
    feedbackAr: 'براهين رياضية جيدة. تدرّب على توقيت العرض.',
    files: ['eigenvalues_presentation.pptx'],
  },
  {
    id: 'a7',
    courseCode: 'SE301',
    courseName: 'Software Engineering',
    courseNameAr: 'هندسة البرمجيات',
    title: 'Agile Sprint Planning Document',
    titleAr: 'وثيقة تخطيط سبرنت أجايل',
    type: 'homework',
    status: 'pending',
    dueDate: '2025-02-22',
    plagiarism: 'none',
    maxGrade: 15,
    instructions: 'Create a sprint backlog for a team of 5 working on the library system.',
    files: [],
  },
  {
    id: 'a8',
    courseCode: 'SE301',
    courseName: 'Software Engineering',
    courseNameAr: 'هندسة البرمجيات',
    title: 'Capstone Project Phase 1',
    titleAr: 'مشروع التخرج - المرحلة الأولى',
    type: 'project',
    status: 'submitted',
    dueDate: '2025-02-12',
    submissionDate: '2025-02-11',
    plagiarism: 'failed',
    similarityPercent: 32,
    maxGrade: 30,
    files: ['capstone_phase1.pdf', 'source_code.zip'],
  },
  {
    id: 'a9',
    courseCode: 'ENG201',
    courseName: 'Technical Writing',
    courseNameAr: 'الكتابة التقنية',
    title: 'API Documentation Report',
    titleAr: 'تقرير توثيق واجهة البرمجة',
    type: 'research',
    status: 'graded',
    dueDate: '2025-01-25',
    submissionDate: '2025-01-24',
    plagiarism: 'passed',
    similarityPercent: 4,
    grade: 19,
    maxGrade: 20,
    feedback: 'Outstanding documentation structure. Very clear and professional.',
    feedbackAr: 'هيكل توثيق ممتاز. واضح واحترافي جداً.',
    files: ['api_documentation.pdf'],
  },
  {
    id: 'a10',
    courseCode: 'IS301',
    courseName: 'Information Systems',
    courseNameAr: 'أنظمة المعلومات',
    title: 'ERP System Case Study Presentation',
    titleAr: 'عرض دراسة حالة نظام ERP',
    type: 'presentation',
    status: 'pending',
    dueDate: '2025-02-25',
    plagiarism: 'none',
    maxGrade: 20,
    instructions: 'Present a 15-minute analysis of an ERP implementation case.',
    files: [],
  },
];

/* ──── Chart data ──── */
const gradeDistribution = [
  { range: '0-50%', count: 0 },
  { range: '51-60%', count: 0 },
  { range: '61-70%', count: 1 },
  { range: '71-80%', count: 0 },
  { range: '81-90%', count: 3 },
  { range: '91-100%', count: 2 },
];

/* ═══════════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════════ */
function formatDate(dateStr: string, locale: Locale): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString(locale === 'ar' ? 'ar-OM' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getDaysRemaining(dueDate: string): number {
  const now = new Date();
  const due = new Date(dueDate);
  const diff = due.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function getTypeConfig(type: AssignmentType) {
  switch (type) {
    case 'homework':
      return { label: 'assignments.homework', iconEl: <BookOpen className="h-3 w-3 me-1.5" />, gradient: 'from-blue-500/20 to-blue-600/10 text-blue-400 border-blue-500/20' };
    case 'research':
      return { label: 'assignments.researchPapers', iconEl: <FileText className="h-3 w-3 me-1.5" />, gradient: 'from-purple-500/20 to-purple-600/10 text-purple-400 border-purple-500/20' };
    case 'project':
      return { label: 'assignments.projects', iconEl: <FolderOpen className="h-3 w-3 me-1.5" />, gradient: 'from-cyan-500/20 to-cyan-600/10 text-cyan-400 border-cyan-500/20' };
    case 'presentation':
      return { label: 'assignments.presentations', iconEl: <Presentation className="h-3 w-3 me-1.5" />, gradient: 'from-amber-500/20 to-amber-600/10 text-amber-400 border-amber-500/20' };
  }
}

function getStatusColor(status: AssignmentStatus) {
  switch (status) {
    case 'pending': return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
    case 'submitted': return 'bg-blue-500/15 text-blue-400 border-blue-500/20';
    case 'graded': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
    case 'overdue': return 'bg-red-500/15 text-red-400 border-red-500/20';
  }
}

function getStatusIconElement(status: AssignmentStatus) {
  switch (status) {
    case 'pending': return <Clock className="h-3 w-3" />;
    case 'submitted': return <Send className="h-3 w-3" />;
    case 'graded': return <CheckCircle2 className="h-3 w-3" />;
    case 'overdue': return <AlertTriangle className="h-3 w-3" />;
  }
}

/* ═══════════════════════════════════════════════
   Dark Tooltip for Charts
   ═══════════════════════════════════════════════ */
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-sm shadow-lg">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-semibold text-foreground">{payload[0].value} {t('en', 'assignments.homework').toLowerCase()}</p>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Assignment Card
   ═══════════════════════════════════════════════ */
function AssignmentCard({ assignment, index, locale }: { assignment: Assignment; index: number; locale: Locale }) {
  const rtl = locale === 'ar';
  const typeConfig = getTypeConfig(assignment.type);
  const statusIconEl = getStatusIconElement(assignment.status);
  const daysLeft = getDaysRemaining(assignment.dueDate);
  const gradePercent = assignment.grade ? Math.round((assignment.grade / assignment.maxGrade) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, duration: 0.4 }}
    >
      <Card className="glass rounded-2xl p-5 hover:glow-blue transition-all duration-300 group cursor-pointer">
        {/* Top Row: Course Code + Status */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <Badge variant="secondary" className="text-xs font-bold bg-brand-blue/15 text-brand-blue-light border-brand-blue/20">
              {assignment.courseCode}
            </Badge>
            <Badge
              variant="secondary"
              className={`text-xs border bg-gradient-to-r ${typeConfig.gradient}`}
            >
              {typeConfig.iconEl}
              {t(locale, typeConfig.label)}
            </Badge>
          </div>
          <Badge
            variant="secondary"
            className={`text-xs border flex items-center gap-1 ${getStatusColor(assignment.status)}`}
          >
            {statusIconEl}
            {t(locale, `assignments.${assignment.status}`)}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold mb-2 group-hover:text-brand-blue-light transition-colors leading-snug">
          {rtl ? assignment.titleAr : assignment.title}
        </h3>

        {/* Course Name */}
        <p className="text-sm text-muted-foreground mb-3">
          {rtl ? assignment.courseNameAr : assignment.courseName}
        </p>

        {/* Details Row */}
        <div className="flex items-center gap-4 flex-wrap text-xs text-muted-foreground mb-4">
          {/* Due Date */}
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{t(locale, 'assignments.dueDate')}: {formatDate(assignment.dueDate, locale)}</span>
          </div>

          {/* Days remaining (pending/overdue only) */}
          {(assignment.status === 'pending' || assignment.status === 'overdue') && (
            <span className={daysLeft < 0 ? 'text-red-400 font-medium' : daysLeft <= 3 ? 'text-amber-400 font-medium' : ''}>
              {daysLeft < 0
                ? `${Math.abs(daysLeft)}d ${t(locale, 'assignments.overdue').toLowerCase()}`
                : `${daysLeft}d ${rtl ? 'متبقي' : 'left'}`}
            </span>
          )}

          {/* Submission date */}
          {assignment.submissionDate && (
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>{formatDate(assignment.submissionDate, locale)}</span>
            </div>
          )}

          {/* Files */}
          {assignment.files && assignment.files.length > 0 && (
            <div className="flex items-center gap-1.5">
              <Paperclip className="h-3.5 w-3.5" />
              <span>{assignment.files.length} {t(locale, 'assignments.files').toLowerCase()}</span>
            </div>
          )}
        </div>

        {/* Bottom Section: Plagiarism + Grade */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-border/30">
          {/* Plagiarism Check */}
          {assignment.plagiarism !== 'none' && (
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                assignment.plagiarism === 'passed'
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : assignment.plagiarism === 'failed'
                  ? 'bg-red-500/10 text-red-400'
                  : 'bg-muted/50 text-muted-foreground'
              }`}>
                <Shield className="h-3 w-3" />
                {assignment.plagiarism === 'passed' && t(locale, 'assignments.plagiarismPassed')}
                {assignment.plagiarism === 'failed' && t(locale, 'assignments.plagiarismFailed')}
                {assignment.plagiarism === 'pending' && '...'}
                {assignment.similarityPercent !== undefined && (
                  <span className="ms-1 opacity-70">({assignment.similarityPercent}%)</span>
                )}
              </div>
            </div>
          )}
          {assignment.plagiarism === 'none' && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground/50">
              <Shield className="h-3 w-3" />
              <span>{t(locale, 'assignments.plagiarismCheck')}</span>
            </div>
          )}

          {/* Grade (graded only) */}
          {assignment.status === 'graded' && assignment.grade !== undefined && (
            <div className="flex items-center gap-3">
              <div className="w-24">
                <Progress
                  value={gradePercent}
                  className={`h-1.5 ${gradePercent >= 90 ? '[&>div]:bg-emerald-400' : gradePercent >= 80 ? '[&>div]:bg-blue-400' : gradePercent >= 70 ? '[&>div]:bg-amber-400' : '[&>div]:bg-red-400'}`}
                />
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-foreground">{assignment.grade}</span>
                <span className="text-xs text-muted-foreground">/{assignment.maxGrade}</span>
              </div>
            </div>
          )}

          {/* Max grade (non-graded) */}
          {assignment.status !== 'graded' && (
            <div className="text-xs text-muted-foreground">
              {t(locale, 'assignments.maxSize')}: <span className="font-medium text-foreground">{assignment.maxGrade} pts</span>
            </div>
          )}
        </div>

        {/* Feedback (graded with feedback) */}
        {assignment.status === 'graded' && assignment.feedback && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 p-3 rounded-xl bg-accent/30 text-sm text-muted-foreground leading-relaxed"
            >
              <span className="text-xs font-medium text-foreground/70 block mb-1">
                {t(locale, 'assignments.feedback')}:
              </span>
              {rtl ? assignment.feedbackAr : assignment.feedback}
            </motion.div>
          </AnimatePresence>
        )}
      </Card>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════
   Upload Zone
   ═══════════════════════════════════════════════ */
function UploadZone({ locale }: { locale: Locale }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files).map((f) => f.name);
    setUploadedFiles((prev) => [...prev, ...droppedFiles]);
  }, []);

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="glass rounded-2xl p-5 border-dashed border-2 transition-all duration-300 overflow-hidden">
        <div
          className={`relative rounded-xl transition-all duration-300 ${
            isDragging
              ? 'bg-brand-blue/10 border-2 border-brand-blue/40'
              : 'bg-accent/20 hover:bg-accent/30'
          }`}
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {/* Drop Area */}
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <motion.div
              animate={isDragging ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
                isDragging
                  ? 'bg-brand-blue/20'
                  : 'bg-gradient-to-br from-brand-blue/15 to-brand-purple/15'
              }`}
            >
              <Upload className={`h-6 w-6 ${isDragging ? 'text-brand-blue-light' : 'text-brand-blue-light/70'}`} />
            </motion.div>

            <p className="text-sm font-medium mb-1">
              {isDragging
                ? (locale === 'ar' ? 'أفلت الملفات هنا' : 'Drop files here')
                : t(locale, 'assignments.uploadFile')}
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              PDF, DOCX, ZIP, PPTX — {t(locale, 'assignments.maxSize')} 25MB
            </p>
            <label>
              <Button
                size="sm"
                className="bg-gradient-to-r from-brand-blue to-brand-purple hover:from-brand-blue-dark hover:to-brand-purple-dark text-white cursor-pointer"
                type="button"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.multiple = true;
                  input.onchange = (e) => {
                    const files = Array.from((e.target as HTMLInputElement).files || []).map((f) => f.name);
                    setUploadedFiles((prev) => [...prev, ...files]);
                  };
                  input.click();
                }}
              >
                <Upload className="h-4 w-4 me-2" />
                {t(locale, 'assignments.uploadFile')}
              </Button>
            </label>
          </div>
        </div>

        {/* Uploaded Files List */}
        <AnimatePresence>
          {uploadedFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-2"
            >
              <p className="text-xs font-medium text-muted-foreground mb-2">
                {uploadedFiles.length} {t(locale, 'assignments.files').toLowerCase()}
              </p>
              {uploadedFiles.map((file, i) => (
                <motion.div
                  key={file + i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-accent/20 group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-brand-blue/10 flex items-center justify-center shrink-0">
                      <FileCheck className="h-4 w-4 text-brand-blue-light" />
                    </div>
                    <span className="text-sm truncate">{file}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-red-400"
                      onClick={() => removeFile(i)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </motion.div>
              ))}

              {/* Submit Button */}
              <Button
                className="w-full mt-3 bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue-dark hover:to-brand-cyan text-white font-medium"
              >
                <Send className="h-4 w-4 me-2" />
                {t(locale, 'assignments.submitAssignment')}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════
   Stats Card
   ═══════════════════════════════════════════════ */
function StatCard({
  iconEl,
  label,
  value,
  color,
  delay,
}: {
  iconEl: React.ReactNode;
  label: string;
  value: number;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
    >
      <Card className="glass rounded-2xl p-4 text-center group hover:glow-blue transition-all duration-300">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mx-auto mb-2.5`}>
          {iconEl}
        </div>
        <p className="text-2xl font-bold mb-0.5">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </Card>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════
   Assignment List (per tab)
   ═══════════════════════════════════════════════ */
function AssignmentList({ items, status, locale }: { items: Assignment[]; status: AssignmentStatus; locale: Locale }) {
  const filtered = items.filter((a) => a.status === status);

  if (filtered.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-muted/30 flex items-center justify-center mb-4">
          <FileText className="h-7 w-7 text-muted-foreground/50" />
        </div>
        <p className="text-sm text-muted-foreground">{t(locale, 'assignments.noAssignments')}</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3">
      {filtered.map((assignment, i) => (
        <AssignmentCard key={assignment.id} assignment={assignment} index={i} locale={locale} />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Main Page Component
   ═══════════════════════════════════════════════ */
export function AssignmentsPage() {
  const { locale } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AssignmentStatus>('pending');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <AssignmentsSkeleton />;

  const pendingCount = assignments.filter((a) => a.status === 'pending').length;
  const submittedCount = assignments.filter((a) => a.status === 'submitted').length;
  const gradedCount = assignments.filter((a) => a.status === 'graded').length;
  const overdueCount = assignments.filter((a) => a.status === 'overdue').length;
  const totalCount = assignments.length;

  const tabConfig: { value: AssignmentStatus; labelKey: string; count: number; iconEl: React.ReactNode }[] = [
    { value: 'pending', labelKey: 'assignments.pending', count: pendingCount, iconEl: <Clock className="h-3.5 w-3.5" /> },
    { value: 'submitted', labelKey: 'assignments.submitted', count: submittedCount, iconEl: <Send className="h-3.5 w-3.5" /> },
    { value: 'graded', labelKey: 'assignments.graded', count: gradedCount, iconEl: <CheckCircle2 className="h-3.5 w-3.5" /> },
    { value: 'overdue', labelKey: 'assignments.overdue', count: overdueCount, iconEl: <AlertTriangle className="h-3.5 w-3.5" /> },
  ];

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* ──── Header ──── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 flex items-center justify-center">
            <GraduationCap className="h-5 w-5 text-brand-blue-light" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{t(locale, 'assignments.title')}</h1>
            <p className="text-sm text-muted-foreground">{t(locale, 'assignments.subtitle')}</p>
          </div>
        </div>
      </motion.div>

      {/* ──── Stats Row ──── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          iconEl={<FolderOpen className="h-5 w-5" />}
          label={t(locale, 'app.total')}
          value={totalCount}
          color="bg-brand-blue/15 text-brand-blue-light"
          delay={0.05}
        />
        <StatCard
          iconEl={<Clock className="h-5 w-5" />}
          label={t(locale, 'assignments.pending')}
          value={pendingCount}
          color="bg-amber-500/15 text-amber-400"
          delay={0.1}
        />
        <StatCard
          iconEl={<Send className="h-5 w-5" />}
          label={t(locale, 'assignments.submitted')}
          value={submittedCount}
          color="bg-blue-500/15 text-blue-400"
          delay={0.15}
        />
        <StatCard
          iconEl={<CheckCircle2 className="h-5 w-5" />}
          label={t(locale, 'assignments.graded')}
          value={gradedCount}
          color="bg-emerald-500/15 text-emerald-400"
          delay={0.2}
        />
      </div>

      {/* ──── Main Content Grid ──── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column: Tabs + Cards */}
        <div className="xl:col-span-2 space-y-4">
          {/* Tab Bar */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="glass rounded-2xl p-1.5">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AssignmentStatus)}>
                <TabsList className="w-full bg-transparent h-auto p-0 gap-1">
                  {tabConfig.map((tab) => {
                    return (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl data-[state=active]:bg-brand-blue/15 data-[state=active]:text-brand-blue-light data-[state=active]:shadow-sm transition-all duration-200 text-muted-foreground text-xs sm:text-sm font-medium"
                      >
                        {tab.iconEl}
                        <span className="hidden sm:inline">{t(locale, tab.labelKey)}</span>
                        <Badge
                          variant="secondary"
                          className={`h-5 min-w-[20px] px-1.5 text-[10px] font-bold ${
                            tab.value === activeTab
                              ? 'bg-brand-blue text-white'
                              : tab.value === 'overdue' && tab.count > 0
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-muted/50 text-muted-foreground'
                          }`}
                        >
                          {tab.count}
                        </Badge>
                      </TabsTrigger>
                    );
                  })}
                </TabsList>

                <div className="mt-4 px-1">
                  {tabConfig.map((tab) => (
                    <TabsContent key={tab.value} value={tab.value} className="mt-0">
                      <AssignmentList items={assignments} status={tab.value} locale={locale} />
                    </TabsContent>
                  ))}
                </div>
              </Tabs>
            </Card>
          </motion.div>
        </div>

        {/* Right Column: Upload + Performance */}
        <div className="space-y-4">
          {/* Upload Zone */}
          <UploadZone locale={locale} />

          {/* Grade Performance Mini-Chart */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="glass rounded-2xl p-5">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand-purple-light" />
                  {locale === 'ar' ? 'توزيع الدرجات' : 'Grade Distribution'}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gradeDistribution} barSize={28}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {gradeDistribution.map((_, i) => (
                          <Cell key={i} fill={['#EF4444', '#F59E0B', '#F59E0B', '#2563EB', '#2563EB', '#10B981'][i]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 pt-3 border-t border-border/30 grid grid-cols-2 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold text-emerald-400">
                      {gradedCount > 0
                        ? Math.round(assignments.filter((a) => a.status === 'graded').reduce((s, a) => s + ((a.grade || 0) / a.maxGrade) * 100, 0) / gradedCount)
                        : 0}%
                    </p>
                    <p className="text-[10px] text-muted-foreground">{locale === 'ar' ? 'متوسط الدرجات' : 'Avg. Score'}</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-brand-blue-light">
                      {assignments.filter((a) => a.plagiarism === 'passed').length}/{gradedCount}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{locale === 'ar' ? 'اجتاز الفحص' : 'Plagiarism Clear'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Tips */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <Card className="glass rounded-2xl p-5 glow-purple border-purple-500/20">
              <CardHeader className="p-0 pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand-purple-light" />
                  {locale === 'ar' ? 'نصائح ذكية' : 'Smart Tips'}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-2.5">
                {[
                  { color: 'text-amber-400', bg: 'bg-amber-500/10', text: locale === 'ar' ? 'لديك واجب متأخر في MATH301' : 'You have an overdue assignment in MATH301', icon: AlertTriangle },
                  { color: 'text-red-400', bg: 'bg-red-500/10', text: locale === 'ar' ? 'تم رصد تشابه 32% في مشروع SE301' : '32% similarity detected in SE301 project', icon: Shield },
                  { color: 'text-emerald-400', bg: 'bg-emerald-500/10', text: locale === 'ar' ? 'أداؤك ممتاز في ENG201' : 'Outstanding performance in ENG201', icon: CheckCircle2 },
                ].map((tip, i) => {
                  const TipIcon = tip.icon;
                  return (
                    <div key={i} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-accent/20">
                      <div className={`w-7 h-7 rounded-lg ${tip.bg} flex items-center justify-center shrink-0`}>
                        <TipIcon className={`h-3.5 w-3.5 ${tip.color}`} />
                      </div>
                      <p className="text-xs leading-relaxed">{tip.text}</p>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Loading Skeleton
   ═══════════════════════════════════════════════ */
function AssignmentsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-xl" />
        <div className="space-y-1.5">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left */}
        <div className="xl:col-span-2 space-y-3">
          <Skeleton className="h-12 rounded-2xl" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>

        {/* Right */}
        <div className="space-y-4">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
