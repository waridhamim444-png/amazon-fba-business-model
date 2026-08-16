import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Bot, User, Loader2, RefreshCw, HelpCircle, ShieldCheck, Trash2 } from 'lucide-react';
import { FBACaseContext } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface AIAdvisorChatProps {
  caseContext: FBACaseContext;
  initialPrompt?: string;
}

export const AIAdvisorChat: React.FC<AIAdvisorChatProps> = ({
  caseContext,
  initialPrompt,
}) => {
  const getInitialWelcome = (asin?: string, marketplace?: string): Message => ({
    role: 'assistant',
    content: asin
      ? `Hello! I am your Amazon FBA Business Analysis Advisor for **ASIN ${asin}** (${marketplace || 'USA'} Marketplace).\n\nI specialize in **root-cause listing diagnostics**, **compliant review acceleration (Vine & Request-a-Review)**, **Search Query Performance**, and **unit economics**.\n\nHow can I help you diagnose and optimize your listing today?`
      : `Hello! I am your Amazon FBA Business Analysis Advisor (${marketplace || 'USA'} Marketplace).\n\nI can help you diagnose listing conversion bottlenecks, design 100% TOS-compliant review strategies, and analyze competitive unit economics.\n\nWhat FBA question or scenario would you like to explore?`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  const [messages, setMessages] = useState<Message[]>([
    getInitialWelcome(caseContext.asin, caseContext.marketplace),
  ]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync welcome message if case changes
  useEffect(() => {
    setMessages([getInitialWelcome(caseContext.asin, caseContext.marketplace)]);
  }, [caseContext.asin, caseContext.marketplace, caseContext.customerProblem]);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const targetAsin = caseContext.asin || 'my product';

  const quickQuestions = [
    `How do I enroll ASIN ${targetAsin} into Amazon Vine step-by-step?`,
    `How can I use competitor 1-star reviews to write higher-converting bullets?`,
    `What is the best PPC campaign setup to steal sales from this competitor?`,
    `How do I pull the Search Query Performance report in Seller Central?`,
  ];

  const handleResetChat = () => {
    setMessages([getInitialWelcome(caseContext.asin, caseContext.marketplace)]);
    setInput('');
  };

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/fba/ask-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          context: caseContext,
        }),
      });

      const data = await res.json();
      if (data.success && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else {
        throw new Error(data.error || 'Failed to get advisor reply');
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `**Advisor Operational Note:** ${err.message || 'Unable to connect to Gemini API. Please ensure your GEMINI_API_KEY is configured in Settings.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col h-[650px]">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#EBE1CD] shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#FAF4EB] border border-[#DFCBB0] flex items-center justify-center text-[#8C6221]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C1510]">
              AI FBA Strategy Advisor (Gemini 2.5 Flash)
            </h3>
            <p className="text-[11px] text-[#6B5A4B]">
              Context-locked to ASIN <strong className="font-mono text-[#8C6221]">{caseContext.asin || 'Unassigned'}</strong> ({caseContext.marketplace})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetChat}
            className="p-1.5 text-[#8A7A6B] hover:text-[#1C1510] hover:bg-[#FAF7F2] rounded-lg transition-colors cursor-pointer"
            title="Reset conversation"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <span className="px-2.5 py-0.5 text-[11px] font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0] rounded-md flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#8C6221]" />
            TOS-Strict Mode
          </span>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="py-2.5 overflow-x-auto flex gap-1.5 shrink-0 border-b border-[#EBE1CD] scrollbar-none">
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 text-[11px] font-semibold text-[#4A3C2F] bg-[#FAF8F4] hover:bg-[#FAF4EB] hover:text-[#1C1510] hover:border-[#C59A3F]/50 border border-[#E0D4BD] rounded-lg whitespace-nowrap transition-colors cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex gap-3 text-xs sm:text-sm ${
              m.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {m.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-[#241A13] text-[#E6CA65] border border-[#C59A3F]/40 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] sm:max-w-[80%] rounded-xl p-4 leading-relaxed whitespace-pre-line ${
                m.role === 'user'
                  ? 'bg-[#1C1510] text-[#FAF7F2] border border-[#382B1E] rounded-br-xs'
                  : 'bg-[#FAF8F4] text-[#2A2016] border border-[#E0D4BD] rounded-bl-xs'
              }`}
            >
              {m.content}
              <div
                className={`text-[10px] mt-1.5 font-mono ${
                  m.role === 'user' ? 'text-[#D5C6AA] text-right' : 'text-[#8A7A6B]'
                }`}
              >
                {m.timestamp}
              </div>
            </div>

            {m.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-[#E0D4BD] text-[#1C1510] flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 text-xs justify-start">
            <div className="w-7 h-7 rounded-lg bg-[#241A13] text-[#E6CA65] border border-[#C59A3F]/40 flex items-center justify-center shrink-0">
              <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
            </div>
            <div className="bg-[#FAF8F4] border border-[#E0D4BD] rounded-xl p-3.5 text-[#6B5A4B] italic flex items-center gap-2 font-medium">
              Analyzing marketplace mechanics & Seller Central protocols...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="pt-3 border-t border-[#EBE1CD] shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              caseContext.asin
                ? `Ask a specific strategy question about ASIN ${caseContext.asin}...`
                : 'Ask a specific Amazon FBA strategy or listing diagnostic question...'
            }
            className="flex-1 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl px-4 py-2.5 focus:bg-white focus:ring-2 focus:ring-[#C59A3F] outline-none text-[#1C1510] font-medium"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] rounded-xl text-xs font-black flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-40 cursor-pointer border border-[#E6CA65]/30"
          >
            <Send className="w-3.5 h-3.5 text-[#140E09]" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
