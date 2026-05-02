'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Paperclip, X, Sparkles, Bot, User, BookOpen, GraduationCap,
  Copy, ThumbsUp, ThumbsDown, Search, ChevronRight, Clock, Star,
  Brain, FileText, BarChart3, Target, Lightbulb, ExternalLink,
  Check, Library, FlaskConical
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAppStore } from '@/lib/store';
import { t, getDirection, isRTL, type Locale } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from '@/components/ui/sheet';
import {
  Card, CardContent, CardHeader, CardTitle,
} from '@/components/ui/card';
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from '@/components/ui/tabs';

// ────────────────────────────── Types ──────────────────────────────

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface NLPAnalysis {
  intent: string;
  confidence: number;
  topics: string[];
  language: 'EN' | 'AR';
}

interface KnowledgeBaseItem {
  id: string;
  title: string;
  description: string;
  category: string;
  readTime: number;
  relevance: number;
}

interface Recommendation {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  tag: string;
}

// ────────────────────────────── Demo Data ──────────────────────────────

const demoMessages: Message[] = [
  {
    id: 'demo-1',
    role: 'assistant',
    content: `Great question! Let me explain **backpropagation** in neural networks:

## What is Backpropagation?

Backpropagation (short for "backward propagation of errors") is the fundamental algorithm used to train neural networks. Here's how it works:

### The Key Steps:

1. **Forward Pass** — Input data flows through the network layer by layer, producing an output prediction
2. **Loss Calculation** — The error (loss) between the prediction and the actual target is computed
3. **Backward Pass** — The gradient of the loss function is calculated with respect to each weight using the **chain rule**
4. **Weight Update** — Weights are adjusted in the direction that minimizes the loss

### Mathematical Intuition:

The core idea relies on the **chain rule** from calculus:

\`\`\`
∂L/∂w = ∂L/∂y × ∂y/∂z × ∂z/∂w
\`\`\`

Where:
- \`L\` is the loss function
- \`y\` is the output
- \`z\` is the weighted sum
- \`w\` is the weight

> Think of it like tracing the error back through each layer and figuring out how much each weight contributed to that error.

Would you like me to go deeper into any specific part?`,
    timestamp: new Date(Date.now() - 300000),
  },
  {
    id: 'demo-2',
    role: 'user',
    content: 'Can you explain the chain rule part more simply?',
    timestamp: new Date(Date.now() - 240000),
  },
  {
    id: 'demo-3',
    role: 'assistant',
    content: `Of course! Let me use a simple analogy:

**Imagine a relay race** where each runner is a layer in the network:

🏃 **Runner 1 (Input Layer)** → passes baton → 🏃 **Runner 2 (Hidden Layer)** → passes baton → 🏃 **Runner 3 (Output)**

If the final runner arrives **late** (high error), we need to figure out:
- Was Runner 3 slow? (output layer blame)
- Did Runner 2 pass the baton poorly? (hidden layer blame)  
- Did Runner 1 start too slowly? (input layer blame)

The **chain rule** is simply the mathematical way to assign blame proportionally to each layer.

Each weight's "blame" = how much it changed the output × how much that output contributed to the error.

This is why it's called **back**propagation — we propagate the blame **backwards** from the output!`,
    timestamp: new Date(Date.now() - 180000),
  },
];

const demoNLPAnalysis: NLPAnalysis = {
  intent: 'Concept Explanation',
  confidence: 94,
  topics: ['Neural Networks', 'Backpropagation', 'Chain Rule', 'Calculus'],
  language: 'EN',
};

