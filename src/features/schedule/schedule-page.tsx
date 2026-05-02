'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, X, AlertTriangle, Palette, RotateCcw, Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection, type Locale } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ScheduleBlock {
  id: string;
  title: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
  color: string;
}

const DAYS_ORDER = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'] as const;
const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'] as const;

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899', '#06B6D4', '#8B5CF6'];

const defaultBlocks: ScheduleBlock[] = [
  { id: '1', title: 'Database Systems', day: 'Sunday', startTime: '08:00', endTime: '09:30', room: 'B2-204', color: '#10B981' },
  { id: '2', title: 'Linear Algebra', day: 'Sunday', startTime: '10:00', endTime: '11:30', room: 'A1-102', color: '#F59E0B' },
  { id: '3', title: 'Software Engineering', day: 'Monday', startTime: '08:00', endTime: '09:30', room: 'C3-301', color: '#7C3AED' },
  { id: '4', title: 'Data Structures', day: 'Monday', startTime: '13:00', endTime: '14:30', room: 'B1-105', color: '#3B82F6' },
  { id: '5', title: 'Technical Writing', day: 'Tuesday', startTime: '10:00', endTime: '11:30', room: 'A2-201', color: '#06B6D4' },
  { id: '6', title: 'Information Systems', day: 'Wednesday', startTime: '08:00', endTime: '09:30', room: 'D1-103', color: '#EC4899' },
  { id: '7', title: 'Database Systems', day: 'Wednesday', startTime: '13:00', endTime: '14:30', room: 'B2-204', color: '#10B981' },
  { id: '8', title: 'Linear Algebra', day: 'Thursday', startTime: '08:00', endTime: '09:30', room: 'A1-102', color: '#F59E0B' },
  { id: '9', title: 'Software Engineering', day: 'Thursday', startTime: '10:00', endTime: '11:30', room: 'C3-301', color: '#7C3AED' },
];

function detectConflicts(blocks: ScheduleBlock[]): boolean {
  const byDay = new Map<string, ScheduleBlock[]>();
  for (const b of blocks) {
    const list = byDay.get(b.day) || [];
    list.push(b);
    byDay.set(b.day, list);
  }
  for (const [, dayBlocks] of byDay) {
    for (let i = 0; i < dayBlocks.length; i++) {
      for (let j = i + 1; j < dayBlocks.length; j++) {
        const a = dayBlocks[i], b = dayBlocks[j];
        if (a.startTime < b.endTime && b.startTime < a.endTime) return true;
      }
    }
  }
  return false;
}

