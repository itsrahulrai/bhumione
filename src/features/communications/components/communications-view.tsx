"use client";

import { useState } from "react";
import { MessageSquare, Mail, PhoneCall, Send } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { PageHeader } from "@/components/layout/page-header";

const INITIAL_MESSAGES = [
  {
    id: "M1",
    channel: "WhatsApp",
    contact: "Rajesh Sharma",
    text: "Shared Skyview Residency 4 BHK brochure & 360° tour link.",
    time: "10:42 AM",
    status: "Read",
  },
  {
    id: "M2",
    channel: "Email",
    contact: "Apex FinTech Pvt Ltd",
    text: "Sent commercial lease quotation & floor plate PDF.",
    time: "Yesterday",
    status: "Delivered",
  },
  {
    id: "M3",
    channel: "Call",
    contact: "Meera Krishnan",
    text: "Outbound call (4m 12s) — Confirmed Saturday 4:30 PM Villa 14 visit.",
    time: "Yesterday",
    status: "Logged",
  },
];

export function CommunicationsView() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [channel, setChannel] = useState("WhatsApp");
  const [contact, setContact] = useState("Rajesh Sharma");
  const [text, setText] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setMessages([
      {
        id: `M-${Date.now()}`,
        channel,
        contact,
        text: text.trim(),
        time: "Just now",
        status: "Sent",
      },
      ...messages,
    ]);
    setText("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Omnichannel Messaging"
        title="Communication Hub"
        description="Unified timeline for WhatsApp Business, Email, SMS/DLT, and Click-to-Call logs."
      />

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardContent className="space-y-3 p-5">
            <h2 className="text-sm font-semibold text-slate-900">Unified Timeline</h2>
            {messages.map((m) => (
              <div
                key={m.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-[#1e5a91]">
                    {m.channel === "WhatsApp" ? (
                      <MessageSquare size={15} />
                    ) : m.channel === "Email" ? (
                      <Mail size={15} />
                    ) : (
                      <PhoneCall size={15} />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {m.contact} · <span className="text-[#1e5a91]">{m.channel}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{m.text}</p>
                    <div className="mt-1 text-[10px] text-slate-400">{m.time}</div>
                  </div>
                </div>
                <Badge variant="success">{m.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold text-slate-900">Quick Send</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Uses approved tenant templates &amp; opt-in compliance
            </p>
            <form onSubmit={handleSend} className="mt-4 space-y-3">
              <Select value={channel} onChange={(e) => setChannel(e.target.value)}>
                <option value="WhatsApp">WhatsApp Business</option>
                <option value="Email">Email</option>
                <option value="SMS">SMS (DLT)</option>
              </Select>
              <Input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Recipient name"
              />
              <textarea
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write message or paste 360° tour link..."
                className="w-full rounded-lg border border-slate-200 p-3 text-xs outline-none focus:border-[#1e5a91]"
              />
              <Button type="submit" className="w-full">
                <Send size={14} /> Send Message
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
