import { motion } from "motion/react";
import { Compass, Plus, MessageSquare, Sparkles, User, Settings, Sliders, Moon, Sun } from "lucide-react";
import { Character, ChatSession } from "../types";

interface SidebarProps {
  recentChats: { character: Character; lastMessageText: string }[];
  activeChatId: string | null;
  activeTab: 'explore' | 'chat' | 'create';
  onSelectCharacter: (charId: string) => void;
  onNavigate: (tab: 'explore' | 'chat' | 'create') => void;
  userEmail?: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export default function Sidebar({
  recentChats,
  activeChatId,
  activeTab,
  onSelectCharacter,
  onNavigate,
  userEmail = "user@example.com",
  theme,
  onToggleTheme
}: SidebarProps) {
  return (
    <div className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col h-full text-slate-100 flex-shrink-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-900 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-semibold text-lg tracking-wide bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
            Persona.AI
          </span>
        </div>
        <button
          onClick={onToggleTheme}
          className="p-1.5 rounded-md hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors"
          title="Toggle UI mode"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      {/* Primary Actions */}
      <div className="p-3 space-y-1">
        <button
          onClick={() => onNavigate('explore')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'explore'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
          }`}
        >
          <Compass className="h-4.5 w-4.5" />
          Discover
        </button>

        <button
          onClick={() => onNavigate('create')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'create'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
          }`}
        >
          <Plus className="h-4.5 w-4.5" />
          Create Character
        </button>
      </div>

      {/* Recent Chats Section */}
      <div className="flex-1 flex flex-col min-h-0 px-3 py-2">
        <div className="flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <span>Recent Chats</span>
          <MessageSquare className="h-3.5 w-3.5" />
        </div>
        <div className="flex-1 overflow-y-auto space-y-1 mt-1 pr-1 custom-scrollbar">
          {recentChats.length === 0 ? (
            <div className="text-center py-6 px-3">
              <p className="text-xs text-slate-600">No recent chats. Discover a persona to begin!</p>
            </div>
          ) : (
            recentChats.map(({ character, lastMessageText }) => {
              const isActive = activeTab === 'chat' && activeChatId === character.id;
              return (
                <button
                  key={character.id}
                  onClick={() => onSelectCharacter(character.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left transition-all ${
                    isActive
                      ? 'bg-slate-900 border border-slate-800 text-white'
                      : 'hover:bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <img
                    src={character.avatarUrl}
                    alt={character.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-800 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm truncate text-slate-200">{character.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{lastMessageText || character.tagline}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* User Section */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/50">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-indigo-950 border border-indigo-800/50 flex items-center justify-center shrink-0">
            <User className="h-4.5 w-4.5 text-indigo-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">Logged in as</p>
            <p className="text-sm font-medium text-slate-300 truncate" title={userEmail}>
              {userEmail}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
