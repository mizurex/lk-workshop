"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Search,
  Heart,
  ShoppingBag,
  Star,
  ArrowUpDown,
  SlidersHorizontal,
  Plus,
  ChevronRight,
} from "lucide-react";

/* ── Types ── */
type ColorVariant = { color: string; variantSku: string };

type Product = {
  id: number;
  sku: string;
  brand: string;
  name: string;
  category: string;
  price: number;
  goldPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  frameShape: string | null;
  frameSize: string | null;
  isBestSeller: boolean;
  colorVariants: ColorVariant[];
  offer: string | null;
  score: number;
  collection: string | null;
};

type PersonaPreferences = {
  topCategories: string[];
  topBrands: string[];
  priceRange: { min: number; max: number };
  preferredFit: string;
  hasGold: boolean;
};

type Banner = {
  title: string;
  subtitle: string;
  description: string;
  background: string;
  textWhite: boolean;
  cta?: string;
};

type PersonaInfo = {
  personaId: number;
  name: string;
  label: string;
  preferences: PersonaPreferences;
  banners?: Banner[];
};

/* ── Icons ── */
function CompareIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="8" cy="12" r="4" /><circle cx="16" cy="12" r="4" />
      <line x1="4" y1="10" x2="1.5" y2="8.5" /><line x1="20" y1="10" x2="22.5" y2="8.5" />
    </svg>
  );
}

function ViewSimilarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="7" height="7" rx="1.5" /><rect x="11" y="2" width="7" height="7" rx="1.5" />
      <rect x="2" y="11" width="7" height="7" rx="1.5" /><rect x="11" y="11" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function OfferIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor">
      <path d="M1 3a2 2 0 0 1 2-2h4.586a1 1 0 0 1 .707.293l6.414 6.414a1 1 0 0 1 0 1.414l-4.586 4.586a1 1 0 0 1-1.414 0L2.293 7.293A1 1 0 0 1 2 6.586V3zm3 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
    </svg>
  );
}

