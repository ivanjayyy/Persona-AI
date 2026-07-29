import { useState, useEffect } from "react";
import { Character, ChatSession, Message } from "./types";
import Sidebar from "./components/Sidebar";
import ExploreSection from "./components/ExploreSection";
import ChatWindow from "./components/ChatWindow";
import CharacterCreator from "./components/CharacterCreator";
import { Sparkles, Compass, UserCheck, Menu, X, MessageSquare, Plus, RefreshCw } from "lucide-react";

export default function App() {
  // Application Data States
  const [characters, setCharacters] = useState<Character[]>([]);
  const [chatSessions, setChatSessions] = useState<Record<string, ChatSession>>({});
  const [recentChatIds, setRecentChatIds] = useState<string[]>([]);

  // Navigation States
  const [activeTab, setActiveTab] = useState<'explore' | 'chat' | 'create'>('explore');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // App UI/Interaction States
  const [isGenerating, setIsGenerating] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoadingCharacters, setIsLoadingCharacters] = useState(true);

  // 1. Fetch character database on mount
  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        setIsLoadingCharacters(true);
        const res = await fetch("/api/characters");
        if (res.ok) {
          const data = await res.json();
          setCharacters(data);
        }
      } catch (err) {
        console.error("Failed to load characters from server API:", err);
      } finally {
        setIsLoadingCharacters(false);
      }
    };
    fetchCharacters();
  }, []);

  // 2. Load persistent conversations and recent chats list from LocalStorage
  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem("persona_chat_sessions");
      if (savedSessions) {
        setChatSessions(JSON.parse(savedSessions));
      }

      const savedRecentIds = localStorage.getItem("persona_recent_chat_ids");
      if (savedRecentIds) {
        setRecentChatIds(JSON.parse(savedRecentIds));
      }

      const savedTheme = localStorage.getItem("persona_theme");
      if (savedTheme === 'light') {
        setTheme('light');
      }
    } catch (err) {
      console.error("Failed to restore LocalStorage data:", err);
    }
  }, []);

  // Sync state to local storage when changed
  const saveSessionsToLocal = (newSessions: Record<string, ChatSession>) => {
    setChatSessions(newSessions);
    localStorage.setItem("persona_chat_sessions", JSON.stringify(newSessions));
  };

  const saveRecentIdsToLocal = (newRecentIds: string[]) => {
    setRecentChatIds(newRecentIds);
    localStorage.setItem("persona_recent_chat_ids", JSON.stringify(newRecentIds));
  };

  // 3. Handle sending a message to a character
  const handleSendMessage = async (text: string) => {
    if (!activeChatId) return;

    const targetCharacter = characters.find((c) => c.id === activeChatId);
    if (!targetCharacter) return;

    // Create user message object
    const userMsg: Message = {
      id: `msg_user_${Date.now()}`,
      role: 'user',
      text,
      timestamp: Date.now()
    };

    // Retrieve previous messages or start empty
    const currentSession = chatSessions[activeChatId] || {
      characterId: activeChatId,
      messages: [],
      lastUpdated: Date.now()
    };

    const updatedMessages = [...currentSession.messages, userMsg];
    const updatedSession = {
      ...currentSession,
      messages: updatedMessages,
      lastUpdated: Date.now()
    };

    // Update session state & LocalStorage
    const newSessions = {
      ...chatSessions,
      [activeChatId]: updatedSession
    };
    saveSessionsToLocal(newSessions);

    // Make sure this character is at the top of recents
    const filteredRecents = recentChatIds.filter(id => id !== activeChatId);
    const newRecents = [activeChatId, ...filteredRecents];
    saveRecentIdsToLocal(newRecents);

    // Call API server endpoint to generate response
    try {
      setIsGenerating(true);

      // Prepend character's greeting as the initial model introduction message for priming
      const conversationHistory = [
        { role: 'model' as const, text: targetCharacter.greeting },
        ...updatedMessages.map((m) => ({
          role: m.role,
          text: m.text
        }))
      ];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterName: targetCharacter.name,
          systemInstruction: targetCharacter.description,
          history: conversationHistory
        })
      });

      const data = await response.json();

      if (response.ok && data.text) {
        // Create model response message object
        const modelMsg: Message = {
          id: `msg_model_${Date.now()}`,
          role: 'model',
          text: data.text,
          timestamp: Date.now()
        };

        const finalMessages = [...updatedMessages, modelMsg];
        const finalSession = {
          ...updatedSession,
          messages: finalMessages,
          lastUpdated: Date.now()
        };

        saveSessionsToLocal({
          ...newSessions,
          [activeChatId]: finalSession
        });

        // Trigger an API ping to increment character conversation counter on the server
        fetch(`/api/characters/${activeChatId}/increment`, { method: "POST" })
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              setCharacters(prev =>
                prev.map(c => c.id === activeChatId ? { ...c, chatCount: data.chatCount } : c)
              );
            }
          })
          .catch(() => {});

      } else {
        throw new Error(data.error || "Failed to generate chatbot reply");
      }
    } catch (err: any) {
      console.error("Failed to complete Gemini processing:", err);
      // Put a polite offline notification in the message stream
      const errorMsg: Message = {
        id: `msg_error_${Date.now()}`,
        role: 'model',
        text: `*A static glitch interrupts the connection* I apologize, my connection to the matrix is temporary unstable. Please retry sending your query. (Reason: ${err.message || "Failed to communicate with service"})`,
        timestamp: Date.now()
      };

      saveSessionsToLocal({
        ...newSessions,
        [activeChatId]: {
          ...updatedSession,
          messages: [...updatedMessages, errorMsg],
          lastUpdated: Date.now()
        }
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // 4. Handle resetting dialogue thread
  const handleClearHistory = () => {
    if (!activeChatId) return;

    const emptySession = {
      characterId: activeChatId,
      messages: [],
      lastUpdated: Date.now()
    };

    saveSessionsToLocal({
      ...chatSessions,
      [activeChatId]: emptySession
    });
  };

  // 5. Navigation selectors
  const handleSelectCharacter = (charId: string) => {
    setActiveChatId(charId);
    setActiveTab('chat');
    setMobileMenuOpen(false);

    // Append to recent chats if not already present
    if (!recentChatIds.includes(charId)) {
      saveRecentIdsToLocal([charId, ...recentChatIds]);
    }
  };

  const handleCharacterCreated = (newChar: Character) => {
    // Add to character state
    setCharacters([newChar, ...characters]);
    // Auto-select chat with new character
    handleSelectCharacter(newChar.id);
  };

  // Prepare recent list details to display
  const recentChatsList = recentChatIds
    .map((id) => {
      const char = characters.find((c) => c.id === id);
      const session = chatSessions[id];
      const lastMsg = session?.messages?.[session.messages.length - 1];
      return {
        character: char,
        lastMessageText: lastMsg ? lastMsg.text : ""
      };
    })
    .filter((item) => item.character !== undefined) as { character: Character; lastMessageText: string }[];

  const activeCharacter = characters.find((c) => c.id === activeChatId);
  const activeSessionMessages = activeChatId && chatSessions[activeChatId]
    ? chatSessions[activeChatId].messages
    : [];

  const toggleTheme = () => {
    const target = theme === 'dark' ? 'light' : 'dark';
    setTheme(target);
    localStorage.setItem("persona_theme", target);
  };

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col ${theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Mobile Top Nav Banner */}
      <div className="md:hidden flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950 text-white shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded bg-indigo-600 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-sm tracking-wide">Persona.AI</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex min-h-0 relative h-full">
        {/* Sidebar - Desktop */}
        <div className="hidden md:block h-full shrink-0">
          <Sidebar
            recentChats={recentChatsList}
            activeChatId={activeChatId}
            activeTab={activeTab}
            onSelectCharacter={handleSelectCharacter}
            onNavigate={(tab) => {
              setActiveTab(tab);
              if (tab !== 'chat') setActiveChatId(null);
            }}
            userEmail="ivanjayasooriya03@gmail.com"
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        </div>

        {/* Sidebar - Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="absolute inset-0 bg-black/60 z-50 md:hidden flex">
            <div className="h-full w-64 animate-slide-in">
              <Sidebar
                recentChats={recentChatsList}
                activeChatId={activeChatId}
                activeTab={activeTab}
                onSelectCharacter={handleSelectCharacter}
                onNavigate={(tab) => {
                  setActiveTab(tab);
                  setMobileMenuOpen(false);
                  if (tab !== 'chat') setActiveChatId(null);
                }}
                userEmail="ivanjayasooriya03@gmail.com"
                theme={theme}
                onToggleTheme={toggleTheme}
              />
            </div>
            <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Content Panel */}
        <div className="flex-1 flex flex-col min-h-0 relative bg-slate-900">
          {isLoadingCharacters ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-slate-900 text-slate-100 gap-4">
              <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
              <p className="text-sm text-slate-500 font-medium">Downloading AI Persona Database...</p>
            </div>
          ) : activeTab === 'explore' ? (
            <ExploreSection
              characters={characters}
              onSelectCharacter={handleSelectCharacter}
              onNavigateToCreate={() => setActiveTab('create')}
            />
          ) : activeTab === 'create' ? (
            <CharacterCreator
              onCharacterCreated={handleCharacterCreated}
              onCancel={() => setActiveTab('explore')}
            />
          ) : activeTab === 'chat' && activeCharacter ? (
            <ChatWindow
              character={activeCharacter}
              messages={activeSessionMessages}
              isGenerating={isGenerating}
              onSendMessage={handleSendMessage}
              onClearHistory={handleClearHistory}
              onBackToExplore={() => {
                setActiveTab('explore');
                setActiveChatId(null);
              }}
            />
          ) : (
            // Fallback screen if chat has no selected active character
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-slate-100 space-y-4">
              <Compass className="h-12 w-12 text-slate-700" />
              <h2 className="text-lg font-bold text-slate-300">No Persona Selected</h2>
              <p className="text-slate-500 text-sm max-w-sm">
                Choose an AI character from the Discover panel or create your own brand new AI companion to start!
              </p>
              <button
                onClick={() => setActiveTab('explore')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4.5 py-2.5 rounded-lg shadow transition-colors"
              >
                Go to Discovery
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
