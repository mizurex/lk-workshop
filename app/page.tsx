"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Heart,
  CircleUser,
  Smile,
  ShoppingBag,
  ChevronDown,
  Check,
  Play,
  ShieldCheck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchBar } from "@/components/search-bar";

/* ── Types ── */
type SectionItem = {
  image?: string;
  label?: string;
  subtitle?: string;
  background?: string;
  cta?: string;
  duration?: string;
  views?: string;
  tab?: string; // which tab this item belongs to in explore_grid
};

type Section = {
  type: "hero_carousel" | "brand_grid" | "story_card" | "image_banner" | "trust_badges" | "categories" | "explore_grid" | "deals_grid" | "showcase_carousel";
  title?: string;
  subtitle?: string;
  accent?: string;
  accentText?: string;
  borderAccent?: string;
  tabs?: string[];       // tab labels for explore_grid e.g. ["Sunglasses", "Spectacles"]
  items: SectionItem[];
};

type Persona = {
  personaId: number;
  name: string;
  label: string;
  initial: string;
  bgColor: string;
  textColor: string;
  description: string;
  ageGroup: string;
  gender: string;
  userType: string;
  theme?: { bgTint?: string; accent?: string; accentText?: string; border?: string };
  preferences: {
    topCategories: string[];
    topBrands: string[];
    priceRange: { min: number; max: number };
    preferredFit: string;
    hasGold: boolean;
  };
  sections?: Section[];
};

/* ── Image constants ── */
const IMG = {
  hustlr: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//l/i/dark-night-full-rim-wayfarer_207671_1.jpg",
  vc: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//v/i/vincent-chase-vc-e11797-c3-eyeglasses_g_5965_1.jpg",
  la: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//l/i/Matte-Black-Full-Rim-Rectangle-Lenskart-Air-Flex-LA-E13776-C1-Eyeglasses_lenskart-air-la-e13776-c1-eyeglasses_g_5347_107_02_2022.jpg",
  jj: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//j/o/john-jacobs-jj-e13343-c2-eyeglasses_g_5786.jpg",
  sun: "https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//v/i/matte-black-grey-full-rim-wayfarer-vincent-chase-style-cast-pc-vc-s11742-c1-polarized-sunglasses__dsc6892_cp.jpg",
  t1: "https://static5.lenskart.com/media/uploads/Trending-Thumbnail_(1)14102025.png",
  t2: "https://static5.lenskart.com/media/uploads/Trending-BOLD-Thumbnail-bitz-15sept.png",
  t3: "https://static5.lenskart.com/media/uploads/Trending-Thumbnail.rrchpng.png",
  banner: "https://static5.lenskart.com/media/uploads/3x1_19042026_rat_(1).png",
  deals: "https://static5.lenskart.com/media/uploads/Frame_1991635353.exclusivepng.png",
  gm: [
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/208272/6a3254cebad5d8198dde671e.png",
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/207481/6a32539ac0c39cf718eb4bd4.png",
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/237671/6a32538fa92d912528e872ac.png",
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/231942/6a325399bad5d8198dde671a.png",
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/208956/6a3253caa92d912528e872ad.png",
  ],
  gf: [
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/239733/6a26b071dd867475876ae004.png",
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/239744/6a266a33057982be9cf51246.png",
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/239935/6a2668da046848ca631c2429.png",
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/232192/6a266878759984d70a3f4623.png",
    "https://genai-photoshoot-images.s3.ap-south-1.amazonaws.com/vto/composite/67988ad97bf3803f0b4e73a6/232196/6a266879057982be9cf5123f.png",
  ],
};