const knowledgeBaseItems: KnowledgeBaseItem[] = [
  { id: 'kb-1', title: 'Neural Networks Fundamentals', description: 'Comprehensive guide covering architectures, activation functions, and training methods.', category: 'courseMaterials', readTime: 12, relevance: 96 },
  { id: 'kb-2', title: 'Deep Learning Study Guide', description: 'Structured study plan for deep learning with practice problems and solutions.', category: 'studyGuides', readTime: 8, relevance: 91 },
  { id: 'kb-3', title: 'AI Final Exam 2024', description: 'Previous final exam with solutions and grading rubric.', category: 'pastExams', readTime: 25, relevance: 88 },
  { id: 'kb-4', title: 'Gradient Descent Optimization', description: 'Research paper on advanced gradient descent variants and convergence analysis.', category: 'researchPapers', readTime: 15, relevance: 85 },
  { id: 'kb-5', title: 'Academic Integrity Policy', description: 'University guidelines on collaboration, citation, and AI tool usage.', category: 'academicPolicies', readTime: 5, relevance: 72 },
  { id: 'kb-6', title: 'Convolutional Neural Networks', description: 'Visual guide to CNN architectures including ResNet and VGG.', category: 'courseMaterials', readTime: 10, relevance: 83 },
  { id: 'kb-7', title: 'Machine Learning Final Prep', description: 'Condensed review sheet covering all major ML algorithms.', category: 'pastExams', readTime: 18, relevance: 79 },
  { id: 'kb-8', title: 'Attention Mechanisms Survey', description: 'Literature review of attention and transformer architectures.', category: 'researchPapers', readTime: 20, relevance: 76 },
];

const recommendations: Recommendation[] = [
  { id: 'rec-1', icon: <Target className="h-4 w-4" />, title: 'GPA Improvement Plan', description: 'Based on your current trajectory, focus on Calculus II and Data Structures for maximum impact.', tag: 'studyStrategies' },
  { id: 'rec-2', icon: <Lightbulb className="h-4 w-4" />, title: 'Pomodoro Study Sessions', description: 'Try 25-min focused intervals with 5-min breaks. Research shows 40% better retention.', tag: 'studyTips' },
  { id: 'rec-3', icon: <BookOpen className="h-4 w-4" />, title: 'CNN Visualization Lab', description: 'Interactive lab to visualize convolution operations — great for your AI course.', tag: 'relatedResources' },
  { id: 'rec-4', icon: <FlaskConical className="h-4 w-4" />, title: 'Practice Problem Set #7', description: '15 new problems on backpropagation with step-by-step solutions.', tag: 'concepts' },
];

const categoryKeys = ['courseMaterials', 'studyGuides', 'pastExams', 'researchPapers', 'academicPolicies'] as const;
const categoryIcons: Record<string, React.ReactNode> = {
  courseMaterials: <FileText className="h-4 w-4" />,
  studyGuides: <GraduationCap className="h-4 w-4" />,
  pastExams: <ClipboardCheck className="h-4 w-4" />,
  researchPapers: <BookOpen className="h-4 w-4" />,
  academicPolicies: <BarChart3 className="h-4 w-4" />,
};

// ────────────────────────────── NLP Pipeline Stepper ──────────────────────────────

