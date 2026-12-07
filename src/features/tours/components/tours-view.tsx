"use client";

import { useState } from "react";
import { View, Compass, Share2, Eye, Clock, Users, MapPin, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import type { VirtualTour } from "@/types/real-estate";

const TOURS: VirtualTour[] = [
  {
    id: "TR-01",
    title: "Skyview Residency · 4 BHK Penthouse 360°",
    propertyTitle: "Skyview Residency, Sector 65, Gurugram",
    scenes: [
      { name: "Grand Living & Sky Deck", hotspots: 4, description: "Double-height living room with Aravalli view" },
      { name: "Modular Kitchen & Dining", hotspots: 3, description: "Italian marble island & built-in appliances" },
      { name: "Master Suite & Walk-in", hotspots: 3, description: "Private balcony & smart climate control" },
      { name: "2D Interactive Floor Plan", hotspots: 5, description: "3,420 sq.ft layout with room dimensions" },
    ],
    views: 1420,
    avgTime: "4m 18s",
    leadsCaptured: 34,
    status: "Published",
    shareUrl: "https://tours.bhumione.in/skyview-4bhk",
  },
  {
    id: "TR-02",
    title: "Emerald Greens · Signature Villa 14",
    propertyTitle: "Emerald Greens, Whitefield, Bengaluru",
    scenes: [
      { name: "Private Pool & Lawn", hotspots: 3, description: "Landscaped courtyard with deck seating" },
      { name: "Atrium Foyer", hotspots: 2, description: "22ft ceiling entrance lobby" },
      { name: "Home Theatre & Lounge", hotspots: 2, description: "Acoustic-treated entertainment level" },
    ],
    views: 890,
    avgTime: "3m 42s",
    leadsCaptured: 21,
    status: "Published",
    shareUrl: "https://tours.bhumione.in/emerald-villa-14",
  },
];

export function ToursView() {
  const [activeTour, setActiveTour] = useState<VirtualTour>(TOURS[0]);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const scene = activeTour.scenes[activeSceneIdx] ?? activeTour.scenes[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeTour.shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Interactive 360° Experience"
        title="360° Virtual Property Tours"
        description="Multi-scene panoramic tours with hotspots, floor-plan navigation, QR/URL sharing, and visitor analytics."
        actions={
          <Button onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Share2 size={14} />}
            {copied ? "Link Copied" : "Copy Share Link"}
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        {/* Interactive 360 Stage */}
        <Card className="overflow-hidden">
          <div className="relative flex h-[340px] flex-col justify-between bg-gradient-to-br from-[#0f233c] via-[#1b3f6b] to-[#102946] p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
                <Compass size={14} className="text-sky-300" />
                360° Panorama · {scene.name}
              </div>
              <Badge variant="success">{activeTour.status}</Badge>
            </div>

            {/* Simulated Interactive Hotspots */}
            <div className="relative my-auto flex items-center justify-center gap-8">
              {Array.from({ length: Math.min(scene.hotspots, 4) }).map((_, i) => (
                <div
                  key={i}
                  className="group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-sky-300/80 bg-white/15 backdrop-blur transition hover:scale-110 hover:bg-sky-400/30"
                >
                  <MapPin size={16} className="text-white" />
                  <span className="pointer-events-none absolute -bottom-7 whitespace-nowrap rounded bg-slate-900/90 px-2 py-0.5 text-[10px] opacity-0 transition group-hover:opacity-100">
                    Hotspot {i + 1}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              <div>
                <div className="text-sm font-bold">{activeTour.title}</div>
                <div className="text-xs text-sky-200/80">{scene.description}</div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeTour.scenes.map((s, idx) => (
                  <button
                    key={s.name}
                    onClick={() => setActiveSceneIdx(idx)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      activeSceneIdx === idx
                        ? "bg-white text-[#0f233c]"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <CardContent className="grid grid-cols-3 gap-4 p-5">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-[#1e5a91]">
                <Eye size={16} />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Total Views</div>
                <div className="text-sm font-bold text-slate-900">{activeTour.views}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-600">
                <Clock size={16} />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Avg. Time</div>
                <div className="text-sm font-bold text-slate-900">{activeTour.avgTime}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <Users size={16} />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Leads Captured</div>
                <div className="text-sm font-bold text-slate-900">{activeTour.leadsCaptured}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tour Library */}
        <div className="space-y-3">
          {TOURS.map((tour) => (
            <Card
              key={tour.id}
              onClick={() => {
                setActiveTour(tour);
                setActiveSceneIdx(0);
              }}
              className={`cursor-pointer p-4 transition ${
                activeTour.id === tour.id
                  ? "border-[#1e5a91] ring-2 ring-[#1e5a91]/15"
                  : "hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-[#1e5a91]">
                    <View size={17} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{tour.title}</div>
                    <div className="text-[11px] text-slate-500">{tour.propertyTitle}</div>
                  </div>
                </div>
                <Badge variant="success">{tour.scenes.length} scenes</Badge>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>{tour.views} views</span>
                <span>{tour.leadsCaptured} CTA leads</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
