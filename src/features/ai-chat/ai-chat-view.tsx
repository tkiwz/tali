'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Paperclip, PlusCircle, FileText, Sparkles,
  Trash2, X, Loader2
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { t, isRTL } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function AIChatView() {
  const { locale } = useAppStore();
  const rtl = isRTL(locale);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'greeting',
      role: 'assistant',
      content: t(locale, 'aiChat.greeting'),
      timestamp: new Date(),
    },
    {
      id: 'msg1',
      role: 'user',
      content: 'Can you help me understand the backpropagation algorithm?',
      timestamp: new Date(Date.now() - 300000),
    },
    {
      id: 'msg2',
      role: 'assistant',
      content: '## Backpropagation Algorithm\n\nBackpropagation is the cornerstone of training neural networks. Here is a structured explanation:\n\n### The Core Concept\nBackpropagation computes the **gradient of the loss function** with respect to each weight by the **chain rule**, computing the gradient one layer at a time.\n\n### Steps:\n1. **Forward Pass** - Input data flows through the network, producing an output\n2. **Loss Calculation** - Compare the output with the expected result\n3. **Backward Pass** - Compute gradients from the output layer back to the input layer\n4. **Weight Update** - Adjust weights using gradient descent\n\n### Key Formula:\nFor a node in layer l, the error is propagated backward through the network using the derivative of the activation function.\n\n> **Tip:** Understanding the chain rule from calculus is essential for grasping backpropagation intuitively.',
      timestamp: new Date(Date.now() - 290000),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input.trim(),
          history: messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
          documents: uploadedDocs,
        }),
      });

      const data = await res.json();

      const aiMsg: Message = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: data.response || data.content || 'I apologize, I could not process your request at this time. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      const errorMsg: Message = {
        id: `msg-${Date.now()}-err`,
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please check your connection and try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(f => {
        setUploadedDocs(prev => [...prev, f.name]);
      });
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] lg:h-[calc(100vh-6rem)] gap-4">
      {/* Chat Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo to-indigo-light flex items-center justify-center glow-indigo">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{t(locale, 'aiChat.title')}</h2>
            <p className="text-xs text-muted-foreground">{t(locale, 'aiChat.subtitle')}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setMessages([{
              id: 'greeting',
              role: 'assistant',
              content: t(locale, 'aiChat.greeting'),
              timestamp: new Date(),
            }]);
          }}
          className="text-muted-foreground hover:text-foreground"
        >
          <PlusCircle className="w-4 h-4 me-1.5" />
          {t(locale, 'aiChat.newChat')}
        </Button>
      </motion.div>

      {/* Messages Area */}
      <Card className="glass flex-1 overflow-hidden flex flex-col">
        <CardContent className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <div className="space-y-4 max-w-3xl mx-auto">
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${msg.role === 'user' ? (rtl ? 'justify-start' : 'justify-end') : (rtl ? 'justify-end' : 'justify-start')}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-indigo text-white rounded-br-md'
                        : 'bg-card border border-glass-border text-foreground rounded-bl-md'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-1.5 mb-2">
                        <Sparkles className="w-3 h-3 text-indigo-light" />
                        <span className="text-[10px] font-semibold text-indigo-light uppercase tracking-wider">AI Mentor</span>
                      </div>
                    )}
                    {msg.role === 'user' ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="chat-markdown text-sm leading-relaxed">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                    <p className={`text-[10px] mt-2 ${msg.role === 'user' ? 'text-white/60' : 'text-muted-foreground'}`}>
                      {msg.timestamp.toLocaleTimeString(locale === 'ar' ? 'ar-OM' : 'en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`flex ${rtl ? 'justify-end' : 'justify-start'}`}
              >
                <div className="bg-card border border-glass-border rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-indigo-light animate-spin" />
                    <span className="text-xs text-muted-foreground">{t(locale, 'aiChat.thinking')}</span>
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </CardContent>
      </Card>

      {/* Input Area */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {/* Uploaded Documents Chips */}
        {uploadedDocs.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {uploadedDocs.map((doc, idx) => (
              <motion.div
                key={idx}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent border border-glass-border text-xs text-foreground"
              >
                <FileText className="w-3 h-3 text-indigo-light" />
                <span className="max-w-[120px] truncate">{doc}</span>
                <button
                  onClick={() => setUploadedDocs(prev => prev.filter((_, i) => i !== idx))}
                  className="hover:text-destructive transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            ))}
          </div>
        )}

        <Card className="glass">
          <CardContent className="p-3">
            <div className="flex items-end gap-2 max-w-3xl mx-auto">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.ppt,.pptx"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 w-10 text-muted-foreground hover:text-indigo-light flex-shrink-0"
                title={t(locale, 'aiChat.upload')}
              >
                <Paperclip className="w-4 h-4" />
              </Button>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t(locale, 'aiChat.placeholder')}
                rows={1}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none outline-none min-h-[40px] max-h-[120px] py-2"
                style={{ direction: rtl ? 'rtl' : 'ltr' }}
              />
              <motion.div whileTap={{ scale: 0.9 }}>
                <Button
                  onClick={sendMessage}
                  disabled={!input.trim() || isTyping}
                  size="icon"
                  className="h-10 w-10 bg-gradient-to-r from-indigo to-indigo-light hover:opacity-90 text-white flex-shrink-0 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </motion.div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 text-center max-w-3xl mx-auto">
              {t(locale, 'aiChat.uploadHint')}
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
