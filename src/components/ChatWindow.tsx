import React, { useState, useRef, useEffect } from "react";
import { Send, Volume2, VolumeX, ArrowLeft, RotateCcw, Sparkles, Disc, RefreshCw, HelpCircle } from "lucide-react";
import { Character, Message } from "../types";

interface ChatWindowProps {
  character: Character;
  messages: Message[];
  isGenerating: boolean;
  onSendMessage: (text: string) => void;
  onClearHistory: () => void;
  onBackToExplore: () => void;
}

export default function ChatWindow({
  character,
  messages,
  isGenerating,
  onSendMessage,
  onClearHistory,
  onBackToExplore
}: ChatWindowProps) {
  const [inputText, setInputText] = useState("");
  const [autoTts, setAutoTts] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [isTtsSynthesizing, setIsTtsSynthesizing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating]);

  // If autoTts is on, trigger speech for the latest model message
  useEffect(() => {
    if (autoTts && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === "model") {
        speakMessage(lastMsg.id, lastMsg.text);
      }
    }
  }, [messages.length, autoTts]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isGenerating) return;
    onSendMessage(inputText);
    setInputText("");
  };

  // Speaks any message using the server-side `/api/tts` endpoint
  const speakMessage = async (messageId: string, text: string) => {
    try {
      // If already playing this message, stop it
      if (playingAudioId === messageId) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        setPlayingAudioId(null);
        return;
      }

      setTtsError(null);
      setIsTtsSynthesizing(true);
      setPlayingAudioId(messageId);

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          voiceName: character.voiceName,
          characterName: character.name
        })
      });

      const data = await response.json();
      setIsTtsSynthesizing(false);

      if (response.ok && data.audio) {
        // Stop current audio if playing
        if (audioRef.current) {
          audioRef.current.pause();
        }

        // Play the base64 audio payload
        const audioUrl = `data:audio/wav;base64,${data.audio}`;
        const audio = new Audio(audioUrl);
        audioRef.current = audio;

        audio.onended = () => {
          setPlayingAudioId(null);
        };

        audio.onerror = (e) => {
          console.error("Audio playback error:", e);
          setTtsError("Audio playback failed");
          setPlayingAudioId(null);
        };

        await audio.play();
      } else {
        throw new Error(data.error || "Failed to generate voice speech");
      }
    } catch (err: any) {
      console.error("TTS failed:", err);
      setTtsError(err.message || "Speech synthesis failed");
      setPlayingAudioId(null);
      setIsTtsSynthesizing(false);
    }
  };

  // Custom parser to split actions in asterisks (e.g. *smiles*) and speech text
  const renderMessageContent = (text: string) => {
    const parts = text.split(/(\*[^*]+\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("*") && part.endsWith("*")) {
        // Roleplay action - styled in light-purple italic text
        return (
          <span key={i} className="text-indigo-300 italic font-medium leading-relaxed">
            {part}
          </span>
        );
      }
      return <span key={i} className="text-slate-100 leading-relaxed">{part}</span>;
    });
  };

  // Suggested dialogue starter prompts for characters
  const getSuggestions = () => {
    switch (character.id) {
      case "einstein":
        return [
          "Explain relativity like I'm five.",
          "What did you think of quantum mechanics?",
          "Can you explain gravity?"
        ];
      case "sherlock":
        return [
          "Help me find my missing key.",
          "Perform a deduction on me.",
          "What is your secret method?"
        ];
      case "raiden":
        return [
          "What is your favorite food?",
          "Do you want me to cook something?",
          "Explain the concept of eternity."
        ];
      case "lina":
        return [
          "I feel super stressed today.",
          "Help me plan my weekly goals.",
          "I need some daily inspiration."
        ];
      case "socrates":
        return [
          "What is the meaning of justice?",
          "How can I know myself?",
          "Is truth absolute or relative?"
        ];
      case "pixel":
        return [
          "How do I secure my home router?",
          "Tell me some cool futuristic lore.",
          "What is the ultimate caffeine hack?"
        ];
      default:
        return [
          `Hi ${character.name}, tell me about yourself.`,
          "What are your core interests?",
          "Let's play a roleplay game."
        ];
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-900 h-full relative text-slate-100 min-w-0">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            onClick={onBackToExplore}
            className="md:hidden p-1.5 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <img
            src={character.avatarUrl}
            alt={character.name}
            className="w-11 h-11 rounded-full object-cover border border-slate-800 shadow-md shrink-0"
            referrerPolicy="no-referrer"
          />

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-semibold text-slate-200 text-sm md:text-base truncate">
                {character.name}
              </h2>
              <span className="text-[10px] px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded-md font-semibold uppercase tracking-wider text-slate-500">
                Voice: {character.voiceName}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5 max-w-xs md:max-w-md">
              {character.tagline}
            </p>
          </div>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-2">
          {/* Auto-TTS Toggle */}
          <button
            onClick={() => setAutoTts(!autoTts)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              autoTts
                ? "bg-indigo-600/10 border-indigo-500/30 text-indigo-400 shadow-sm"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
            title="Auto-speak incoming replies"
          >
            {autoTts ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Auto Voice</span>
          </button>

          {/* Reset Conversation */}
          <button
            onClick={onClearHistory}
            className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700/80 text-slate-400 hover:text-slate-200 transition-colors shadow-sm"
            title="Restart dialogue thread"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* TTS Warning banner if any error */}
      {ttsError && (
        <div className="bg-red-950/45 border-b border-red-900/30 text-red-400 text-xs py-1.5 px-4 flex items-center justify-between shrink-0">
          <span className="truncate">Speech generation warning: {ttsError}</span>
          <button onClick={() => setTtsError(null)} className="font-semibold underline ml-2 shrink-0">Dismiss</button>
        </div>
      )}

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 custom-scrollbar bg-slate-900/40">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Welcome/Initial greeting message */}
          <div className="flex gap-4">
            <img
              src={character.avatarUrl}
              alt={character.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-800 shadow-sm shrink-0 mt-0.5"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-indigo-400">{character.name}</span>
                <span className="text-[10px] text-slate-600 font-semibold uppercase tracking-wider">Greeting</span>
              </div>
              <div className="mt-1.5 bg-slate-950/70 border border-slate-950/30 text-slate-200 px-4 py-3 rounded-2xl rounded-tl-none inline-block max-w-full text-sm leading-relaxed shadow-sm">
                {renderMessageContent(character.greeting)}
              </div>
            </div>
          </div>

          {/* Conversation history */}
          {messages.map((msg) => {
            const isModel = msg.role === "model";
            const isPlaying = playingAudioId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex gap-4 ${isModel ? "" : "flex-row-reverse"}`}
              >
                {/* Avatar */}
                {isModel ? (
                  <img
                    src={character.avatarUrl}
                    alt={character.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-800 shadow-sm shrink-0 mt-0.5"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-slate-400 text-xs">
                    YOU
                  </div>
                )}

                {/* Message Bubble Container */}
                <div className={`flex-1 max-w-[80%] ${isModel ? "" : "text-right"}`}>
                  <div className="flex items-center gap-2 justify-start mb-1 flex-wrap">
                    <span className={`font-semibold text-xs ${isModel ? "text-indigo-400" : "text-slate-400"}`}>
                      {isModel ? character.name : "You"}
                    </span>
                    <span className="text-[10px] text-slate-600 font-medium">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="relative group/bubble inline-block max-w-full text-left">
                    {/* Speech Trigger Button for Character Replies */}
                    {isModel && (
                      <button
                        onClick={() => speakMessage(msg.id, msg.text)}
                        className={`absolute -right-8 top-1/2 -translate-y-1/2 p-1.5 rounded-md transition-all ${
                          isPlaying
                            ? "bg-indigo-600 text-white animate-pulse"
                            : "bg-slate-950 border border-slate-800 text-slate-500 hover:text-slate-300 opacity-0 group-hover/bubble:opacity-100"
                        }`}
                        title={isPlaying ? "Stop Voice playback" : "Read message aloud"}
                        disabled={isTtsSynthesizing && !isPlaying}
                      >
                        {isPlaying && isTtsSynthesizing ? (
                          <RefreshCw className="h-3 w-3 animate-spin" />
                        ) : (
                          <Volume2 className="h-3 w-3" />
                        )}
                      </button>
                    )}

                    <div
                      className={`px-4.5 py-3.5 rounded-2xl text-sm shadow-sm inline-block max-w-full leading-relaxed border ${
                        isModel
                          ? "bg-slate-950 border-slate-950/40 rounded-tl-none text-slate-200"
                          : "bg-indigo-600 border-indigo-600/40 rounded-tr-none text-white text-right"
                      }`}
                    >
                      {renderMessageContent(msg.text)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isGenerating && (
            <div className="flex gap-4">
              <img
                src={character.avatarUrl}
                alt={character.name}
                className="w-10 h-10 rounded-full object-cover border border-slate-800 shadow-sm shrink-0 mt-0.5"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <span className="font-semibold text-xs text-indigo-400 mb-1 block">
                  {character.name} is formulating thoughts...
                </span>
                <div className="bg-slate-950/70 border border-slate-950/30 px-5 py-4 rounded-2xl rounded-tl-none inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Suggested Dialogue starters chips */}
      {messages.length === 0 && !isGenerating && (
        <div className="px-5 py-2.5 bg-slate-950/40 border-t border-slate-850 shrink-0 z-10 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2.5 items-center justify-center">
          <span className="text-xs text-slate-500 flex items-center gap-1 shrink-0 font-medium mr-1.5">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Suggested starters:
          </span>
          {getSuggestions().map((suggestion, idx) => (
            <button
              key={idx}
              onClick={() => onSendMessage(suggestion)}
              className="px-3.5 py-1.5 rounded-full bg-slate-950 hover:bg-slate-900 border border-slate-800/80 text-xs font-semibold text-slate-300 hover:text-white transition-all shadow-sm"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Message Input Box */}
      <div className="p-5 bg-slate-950 border-t border-slate-800 shrink-0 z-10">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSend} className="flex gap-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Send a message as roleplay or dialogue...`}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl py-3.5 px-4.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all shadow-inner"
              disabled={isGenerating}
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium p-3.5 rounded-xl transition-colors disabled:bg-slate-800 disabled:text-slate-500 shrink-0 flex items-center justify-center shadow-lg shadow-indigo-600/10"
              disabled={!inputText.trim() || isGenerating}
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
          <p className="text-[10px] text-slate-600 text-center mt-2.5 font-medium tracking-wide">
            Note: Remember that everything characters say is completely generated by an AI model.
          </p>
        </div>
      </div>
    </div>
  );
}
