export interface Character {
  id: string;
  name: string;
  greeting: string;
  tagline: string;
  description: string; // Detailed background/personality prompt
  avatarUrl: string;
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  category: string;
  creator: string; // 'System' or 'User'
  chatCount?: number;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface ChatSession {
  characterId: string;
  messages: Message[];
  lastUpdated: number;
}

export const CHARACTER_CATEGORIES = [
  'Helpers',
  'Anime & Games',
  'Historical',
  'Philosophy',
  'Comedy',
  'Custom'
];

export const AVAILABLE_VOICES = [
  { name: 'Zephyr', description: 'Warm and gentle' },
  { name: 'Kore', description: 'Serene and soft' },
  { name: 'Charon', description: 'Deep and scholarly' },
  { name: 'Fenrir', description: 'Sharp and energetic' },
  { name: 'Puck', description: 'Playful and bright' }
] as const;