/* ── Build GenZ sections from persona colors ── */
// `agentModels` (optional) are 5 composites produced live by the agent. When
// present they replace the hardcoded gm/gf arrays; otherwise we fall back to
// the baked-in images so the page NEVER breaks if the agent is slow/unavailable.
function buildGenZSections(p: Persona, agentModels?: string[], premium = false): Section[] {
  // Copy switches by price tier — premium feeds drop the budget/discount language.
  const copy = premium
    ? {
        heroTitle: "THE LUXURY EDIT",
        heroLabels: ["Premium frames", "New designer drops", "Style guide"],
        exploreTitle: "PREMIUM STYLES",
        exploreSubtitle: "HANDPICKED FOR YOU",
        dropsTitle: "JUST LANDED",
        dealsTitle: "EXCLUSIVE PICKS",
      }
    : {
        heroTitle: "TRENDING NOW",
        heroLabels: ["Top frames under 2K", "Hustlr new drops", "Styling tips"],
        exploreTitle: "EXPLORE STYLES",
        exploreSubtitle: "UP TO 50% OFF",
        dropsTitle: "NEW DROPS",
        dealsTitle: "DEALS",
      };
  // Gender-driven section theme. This mirrors the "section bg color" column
  // from the server-driven UI — kept on the frontend for now. Female personas
  // get soft-pink section backgrounds; male personas keep the dark theme.
  const isFemale = p.gender === "female";
  const acc = isFemale
    ? "linear-gradient(135deg, #fdf2f8 0%, #fbcfe8 100%)"
    : p.theme?.accent || "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)";
  const accTxt = isFemale ? "#9d174d" : p.theme?.accentText || "#ffffff";
  const brd = isFemale ? "#f9a8d4" : p.theme?.border || "#334155";
  const fallback = p.gender === "female" ? IMG.gf : IMG.gm;
  const pool = agentModels && agentModels.length >= 1 ? agentModels : fallback;
  // Cyclic accessor so every slot is filled even if the pool is small.
  const m = (i: number) => pool[i % pool.length];
  const labels = ["AVIATOR", "WAYFARER", "ROUND", "CLASSIC", "SQUARE", "RECTANGLE", "OVAL", "GEOMETRIC"];

  // Give each section its OWN slice of the pool so images don't repeat across
  // sections: hero=0-2, explore=3-8, new drops=9-13.
  const hero = [m(0), m(1), m(2)];
  const explore = [m(3), m(4), m(5), m(6), m(7), m(8)];
  const drops = [m(9), m(10), m(11), m(12), m(13)];

  return [
    { type: "hero_carousel", title: copy.heroTitle, accent: acc, accentText: accTxt, borderAccent: brd, items: [
      { image: hero[0], label: copy.heroLabels[0], views: "1.2M views", duration: "0:32" },
      { image: hero[1], label: copy.heroLabels[1], views: "890K views", duration: "0:45" },
      { image: hero[2], label: copy.heroLabels[2], views: "2.1M views", duration: "1:02" },
    ]},
    { type: "explore_grid", title: copy.exploreTitle, subtitle: copy.exploreSubtitle, accent: acc, accentText: accTxt, borderAccent: brd, tabs: ["Sunglasses", "Spectacles"], items: [
      { tab: "Sunglasses", image: explore[0], label: labels[0] },
      { tab: "Sunglasses", image: explore[1], label: labels[1] },
      { tab: "Sunglasses", image: explore[2], label: labels[2] },
      { tab: "Spectacles", image: explore[3], label: labels[3] },
      { tab: "Spectacles", image: explore[4], label: labels[4] },
      { tab: "Spectacles", image: explore[5], label: labels[5] },
    ]},
    { type: "showcase_carousel", title: copy.dropsTitle, accentText: accTxt, items: drops.map((img, i) => ({ image: img, label: labels[i] })) },
    { type: "image_banner", items: [{ image: IMG.banner }] },
  ];
}

function buildDefaultSections(): Section[] {
  return [
    { type: "image_banner", items: [{ image: IMG.banner }, { image: IMG.t1 }] },
    { type: "brand_grid", title: "BRANDS", accent: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)", accentText: "#1e293b", borderAccent: "#cbd5e1", items: [
      { image: IMG.la, label: "LENSKART AIR" },
      { image: IMG.vc, label: "VINCENT CHASE" },
      { image: IMG.jj, label: "JOHN JACOBS" },
      { image: IMG.hustlr, label: "HUSTLR" },
    ]},
    { type: "deals_grid", title: "DEALS", accent: "#1e293b", accentText: "#ffffff", items: [
      { image: IMG.deals }, { image: IMG.deals }, { image: IMG.deals }, { image: IMG.deals },
    ]},
    { type: "categories", title: "Eyeglasses", items: [
      { image: IMG.la, label: "Men" },
      { image: IMG.vc, label: "Women" },
      { image: IMG.jj, label: "Kids" },
      { image: IMG.sun, label: "Sunglasses" },
    ]},
  ];
}

