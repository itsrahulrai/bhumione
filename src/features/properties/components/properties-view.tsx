"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Building2,
  MapPin,
  Plus,
  Search,
  LayoutGrid,
  List,
  Maximize2,
  ShieldCheck,
  Download,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { INITIAL_PROPERTIES } from "../data/properties-data";
import type { Property, PropertyStatus, PropertyType } from "@/types/real-estate";
import { exportToCSV, formatINRCompact, formatNumber } from "@/lib/formatters";

const STATUS_BADGE: Record<PropertyStatus, "success" | "warning" | "info" | "neutral"> = {
  Available: "success",
  Reserved: "warning",
  "Under Construction": "info",
  Sold: "neutral",
};

export function PropertiesView() {
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState<Property | null>(null);

  // Add Property Form State
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("");
  const [city, setCity] = useState("Gurugram");
  const [location, setLocation] = useState("");
  const [type, setType] = useState<PropertyType>("Apartment");
  const [priceLakhs, setPriceLakhs] = useState("150");
  const [areaSqFt, setAreaSqFt] = useState("1850");
  const [reraId, setReraId] = useState("");

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.reraId.toLowerCase().includes(q);
      const matchesType = typeFilter === "All" || p.type === typeFilter;
      const matchesStatus = statusFilter === "All" || p.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [properties, search, typeFilter, statusFilter]);

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) return;
    const newProp: Property = {
      id: `PROP-${100 + properties.length + 1}`,
      title: title.trim(),
      project: project.trim() || "BHUMI Signature",
      location: location.trim(),
      city,
      type,
      status: "Available",
      price: Number(priceLakhs || 100) * 100_000,
      areaSqFt: Number(areaSqFt || 1500),
      facing: "North-East",
      reraId: reraId.trim() || "RERA/PENDING/2026",
      assignedAgent: "Priya Nair",
      updatedAt: "Just now",
    };
    setProperties([newProp, ...properties]);
    setTitle("");
    setProject("");
    setLocation("");
    setReraId("");
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventory Management"
        title="Properties & Units"
        description="Manage residential, commercial, villa, and plot inventory with RERA tracking."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                exportToCSV(
                  filtered.map((p) => ({
                    ID: p.id,
                    Title: p.title,
                    City: p.city,
                    Type: p.type,
                    Status: p.status,
                    Price_INR: p.price,
                    Area_SqFt: p.areaSqFt,
                    RERA_ID: p.reraId,
                  })),
                  "bhumi-one-properties"
                )
              }
            >
              <Download size={14} /> Export
            </Button>
            <Link
              href="/properties/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              7-Tab Project Wizard
            </Link>
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={15} /> Quick Add Unit
            </Button>
          </>
        }
      />

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, city, location or RERA ID..."
                className="pl-9"
              />
            </div>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-36"
            >
              <option value="All">All Types</option>
              <option value="Apartment">Apartment</option>
              <option value="Villa">Villa</option>
              <option value="Commercial">Commercial</option>
              <option value="Plot">Plot</option>
            </Select>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-44"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Under Construction">Under Construction</option>
              <option value="Sold">Sold</option>
            </Select>
          </div>

          <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                viewMode === "grid" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              <LayoutGrid size={14} /> Grid
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                viewMode === "table" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              <List size={14} /> Table
            </button>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching properties"
          description="Try clearing your search or filters, or add a new property unit to your inventory."
          action={<Button onClick={() => setAddOpen(true)}>Add Property</Button>}
        />
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((prop) => (
            <Card key={prop.id} className="flex flex-col justify-between hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
                    {prop.id} · {prop.type}
                  </span>
                  <Badge variant={STATUS_BADGE[prop.status]}>{prop.status}</Badge>
                </div>

                <h3 className="mt-3 text-sm font-bold text-slate-900">{prop.title}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin size={13} className="shrink-0 text-slate-400" />
                  <span className="truncate">
                    {prop.location}, {prop.city}
                  </span>
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                  <div>
                    <div className="text-[10px] font-medium text-slate-400">LIST PRICE</div>
                    <div className="mt-0.5 text-sm font-bold text-[#1e5a91]">
                      {formatINRCompact(prop.price)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium text-slate-400">CARPET AREA</div>
                    <div className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-slate-800">
                      <Maximize2 size={12} className="text-slate-400" />
                      {formatNumber(prop.areaSqFt)} sq.ft
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <ShieldCheck size={13} className="text-emerald-600" />
                    {prop.reraId}
                  </span>
                  <button
                    onClick={() => setSelected(prop)}
                    className="font-semibold text-[#1e5a91] hover:underline"
                  >
                    Details
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto p-5">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Property</th>
                  <th className="pb-3">City</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Area</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3">Agent</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((prop) => (
                  <tr
                    key={prop.id}
                    onClick={() => setSelected(prop)}
                    className="cursor-pointer border-b border-slate-50 transition hover:bg-slate-50/80 last:border-0"
                  >
                    <td className="py-3.5">
                      <div className="text-xs font-semibold text-slate-900">{prop.title}</div>
                      <div className="text-[11px] text-slate-400">{prop.reraId}</div>
                    </td>
                    <td className="text-xs text-slate-600">{prop.city}</td>
                    <td className="text-xs text-slate-600">{prop.type}</td>
                    <td className="text-xs text-slate-600">{formatNumber(prop.areaSqFt)} sq.ft</td>
                    <td className="text-xs font-bold text-[#1e5a91]">
                      {formatINRCompact(prop.price)}
                    </td>
                    <td className="text-xs text-slate-600">{prop.assignedAgent}</td>
                    <td>
                      <Badge variant={STATUS_BADGE[prop.status]}>{prop.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Property Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Property"
        subtitle="Register a unit or project inventory into BHUMI ONE"
      >
        <form onSubmit={handleAddProperty} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Property Title *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Skyview Residency · 3 BHK Corner"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Project</label>
              <Input
                value={project}
                onChange={(e) => setProject(e.target.value)}
                placeholder="Project name"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Type</label>
              <Select value={type} onChange={(e) => setType(e.target.value as PropertyType)}>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Commercial">Commercial</option>
                <option value="Plot">Plot</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">City</label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Location *</label>
              <Input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Sector / Locality"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Price (₹ Lakhs)
              </label>
              <Input
                type="number"
                value={priceLakhs}
                onChange={(e) => setPriceLakhs(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Area (sq.ft)
              </label>
              <Input
                type="number"
                value={areaSqFt}
                onChange={(e) => setAreaSqFt(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">RERA ID</label>
              <Input
                value={reraId}
                onChange={(e) => setReraId(e.target.value)}
                placeholder="RERA Reg No."
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Property</Button>
          </div>
        </form>
      </Modal>

      {/* Property Details Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ""}
        subtitle={selected ? `${selected.location}, ${selected.city}` : ""}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
              <div>
                <div className="text-slate-400">List Price</div>
                <div className="mt-1 text-base font-bold text-[#1e5a91]">
                  {formatINRCompact(selected.price)}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Carpet Area</div>
                <div className="mt-1 text-base font-bold text-slate-900">
                  {formatNumber(selected.areaSqFt)} sq.ft
                </div>
              </div>
              <div>
                <div className="text-slate-400">RERA ID</div>
                <div className="mt-1 font-semibold text-slate-800">{selected.reraId}</div>
              </div>
              <div>
                <div className="text-slate-400">Assigned Agent</div>
                <div className="mt-1 font-semibold text-slate-800">{selected.assignedAgent}</div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Current Status:</span>
              <Badge variant={STATUS_BADGE[selected.status]}>{selected.status}</Badge>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