function NLPPipelineStepper({ locale, currentStep }: { locale: Locale; currentStep: number }) {
  const steps = [
    { key: 'tokenize', icon: <FileText className="h-3 w-3" /> },
    { key: 'parse', icon: <Brain className="h-3 w-3" /> },
    { key: 'intent', icon: <Target className="h-3 w-3" /> },
    { key: 'generate', icon: <Sparkles className="h-3 w-3" /> },
    { key: 'response', icon: <Check className="h-3 w-3" /> },
  ];

  return (
    <div className="glass rounded-xl px-4 py-3 mb-2">
      <p className="text-[10px] text-muted-foreground mb-2.5 flex items-center gap-1.5">
        <Brain className="h-3 w-3 text-brand-blue" />
        {t(locale, 'aiChat.nlpPipeline')} — {t(locale, 'aiChat.analyzing')}
      </p>
      <div className="flex items-center gap-1">
        {steps.map((step, i) => {
          const isActive = i === currentStep;
          const isDone = i < currentStep;
          return (
            <div key={step.key} className="flex items-center gap-1 flex-1">
              <motion.div
                animate={{
                  scale: isActive ? 1.15 : 1,
                  opacity: isDone ? 0.5 : isActive ? 1 : 0.3,
                }}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-blue/20 text-brand-blue-light'
                    : isDone
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'text-muted-foreground'
                }`}
              >
                <motion.div animate={isActive ? { rotate: [0, 360] } : {}} transition={isActive ? { duration: 1, repeat: Infinity, ease: 'linear' } : {}}>
                  {step.icon}
                </motion.div>
                <span className="hidden sm:inline">{t(locale, `aiChat.${step.key}`)}</span>
              </motion.div>
              {i < steps.length - 1 && (
                <div className={`h-px flex-1 transition-colors ${i < currentStep ? 'bg-emerald-500/40' : 'bg-border'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ────────────────────────────── NLP Analysis Card ──────────────────────────────

function NLPAnalysisCard({ locale, analysis }: { locale: Locale; analysis: NLPAnalysis }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="glass rounded-xl p-3 mb-1.5"
    >
      <div className="flex items-center gap-1.5 mb-2">
        <Brain className="h-3 w-3 text-brand-purple" />
        <span className="text-[10px] font-semibold text-brand-purple">{t(locale, 'aiChat.nlpAnalysis')}</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* Intent */}
        <div className="flex items-center gap-1.5">
          <Target className="h-3 w-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground">{t(locale, 'aiChat.intentDetected')}:</span>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-brand-blue/15 text-brand-blue-light border-0">
            {analysis.intent}
          </Badge>
        </div>
        {/* Confidence */}
        <div className="flex items-center gap-1.5">
          <BarChart3 className="h-3 w-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground">{t(locale, 'aiChat.confidence')}:</span>
          <div className="flex items-center gap-1">
            <Progress value={analysis.confidence} className="h-1.5 w-12" />
            <span className="text-[10px] font-medium text-foreground">{analysis.confidence}%</span>
          </div>
        </div>
        {/* Language */}
        <div className="flex items-center gap-1.5">
          <Globe className="h-3 w-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground">{t(locale, 'aiChat.languageDetected')}:</span>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
            {analysis.language}
          </Badge>
        </div>
      </div>
      {/* Key Topics */}
      <div className="flex items-center gap-1.5 mt-2">
        <span className="text-[10px] text-muted-foreground">{t(locale, 'aiChat.keyTopics')}:</span>
        <div className="flex flex-wrap gap-1">
          {analysis.topics.map((topic) => (
            <Badge key={topic} variant="outline" className="text-[10px] px-1.5 py-0 text-brand-cyan-light border-brand-cyan/20 bg-brand-cyan/5">
              {topic}
            </Badge>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ────────────────────────────── Message Actions ──────────────────────────────

function MessageActions({ locale, content }: { locale: Locale; content: string }) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex items-center gap-1 mt-1 ${isRTL(locale) ? 'justify-end' : 'justify-start'}`}>
      <button
        onClick={handleCopy}
        className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
        title={t(locale, 'aiChat.copyResponse')}
      >
        {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
        <span>{t(locale, 'aiChat.copyResponse')}</span>
      </button>
      <button
        onClick={() => setFeedback(feedback === 'up' ? null : 'up')}
        className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] transition-colors ${
          feedback === 'up' ? 'text-emerald-400 bg-emerald-500/10' : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
        }`}
      >
        <ThumbsUp className="h-3 w-3" />
      </button>
      <button
        onClick={() => setFeedback(feedback === 'down' ? null : 'down')}
        className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] transition-colors ${
          feedback === 'down' ? 'text-red-400 bg-red-500/10' : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
        }`}
      >
        <ThumbsDown className="h-3 w-3" />
      </button>
    </div>
  );
}

// ────────────────────────────── Knowledge Base Panel ──────────────────────────────

function KnowledgeBasePanel({ locale }: { locale: Locale }) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const filtered = knowledgeBaseItems.filter((item) => {
    const matchSearch = item.title.toLowerCase().includes(search.toLowerCase()) || item.description.toLowerCase().includes(search.toLowerCase());
    const matchTab = activeTab === 'all' || item.category === activeTab;
    return matchSearch && matchTab;
  });

  return (
    <div className="flex flex-col gap-3 mt-1">
      {/* Search */}
      <div className="relative">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t(locale, 'app.search')}
          className="h-8 ps-9 text-xs rounded-lg bg-transparent border-border/50"
        />
      </div>
      {/* Category Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-7 bg-muted/50 p-0.5 gap-0.5">
          <TabsTrigger value="all" className="h-6 text-[10px] px-2">All</TabsTrigger>
          {categoryKeys.map((cat) => (
            <TabsTrigger key={cat} value={cat} className="h-6 text-[10px] px-2">
              {t(locale, `aiChat.${cat}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {/* Items list */}
      <div className="space-y-2 max-h-[calc(100vh-16rem)] overflow-y-auto custom-scrollbar pe-1">
        {filtered.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: isRTL(locale) ? -8 : 8 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass rounded-xl p-3 hover:bg-accent/30 transition-colors group cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <div className="mt-0.5 shrink-0 text-brand-cyan">
                  {categoryIcons[item.category] || <FileText className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{item.title}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Clock className="h-2.5 w-2.5" />{item.readTime} {t(locale, 'aiChat.readTime')}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-brand-blue-light">
                      <Star className="h-2.5 w-2.5" />{item.relevance}%
                    </span>
                  </div>
                </div>
              </div>
              <button className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground hover:text-brand-blue-light" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ────────────────────────────── Recommendation Card ──────────────────────────────

function RecommendationCard({ locale, rec }: { locale: Locale; rec: Recommendation }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      className="glass rounded-xl p-3 hover:bg-accent/30 transition-all cursor-pointer group"
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 flex items-center justify-center text-brand-blue-light">
          {rec.icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold">{rec.title}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{rec.description}</p>
          <button className="flex items-center gap-1 text-[10px] text-brand-blue-light mt-1.5 hover:underline">
            {t(locale, 'aiChat.explore')}
            <ChevronRight className="h-3 w-3 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// Placeholder for missing import — ClipboardCheck used in categoryIcons
function ClipboardCheck(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect width="6" height="4" x="9" y="2" rx="1" /><path d="m9 14 2 2 4-4" />
    </svg>
  );
}

function Globe(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />
    </svg>
  );
}

// ────────────────────────────── Main Component ──────────────────────────────

export function AIChatPage() {
  const { locale } = useAppStore();
  const rtl = isRTL(locale);
  const [messages, setMessages] = useState<Message[]>(demoMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);
  const [nlpStep, setNlpStep] = useState(0);
  const [showNLP, setShowNLP] = useState(true);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  // NLP pipeline animation during typing
  useEffect(() => {
    if (!isTyping) {
      setNlpStep(0);
      return;
    }
    const interval = setInterval(() => {
      setNlpStep((prev) => (prev < 4 ? prev + 1 : 4));
    }, 800);
    return () => clearInterval(interval);
  }, [isTyping]);

  const handleSend = async () => {
    if (!input.trim() && uploadedDocs.length === 0) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          documents: uploadedDocs,
          locale,
        }),
      });

      const data = await res.json();
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.response || 'Sorry, I could not generate a response.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setUploadedDocs([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestionKeys = ['s1', 's2', 's3', 's4', 's5', 's6'] as const;
  const quickCategories = [
    { key: 'concepts', icon: <Lightbulb className="h-3.5 w-3.5" /> },
    { key: 'examPrep', icon: <GraduationCap className="h-3.5 w-3.5" /> },
    { key: 'studyTips', icon: <Target className="h-3.5 w-3.5" /> },
  ];

  return (
    <div dir={getDirection(locale)} className="flex flex-col" style={{ height: 'calc(100vh - 8rem)' }}>
      {/* ═══════ Chat Header ═══════ */}
      <div className="glass-strong rounded-2xl p-4 mb-4 flex items-center gap-3">
        <div className="relative">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-purple text-white">
              <Bot className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-background" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">{t(locale, 'aiChat.title')}</h2>
          <p className="text-xs text-muted-foreground truncate">{t(locale, 'aiChat.subtitle')}</p>
        </div>

        <div className="ms-auto flex items-center gap-1.5">
          {/* Knowledge Base Toggle */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="min-h-[44px] min-w-[44px] text-muted-foreground hover:text-foreground">
                <Library className="h-4 w-4" />
                <span className="hidden sm:inline ms-1.5 text-xs">{t(locale, 'aiChat.knowledgeBase')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side={rtl ? 'left' : 'right'} className="w-[380px] sm:max-w-[420px] glass-strong border-border/20 p-0 overflow-y-auto">
              <SheetHeader className="p-4 pb-0">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <Library className="h-4 w-4 text-brand-blue" />
                  {t(locale, 'aiChat.knowledgeBase')}
                </SheetTitle>
              </SheetHeader>
              <div className="p-4">
                <KnowledgeBasePanel locale={locale} />
              </div>
            </SheetContent>
          </Sheet>

          {/* Recommendations Toggle */}
          <Button
            variant="ghost"
            size="sm"
            className={`min-h-[44px] min-w-[44px] transition-colors ${showRecommendations ? 'text-brand-blue bg-brand-blue/10' : 'text-muted-foreground hover:text-foreground'}`}
            onClick={() => setShowRecommendations((v) => !v)}
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline ms-1.5 text-xs">{t(locale, 'aiChat.recommendations')}</span>
          </Button>

          {/* NLP Toggle */}
          <Button
            variant="ghost"
            size="sm"
            className={`min-h-[44px] min-w-[44px] transition-colors ${showNLP ? 'text-brand-purple bg-brand-purple/10' : 'text-muted-foreground hover:text-foreground'}`}
            onClick={() => setShowNLP((v) => !v)}
          >
            <Brain className="h-4 w-4" />
            <span className="hidden sm:inline ms-1.5 text-xs">{t(locale, 'aiChat.nlpAnalysis')}</span>
          </Button>

          {/* New Chat */}
          <Button
            variant="ghost"
            size="sm"
            className="min-h-[44px] text-muted-foreground hover:text-foreground"
            onClick={() => setMessages([])}
          >
            {t(locale, 'aiChat.newChat')}
          </Button>
        </div>
      </div>

      {/* ═══════ Recommendations Bar ═══════ */}
      <AnimatePresence>
        {showRecommendations && messages.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden mb-3"
          >
            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-brand-blue" />
                <h3 className="text-xs font-semibold">{t(locale, 'aiChat.recommendedForYou')}</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {recommendations.map((rec) => (
                  <RecommendationCard key={rec.id} locale={locale} rec={rec} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════ Messages Area ═══════ */}
      <div className="flex-1 overflow-y-auto custom-scrollbar mb-4 space-y-4">
        {/* ─── Enhanced Empty State ─── */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            {/* Animated AI Avatar */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="relative mb-6"
            >
              <motion.div
                animate={{ boxShadow: ['0 0 20px rgba(37,99,235,0.2)', '0 0 50px rgba(124,58,237,0.3)', '0 0 20px rgba(6,182,212,0.2)'] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-blue via-brand-purple to-brand-cyan flex items-center justify-center animate-gradient"
              >
                <Bot className="h-10 w-10 text-white" />
              </motion.div>
              {/* Orbiting dots */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0"
              >
                <div className="absolute -top-1 start-1/2 w-2 h-2 rounded-full bg-brand-blue" />
              </motion.div>
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0"
              >
                <div className="absolute -bottom-1 start-1/2 w-2 h-2 rounded-full bg-brand-cyan" />
              </motion.div>
            </motion.div>

            <motion.h2
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="text-lg font-bold mb-2"
            >
              <span className="text-gradient">{t(locale, 'aiChat.title')}</span>
            </motion.h2>
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="text-sm text-muted-foreground max-w-md mb-6"
            >
              {t(locale, 'aiChat.greeting')}
            </motion.p>

            {/* Quick Category Buttons */}
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="flex flex-wrap items-center justify-center gap-2 mb-5"
            >
              {quickCategories.map((cat) => (
                <button
                  key={cat.key}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass text-xs text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all min-h-[44px]"
                >
                  {cat.icon}
                  {t(locale, `aiChat.${cat.key}`)}
                </button>
              ))}
            </motion.div>

            {/* Suggested Questions Grid */}
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.45 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-w-2xl mx-auto"
            >
              {suggestionKeys.map((key, i) => (
                <motion.button
                  key={key}
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 + i * 0.06 }}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setInput(t(locale, `aiChat.suggestions.${key}`))}
                  className="text-start p-3 rounded-xl glass text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all min-h-[44px] group"
                >
                  <div className="flex items-start gap-2">
                    <ChevronRight className="h-3.5 w-3.5 mt-0.5 shrink-0 text-brand-blue opacity-0 group-hover:opacity-100 transition-opacity rtl:rotate-180" />
                    <span className="line-clamp-2">{t(locale, `aiChat.suggestions.${key}`)}</span>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex gap-3 ${msg.role === 'user' ? (rtl ? 'flex-row-reverse' : 'flex-row') : (rtl ? 'flex-row' : 'flex-row-reverse')}`}
            >
              {/* Avatar */}
              <Avatar className={`h-8 w-8 shrink-0 mt-1 ${msg.role === 'user' ? (rtl ? 'order-1' : '') : (rtl ? 'order-2' : '')}`}>
                <AvatarFallback className={`text-xs font-semibold ${
                  msg.role === 'assistant'
                    ? 'bg-gradient-to-br from-brand-blue to-brand-purple text-white'
                    : 'bg-gradient-to-br from-brand-cyan to-brand-blue text-white'
                }`}>
                  {msg.role === 'assistant' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </AvatarFallback>
              </Avatar>

              {/* Message bubble + NLP + Actions */}
              <div className={`max-w-[80%] ${msg.role === 'user' ? (rtl ? 'order-2' : '') : (rtl ? 'order-1' : '')}`}>
                {msg.role === 'assistant' && (
                  <p className={`text-[10px] text-muted-foreground mb-1 ${rtl ? 'text-end' : 'text-start'}`}>
                    AI Mentor
                  </p>
                )}

                {/* NLP Analysis Card above first assistant message or show for all */}
                {msg.role === 'assistant' && showNLP && idx === 0 && (
                  <NLPAnalysisCard locale={locale} analysis={demoNLPAnalysis} />
                )}

                <div
                  className={`rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-brand-blue to-brand-purple text-white'
                      : 'glass'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="chat-markdown text-sm">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  )}
                </div>

                {/* Message Actions for assistant */}
                {msg.role === 'assistant' && (
                  <MessageActions locale={locale} content={msg.content} />
                )}

                <p className={`text-[10px] text-muted-foreground mt-1 ${rtl ? 'text-end' : 'text-start'}`}>
                  {msg.timestamp.toLocaleTimeString(locale === 'ar' ? 'ar-OM' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* ─── NLP Pipeline Typing Indicator ─── */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${rtl ? 'flex-row-reverse' : ''} flex flex-col ${rtl ? 'items-end' : 'items-start'}`}
          >
            <NLPPipelineStepper locale={locale} currentStep={nlpStep} />
            <div className={`flex gap-3 mt-1 ${rtl ? 'flex-row-reverse' : ''}`}>
              <Avatar className="h-8 w-8 shrink-0 mt-1">
                <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-purple text-white">
                  <Bot className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="glass rounded-2xl px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ═══════ Uploaded docs chips ═══════ */}
      {uploadedDocs.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {uploadedDocs.map((doc, i) => (
            <div key={i} className="flex items-center gap-1 px-3 py-1 rounded-full glass text-xs">
              <Paperclip className="h-3 w-3" />
              <span>{doc}</span>
              <button onClick={() => setUploadedDocs((p) => p.filter((_, j) => j !== i))}>
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ═══════ Input Area ═══════ */}
      <div className="glass-strong rounded-2xl p-3 flex items-end gap-2 safe-bottom">
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 min-h-[44px] min-w-[44px] text-muted-foreground hover:text-foreground"
          onClick={() => setUploadedDocs((p) => [...p, `document-${p.length + 1}.pdf`])}
        >
          <Paperclip className="h-4 w-4" />
        </Button>
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t(locale, 'aiChat.placeholder')}
          className="min-h-[44px] max-h-32 resize-none rounded-xl bg-transparent border-0 focus-visible:ring-0 p-2 text-sm"
          rows={1}
        />
        <Button
          size="icon"
          disabled={!input.trim() && uploadedDocs.length === 0}
          onClick={handleSend}
          className="shrink-0 min-h-[44px] min-w-[44px] bg-gradient-to-r from-brand-blue to-brand-purple text-white rounded-xl hover:opacity-90 transition-opacity disabled:opacity-30"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>

      {/* Footer hint */}
      <p className="text-[10px] text-muted-foreground text-center mt-2 opacity-60">
        {t(locale, 'aiChat.modelInfo')}
      </p>
    </div>
  );
}
