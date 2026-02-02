
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  generationTime?: number; // Time in seconds
}

export interface ProjectAsset {
  id: string;
  name: string;
  type: string;
  url: string;
  fileId?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
  code: string;
  framework: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  telegramChatId?: number;
  projectType?: 'website' | 'webapp';
  isDeployed?: boolean;
  deployedAt?: number;
  assets?: ProjectAsset[];
}

export interface Template {
  id: string;
  name: string;
  description: string;
  prompt: string;
  type: 'website' | 'webapp';
  icon: string;
}

export interface TelegramUser {
  chatId: number;
  balance: number;
  lastMode?: 'website' | 'webapp';
  isWaitingForPrompt?: boolean;
  username?: string;
}

export type ViewTab = 'Chat' | 'Preview' | 'Code' | 'Integrations' | 'APIs';
export type DashboardView = 'projects' | 'templates' | 'integrations';