export function SchedulePage() {
  const { locale } = useAppStore();
  const [blocks, setBlocks] = useState<ScheduleBlock[]>(defaultBlocks);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newBlock, setNewBlock] = useState({
    title: '', day: 'Sunday', startTime: '08:00', endTime: '09:30', room: '', color: COLORS[0],
  });

  const hasConflict = detectConflicts(blocks);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const addBlock = () => {
    if (!newBlock.title.trim()) return;
    const block: ScheduleBlock = { ...newBlock, id: `block-${Date.now()}` };
    setBlocks((prev) => [...prev, block]);
    setNewBlock({ title: '', day: 'Sunday', startTime: '08:00', endTime: '09:30', room: '', color: COLORS[0] });
    setShowForm(false);
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const getBlocksForDay = (day: string) => blocks
    .filter((b) => b.day === day)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  if (loading) return <ScheduleSkeleton />;

  return (
    <div dir={getDirection(locale)} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t(locale, 'schedule.title')}</h1>
          <p className="text-sm text-muted-foreground">{t(locale, 'schedule.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px] rounded-xl border-border/50"
            onClick={() => setBlocks(defaultBlocks)}
          >
            <RotateCcw className="h-4 w-4 me-2" />
            {t(locale, 'schedule.resetSchedule')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px] rounded-xl border-brand-blue/30 text-brand-blue-light hover:bg-brand-blue/10"
            onClick={() => {
              const shuffled = [...defaultBlocks].sort(() => Math.random() - 0.5);
              setBlocks(shuffled);
            }}
          >
            <Sparkles className="h-4 w-4 me-2" />
            {t(locale, 'schedule.autoGenerate')}
          </Button>
          <Button
            size="sm"
            onClick={() => setShowForm(!showForm)}
            className="min-h-[44px] rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-semibold"
          >
            <Plus className="h-4 w-4 me-2" />
            {t(locale, 'schedule.addBlock')}
          </Button>
        </div>
      </div>

      {/* Conflict Warning */}
      <AnimatePresence>
        {hasConflict && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20"
          >
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
            <p className="text-sm text-amber-400">{t(locale, 'schedule.conflictWarning')}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Class Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">{t(locale, 'schedule.addBlock')}</h3>
                <Button variant="ghost" size="icon" className="min-h-[44px] min-w-[44px]" onClick={() => setShowForm(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Course Name */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">{t(locale, 'schedule.courseName')}</Label>
                  <Input
                    placeholder={t(locale, 'schedule.courseSelect')}
                    value={newBlock.title}
                    onChange={(e) => setNewBlock({ ...newBlock, title: e.target.value })}
                    className="min-h-[44px] rounded-xl"
                  />
                </div>
                {/* Day Selector */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">{t(locale, 'schedule.dayLabel')}</Label>
                  <Select
                    value={newBlock.day}
                    onValueChange={(val) => setNewBlock({ ...newBlock, day: val })}
                  >
                    <SelectTrigger className="min-h-[44px] rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dayKeys.map((dk) => (
                        <SelectItem key={dk} value={DAYS_ORDER[dayKeys.indexOf(dk)]}>
                          {t(locale, `schedule.${dk}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Start Time */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">{t(locale, 'schedule.startTime')}</Label>
                  <Input
                    type="time"
                    value={newBlock.startTime}
                    onChange={(e) => setNewBlock({ ...newBlock, startTime: e.target.value })}
                    className="min-h-[44px] rounded-xl"
                  />
                </div>
                {/* End Time */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">{t(locale, 'schedule.endTime')}</Label>
                  <Input
                    type="time"
                    value={newBlock.endTime}
                    onChange={(e) => setNewBlock({ ...newBlock, endTime: e.target.value })}
                    className="min-h-[44px] rounded-xl"
                  />
                </div>
                {/* Room */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">{t(locale, 'schedule.room')}</Label>
                  <Input
                    placeholder={t(locale, 'schedule.roomPlaceholder')}
                    value={newBlock.room}
                    onChange={(e) => setNewBlock({ ...newBlock, room: e.target.value })}
                    className="min-h-[44px] rounded-xl"
                  />
                </div>
                {/* Color Picker */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">{t(locale, 'schedule.colorLabel')}</Label>
                  <div className="flex items-center gap-2 min-h-[44px]">
                    <Palette className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex flex-wrap gap-2">
                      {COLORS.slice(0, 6).map((c) => (
                        <button
                          key={c}
                          onClick={() => setNewBlock({ ...newBlock, color: c })}
                          className={`w-7 h-7 rounded-full transition-all ${
                            newBlock.color === c ? 'ring-2 ring-offset-2 ring-offset-background ring-brand-blue scale-110' : 'hover:scale-110'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="ghost" className="min-h-[44px] rounded-xl" onClick={() => setShowForm(false)}>
                  {t(locale, 'app.cancel')}
                </Button>
                <Button
                  onClick={addBlock}
                  className="min-h-[44px] rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-semibold"
                >
                  {t(locale, 'app.confirm')}
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Weekly Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {dayKeys.map((dk, idx) => {
          const dayName = t(locale, `schedule.${dk}`);
          const dayBlocks = getBlocksForDay(DAYS_ORDER[idx]);
          return (
            <motion.div
              key={dk}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-brand-blue" />
                <h3 className="text-sm font-semibold">{dayName}</h3>
                <span className="text-xs text-muted-foreground">({dayBlocks.length})</span>
              </div>
              <div className="space-y-2 min-h-[100px]">
                {dayBlocks.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-border/30 text-center">
                    <p className="text-xs text-muted-foreground">{t(locale, 'schedule.noClasses')}</p>
                  </div>
                ) : (
                  dayBlocks.map((block) => (
                    <motion.div
                      key={block.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <Card className="glass rounded-xl overflow-hidden group">
                        <div className="h-1" style={{ backgroundColor: block.color }} />
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between">
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{block.title}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {block.startTime} - {block.endTime}
                              </p>
                              {block.room && (
                                <p className="text-xs text-muted-foreground">{block.room}</p>
                              )}
                            </div>
                            <button
                              onClick={() => removeBlock(block.id)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function ScheduleSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-72" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
