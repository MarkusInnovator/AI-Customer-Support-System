import { useEffect, useRef, useState } from 'react';
import { Bot, X, Send, Minimize2, AlertCircle, UserCheck } from 'lucide-react';
import { clsx } from 'clsx';
import { format } from 'date-fns';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

interface Message {
  id: string;
  content: string;
  sender: 'CUSTOMER' | 'AI_BOT' | 'AGENT';
  createdAt: string;
  metadata?: { confidence?: number; intent?: string; sentiment?: string };
}

export default function ChatWidget() {
  const { isOpen, toggleOpen, messages, addMessage, setLoading, isLoading, isEscalated, setEscalated, ticketId, setTicketId } = useChatStore();
  const { user } = useAuthStore();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      content: input,
      sender: 'CUSTOMER',
      createdAt: new Date().toISOString(),
    };

    addMessage(userMsg);
    const userInput = input;
    setInput('');
    setLoading(true);

    try {
      // Create ticket on first message if not exists
      let currentTicketId = ticketId;
      if (!currentTicketId) {
        const ticketRes = await api.post('/api/v1/tickets', {
          subject: userInput.slice(0, 80),
          description: userInput,
        });
        currentTicketId = ticketRes.data.id;
        setTicketId(currentTicketId!);
      }

      // Save customer message
      await api.post(`/api/v1/tickets/${currentTicketId}/messages`, {
        content: userInput,
        sender: 'CUSTOMER',
        userId: user?.id,
      });

      // Get AI response
      const aiRes = await api.post('/api/v1/ai/chat', {
        ticketId: currentTicketId,
        message: userInput,
        history: messages.slice(-10).map((m) => ({ role: m.sender === 'CUSTOMER' ? 'user' : 'assistant', content: m.content })),
      });

      const aiData = aiRes.data;

      // Save AI message
      await api.post(`/api/v1/tickets/${currentTicketId}/messages`, {
        content: aiData.response,
        sender: 'AI_BOT',
        metadata: { confidence: aiData.confidence, intent: aiData.intent, sentiment: aiData.sentiment },
      });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        content: aiData.response,
        sender: 'AI_BOT',
        createdAt: new Date().toISOString(),
        metadata: { confidence: aiData.confidence, intent: aiData.intent, sentiment: aiData.sentiment },
      };
      addMessage(aiMsg);

      if (aiData.should_escalate) {
        setEscalated(true);
      }
    } catch {
      addMessage({
        id: (Date.now() + 2).toString(),
        content: 'Sorry, something went wrong. Please try again.',
        sender: 'AI_BOT',
        createdAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={toggleOpen}
        className={clsx(
          'fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all z-50',
          isOpen ? 'bg-gray-700 rotate-0' : 'bg-primary hover:bg-primary-hover'
        )}
      >
        {isOpen ? <X className="w-6 h-6 text-white" /> : <Bot className="w-7 h-7 text-white" />}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden z-50" style={{ height: '520px' }}>
          {/* Header */}
          <div className="bg-primary px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                {isEscalated ? <UserCheck className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{isEscalated ? 'Human Agent' : 'AI Assistant'}</p>
                <p className="text-xs text-indigo-200">{isEscalated ? 'Connecting…' : 'Online – replies instantly'}</p>
              </div>
            </div>
            <button onClick={toggleOpen} className="text-white/70 hover:text-white">
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Escalation Banner */}
          {isEscalated && (
            <div className="bg-amber-50 border-b border-amber-100 px-4 py-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <p className="text-xs text-amber-700">Connecting you to a human agent. Estimated wait: 2–5 min.</p>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
            {messages.length === 0 && (
              <div className="text-center py-8">
                <Bot className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Hi! How can I help you today?</p>
              </div>
            )}
            {messages.map((msg) => {
              const isUser = msg.sender === 'CUSTOMER';
              return (
                <div key={msg.id} className={clsx('flex gap-2', isUser && 'flex-row-reverse')}>
                  {!isUser && (
                    <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      {msg.sender === 'AI_BOT' ? <Bot className="w-3 h-3 text-primary" /> : <UserCheck className="w-3 h-3 text-emerald-600" />}
                    </div>
                  )}
                  <div className={clsx(
                    'max-w-[75%] px-3 py-2 rounded-2xl text-sm',
                    isUser ? 'bg-primary text-white rounded-tr-sm' : 'bg-gray-100 text-gray-900 rounded-tl-sm'
                  )}>
                    <p>{msg.content}</p>
                    <p className={clsx('text-xs mt-0.5', isUser ? 'text-indigo-200' : 'text-gray-400')}>
                      {format(new Date(msg.createdAt), 'HH:mm')}
                    </p>
                  </div>
                </div>
              );
            })}
            {isLoading && (
              <div className="flex gap-2">
                <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-3 h-3 text-primary" />
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
                  {[0, 150, 300].map((d) => (
                    <span key={d} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="border-t border-gray-100 p-3 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message…"
              className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2 bg-primary text-white rounded-xl disabled:opacity-50 hover:bg-primary-hover transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
