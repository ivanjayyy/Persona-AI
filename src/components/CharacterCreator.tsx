import React, { useState } from "react";
import { Sparkles, Sliders, Image as ImageIcon, Volume2, HelpCircle, Save, ArrowLeft, RefreshCw, AlertCircle } from "lucide-react";
import { Character, CHARACTER_CATEGORIES, AVAILABLE_VOICES } from "../types";

interface CharacterCreatorProps {
  onCharacterCreated: (char: Character) => void;
  onCancel: () => void;
}

export default function CharacterCreator({
  onCharacterCreated,
  onCancel
}: CharacterCreatorProps) {
  // Form State
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [greeting, setGreeting] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Custom");
  const [voiceName, setVoiceName] = useState<'Zephyr' | 'Kore' | 'Charon' | 'Fenrir' | 'Puck'>("Zephyr");
  const [avatarUrl, setAvatarUrl] = useState("");

  // Avatar Generator State
  const [avatarPrompt, setAvatarPrompt] = useState("");
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  // General Form Submit State
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Generate avatar using Gemini image model
  const handleGenerateAvatar = async () => {
    if (!avatarPrompt.trim()) return;
    try {
      setIsGeneratingAvatar(true);
      setAvatarError(null);

      const response = await fetch("/api/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: avatarPrompt,
          name: name || "AI Companion"
        })
      });

      const data = await response.json();
      if (response.ok && data.imageUrl) {
        setAvatarUrl(data.imageUrl);
        if (data.warning) {
          setAvatarError(data.warning);
        }
      } else {
        throw new Error(data.error || "Failed to generate avatar image");
      }
    } catch (err: any) {
      console.error("Avatar generator endpoint failed:", err);
      setAvatarError("Avatar service unavailable. Using default placeholder instead.");
      // Soft fallback so user is never stuck
      const fallbackUrl = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name || "avatar")}`;
      setAvatarUrl(fallbackUrl);
    } finally {
      setIsGeneratingAvatar(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Form validation
    if (!name.trim()) {
      setFormError("Name is required");
      return;
    }
    if (!tagline.trim()) {
      setFormError("A short tagline is required");
      return;
    }
    if (!greeting.trim()) {
      setFormError("An initial greeting is required");
      return;
    }
    if (!description.trim()) {
      setFormError("A detailed background personality description is required");
      return;
    }

    try {
      setIsSaving(true);
      // Fallback avatar if empty
      const finalAvatar = avatarUrl.trim() || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(name)}`;

      const newCharacter: Omit<Character, 'creator' | 'chatCount'> = {
        id: `user_${Date.now()}`,
        name: name.trim(),
        tagline: tagline.trim(),
        greeting: greeting.trim(),
        description: description.trim(),
        category,
        voiceName,
        avatarUrl: finalAvatar
      };

      const response = await fetch("/api/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCharacter)
      });

      const data = await response.json();
      if (response.ok && data.success) {
        onCharacterCreated(data.character);
      } else {
        throw new Error(data.error || "Failed to save character to server");
      }
    } catch (err: any) {
      console.error("Failed to submit character:", err);
      setFormError(err.message || "Failed to connect to the server.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 md:p-8 flex flex-col min-h-0 custom-scrollbar">
      <div className="max-w-3xl w-full mx-auto space-y-8 flex-1 pb-12">
        {/* Navigation & Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700/80 text-slate-400 hover:text-slate-200 transition-colors shadow-sm"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Create a Character
            </h1>
            <p className="text-slate-500 text-xs md:text-sm mt-0.5">
              Design a custom persona. Provide its background, greeting, voice, and generate an avatar.
            </p>
          </div>
        </div>

        {formError && (
          <div className="bg-red-950/45 border border-red-900/30 rounded-xl p-4 text-red-400 text-sm flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Unable to save character</p>
              <p className="text-xs text-red-400/80 mt-1">{formError}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Identity Block */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 md:p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-900 text-sm font-bold text-slate-400 uppercase tracking-wider">
              <Sliders className="h-4 w-4 text-indigo-400" />
              <span>Core Identity</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Name */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Character Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Marie Curie, Elon Musk, Cat Therapist"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-3 px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
                />
              </div>

              {/* Tagline */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Short Tagline <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. A Nobel physicist with a passion for radio-elements"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-3 px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Category */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-3 px-4 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
                >
                  {CHARACTER_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Voice Name */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Pre-assigned TTS Voice
                </label>
                <select
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-3 px-4 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
                >
                  {AVAILABLE_VOICES.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} ({voice.description})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Avatar Generator Block */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 md:p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-900 text-sm font-bold text-slate-400 uppercase tracking-wider">
              <ImageIcon className="h-4 w-4 text-indigo-400" />
              <span>AI Avatar Designer</span>
            </div>

            <div className="flex flex-col md:flex-row gap-6 items-center">
              {/* Image Preview */}
              <div className="relative shrink-0">
                <div className="w-24 h-24 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden shadow-md">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar preview"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-slate-700" />
                  )}
                </div>
                {isGeneratingAvatar && (
                  <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center rounded-2xl">
                    <RefreshCw className="h-5 w-5 text-indigo-400 animate-spin" />
                  </div>
                )}
              </div>

              {/* Designer controls */}
              <div className="flex-1 space-y-3.5 w-full">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    Generate avatar using Gemini description prompt
                    <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded-md font-semibold font-mono">Gemini 3.1 Flash-Lite</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Cyberpunk girl, neon lights, digital art, closeup portrait"
                      value={avatarPrompt}
                      onChange={(e) => setAvatarPrompt(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
                      disabled={isGeneratingAvatar}
                    />
                    <button
                      type="button"
                      onClick={handleGenerateAvatar}
                      disabled={!avatarPrompt.trim() || isGeneratingAvatar}
                      className="bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-200 font-semibold text-xs px-4.5 py-2.5 rounded-lg transition-all shrink-0 disabled:text-slate-600 disabled:border-slate-900 flex items-center gap-1.5"
                    >
                      {isGeneratingAvatar ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-indigo-400" />}
                      Generate
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                    Or input direct image URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/... or leave empty for custom automatic emojis"
                    value={avatarUrl.startsWith("data:") ? "" : avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>

                {avatarError && (
                  <p className="text-[11px] text-slate-500 italic mt-1 font-medium">
                    * {avatarError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Personality Block */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 md:p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-900 text-sm font-bold text-slate-400 uppercase tracking-wider">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <span>Dialogue & Personality Design</span>
            </div>

            {/* Greeting */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  First Greeting Message <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] text-slate-500 font-medium">What the character says first</span>
              </div>
              <textarea
                required
                rows={3}
                placeholder="e.g. *scuffs boots* Hey... I'm Pixel. Did you come here to code, or did you just stumble onto my network node? Let me know."
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-3 px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all font-sans"
              />
            </div>

            {/* Description Prompt */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Detailed Personality Background (System Prompt) <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] text-slate-500 font-medium">Guides AI behavior and knowledge</span>
              </div>
              <textarea
                required
                rows={7}
                placeholder="e.g. You are Marie Curie, the legendary physicist and chemist. Speak with quiet modesty, immense intelligence, and a deep dedication to science. You frequently discuss radium, polonium, and laboratory conditions. Your tone is respectful, encouraging, and intellectual. You do not understand modern social media slang..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-3.5 px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all font-mono leading-relaxed"
              />
              <div className="bg-slate-900/35 border border-slate-900/10 rounded-lg p-3 text-[11px] text-slate-500 leading-relaxed font-sans mt-2">
                <span className="font-semibold text-slate-400 block mb-1">Pro-tips for Character.AI roleplay style:</span>
                • Outline the character's voice style, emotional state, quirks, catchphrases, and bounds. <br/>
                • Instruct the character to use asterisk actions (e.g., <span className="text-indigo-400 italic font-mono">*chuckles*</span>) to detail gestures and actions alongside dialogues. This makes conversations incredibly immersive.
              </div>
            </div>
          </div>

          {/* Action Footer Buttons */}
          <div className="flex items-center justify-end gap-3.5 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border border-slate-800 hover:border-slate-700 hover:bg-slate-950/40 text-slate-400 hover:text-slate-200 font-semibold text-sm rounded-xl transition-all"
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-7 py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/15 flex items-center gap-2"
            >
              {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Publish Character
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
