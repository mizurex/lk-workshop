"use client";

/**
 * Personalized creative feed — demo page.
 *
 * Pick a persona (dummy user) → type a campaign prompt → Generate.
 * The page calls POST /api/agents/generate-feed, which runs:
 *   Agent 1 (Curator)  — OpenAI picks products for this persona + prompt
 *   Agent 2 (Stylist)  — attaches a gender-matched "model wearing it" photo
 * and renders the resulting feed.
 *
 * The whole point: switch from a male user to a female user and the SAME
 * engine produces a different feed (male models vs female models).
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

type Persona = {
  user_id: string;
  name: string;
  gender: "male" | "female";
  label: string;
};

const USERS: Persona[] = [
  { user_id: "u_genz_male", name: "Aarav", gender: "male", label: "Gen-Z · Male" },
  { user_id: "u_genz_female", name: "Anaya", gender: "female", label: "Gen-Z · Female" },
  { user_id: "u_millennial_male", name: "Rohan", gender: "male", label: "Millennial · Male" },
  { user_id: "u_millennial_female", name: "Priya", gender: "female", label: "Millennial · Female" },
];

type FeedItem = {
  sku: string;
  name: string;
  product_image: string;
  composite_image: string;
  gender: string;
  price?: number;
  frame_shape?: string;
  reason: string;
  score: number;
};

type Feed = {
  persona_key: string;
  gender: string;
  campaign: string | null;
  item_count: number;
  items: FeedItem[];
  generated_at: string;
};

export default function FeedDemo() {
  const [user, setUser] = useState<Persona>(USERS[0]);
  const [campaign, setCampaign] = useState("");
  const [characterPrompt, setCharacterPrompt] = useState("");
  const [num, setNum] = useState(14);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feed, setFeed] = useState<Feed | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    setFeed(null);
    try {
      const res = await fetch("/api/agents/generate-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          persona_key: user.user_id.replace(/^u_/, ""),
          campaign,
          character_prompt: characterPrompt,
          num,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setFeed(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 font-sans text-foreground">
      <h1 className="text-3xl font-semibold tracking-tight">Personalized Creative Feed</h1>
      <p className="mt-1.5 mb-8 text-sm text-muted-foreground">
        Pick a persona and generate a feed of model-worn product shots matched to that persona.
      </p>

      {/* Persona switcher */}
      <div className="mb-5 flex flex-wrap gap-2.5">
        {USERS.map((u) => {
          const active = u.user_id === user.user_id;
          return (
            <Button
              key={u.user_id}
              variant={active ? "default" : "outline"}
              onClick={() => setUser(u)}
              className="h-auto flex-col items-start gap-0.5 px-4 py-2.5"
            >
              <span className="text-sm font-semibold leading-tight">{u.name}</span>
              <span className="text-[11px] font-normal opacity-70">{u.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Character / look prompt */}
      <textarea
        value={characterPrompt}
        onChange={(e) => setCharacterPrompt(e.target.value)}
        placeholder="Describe the model & look (optional). e.g. 'Indian woman early 30s, premium eyeglasses, tailored neutral blazer, luxury hotel lounge, soft editorial lighting…'. Leave blank to reuse existing model photos."
        rows={5}
        className="mb-3 w-full resize-y rounded-lg border border-border bg-background px-3.5 py-3 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />

      <div className="mb-8 flex flex-wrap items-center gap-2.5">
        <Input
          value={campaign}
          onChange={(e) => setCampaign(e.target.value)}
          placeholder='Campaign theme — e.g. "festive", or leave blank'
          onKeyDown={(e) => e.key === "Enter" && generate()}
          className="min-w-[260px] flex-1"
        />
        <select
          value={num}
          onChange={(e) => setNum(Number(e.target.value))}
          className="h-9 rounded-lg border border-border bg-background px-3 text-sm shadow-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {[2, 6, 10, 14, 15].map((n) => (
            <option key={n} value={n}>{n} products</option>
          ))}
        </select>
        <Button onClick={generate} disabled={loading}>
          {loading ? "Generating…" : "Generate feed"}
        </Button>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading && (
        <p className="text-sm text-muted-foreground">
          Curating products for <b className="font-medium text-foreground">{user.name}</b>
          {campaign ? <> around “{campaign}”</> : null}, then attaching {user.gender} model shots…
        </p>
      )}

      {feed && (
        <>
          <div className="mb-4 text-sm text-muted-foreground">
            Showing <b className="font-medium text-foreground">{feed.item_count}</b> items for{" "}
            <b className="font-medium text-foreground">{user.name}</b> ({feed.gender} models)
            {feed.campaign ? <> · theme: <b className="font-medium text-foreground">{feed.campaign}</b></> : <> · no theme</>}
          </div>
          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
            {feed.items.map((it, i) => (
              <Card key={`${it.sku}-${i}`} className="overflow-hidden p-0 gap-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={it.composite_image}
                  alt={it.name}
                  className="block w-full bg-muted object-cover"
                  style={{ aspectRatio: "3/4" }}
                />
                <CardContent className="p-3">
                  <div className="mb-1 text-sm font-medium">{it.name || `Eyewear ${it.sku}`}</div>
                  {it.price ? <div className="mb-1.5 text-sm">₹{it.price}</div> : null}
                  <div className="text-xs leading-relaxed text-muted-foreground">
                    <span className="font-medium text-primary">Why: </span>
                    {it.reason}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
