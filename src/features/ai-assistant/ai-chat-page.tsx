'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, X, Sparkles, Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAppStore } from '@/lib/store';
import { t, getDirection, isRTL } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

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

export function AIChatPage() {
  const { locale } = useAppStore();
  const rtl = isRTL(locale);
  const [messages, setMessages] = useState<Message[]>(demoMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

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

  const suggestionKeys = ['s1', 's2', 's3', 's4'] as const;

  return (
    <div dir={getDirection(locale)} className="flex flex-col" style={{ height: 'calc(100vh - 8rem)' }}>
      {/* Chat Header */}
      <div className="glass-strong rounded-2xl p-4 mb-4 flex items-center gap-3">
        <div className="relative">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-purple text-white">
              <Bot className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-background" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">{t(locale, 'aiChat.title')}</h2>
          <p className="text-xs text-muted-foreground">{t(locale, 'aiChat.subtitle')}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="ms-auto min-h-[44px]"
          onClick={() => setMessages([])}
        >
          {t(locale, 'aiChat.newChat')}
        </Button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar mb-4 space-y-4">
        {/* Greeting when empty */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center mb-4"
            >
              <Sparkles className="h-8 w-8 text-white" />
            </motion.div>
            <p className="text-sm text-muted-foreground max-w-md mb-6">{t(locale, 'aiChat.greeting')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg">
              {suggestionKeys.map((key) => (
                <button
                  key={key}
                  onClick={() => setInput(t(locale, `aiChat.suggestions.${key}`))}
                  className="text-start p-3 rounded-xl glass text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all min-h-[44px]"
                >
                  {t(locale, `aiChat.suggestions.${key}`)}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg) => (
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

              {/* Message bubble */}
              <div className={`max-w-[80%] ${msg.role === 'user' ? (rtl ? 'order-2' : '') : (rtl ? 'order-1' : '')}`}>
                {msg.role === 'assistant' && (
                  <p className={`text-[10px] text-muted-foreground mb-1 ${rtl ? 'text-end' : 'text-start'}`}>
                    AI Mentor
                  </p>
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
                <p className={`text-[10px] text-muted-foreground mt-1 ${rtl ? 'text-end' : 'text-start'}`}>
                  {msg.timestamp.toLocaleTimeString(locale === 'ar' ? 'ar-OM' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${rtl ? 'flex-row-reverse' : ''}`}
          >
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
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Uploaded docs chips */}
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

      {/* Input Area */}
      <div className="glass-strong rounded-2xl p-3 flex items-end gap-2">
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
    </div>
  );
}