/* ── Lenskart Logo ── */
function LenskartLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 49 20" fill="#000042">
      <path d="M24.0806 3.30127L24.1346 3.35465L24.1905 3.30257C25.5871 2.00053 26.8673 1.13858 28.4699 0.421154L28.8073 0.270118L19.2836 0.313085L19.6908 0.462819C21.4769 1.1184 22.6255 1.86121 24.0806 3.30127Z" />
      <path d="M0.666408 5.23094C0.103283 5.38718 0 5.7192 0 6.31684V9.95148C0 10.3864 0.298667 10.6904 0.726931 10.6904H1.65056V10.029C1.65056 7.9867 2.18277 6.08377 3.14916 4.66976L3.27086 4.49138L0.666408 5.23094Z" />
      <path d="M47.4714 5.23158L45.0537 4.50505L45.184 4.68994C46.276 6.23871 46.6023 7.70546 46.3484 9.92283L46.2596 10.6904H47.4089C47.8371 10.6904 48.1358 10.3864 48.1358 9.95148V6.31683C48.1358 5.72375 48.0365 5.41061 47.4714 5.23158Z" />
      <path d="M43.454 3.47516C42.0265 1.92638 40.1628 0.968729 38.2063 0.777981L37.6879 0.727201L38.1675 0.927715C40.6404 1.96023 42.3021 5.33642 42.3021 9.32913C42.3021 12.5484 41.2108 14.8739 39.0589 16.2404L38.7392 16.4435L39.1142 16.3836C40.8713 16.1017 42.51 15.2098 43.729 13.8713C44.9882 12.4885 45.6815 10.7379 45.6815 8.94047C45.6815 6.97439 44.8901 5.0337 43.454 3.47516Z" />
      <path d="M40.9443 5.67103C40.3983 3.96536 39.3812 2.52661 38.0024 1.51167C36.659 0.522769 35.0696 0 33.4066 0C30.5541 0 27.1635 1.55789 24.7683 3.96862L24.715 4.022L24.767 4.07668C25.9675 5.34422 26.8793 6.99 27.6365 9.2562L27.7464 9.58561L27.7898 9.24122C28.174 6.17948 30.9607 3.01292 34.9585 3.01292C37.1991 3.01292 39.495 4.0845 40.8075 5.74264L41.0765 6.08313L40.9443 5.67103Z" />
      <path d="M22.2763 15.269C21.5296 14.2501 20.8711 12.8237 20.4224 11.2509L20.3027 10.8303L20.2678 11.2659C20.0297 14.2592 17.2312 17.3913 12.961 17.4518L12.3249 17.461L12.9439 17.6061C13.7314 17.7904 14.5083 17.8802 15.3188 17.8802C17.8555 17.8802 20.1915 17.0371 22.2618 15.3751L22.3197 15.3282L22.2763 15.269Z" />
      <path d="M44.2643 14.4299C42.6729 16.3654 39.3744 17.6661 36.0575 17.6661C33.8998 17.6661 32.1525 17.1004 30.7164 15.937C29.2961 14.7866 28.1771 13.0484 27.2942 10.624L26.666 8.91378C24.6102 3.34431 19.7585 0.0195504 13.6884 0.0195504C10.4314 0.0195504 7.62565 0.981758 5.5738 2.80201C3.52063 4.62356 2.43517 7.11567 2.43517 10.0094C2.43517 12.7945 3.50484 15.3354 5.44749 17.1648C7.38882 18.9929 10.0854 19.9993 13.0411 19.9993C15.7975 19.9993 18.2849 19.2129 20.0433 17.7852L20.5315 17.3894L19.9598 17.6544C18.4257 18.3653 16.9014 18.6967 15.162 18.6967C12.4076 18.6967 10.063 17.8634 8.38218 16.2866C6.70268 14.7105 5.81457 12.5133 5.81457 9.93198C5.81457 7.52906 6.63886 5.3501 8.13483 3.79612C9.64592 2.22651 11.7859 1.36195 14.1608 1.36195C16.4784 1.36195 18.3467 1.89904 19.8736 3.00383C21.561 4.22514 22.9057 6.17624 23.9852 8.96912L24.9279 11.3987C27.1475 17.1062 30.6874 20 35.4497 20C37.4305 20 39.3047 19.5091 40.8711 18.5801C42.5039 17.6114 43.7242 16.2039 44.3998 14.5093L44.5866 14.0399L44.2643 14.4299Z" />
      <path d="M30.5284 19.3821C27.7654 18.304 25.7017 15.6922 23.8374 10.9143L22.9927 8.71843C21.2737 4.22119 18.5133 2.21539 14.0419 2.21539C11.9841 2.21539 10.1316 2.94909 8.6843 4.33642H8.68562C9.83226 3.40806 11.4947 3.01289 13.1775 3.01289C14.8793 3.01289 16.3707 3.53566 17.6094 4.56623C18.9074 5.64627 19.9415 7.2966 20.6836 9.47036L21.4296 11.6474C22.9341 16.0365 26.1504 18.8366 30.4863 19.5319L31.2086 19.6478L30.5284 19.3821Z" />
    </svg>
  );
}

/* ── Smart image: uses unoptimized for S3/external, optimized for lenskart CDN ── */
function SmartImg({ src, alt, fill, className, sizes }: { src: string; alt: string; fill?: boolean; className?: string; sizes?: string }) {
  const needsUnopt = src.includes("s3.ap-south-1.amazonaws.com") || src.includes("genai-photoshoot");
  return <Image src={src} alt={alt} fill={fill} className={className} sizes={sizes} unoptimized={needsUnopt} />;
}

/* ── Section Renderers ── */

