import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Lightbulb,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'USER' | 'AI';
  text: string;
  timestamp: string;
}

export const NurAiChat: React.FC = () => {
  const { askAiAssistant, currency, t } = useApp();

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'AI',
      text: `Hello! I am your NUR Enterprise AI Logistics and Commercial Advisor. I analyze your multi-warehouse stock levels, field sales telemetry, Ethiopian transport corridors, and wholesale velocity. How can I optimize your supply chain today?`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const quickPrompts = [
    'What products should I reorder this week?',
    'Which regions have highest unmet demand in Ethiopia?',
    'Suggest promotional strategy for slow-moving inventory',
    'Analyze my sales team performance vs targets',
  ];

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'USER',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const response = await askAiAssistant(textToSend);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'AI',
        text: response.answer || (response as any).reply || 'No response generated.',
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="bg-linear-to-r from-purple-900 via-stone-900 to-stone-900 text-white p-6 rounded-2xl shadow-md border border-purple-900/40">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-600 rounded-xl">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              NUR AI Supply Chain & Commercial Advisor
            </h1>
            <p className="text-xs text-purple-200 mt-0.5">
              Powered by server-side Gemini 3.8 Flash • Multimodal business intelligence & regional forecasting
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span>Recommended Executive Inquiries:</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="p-2.5 bg-white border border-stone-200 hover:border-purple-300 hover:bg-purple-50/40 rounded-xl text-xs text-left font-medium text-stone-700 transition-all flex items-center justify-between group cursor-pointer shadow-2xs"
            >
              <span className="line-clamp-1">{prompt}</span>
              <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-purple-600 shrink-0 ml-2" />
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs min-h-[420px] flex flex-col justify-between space-y-4">
        <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2">
          {messages.map((m) => {
            const isAi = m.sender === 'AI';
            return (
              <div
                key={m.id}
                className={`flex items-start gap-3 ${isAi ? '' : 'flex-row-reverse'}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    isAi ? 'bg-purple-100 text-purple-700' : 'bg-stone-900 text-white'
                  }`}
                >
                  {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-xl p-4 rounded-2xl text-xs leading-relaxed ${
                    isAi
                      ? 'bg-stone-50 border border-stone-200 text-stone-800'
                      : 'bg-emerald-700 text-white'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  <span
                    className={`block text-[10px] mt-2 font-mono ${
                      isAi ? 'text-stone-400' : 'text-emerald-200'
                    }`}
                  >
                    {m.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs text-stone-500 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-600" />
                <span>NUR AI is computing market signals and supply parameters...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="pt-3 border-t border-stone-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask anything regarding your products, demand deficits, warehouse stock, or field visits..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              className="flex-1 px-4 py-2.5 text-xs border border-stone-300 rounded-xl focus:ring-1 focus:ring-purple-500 focus:outline-hidden bg-stone-50/50"
            />
            <button
              type="submit"
              disabled={isLoading || !inputQuery.trim()}
              className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ask Advisor</span>
            </button>
          </form>
        </div>
      </div>

    </div>
  );
};
