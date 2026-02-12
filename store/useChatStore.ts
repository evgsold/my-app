import { create } from 'zustand';

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  type: 'text' | 'image';
  imageUrls?: string[]; // For generated images
  attachments?: string[]; // Base64 strings for user uploads
  timestamp: number;
}

export interface Settings {
  model: string;
  temperature: number;
  aspectRatio: '1:1' | '16:9' | '4:3' | '3:4' | '9:16';
  guidanceScale: number;
  outputCount: number;
  negativePrompt: string;
}

interface ChatStore {
  messages: Message[];
  settings: Settings;
  isLoading: boolean;
  addMessage: (message: Message) => void;
  setSettings: (settings: Partial<Settings>) => void;
  setLoading: (loading: boolean) => void;
  clearHistory: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  settings: {
    model: 'gemini-1.5-pro', // Using a valid model ID for now
    temperature: 0.7,
    aspectRatio: '1:1',
    guidanceScale: 7.5,
    outputCount: 1,
    negativePrompt: '',
  },
  isLoading: false,
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setSettings: (newSettings) =>
    set((state) => ({ settings: { ...state.settings, ...newSettings } })),
  setLoading: (loading) => set({ isLoading: loading }),
  clearHistory: () => set({ messages: [] }),
}));