function SectionRenderer({ section, personaId }: { section: Section; personaId: number }) {
  const acc = section.accent || "";
  const accTxt = section.accentText || "#111";
  const accSub = accTxt + "99";
  const brd = section.borderAccent || "#e5e7eb";

  switch (section.type) {

    /* ── Trust badges ── */
    case "trust_badges":
      return (
        <div className="flex gap-2 px-3 pb-2 overflow-x-auto scrollbar-hide font-sans">
          {section.items.map((item, i) => (
            <div key={i} className="shrink-0 flex items-center gap-1.5 bg-gray-50 border border-gray-300 rounded-md px-2.5 py-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-gray-700" strokeWidth={2} />
              <span className="text-[10px] text-gray-700 font-medium whitespace-nowrap font-sans">{item.label}</span>
            </div>
          ))}
        </div>
      );

    /* ── Hero carousel ── */
    case "hero_carousel":
      return (
        <div className="mx-3 mb-3 rounded-2xl overflow-hidden font-sans" style={acc ? { background: acc } : { background: "#f9fafb" }}>
          {(section.title || section.subtitle) && (
            <div className="px-4 pt-3 pb-2 text-center">
              {section.title && <h2 className="text-[15px] font-medium tracking-wide" style={{ color: accTxt }}>{section.title}</h2>}
              {section.subtitle && <p className="text-[10px] font-normal mt-0.5" style={{ color: accSub }}>{section.subtitle}</p>}
            </div>
          )}
          <div className="flex snap-x snap-mandatory overflow-x-auto scrollbar-hide pb-3 px-3">
            {section.items.map((item, i) => (
              <div key={`${personaId}-hero-${i}`} className="snap-center shrink-0 w-full">
                <div className="w-full rounded-xl overflow-hidden relative" style={{ border: `1px solid ${brd}` }}>
                  <div className="relative w-full aspect-[4/5]">
                    {item.image ? (
                      <SmartImg src={item.image} alt={item.label || ""} fill className="object-cover" sizes="380px" />
                    ) : (
                      <div className="w-full h-full" style={{ background: item.background || "#f5f5f5" }} />
                    )}
                    {item.duration && (
                      <>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-black/25 backdrop-blur-sm flex items-center justify-center border border-white/20">
                            <Play className="w-5 h-5 text-white ml-0.5" fill="currentColor" />
                          </div>
                        </div>
                        <span className="absolute top-2.5 right-2.5 bg-black/50 text-white text-[9px] font-medium px-2 py-0.5 rounded backdrop-blur-sm font-sans">{item.duration}</span>
                      </>
                    )}
                    {(item.label || item.views) && (
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent">
                        {item.label && <p className="text-[13px] text-white font-medium leading-snug font-sans">{item.label}</p>}
                        {item.views && <p className="text-[10px] text-white/60 mt-0.5 font-sans">{item.views}</p>}
                      </div>
                    )}
                    <div className="absolute top-2.5 left-0 right-0 flex justify-center gap-1.5">
                      {section.items.map((_, d) => (
                        <div key={d} className={`h-[2.5px] rounded-full ${d === i ? "w-4 bg-white" : "w-1.5 bg-white/40"}`} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    /* ── Brand grid ── */
    case "brand_grid":
      return (
        <div className="mx-3 mb-3 rounded-2xl overflow-hidden font-sans" style={acc ? { background: acc } : { background: "#f9fafb" }}>
          {(section.title || section.subtitle) && (
            <div className="px-4 pt-3 pb-1.5 text-center">
              {section.title && <h2 className="text-[15px] font-medium tracking-wide" style={{ color: accTxt }}>{section.title}</h2>}
              {section.subtitle && <p className="text-[10px] font-normal mt-0.5" style={{ color: accSub }}>{section.subtitle}</p>}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 px-3 pt-1.5 pb-3">
            {section.items.map((item, i) => (
              <div key={i} className="rounded-lg overflow-hidden relative cursor-pointer" style={{ border: `1px solid ${brd}` }}>
                <div className="relative aspect-square">
                  {item.image ? (
                    <SmartImg src={item.image} alt={item.label || ""} fill className="object-cover" sizes="180px" />
                  ) : (
                    <div className="w-full h-full bg-gray-100" />
                  )}
                  {item.label && (
                    <div className="absolute bottom-0 left-0 right-0 px-2.5 py-1.5 bg-gradient-to-t from-black/60 to-transparent">
                      <p className="text-[11px] text-white font-medium tracking-wide font-sans">{item.label}</p>
                      {item.subtitle && <p className="text-[9px] text-white/70 font-sans">{item.subtitle}</p>}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    /* ── Story card ── */
    case "story_card":
      return (
        <>
          {section.title && (
            <div className="px-4 pt-3 pb-1.5">
              <h2 className="text-[15px] font-medium text-gray-900 font-sans">{section.title}</h2>
            </div>
          )}
          <div className="px-3 pb-3">
            {section.items.map((item, i) => (
              <div key={i} className="rounded-xl overflow-hidden relative border border-gray-200 mb-2.5 last:mb-0">
                <div className="relative w-full aspect-[16/9]">
                  {item.image ? (
                    <SmartImg src={item.image} alt={item.label || ""} fill className="object-cover" sizes="380px" />
                  ) : (
                    <div className="w-full h-full" style={{ background: item.background || "#f5f5f5" }} />
                  )}
                  {item.label && (
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent">
                      <p className="text-[14px] text-white font-medium font-sans">{item.label}</p>
                      {item.subtitle && <p className="text-[10px] text-white/70 mt-0.5 font-sans">{item.subtitle}</p>}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      );

    /* ── Image banner ── */
    case "image_banner":
      return (
        <div className="flex snap-x snap-mandatory overflow-x-auto scrollbar-hide pb-3">
          {section.items.map((item, i) => (
            <div key={`${personaId}-ib-${i}`} className="snap-center shrink-0 w-full px-3">
              <div className="w-full rounded-xl overflow-hidden relative border border-gray-200">
                <div className="relative w-full" style={{ aspectRatio: "3/1" }}>
                  {item.image && <SmartImg src={item.image} alt={item.label || ""} fill className="object-cover" sizes="380px" />}
                </div>
                {section.items.length > 1 && (
                  <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
                    {section.items.map((_, d) => (
                      <div key={d} className={`h-[2.5px] rounded-full ${d === i ? "w-4 bg-white" : "w-1.5 bg-white/40"}`} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      );

    /* ── Categories ── */
    case "categories":
      return (
        <>
          {section.title && (
            <div className="px-4 pt-2 pb-1">
              <h2 className="text-[15px] font-medium text-gray-900 font-sans">{section.title}</h2>
            </div>
          )}
          <div className="flex gap-2 px-3 pt-1 pb-3 overflow-x-auto scrollbar-hide">
            {section.items.map((item, i) => (
              <div key={i} className="shrink-0 flex flex-col items-center gap-1 cursor-pointer">
                <div className="w-[68px] h-[68px] rounded-lg overflow-hidden border border-gray-200">
                  {item.image ? (
                    <div className="relative w-full h-full">
                      <SmartImg src={item.image} alt={item.label || ""} fill className="object-cover" sizes="68px" />
                    </div>
                  ) : (
                    <div className="w-full h-full bg-gray-50" />
                  )}
                </div>
                <span className="text-[10px] text-gray-700 font-medium font-sans">{item.label}</span>
              </div>
            ))}
          </div>
        </>
      );

    /* ── Explore grid with tabs ── */
    case "explore_grid":
      return <ExploreGrid section={section} />;

    /* ── Deals grid — 2x2 tight grid like STEALS ── */
    case "deals_grid":
      return (
        <div className="mx-3 mb-3 rounded-2xl overflow-hidden font-sans" style={acc ? { background: acc } : { background: "#111" }}>
          {section.title && (
            <div className="px-4 pt-3 pb-2 text-center">
              <h2 className="text-[15px] font-medium tracking-widest" style={{ color: accTxt }}>{section.title}</h2>
            </div>
          )}
          <div className="grid grid-cols-2 gap-[3px] px-[3px] pb-[3px]">
            {section.items.map((item, i) => (
              <div key={i} className="rounded-lg overflow-hidden relative cursor-pointer">
                <div className="relative aspect-square">
                  {item.image ? (
                    <SmartImg src={item.image} alt={item.label || ""} fill className="object-cover" sizes="180px" />
                  ) : (
                    <div className="w-full h-full bg-gray-800" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    /* ── Showcase carousel — centered card with peek-through sides ── */
    case "showcase_carousel":
      return <ShowcaseCarousel section={section} />;

    default:
      return null;
  }
}

/* ── Showcase carousel with centered focus + peek sides + motion ── */
function ShowcaseCarousel({ section }: { section: Section }) {
  const [active, setActive] = useState(1);
  const acc = section.accent || "";
  const accTxt = section.accentText || "#111";
  const items = section.items;
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scrollTo = (idx: number) => {
    setActive(idx);
    const el = scrollRef.current;
    if (!el) return;
    const card = el.children[idx] as HTMLElement;
    if (!card) return;
    const offset = card.offsetLeft - (el.clientWidth / 2) + (card.clientWidth / 2);
    el.scrollTo({ left: offset, behavior: "smooth" });
  };

  // Set initial scroll to center card
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || items.length === 0) return;
    const startIdx = Math.min(1, items.length - 1);
    const card = el.children[startIdx] as HTMLElement;
    if (!card) return;
    const offset = card.offsetLeft - (el.clientWidth / 2) + (card.clientWidth / 2);
    el.scrollTo({ left: offset, behavior: "instant" });
  }, [items]);

  return (
    <>
      {(section.title || section.subtitle) && (
        <div className="px-4 pt-3 pb-1.5 text-center" style={acc ? { } : {}}>
          {section.title && <h2 className="text-[15px] font-medium tracking-wide font-sans" style={{ color: accTxt }}>{section.title}</h2>}
          {section.subtitle && <p className="text-[10px] font-normal mt-0.5 font-sans" style={{ color: accTxt + "99" }}>{section.subtitle}</p>}
        </div>
      )}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide py-3 px-[12%]"
        onScroll={() => {
          const el = scrollRef.current;
          if (!el) return;
          const center = el.scrollLeft + el.clientWidth / 2;
          let closest = 0;
          let minDist = Infinity;
          Array.from(el.children).forEach((child, i) => {
            const card = child as HTMLElement;
            const cardCenter = card.offsetLeft + card.clientWidth / 2;
            const dist = Math.abs(center - cardCenter);
            if (dist < minDist) { minDist = dist; closest = i; }
          });
          if (closest !== active) setActive(closest);
        }}
      >
        {items.map((item, i) => {
          const isActive = i === active;
          return (
            <div
              key={i}
              onClick={() => scrollTo(i)}
              className="shrink-0 rounded-2xl overflow-hidden relative cursor-pointer transition-all duration-300 ease-out"
              style={{
                width: "80%",
                transform: isActive ? "scale(1)" : "scale(0.93)",
                opacity: isActive ? 1 : 0.7,
              }}
            >
              <div className="relative w-full aspect-[3/5]">
                {item.image ? (
                  <SmartImg src={item.image} alt={item.label || ""} fill className="object-cover" sizes="250px" />
                ) : (
                  <div className="w-full h-full bg-gray-100" />
                )}
                {item.label && (
                  <div className="absolute bottom-0 left-0 right-0 px-3 py-2 bg-gradient-to-t from-black/60 to-transparent">
                    <p className="text-[12px] text-white font-medium font-sans">{item.label}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {/* Dots */}
      <div className="flex justify-center gap-1.5 pb-3">
        {items.map((_, i) => (
          <button key={i} onClick={() => scrollTo(i)} className={`rounded-full transition-all duration-300 ${i === active ? "w-4 h-1.5" : "w-1.5 h-1.5"}`} style={{ backgroundColor: i === active ? accTxt : accTxt + "40" }} />
        ))}
      </div>
    </>
  );
}

/* ── Explore grid with switchable tabs (needs state) ── */
function ExploreGrid({ section }: { section: Section }) {
  const [activeTab, setActiveTab] = useState(0);
  const tabs = section.tabs || [];
  const acc = section.accent || "";
  const accTxt = section.accentText || "#111";
  const accSub = accTxt + "99";
  const brd = section.borderAccent || "#e5e7eb";

  // Filter items by active tab
  const tabItems = tabs.length > 0
    ? section.items.filter((item) => item.tab === tabs[activeTab])
    : section.items;

  return (
    <div className="mx-3 mb-3 rounded-2xl overflow-hidden font-sans" style={acc ? { background: acc } : { background: "#f9fafb" }}>
      {(section.title || section.subtitle) && (
        <div className="px-4 pt-3 pb-1 text-center">
          {section.title && <h2 className="text-[15px] font-medium tracking-wide" style={{ color: accTxt }}>{section.title}</h2>}
          {section.subtitle && <p className="text-[10px] font-normal mt-0.5" style={{ color: accSub }}>{section.subtitle}</p>}
        </div>
      )}
      {/* Clip-path styled tabs */}
      {tabs.length > 0 && (
        <div className="flex items-end mx-3 mt-2 gap-0">
          {tabs.map((tab, i) => {
            const isActive = i === activeTab;
            const isFirst = i === 0;
            const isLast = i === tabs.length - 1;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className="relative py-2.5 px-5 text-[12px] font-medium font-sans transition-all"
                style={{
                  background: isActive ? accTxt : `${accTxt}15`,
                  color: isActive ? (acc.includes("gradient") ? "#fff" : "#fff") : accTxt,
                  clipPath: isFirst
                    ? "polygon(0 0, 85% 0, 100% 100%, 0% 100%)"
                    : isLast
                    ? "polygon(15% 0, 100% 0, 100% 100%, 0% 100%)"
                    : "polygon(10% 0, 90% 0, 100% 100%, 0% 100%)",
                  flex: 1,
                  marginLeft: i > 0 ? "-8px" : 0,
                  zIndex: isActive ? 2 : 1,
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>
      )}
      {/* Cards */}
      <div className="flex gap-2 px-3 pt-2.5 pb-3 overflow-x-auto scrollbar-hide">
        {tabItems.map((item, i) => (
          <div key={`${activeTab}-${i}`} className="shrink-0 w-[44%] rounded-lg overflow-hidden relative cursor-pointer" style={{ border: `1px solid ${brd}` }}>
            <div className="relative aspect-[4/5]">
              {item.image ? (
                <SmartImg src={item.image} alt={item.label || ""} fill className="object-cover" sizes="170px" />
              ) : (
                <div className="w-full h-full bg-gray-100" />
              )}
              {item.label && (
                <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5 bg-gradient-to-t from-black/60 to-transparent">
                  <p className="text-[11px] text-white font-medium font-sans">{item.label}</p>
                  {item.subtitle && <p className="text-[9px] text-white/60 font-sans">{item.subtitle}</p>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Home products feed ── */
type HomeProduct = {
  id: number;
  brand: string;
  name: string;
  price: number;
  goldPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  isBestSeller: boolean;
  offer: string | null;
  collection: string | null;
};

function HomeProducts({ personaId }: { personaId: number }) {
  const [products, setProducts] = useState<HomeProduct[]>([]);

  useEffect(() => {
    fetch(`/api/products?persona=${personaId}`)
      .then((r) => r.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => {});
  }, [personaId]);

  if (products.length === 0) return null;

  return (
    <div className="px-3 pb-3 font-sans">
      <div className="grid grid-cols-2 gap-2">
        {products.map((p) => (
          <div key={p.id} className="rounded-xl border border-gray-200 overflow-hidden bg-white">
            <div className="relative aspect-square">
              <SmartImg src={p.image} alt={p.name} fill className="object-contain p-2" sizes="180px" />
              {p.isBestSeller && (
                <span className="absolute top-2 left-2 bg-amber-500 text-white text-[8px] font-medium px-1.5 py-0.5 rounded-full">
                  Best Seller
                </span>
              )}
            </div>
            <div className="px-2.5 pt-1.5 pb-2.5 border-t border-gray-100">
              <p className="text-[11px] text-gray-500 font-medium truncate">{p.brand}</p>
              <p className="text-[10px] text-gray-400 truncate leading-tight">{p.name}</p>
              <div className="flex items-center justify-between mt-1.5">
                <p className="text-[13px] text-gray-900 font-medium">₹{p.price.toLocaleString()}</p>
                <div className="flex items-center gap-0.5 text-[10px] text-gray-500">
                  {p.rating}
                  <span className="text-amber-500">★</span>
                </div>
              </div>
              {p.offer && (
                <p className="text-[9px] text-teal-600 font-medium mt-1 truncate">{p.offer}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [personaId, setPersonaId] = useState(1);
  const [loading, setLoading] = useState(true);
  // Agent-produced model images, keyed by personaId. Empty until the agent
  // responds; the page renders fallback images in the meantime.
  const [agentModels, setAgentModels] = useState<Record<number, string[]>>({});
  const [agentBusy, setAgentBusy] = useState(false);

  useEffect(() => {
    fetch("/api/personas")
      .then((r) => r.json())
      .then((data) => {
        setPersonas(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const persona = personas.find((p) => p.personaId === personaId);

  // Only surface GenZ Male + GenZ Female in the switcher (one per gender).
  const genzPersonas = personas.filter((p) => p.ageGroup === "18-25");
  const visiblePersonas = [
    genzPersonas.find((p) => p.gender !== "female"),
    genzPersonas.find((p) => p.gender === "female"),
  ].filter(Boolean) as Persona[];

  // When a Gen-Z persona is active and we haven't fetched its agent images yet,
  // ask the agent to curate + style 5 gender-matched composites. Non-blocking:
  // on any failure we simply keep the fallback images.
  // Whether the agent fetch for a persona has finished (success or failure).
  // Used to gate rendering so we show a loader, never stale/wrong images.
  const [agentDone, setAgentDone] = useState<Record<number, boolean>>({});
  // Whether the persona's feed is premium-priced (drives the copy: no "under 2K"/discount text).
  const [agentPremium, setAgentPremium] = useState<Record<number, boolean>>({});

  // Storefront just READS the latest feed for this persona — generation happens
  // on /feed-demo. No buttons here. Auto-fetches on persona load.
  useEffect(() => {
    if (!persona || persona.ageGroup !== "18-25") return;
    if (agentModels[personaId]) return;
    const gender = persona.gender === "female" ? "female" : "male";
    let cancelled = false;
    setAgentBusy(true);
    setAgentDone((p) => ({ ...p, [personaId]: false }));

    fetch(`/api/agents/feed?persona_key=genz_${gender}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const items: { composite_image?: string; price?: number }[] = data?.items || [];
        const urls = items.map((it) => it.composite_image).filter(Boolean) as string[];
        if (urls.length >= 1) {
          setAgentModels((prev) => ({ ...prev, [personaId]: urls }));
          const prices = items.map((it) => it.price || 0).filter((n) => n > 0);
          const avg = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
          setAgentPremium((prev) => ({ ...prev, [personaId]: avg >= 3000 }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (cancelled) return;
        setAgentBusy(false);
        setAgentDone((p) => ({ ...p, [personaId]: true }));
      });

    return () => {
      cancelled = true;
    };
  }, [persona, personaId, agentModels]);

  // When you return to this tab (e.g. after clicking Generate on /feed-demo),
  // drop the cached feed so it re-reads the latest one — homepage "refreshes".
  useEffect(() => {
    const onFocus = () =>
      setAgentModels((prev) => {
        const copy = { ...prev };
        delete copy[personaId];
        return copy;
      });
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [personaId]);

  // Show the full-screen breathing logo until the feed has loaded.
  const genzLoading = !!persona && persona.ageGroup === "18-25" && !agentDone[personaId];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center font-sans">
        <div className="w-[393px] h-[750px] bg-white rounded-[50px] border-[8px] border-gray-900 shadow-2xl flex items-center justify-center">
          <p className="text-gray-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center py-8 font-sans">
      <div className="w-[393px] h-[750px] rounded-[50px] border-[8px] border-gray-900 shadow-2xl relative flex flex-col overflow-hidden bg-white">
        {persona?.theme?.bgTint && (
          <div className="absolute inset-0 rounded-[42px] pointer-events-none z-0" style={{ backgroundColor: persona.theme.bgTint }} />
        )}
        <div className="relative z-10 flex flex-col flex-1 overflow-hidden" style={{ backgroundColor: persona?.theme?.bgTint ? "rgba(255,255,255,0.93)" : "white" }}>
          {/* Dynamic Island */}
          <div className="flex justify-center pt-2.5 pb-1">
            <div className="w-[126px] h-[34px] bg-black rounded-full" />
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {genzLoading ? (
              /* ── Full-screen breathing logo while the agent loads ── */
              <div className="h-full flex items-center justify-center">
                <style>{`@keyframes lkBreathe{0%,100%{transform:scale(0.9);opacity:.5}50%{transform:scale(1.08);opacity:1}}`}</style>
                <div style={{ animation: "lkBreathe 1.8s ease-in-out infinite" }}>
                  <LenskartLogo className="w-28 h-12" />
                </div>
              </div>
            ) : (
            <>
            {/* ── Top Header Bar ── */}
            <div className="px-3 pt-1.5 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center font-medium text-sm cursor-pointer transition-transform hover:scale-105"
                    style={{ backgroundColor: persona?.bgColor || "#ede9fe", color: persona?.textColor || "#6d28d9" }}
                  >
                    {persona?.initial || "A"}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-52 ml-1">
                    {visiblePersonas.map((p) => (
                      <DropdownMenuItem key={p.personaId} onClick={() => setPersonaId(p.personaId)} className="flex items-center justify-between cursor-pointer py-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-medium" style={{ backgroundColor: p.bgColor, color: p.textColor }}>{p.initial}</span>
                          <div>
                            <p className="text-[13px] font-medium">{p.label}</p>
                            <p className="text-[10px] text-gray-400">{p.name}</p>
                          </div>
                        </div>
                        {personaId === p.personaId && <Check className="w-3.5 h-3.5 text-teal-600" />}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="leading-tight">
                  <p className="text-[10px] text-amber-600 font-medium tracking-wide">Get faster delivery</p>
                  <p className="text-[13px] text-gray-800 font-medium flex items-center gap-0.5">
                    Select Location <ChevronDown className="w-3.5 h-3.5" />
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {persona?.preferences.hasGold ? (
                  <div className="bg-gradient-to-r from-amber-500 to-yellow-400 rounded-lg px-2 py-1 text-center leading-none shadow-sm">
                    <p className="text-[7px] text-indigo-950 font-bold tracking-wider">GOLD</p>
                    <p className="text-[10px] text-indigo-950 font-semibold">MEMBER</p>
                  </div>
                ) : (
                  <div className="bg-indigo-950 rounded-lg px-2 py-1 text-center leading-none">
                    <p className="text-[7px] text-amber-400 font-medium tracking-wider">GET</p>
                    <p className="text-[11px] text-amber-400 font-semibold">GOLD</p>
                  </div>
                )}
                <Heart className="w-5 h-5 text-indigo-950" strokeWidth={2} />
                <ShoppingBag className="w-5 h-5 text-indigo-950" strokeWidth={2} />
              </div>
            </div>

            {/* ── Search Bar ── */}
            <SearchBar personaId={personaId} topBrands={persona?.preferences.topBrands} topCategories={persona?.preferences.topCategories} />

            {/* ── Dynamic Sections ── */}
            {(() => {
              const isGenZ = persona?.ageGroup === "18-25";
              const sections = isGenZ
                ? buildGenZSections(persona!, agentModels[personaId], agentPremium[personaId])
                : persona?.sections?.length
                ? persona.sections
                : persona
                ? buildDefaultSections()
                : [];
              return sections.map((section, i) => (
                <SectionRenderer key={`${personaId}-sec-${i}`} section={section} personaId={personaId} />
              ));
            })()}

            {/* ── Products ── */}
            <HomeProducts personaId={personaId} />

            {/* Bottom spacer */}
            <div className="h-24" />
            </>
            )}
          </div>
        </div>

        {/* ── Bottom Nav ── */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-7 pt-2 px-2 rounded-b-[42px]">
          <div className="flex justify-around items-center">
            <div className="flex flex-col items-center gap-0.5 cursor-pointer">
              <LenskartLogo className="w-7 h-5" />
              <span className="text-[10px] text-indigo-950 font-medium">Home</span>
            </div>
            <div className="flex flex-col items-center gap-0.5 cursor-pointer">
              <Heart className="w-6 h-6 text-gray-500" strokeWidth={1.8} />
              <span className="text-[10px] text-gray-500">Wishlist</span>
            </div>
            <div className="flex flex-col items-center gap-0.5 cursor-pointer">
              <Smile className="w-6 h-6 text-gray-500" strokeWidth={1.8} />
              <span className="text-[10px] text-gray-500">3D Try on</span>
            </div>
            <div className="flex flex-col items-center gap-0.5 cursor-pointer">
              <svg className="w-6 h-6 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="8" y1="8" x2="16" y2="8" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="8" y1="16" x2="13" y2="16" />
              </svg>
              <span className="text-[10px] text-gray-500">Orders</span>
            </div>
            <div className="flex flex-col items-center gap-0.5 cursor-pointer">
              <CircleUser className="w-6 h-6 text-gray-500" strokeWidth={1.8} />
              <span className="text-[10px] text-gray-500">Profile</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
