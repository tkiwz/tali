'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays, Plus, Clock, MapPin, AlertTriangle, Trash2, X
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, getDirection, isRTL } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

interface ScheduleBlock {
  id: string;
  courseId: string | null;
  title: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string | null;
  color: string;
}

const DAYS_ORDER = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#EF4444', '#F97316'];

function getDayKey(locale: string, day: string): string {
  const map: Record<string, Record<string, string>> = {
    en: { Sunday: 'sunday', Monday: 'monday', Tuesday: 'tuesday', Wednesday: 'wednesday', Thursday: 'thursday' },
    ar: { Sunday: 'sunday', Monday: 'monday', Tuesday: 'tuesday', Wednesday: 'wednesday', Thursday: 'thursday' },
  };
  return map[locale]?.[day] || day;
}

export function SchedulerView() {
  const { locale } = useAppStore();
  const dir = getDirection(locale);
  const rtl = isRTL(locale);
  const [blocks, setBlocks] = useState<ScheduleBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newBlock, setNewBlock] = useState({ title: '', day: 'Sunday', startTime: '09:00', endTime: '10:30', room: '' });
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const res = await fetch('/api/schedule');
      const data = await res.json();
      setBlocks(data.blocks || []);
    } catch {
      setBlocks([]);
    } finally {
      setLoading(false);
    }
  };

  const detectConflicts = (day: string, start: string, end: string, excludeId?: string) => {
    const conflicts: string[] = [];
    blocks.forEach(b => {
      if (b.id === excludeId) return;
      if (b.day === day && b.startTime < end && b.endTime > start) {
        conflicts.push(b.id);
      }
    });
    return conflicts;
  };

  const addBlock = () => {
    const c = detectConflicts(newBlock.day, newBlock.startTime, newBlock.endTime);
    if (c.length > 0) {
      setConflicts(c);
      return;
    }
    const block: ScheduleBlock = {
      id: `sb-${Date.now()}`,
      courseId: null,
      title: newBlock.title,
      day: newBlock.day,
      startTime: newBlock.startTime,
      endTime: newBlock.endTime,
      room: newBlock.room || null,
      color: selectedColor,
    };
    setBlocks(prev => [...prev, block]);
    setNewBlock({ title: '', day: 'Sunday', startTime: '09:00', endTime: '10:30', room: '' });
    setShowAdd(false);
    setConflicts([]);
    setSelectedColor(COLORS[0]);
  };

  const removeBlock = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
    setConflicts(prev => prev.filter(c => c !== id));
  };

  const getBlocksForDay = (day: string) => {
    return blocks
      .filter(b => b.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const hasConflict = (blockId: string) => conflicts.includes(blockId);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <Card key={i} className="glass">
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-5 w-20" />
                {[1, 2].map(j => <Skeleton key={j} className="h-16 w-full" />)}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo to-indigo-light flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{t(locale, 'schedule.title')}</h2>
            <p className="text-xs text-muted-foreground">{t(locale, 'schedule.subtitle')}</p>
          </div>
        </div>
        <Button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-gradient-to-r from-indigo to-indigo-light hover:opacity-90 text-white min-h-[44px]"
        >
          <Plus className={`w-4 h-4 ${rtl ? 'me-2' : 'mr-2'}`} />
          {t(locale, 'schedule.addBlock')}
        </Button>
      </motion.div>

      {/* Conflict Warning */}
      <AnimatePresence>
        {conflicts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20"
          >
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <span className="text-sm text-amber-500 font-medium">{t(locale, 'schedule.conflictWarning')}</span>
            <button onClick={() => setConflicts([])} className="ms-auto">
              <X className="w-4 h-4 text-amber-500" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Block Form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
          >
            <Card className="glass border-indigo/20">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <Input
                    placeholder={t(locale, 'schedule.title')}
                    value={newBlock.title}
                    onChange={e => setNewBlock(p => ({ ...p, title: e.target.value }))}
                    className="bg-transparent border-glass-border"
                  />
                  <div className="flex gap-2">
                    <Input
                      type="time"
                      value={newBlock.startTime}
                      onChange={e => setNewBlock(p => ({ ...p, startTime: e.target.value }))}
                      className="bg-transparent border-glass-border"
                    />
                    <Input
                      type="time"
                      value={newBlock.endTime}
                      onChange={e => setNewBlock(p => ({ ...p, endTime: e.target.value }))}
                      className="bg-transparent border-glass-border"
                    />
                  </div>
                  <select
                    value={newBlock.day}
                    onChange={e => setNewBlock(p => ({ ...p, day: e.target.value }))}
                    className="flex-1 bg-transparent border border-glass-border rounded-md px-3 py-2 text-sm text-foreground outline-none"
                    dir={dir}
                  >
                    {DAYS_ORDER.map(day => (
                      <option key={day} value={day} className="bg-obsidian text-foreground">
                        {t(locale, `schedule.${getDayKey(locale, day)}`)}
                      </option>
                    ))}
                  </select>
                  <Input
                    placeholder={t(locale, 'nav.home')}
                    value={newBlock.room}
                    onChange={e => setNewBlock(p => ({ ...p, room: e.target.value }))}
                    className="bg-transparent border-glass-border"
                  />
                  <div className="flex gap-1.5 items-center">
                    {COLORS.slice(0, 6).map(c => (
                      <button
                        key={c}
                        onClick={() => setSelectedColor(c)}
                        className={`w-6 h-6 rounded-full transition-transform ${selectedColor === c ? 'scale-125 ring-2 ring-white/30' : 'hover:scale-110'}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={addBlock} className="flex-1 bg-indigo hover:bg-indigo-dark text-white min-h-[44px]">
                      {t(locale, 'app.confirm')}
                    </Button>
                    <Button onClick={() => setShowAdd(false)} variant="ghost" className="min-h-[44px]">
                      {t(locale, 'app.cancel')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Schedule Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {DAYS_ORDER.map((day, dayIdx) => {
          const dayBlocks = getBlocksForDay(day);
          return (
            <motion.div
              key={day}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 * dayIdx }}
            >
              <Card className="glass h-full">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-foreground">
                      {t(locale, `schedule.${getDayKey(locale, day)}`)}
                    </h3>
                    <span className="text-[10px] text-muted-foreground bg-accent px-1.5 py-0.5 rounded-full">
                      {dayBlocks.length}
                    </span>
                  </div>

                  {dayBlocks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                      <CalendarDays className="w-8 h-8 mb-2 opacity-30" />
                      <p className="text-xs text-center">{t(locale, 'schedule.noClasses')}</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {dayBlocks.map((block) => (
                        <motion.div
                          key={block.id}
                          whileHover={{ scale: 1.02 }}
                          layout
                          className={`relative p-3 rounded-xl border transition-all cursor-default group ${
                            hasConflict(block.id)
                              ? 'border-amber-500/50 bg-amber-500/5'
                              : 'border-glass-border bg-card/50 hover:bg-card/80'
                          }`}
                        >
                          <div
                            className="absolute top-0 left-0 right-0 h-1 rounded-t-xl"
                            style={{ backgroundColor: block.color }}
                          />
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-foreground truncate">
                                {block.title}
                              </p>
                              <div className="flex items-center gap-1 mt-1">
                                <Clock className="w-2.5 h-2.5 text-muted-foreground" />
                                <span className="text-[10px] text-muted-foreground">
                                  {block.startTime} - {block.endTime}
                                </span>
                              </div>
                              {block.room && (
                                <div className="flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-2.5 h-2.5 text-muted-foreground" />
                                  <span className="text-[10px] text-muted-foreground">{block.room}</span>
                                </div>
                              )}
                            </div>
                            {!block.courseId && (
                              <button
                                onClick={() => removeBlock(block.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-1"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          {hasConflict(block.id) && (
                            <div className="flex items-center gap-1 mt-2">
                              <AlertTriangle className="w-3 h-3 text-amber-500" />
                              <span className="text-[10px] text-amber-500 font-medium">{t(locale, 'schedule.conflictWarning')}</span>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