/* ── Product Card ── */
function ProductCard({ product, persona }: { product: Product; persona?: PersonaInfo | null }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const images = [product.image, product.image, product.image];

  const fitLabel = product.frameSize === "Medium" ? "M" : product.frameSize === "Wide" ? "L" : product.frameSize ? product.frameSize[0] : "M";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Image area */}
      <div className="relative px-4 pt-4">
        <div className="absolute top-4 right-4 flex items-center gap-3 z-10">
          <button className="p-1"><CompareIcon className="w-6 h-6 text-gray-400" /></button>
          <button className="p-1"><Heart className="w-5 h-5 text-gray-400" strokeWidth={1.6} /></button>
        </div>

        {/* Best seller badge */}
        {product.isBestSeller && (
          <span className="absolute top-4 left-4 z-10 bg-amber-500 text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
            Best Seller
          </span>
        )}

        <div className="relative w-full aspect-[4/3] flex items-center justify-center overflow-hidden">
          <Image
            src={images[activeSlide]}
            alt={`${product.brand} ${product.name}`}
            fill
            className="object-contain"
            sizes="350px"
          />
        </div>

        <div className="flex items-center justify-between py-2.5">
          <button className="flex items-center gap-1.5 text-[12px] text-gray-600 font-medium border border-gray-200 rounded-full px-3 py-1">
            <ViewSimilarIcon className="w-3.5 h-3.5" />
            View Similar
          </button>
          <div className="flex items-center gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveSlide(i)}
                className={`w-[6px] h-[6px] rounded-full transition-colors ${i === activeSlide ? "bg-gray-800" : "bg-gray-300"}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1 text-[13px] font-medium text-gray-800">
            {product.rating}
            <Star className="w-3.5 h-3.5 fill-gray-800 text-gray-800" />
            <span className="text-[10px] text-gray-400 ml-0.5">({product.reviewCount})</span>
          </div>
        </div>
      </div>

      <div className="h-px bg-gray-100 mx-4" />

      {/* Details */}
      <div className="px-4 pt-3 pb-4">
        {/* Colors + fit */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {(product.colorVariants || []).map((cv, i) => (
              <button
                key={cv.variantSku}
                className={`w-[26px] h-[26px] rounded-full border-2 transition-all ${
                  i === 0 ? "border-gray-800 ring-1 ring-offset-1 ring-gray-300" : "border-gray-200"
                }`}
                style={{ backgroundColor: cv.color }}
              />
            ))}
          </div>
          <div className="flex items-center overflow-hidden rounded border border-gray-200">
            <span className="text-[11px] text-gray-600 font-medium px-2 py-1 bg-white">Perfect fit</span>
            <span className="text-[11px] text-white font-medium px-2 py-1 bg-teal-800">{fitLabel}</span>
          </div>
        </div>

        {/* Name + price */}
        <div className="flex items-start justify-between mb-0.5">
          <h3 className="text-[15px] font-medium text-gray-900 leading-snug">
            {product.brand}
            {product.collection && <span className="text-gray-500"> &ndash; {product.collection}</span>}
          </h3>
          <p className="text-[16px] font-medium text-gray-900 shrink-0 ml-3">
            INR {product.price.toLocaleString()}
          </p>
        </div>

        <p className="text-[13px] text-teal-600 font-medium mb-2">Lenses included</p>

        {/* Offer */}
        <div className="flex items-center justify-between mb-3">
          {persona?.preferences.hasGold ? (
            <p className="text-[13px] font-normal">
              <span className="bg-gradient-to-r from-amber-500 to-yellow-400 text-[10px] text-indigo-950 font-bold px-1.5 py-0.5 rounded mr-1.5">GOLD</span>
              <span className="text-teal-700 font-medium">INR {product.goldPrice.toLocaleString()}</span>
            </p>
          ) : (
            <p className="text-[13px] text-gray-600 font-normal">
              with GOLD <span className="text-teal-700 font-medium">INR {product.goldPrice.toLocaleString()}</span>
            </p>
          )}
          {product.offer && (
            <div className="flex items-center gap-1 text-[13px] text-teal-600 font-medium">
              <OfferIcon className="w-3.5 h-3.5" />
              {product.offer}
            </div>
          )}
        </div>

        <div className="border-t border-dashed border-gray-300 mb-3" />

        {/* Buttons */}
        <div className="flex gap-2.5">
          <button className="flex-1 flex items-center justify-center gap-1.5 border border-gray-300 rounded-lg py-2.5 text-[13px] font-medium text-gray-800 hover:bg-gray-50 transition-colors">
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            Try in 3D
          </button>
          <button className="flex-1 flex items-center justify-center gap-1 bg-indigo-950 text-white rounded-lg py-2.5 text-[13px] font-medium hover:bg-indigo-900 transition-colors">
            View Details
            <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Search content ── */
function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "Sunglasses";
  const personaId = searchParams.get("persona") || "1";

  const [products, setProducts] = useState<Product[]>([]);
  const [personaInfo, setPersonaInfo] = useState<PersonaInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/products?persona=${personaId}`)
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || []);
        setPersonaInfo(data.persona || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [personaId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center py-8 font-sans">
      <div className="w-[393px] h-[750px] bg-gray-50 rounded-[50px] border-[8px] border-gray-900 shadow-2xl relative flex flex-col overflow-hidden">
        <div className="flex justify-center pt-2.5 pb-1 bg-white">
          <div className="w-[126px] h-[34px] bg-black rounded-full" />
        </div>

        {/* Header */}
        <div className="bg-white px-3 pt-1 pb-2.5 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-2">
            <button onClick={() => router.back()} className="p-1 -ml-1 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-800" strokeWidth={2} />
            </button>
            <h1 className="text-[17px] font-medium text-gray-900">All {query}</h1>
            <span className="text-[11px] text-gray-400">({products.length})</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-1"><Search className="w-5 h-5 text-gray-800" strokeWidth={2} /></button>
            <button className="p-1"><Heart className="w-5 h-5 text-gray-800" strokeWidth={2} /></button>
            <button className="p-1"><ShoppingBag className="w-5 h-5 text-gray-800" strokeWidth={2} /></button>
          </div>
        </div>

        {/* Product list */}
        <div className="flex-1 overflow-y-auto scrollbar-hide px-3 pt-3 pb-20 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <p className="text-gray-400 text-sm">Loading recommendations...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="flex items-center justify-center h-40">
              <p className="text-gray-400 text-sm">No products found</p>
            </div>
          ) : (
            products.map((product, idx) => (
              <div key={product.id}>
                <ProductCard product={product} persona={personaInfo} />
                {/* Insert a persona banner after the 2nd product */}
                {idx === 1 && personaInfo?.banners && personaInfo.banners[0] && (
                  <div className="mt-3 rounded-2xl overflow-hidden shadow-md">
                    <div
                      className="px-4 py-5 flex items-center justify-between"
                      style={{ background: personaInfo.banners[0].background }}
                    >
                      <div>
                        <p className={`text-[20px] font-semibold leading-tight ${personaInfo.banners[0].textWhite ? "text-white" : "text-indigo-950"}`}>
                          {personaInfo.banners[0].title}
                        </p>
                        <p className={`text-[11px] font-semibold tracking-[0.15em] mt-0.5 ${personaInfo.banners[0].textWhite ? "text-white/80" : "text-amber-700"}`}>
                          {personaInfo.banners[0].subtitle}
                        </p>
                        <p className={`text-[11px] mt-1 ${personaInfo.banners[0].textWhite ? "text-white/70" : "text-gray-600"}`}>
                          {personaInfo.banners[0].description}
                        </p>
                      </div>
                      {personaInfo.banners[0].cta && (
                        <button className={`shrink-0 text-[11px] font-semibold px-4 py-2 rounded-full ${personaInfo.banners[0].textWhite ? "bg-white text-indigo-950" : "bg-indigo-950 text-white"}`}>
                          {personaInfo.banners[0].cta}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Bottom bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 rounded-b-[42px]">
          <div className="flex items-stretch divide-x divide-gray-200 pb-6 pt-1.5">
            <button className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1">
              <div className="flex items-center gap-1">
                <ArrowUpDown className="w-4 h-4 text-gray-700" strokeWidth={2} />
                <span className="text-[13px] font-medium text-gray-800">Sort</span>
              </div>
              <span className="text-[10px] text-gray-400">Recommended</span>
            </button>
            <button className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1">
              <div className="flex items-center gap-1">
                <SlidersHorizontal className="w-4 h-4 text-gray-700" strokeWidth={2} />
                <span className="text-[13px] font-medium text-gray-800">Filter</span>
              </div>
              <span className="text-[10px] text-gray-400">0 Applied</span>
            </button>
            <button className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1">
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-gray-700" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="7" height="7" rx="1" /><rect x="11" y="2" width="7" height="7" rx="1" />
                  <rect x="2" y="11" width="7" height="7" rx="1" /><rect x="11" y="11" width="7" height="7" rx="1" />
                </svg>
                <span className="text-[13px] font-medium text-gray-800">View</span>
              </div>
              <span className="text-[10px] text-teal-600 font-medium">Tile View</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-200 flex items-center justify-center font-sans">
          <div className="w-[393px] h-[750px] bg-white rounded-[50px] border-[8px] border-gray-900 shadow-2xl flex items-center justify-center">
            <p className="text-gray-400 text-sm">Loading...</p>
          </div>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
