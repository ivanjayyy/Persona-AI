import React, { useState } from "react";
import { Search, MessageSquare, Compass, Sparkles, AlertCircle, ArrowRight } from "lucide-react";
import { Character, CHARACTER_CATEGORIES } from "../types";

interface ExploreSectionProps {
  characters: Character[];
  onSelectCharacter: (charId: string) => void;
  onNavigateToCreate: () => void;
}

export default function ExploreSection({
  characters,
  onSelectCharacter,
  onNavigateToCreate
}: ExploreSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Filtering characters based on search query and category
  const filteredCharacters = characters.filter((char) => {
    const matchesSearch =
      char.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      char.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      char.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || char.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Group characters by featured status or just display them all
  const systemCharacters = filteredCharacters.filter(c => c.creator === 'System');
  const userCharacters = filteredCharacters.filter(c => c.creator === 'User');

  // Format chat numbers to readable strings (e.g., 14.2k)
  const formatChatCount = (num?: number) => {
    if (!num) return "0";
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "k";
    }
    return num.toString();
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 flex flex-col min-h-0 custom-scrollbar">
      {/* Banner/Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-indigo-950/40 via-slate-900 to-slate-900 px-6 py-10 md:px-12 md:py-14 border-b border-slate-800/50">
        {/* Glow Effects */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 left-10 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" />
            Empowered by Gemini 3.6 Flash
          </div>
          <h1 className="text-3.5xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            What will they say to you?
          </h1>
          <p className="text-slate-400 text-base md:text-lg max-w-2xl leading-relaxed">
            Chat with historical figures, anime favorites, philosophers, or design your own bespoke companion with complete personality prompts and voice responses.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl w-full mx-auto p-6 md:p-8 space-y-8 flex-1">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          {/* Search bar */}
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search characters, taglines, or details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all shadow-inner"
            />
          </div>

          {/* Create Button Quick Link */}
          <button
            onClick={onNavigateToCreate}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium text-sm px-5 py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/15 group shrink-0"
          >
            Create Your Character
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Category Pill Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 pr-4 scrollbar-none border-b border-slate-800/40">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              selectedCategory === "All"
                ? "bg-slate-100 text-slate-950 shadow-sm"
                : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
            }`}
          >
            All Personas
          </button>
          {CHARACTER_CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === category
                  ? "bg-slate-100 text-slate-950 shadow-sm"
                  : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Characters Grid */}
        {filteredCharacters.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-slate-950/40 rounded-2xl border border-slate-800 border-dashed">
            <AlertCircle className="h-10 w-10 text-slate-600 mb-3" />
            <h3 className="font-semibold text-slate-200 text-base">No characters found</h3>
            <p className="text-slate-500 text-sm mt-1 max-w-sm">
              We couldn't find any characters matching your query or selected filters. Try creating your own!
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* User Created Personas (If any exist) */}
            {userCharacters.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-200">Custom Communities</h2>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400">Created by you</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {userCharacters.map((char) => (
                    <CharacterCard
                      key={char.id}
                      character={char}
                      onSelect={onSelectCharacter}
                      formatChatCount={formatChatCount}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Featured System Personas */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-200">
                {userCharacters.length > 0 ? "Featured Creators" : "Featured Characters"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {systemCharacters.map((char) => (
                  <CharacterCard
                    key={char.id}
                    character={char}
                    onSelect={onSelectCharacter}
                    formatChatCount={formatChatCount}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface CharacterCardProps {
  key?: string;
  character: Character;
  onSelect: (charId: string) => void;
  formatChatCount: (num?: number) => string;
}

// Sub-component for individual character card
function CharacterCard({
  character,
  onSelect,
  formatChatCount
}: CharacterCardProps) {
  return (
    <div
      onClick={() => onSelect(character.id)}
      className="group bg-slate-950 hover:bg-slate-950/80 border border-slate-800 hover:border-slate-700/80 rounded-xl p-4.5 cursor-pointer flex flex-col justify-between transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/[0.02] h-[210px] relative overflow-hidden"
    >
      <div className="space-y-3.5">
        <div className="flex gap-3.5">
          {/* Avatar */}
          <div className="relative shrink-0">
            <img
              src={character.avatarUrl}
              alt={character.name}
              className="w-12 h-12 rounded-xl object-cover border border-slate-800 shadow-md group-hover:scale-105 transition-transform"
              referrerPolicy="no-referrer"
            />
            {character.creator === "User" && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-purple-500 rounded-full border border-slate-950" />
            )}
          </div>

          {/* Meta Info */}
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-200 text-sm group-hover:text-indigo-400 transition-colors truncate">
              {character.name}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
              @{character.creator === "System" ? "system" : "you"}
            </p>
          </div>
        </div>

        {/* Description / Intro */}
        <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
          {character.tagline}
        </p>
      </div>

      {/* Footer statistics and category */}
      <div className="flex items-center justify-between border-t border-slate-900 pt-3.5 mt-2.5 text-slate-500 text-xs font-semibold">
        <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded-md text-[10px] text-slate-400 uppercase tracking-wide">
          {character.category}
        </span>
        <div className="flex items-center gap-1.5 text-slate-500 font-medium">
          <MessageSquare className="h-3.5 w-3.5" />
          <span>{formatChatCount(character.chatCount)} chats</span>
        </div>
      </div>
    </div>
  );
}
