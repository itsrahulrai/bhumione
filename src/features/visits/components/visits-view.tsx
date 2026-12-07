"use client";

import { useState } from "react";
import { CalendarClock, MapPin, Plus, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/layout/page-header";
import { INITIAL_VISITS } from "../data/visits-data";
import type { SiteVisit, VisitStatus } from "@/types/real-estate";

const VISIT_BADGE: Record<VisitStatus, "warning" | "success" | "info" | "danger"> = {
  Scheduled: "info",
  Completed: "success",
  Rescheduled: "warning",
  Cancelled: "danger",
};

export function VisitsView() {
  const [visits, setVisits] = useState<SiteVisit[]>(INITIAL_VISITS);
  const [open, setOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [propertyTitle, setPropertyTitle] = useState("");
  const [location, setLocation] = useState("");
  const [time, setTime] = useState("04:00 PM");

  const markCompleted = (id: string) => {
    setVisits((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: "Completed" } : v))
    );
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !propertyTitle.trim()) return;
    const newVisit: SiteVisit = {
      id: `VST-${200 + visits.length + 1}`,
      clientName: clientName.trim(),
      clientPhone: "+91 98100 12345",
      propertyTitle: propertyTitle.trim(),
      location: location.trim() || "Gurugram",
      agentName: "Priya Nair",
      date: "29 Nov 2026",
      time,
      status: "Scheduled",
    };
    setVisits([newVisit, ...visits]);
    setClientName("");
    setPropertyTitle("");
    setLocation("");
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Field Operations"
        title="Site Visits & Schedule"
        description="Coordinate property tours, agent assignments, and client feedback."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={15} /> Schedule Visit
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {visits.map((v) => (
          <Card key={v.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-[#1e5a91]">
                    <CalendarClock size={17} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{v.clientName}</div>
                    <div className="text-[11px] text-slate-400">
                      {v.date} · {v.time}
                    </div>
                  </div>
                </div>
                <Badge variant={VISIT_BADGE[v.status]}>{v.status}</Badge>
              </div>

              <div className="mt-3 text-xs font-semibold text-slate-800">{v.propertyTitle}</div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                <MapPin size={12} /> {v.location} · Agent: {v.agentName}
              </div>
              {v.notes && (
                <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600">
                  {v.notes}
                </div>
              )}

              {v.status !== "Completed" && (
                <div className="mt-4 flex justify-end">
                  <Button size="sm" variant="outline" onClick={() => markCompleted(v.id)}>
                    <CheckCircle2 size={13} /> Mark Completed
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Schedule Site Visit"
        subtitle="Assign an agent and time slot for a client tour"
      >
        <form onSubmit={handleSchedule} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Client Name *
            </label>
            <Input
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client full name"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Property *
            </label>
            <Input
              required
              value={propertyTitle}
              onChange={(e) => setPropertyTitle(e.target.value)}
              placeholder="e.g. Skyview Residency · 4 BHK"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Location</label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City / Sector"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Time Slot</label>
              <Input value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Confirm Visit</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
