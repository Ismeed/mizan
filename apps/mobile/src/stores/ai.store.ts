import { create } from 'zustand';
import { Message } from '../types/api.types';

interface AIState {
  messages: Message[];
  isTyping: boolean;
  
  addMessage: (message: Message) => void;
  setIsTyping: (isTyping: boolean) => void;
  clearHistory: () => void;
}

const WELCOME_TEXT =
  "Assalamu Alaikum! I am the MIZAN Islamic AI Assistant. Ask me anything about Zakat calculations, Nisab thresholds, Qur'an verses, authentic Hadith, or daily Adhkar.";

export const useAIStore = create<AIState>((set) => ({
  messages: [
    {
      id: '1',
      content: WELCOME_TEXT,
      role: 'assistant',
      timestamp: new Date().toISOString(),
    }
  ],
  isTyping: false,
  
  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, message] 
  })),
  setIsTyping: (isTyping) => set({ isTyping }),
  clearHistory: () => set({ 
    messages: [{
      id: '1',
      content: WELCOME_TEXT,
      role: 'assistant',
      timestamp: new Date().toISOString(),
    }] 
  }),
}));
