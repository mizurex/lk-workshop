"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function SearchBar({
  personaId,
  topBrands,
  topCategories,
}: {
  personaId: number;
  topBrands?: string[];
  topCategories?: string[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  // Build a personalized placeholder from the persona's preferences
  const placeholder = topBrands && topBrands.length > 0
    ? `Search ${topBrands.slice(0, 2).join(", ")}...`
    : topCategories && topCategories.length > 0
    ? `Search ${topCategories[0].toLowerCase()}...`
    : "Search eyewear...";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(
        `/search?q=${encodeURIComponent(query.trim())}&persona=${personaId}`
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="px-3 pb-2">
      <div className="flex items-center rounded-xl border border-gray-200 px-3.5 py-2.5">
        <Search className="h-5 w-5 text-gray-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none px-2 text-sm font-sans placeholder:text-gray-400"
        />
        <svg
          className="h-5 w-5 text-gray-500 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 3H4a1 1 0 0 0-1 1v3" />
          <path d="M17 3h3a1 1 0 0 1 1 1v3" />
          <path d="M7 21H4a1 1 0 0 1-1-1v-3" />
          <path d="M17 21h3a1 1 0 0 0 1-1v-3" />
          <line x1="9" y1="9" x2="9" y2="9.01" />
          <line x1="15" y1="9" x2="15" y2="9.01" />
          <line x1="9" y1="15" x2="9" y2="15.01" />
          <line x1="12" y1="12" x2="12" y2="12.01" />
          <line x1="15" y1="15" x2="15" y2="15.01" />
        </svg>
      </div>
    </form>
  );
}
