"use client";

import { useState } from "react";
import { Video, Mic, MicOff, VideoOff, MonitorUp, ShieldCheck, PhoneOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import type { LiveVisitSession } from "@/types/real-estate";

const INITIAL_SESSIONS: LiveVisitSession[] = [
  {
    id: "LV-101",
    propertyTitle: "Skyview Residency · 4 BHK Penthouse",
    clientName: "Rajesh Sharma",
    agentName: "Priya Nair",
    scheduledAt: "Today · 04:00 PM IST",
    status: "Live Ready",
    recordingConsent: true,
  },
  {
    id: "LV-102",
    propertyTitle: "Emerald Greens · Signature Villa 14",
    clientName: "Meera Krishnan",
    agentName: "Vikramaditya Rao",
    scheduledAt: "Tomorrow · 11:30 AM IST",
    status: "Scheduled",
    recordingConsent: true,
  },
];

export function LiveVisitsView() {
  const [sessions] = useState<LiveVisitSession[]>(INITIAL_SESSIONS);
  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="WebRTC Virtual Walkthrough"
        title="Live Virtual Property Visits"
        description="Host browser-based live video property tours with waiting room, screen share, and consent-gated recording."
      />

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        {/* Live Room / Waiting Room */}
        <Card className="overflow-hidden">
          <div className="flex h-[320px] flex-col justify-between bg-slate-950 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold">
                  {inCall ? "Live Session Active · Skyview Residency" : "Waiting Room · Device & Network Ready"}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-emerald-300">
                <ShieldCheck size={12} /> Consent Verified
              </span>
            </div>

            <div className="my-auto text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-sky-300">
                <Video size={28} />
              </div>
              <p className="mt-3 text-sm font-semibold">
                {inCall
                  ? "Connected with Rajesh Sharma (Buyer) & Priya Nair (Host)"
                  : "Click Join Live Visit to start WebRTC walkthrough"}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Supports floor-plan screen share, pointer annotations &amp; fallback dial-in
              </p>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setMicOn((v) => !v)}
                className={`rounded-xl p-2.5 transition ${
                  micOn ? "bg-white/15 hover:bg-white/25" : "bg-rose-600"
                }`}
                aria-label="Toggle microphone"
              >
                {micOn ? <Mic size={16} /> : <MicOff size={16} />}
              </button>
              <button
                onClick={() => setCamOn((v) => !v)}
                className={`rounded-xl p-2.5 transition ${
                  camOn ? "bg-white/15 hover:bg-white/25" : "bg-rose-600"
                }`}
                aria-label="Toggle camera"
              >
                {camOn ? <Video size={16} /> : <VideoOff size={16} />}
              </button>
              <button
                className="rounded-xl bg-white/15 p-2.5 transition hover:bg-white/25"
                aria-label="Share screen"
              >
                <MonitorUp size={16} />
              </button>
              <Button
                variant={inCall ? "danger" : "primary"}
                onClick={() => setInCall((v) => !v)}
              >
                {inCall ? (
                  <>
                    <PhoneOff size={14} /> End Visit
                  </>
                ) : (
                  "Join Live Visit"
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Scheduled Live Visits */}
        <div className="space-y-3">
          {sessions.map((s) => (
            <Card key={s.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{s.propertyTitle}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      Buyer: {s.clientName} · Host: {s.agentName}
                    </div>
                  </div>
                  <Badge variant={s.status === "Live Ready" ? "success" : "info"}>
                    {s.status}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
                  <span>{s.scheduledAt}</span>
                  <span>{s.recordingConsent ? "Recording Consent: Yes" : "No Recording"}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
