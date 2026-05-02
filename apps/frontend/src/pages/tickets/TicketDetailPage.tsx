import { useParams } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useTicket } from '@/hooks/useTickets';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';
import { Send, Bot, User, UserCheck } from 'lucide-react';
import { clsx } from 'clsx';
import api from '@/lib/api';

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: ticket } = useTicket(id!);
  const { token, user } = useAuthStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load messages when ticket loads
  useEffect(() => {
    if (ticket?.messages) setMessages(ticket.messages);
  }, [ticket]);

  // Socket.io connection
  useEffect(() => {
    if (!id) return;
    const socket = io(`${import.meta.env.VITE_WS_URL || 'ws://localhost:3001'}/chat`, {
      auth: { token },
    });
    socketRef.current = socket;
    socket.emit('joinTicket', id);
    socket.on('newMessage', (msg: any) => {
      setMessages((prev) => [...prev, msg]);
    });
    return () => { socket.emit('leaveTicket', id); socket.disconnect(); };
  }, [id, token]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      await api.post(`/api/v1/tickets/${id}/messages`, {
        content: input,
        sender: 'CUSTOMER',
        userId: user?.id,
      });
      setInput('');
    } finally {
      setSending(false);
    }
  };

  const SENDER_ICON: Record<string, any> = {
    CUSTOMER: User,
    AGENT: UserCheck,
    AI_BOT: Bot,
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h1 className="text-lg font-bold text-gray-900">{ticket?.subject}</h1>
        <p className="text-sm text-gray-500 mt-1">{ticket?.description}</p>
        <div className="flex gap-2 mt-3">
          <span className="text-xs bg-indigo-50 text-primary px-2.5 py-1 rounded-full font-medium">{ticket?.status}</span>
          <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">{ticket?.priority}</span>
          {ticket?.agent && (
            <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-medium">
              Assigned: {ticket.agent.name}
            </span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 bg-white rounded-2xl border border-gray-100 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
          {messages.map((msg) => {
            const Icon = SENDER_ICON[msg.sender] || User;
            const isCustomer = msg.sender === 'CUSTOMER';
            return (
              <div key={msg.id} className={clsx('flex gap-3', isCustomer && 'flex-row-reverse')}>
                <div className={clsx(
                  'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                  msg.sender === 'AI_BOT' ? 'bg-indigo-100' : msg.sender === 'AGENT' ? 'bg-emerald-100' : 'bg-gray-100'
                )}>
                  <Icon className="w-4 h-4 text-gray-600" />
                </div>
                <div className={clsx(
                  'max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm',
                  isCustomer ? 'bg-primary text-white rounded-tr-sm' : 'bg-gray-50 text-gray-900 rounded-tl-sm'
                )}>
                  <p>{msg.content}</p>
                  {msg.metadata?.confidence && (
                    <p className="text-xs opacity-60 mt-1">
                      Confidence: {Math.round(msg.metadata.confidence * 100)}%
                    </p>
                  )}
                  <p className={clsx('text-xs mt-1', isCustomer ? 'text-indigo-200' : 'text-gray-400')}>
                    {format(new Date(msg.createdAt), 'HH:mm')}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} className="border-t border-gray-100 p-4 flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message…"
            className="flex-1 px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="p-2.5 bg-primary text-white rounded-xl hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
