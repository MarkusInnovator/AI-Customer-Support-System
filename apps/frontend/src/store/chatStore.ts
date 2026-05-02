import { create } from 'zustand';

interface Message {
  id: string;
  content: string;
  sender: 'CUSTOMER' | 'AGENT' | 'AI_BOT';
  createdAt: string;
  metadata?: { confidence?: number; intent?: string; sentiment?: string };
}

interface ChatState {
  isOpen: boolean;
  ticketId: string | null;
  messages: Message[];
  isLoading: boolean;
  isEscalated: boolean;
  toggleOpen: () => void;
  setOpen: (open: boolean) => void;
  setTicketId: (id: string) => void;
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[]) => void;
  setLoading: (loading: boolean) => void;
  setEscalated: (v: boolean) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  isOpen: false,
  ticketId: null,
  messages: [],
  isLoading: false,
  isEscalated: false,
  toggleOpen: () => set((s) => ({ isOpen: !s.isOpen })),
  setOpen: (open) => set({ isOpen: open }),
  setTicketId: (id) => set({ ticketId: id }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setMessages: (msgs) => set({ messages: msgs }),
  setLoading: (loading) => set({ isLoading: loading }),
  setEscalated: (v) => set({ isEscalated: v }),
  reset: () => set({ ticketId: null, messages: [], isEscalated: false }),
}));
