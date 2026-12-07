"use client";

import { useState } from "react";
import { Plus, CheckSquare, Square, Clock3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/layout/page-header";
import type { TaskItem } from "@/types/real-estate";

const INITIAL_TASKS: TaskItem[] = [
  {
    id: "TSK-01",
    title: "Follow up on Skyview Residency 4 BHK offer",
    relatedTo: "Rajesh Sharma (LD-401)",
    assignee: "Priya Nair",
    dueDate: "Today, 5:00 PM",
    priority: "High",
    category: "Follow-up",
    completed: false,
  },
  {
    id: "TSK-02",
    title: "Upload HARERA renewal certificate",
    relatedTo: "Skyview Residency · Tower A",
    assignee: "HBS Admin",
    dueDate: "Tomorrow, 12:00 PM",
    priority: "High",
    category: "Document",
    completed: false,
  },
  {
    id: "TSK-03",
    title: "Confirm Villa 14 site visit with architect",
    relatedTo: "Meera Krishnan (VST-201)",
    assignee: "Vikramaditya Rao",
    dueDate: "Today, 3:00 PM",
    priority: "Medium",
    category: "Site Visit",
    completed: true,
  },
  {
    id: "TSK-04",
    title: "Send overdue slab payment reminder",
    relatedTo: "Karan Oberoi (INV-2026-0879)",
    assignee: "Finance Team",
    dueDate: "Today, 6:00 PM",
    priority: "High",
    category: "Payment",
    completed: false,
  },
];

export function TasksView() {
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [relatedTo, setRelatedTo] = useState("");
  const [priority, setPriority] = useState<TaskItem["priority"]>("High");

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks([
      {
        id: `TSK-${tasks.length + 10}`,
        title: title.trim(),
        relatedTo: relatedTo.trim() || "General CRM",
        assignee: "Priya Nair",
        dueDate: "Tomorrow, 11:00 AM",
        priority,
        category: "Follow-up",
        completed: false,
      },
      ...tasks,
    ]);
    setTitle("");
    setRelatedTo("");
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Productivity & SLA"
        title="My Tasks & Reminders"
        description="Track follow-ups, site visit confirmations, document expiries, and payment reminders."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={15} /> Add Task
          </Button>
        }
      />

      <Card>
        <CardContent className="divide-y divide-slate-100 p-5">
          {tasks.map((t) => (
            <div
              key={t.id}
              onClick={() => toggleTask(t.id)}
              className="flex cursor-pointer items-center justify-between gap-4 py-3.5 transition hover:bg-slate-50/70 px-2 rounded-xl"
            >
              <div className="flex items-start gap-3">
                <button className="mt-0.5 text-[#1e5a91]">
                  {t.completed ? <CheckSquare size={18} /> : <Square size={18} />}
                </button>
                <div>
                  <div
                    className={`text-xs font-semibold ${
                      t.completed ? "line-through text-slate-400" : "text-slate-900"
                    }`}
                  >
                    {t.title}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span>{t.relatedTo}</span>
                    <span>·</span>
                    <span>{t.assignee}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 size={11} /> {t.dueDate}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="neutral">{t.category}</Badge>
                <Badge
                  variant={
                    t.priority === "High"
                      ? "danger"
                      : t.priority === "Medium"
                      ? "warning"
                      : "info"
                  }
                >
                  {t.priority}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Task">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Task Title *</label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Call client for agreement signing"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Related To</label>
              <Input
                value={relatedTo}
                onChange={(e) => setRelatedTo(e.target.value)}
                placeholder="Lead or Property"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Priority</label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskItem["priority"])}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
