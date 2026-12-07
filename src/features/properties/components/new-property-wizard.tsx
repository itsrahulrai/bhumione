"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Layers,
  LayoutGrid,
  ArrowUpDown,
  Home,
  Car,
  ImagePlus,
  CheckCircle2,
  Plus,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";

const TABS = [
  { id: "project", label: "1. Project Details", icon: Building2 },
  { id: "tower", label: "2. Tower / Block", icon: Layers },
  { id: "categories", label: "3. Unit Categories", icon: LayoutGrid },
  { id: "floor", label: "4. Floor", icon: ArrowUpDown },
  { id: "flats", label: "5. Flats / Plots", icon: Home },
  { id: "parking", label: "6. Parking", icon: Car },
  { id: "media", label: "7. Uploads Media", icon: ImagePlus },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function NewPropertyWizard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("project");
  const [saved, setSaved] = useState(false);

  // Tab 1: Project Details (all fields from Lemons Doc pages 5-6)
  const [project, setProject] = useState({
    projectName: "",
    totalTower: "3",
    projectType: "Residential",
    startDate: "2026-01-15",
    endDate: "2028-12-31",
    totalCost: "185 Cr",
    totalArea: "12.5 Acres",
    openArea: "68%",
    builtUpArea: "8.4 Lakh sq.ft",
    roadSize: "60 ft Main / 40 ft Internal",
    constructionStatus: "Under Construction",
    totalFlats: "320",
    reraNumber: "",
    address: "",
    state: "Haryana",
    city: "Gurugram",
    locality: "Sector 65",
    amenities: "Clubhouse, Swimming Pool, EV Charging, 3-Tier Security",
    features: "IGBC Gold Certified, Vastu Compliant, Corner Ventilation",
  });

  // Tab 2: Towers
  const [towers, setTowers] = useState([
    { name: "Tower A (Aura)", floors: 18, unitsPerFloor: 4 },
    { name: "Tower B (Crest)", floors: 18, unitsPerFloor: 4 },
  ]);

  // Tab 3: Unit Categories
  const [categories, setCategories] = useState([
    { name: "3 BHK + Study", area: "2,150 sq.ft", basePrice: "₹1.98 Cr" },
    { name: "4 BHK Penthouse", area: "3,420 sq.ft", basePrice: "₹3.85 Cr" },
  ]);

  // Tab 4: Floor Rise
  const [floorConfig, setFloorConfig] = useState({
    startFloor: "1",
    endFloor: "18",
    floorRisePerSqFt: "₹50 / sq.ft per floor",
  });

  // Tab 5: Flats/Plots
  const [flats, setFlats] = useState([
    { unitNo: "A-1201", tower: "Tower A", floor: "12", category: "4 BHK Penthouse", facing: "North-East", status: "Available" },
    { unitNo: "A-1202", tower: "Tower A", floor: "12", category: "3 BHK + Study", facing: "East", status: "Available" },
  ]);

  // Tab 6: Parking
  const [parking, setParking] = useState({
    coveredSlots: "360",
    openSlots: "80",
    evChargingSlots: "60",
    parkingCharge: "₹5,50,000 per slot",
  });

  // Tab 7: Media
  const [mediaFiles, setMediaFiles] = useState<string[]>([
    "Skyview_Master_Brochure.pdf",
    "Tower_A_Floor_Plan.png",
  ]);

  const handlePublish = () => {
    setSaved(true);
    setTimeout(() => {
      router.push("/properties");
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="7-Step Property & Project Builder"
        title="New Property / Project Setup"
        description="Configure project details, towers, unit categories, floors, flats/plots, parking, and media uploads."
        actions={
          <Button variant="outline" onClick={() => router.push("/properties")}>
            Back to Properties
          </Button>
        }
      />

      {/* 7-Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#0f233c] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-6">
          {activeTab === "project" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">1. Project Details</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Project Name *</label>
                  <Input
                    value={project.projectName}
                    onChange={(e) => setProject({ ...project, projectName: e.target.value })}
                    placeholder="e.g. Skyview Residency"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Project Type</label>
                  <Select
                    value={project.projectType}
                    onChange={(e) => setProject({ ...project, projectType: e.target.value })}
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Mixed Use">Mixed Use</option>
                    <option value="Plotted">Plotted Development</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Total Towers</label>
                  <Input
                    value={project.totalTower}
                    onChange={(e) => setProject({ ...project, totalTower: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Project Start Date</label>
                  <Input
                    type="date"
                    value={project.startDate}
                    onChange={(e) => setProject({ ...project, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Expected End Date</label>
                  <Input
                    type="date"
                    value={project.endDate}
                    onChange={(e) => setProject({ ...project, endDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Construction Status</label>
                  <Select
                    value={project.constructionStatus}
                    onChange={(e) => setProject({ ...project, constructionStatus: e.target.value })}
                  >
                    <option value="Pre-Launch">Pre-Launch</option>
                    <option value="Under Construction">Under Construction</option>
                    <option value="Ready to Move">Ready to Move</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Total Cost</label>
                  <Input
                    value={project.totalCost}
                    onChange={(e) => setProject({ ...project, totalCost: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Total Area</label>
                  <Input
                    value={project.totalArea}
                    onChange={(e) => setProject({ ...project, totalArea: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Open Area</label>
                  <Input
                    value={project.openArea}
                    onChange={(e) => setProject({ ...project, openArea: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Built-up Area</label>
                  <Input
                    value={project.builtUpArea}
                    onChange={(e) => setProject({ ...project, builtUpArea: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Road Size</label>
                  <Input
                    value={project.roadSize}
                    onChange={(e) => setProject({ ...project, roadSize: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Total Flats / Units</label>
                  <Input
                    value={project.totalFlats}
                    onChange={(e) => setProject({ ...project, totalFlats: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">RERA Number</label>
                  <Input
                    value={project.reraNumber}
                    onChange={(e) => setProject({ ...project, reraNumber: e.target.value })}
                    placeholder="RC/REP/HARERA/..."
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">State</label>
                  <Input
                    value={project.state}
                    onChange={(e) => setProject({ ...project, state: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">City</label>
                  <Input
                    value={project.city}
                    onChange={(e) => setProject({ ...project, city: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Locality</label>
                  <Input
                    value={project.locality}
                    onChange={(e) => setProject({ ...project, locality: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Address</label>
                  <Input
                    value={project.address}
                    onChange={(e) => setProject({ ...project, address: e.target.value })}
                    placeholder="Plot / Sector / Landmark"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Amenities &amp; Key Features</label>
                  <Input
                    value={`${project.amenities} | ${project.features}`}
                    onChange={(e) => setProject({ ...project, amenities: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "tower" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">2. Tower / Block Configuration</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setTowers([...towers, { name: `Tower ${towers.length + 1}`, floors: 14, unitsPerFloor: 4 }])
                  }
                >
                  <Plus size={14} /> Add Tower
                </Button>
              </div>
              <div className="space-y-2.5">
                {towers.map((tw, idx) => (
                  <div key={idx} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-xs">
                    <span className="font-bold text-slate-900">{tw.name}</span>
                    <span className="text-slate-600">{tw.floors} Floors · {tw.unitsPerFloor} Units/Floor</span>
                    <button
                      onClick={() => setTowers(towers.filter((_, i) => i !== idx))}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "categories" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">3. Unit Categories</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setCategories([...categories, { name: "2 BHK Smart", area: "1,350 sq.ft", basePrice: "₹1.15 Cr" }])
                  }
                >
                  <Plus size={14} /> Add Category
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {categories.map((c, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                    <div className="font-bold text-slate-900">{c.name}</div>
                    <div className="mt-1 text-slate-500">Area: {c.area} · Base Price: {c.basePrice}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "floor" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">4. Floor Configuration &amp; PLC</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Start Floor</label>
                  <Input
                    value={floorConfig.startFloor}
                    onChange={(e) => setFloorConfig({ ...floorConfig, startFloor: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Top Floor</label>
                  <Input
                    value={floorConfig.endFloor}
                    onChange={(e) => setFloorConfig({ ...floorConfig, endFloor: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Floor Rise Charge</label>
                  <Input
                    value={floorConfig.floorRisePerSqFt}
                    onChange={(e) => setFloorConfig({ ...floorConfig, floorRisePerSqFt: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "flats" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">5. Flats / Plots Inventory</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setFlats([
                      ...flats,
                      {
                        unitNo: `A-${1300 + flats.length}`,
                        tower: "Tower A",
                        floor: "13",
                        category: "3 BHK + Study",
                        facing: "North",
                        status: "Available",
                      },
                    ])
                  }
                >
                  <Plus size={14} /> Add Unit
                </Button>
              </div>
              <div className="space-y-2">
                {flats.map((f) => (
                  <div key={f.unitNo} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{f.unitNo}</span> · {f.tower} (Floor {f.floor}) · {f.category}
                    </div>
                    <Badge variant="success">{f.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "parking" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">6. Parking Allocation</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Covered Slots</label>
                  <Input value={parking.coveredSlots} onChange={(e) => setParking({ ...parking, coveredSlots: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Open Slots</label>
                  <Input value={parking.openSlots} onChange={(e) => setParking({ ...parking, openSlots: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">EV Charging Slots</label>
                  <Input value={parking.evChargingSlots} onChange={(e) => setParking({ ...parking, evChargingSlots: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Slot Charge</label>
                  <Input value={parking.parkingCharge} onChange={(e) => setParking({ ...parking, parkingCharge: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {activeTab === "media" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">7. Uploads Media (Images, Brochures &amp; Floor Plans)</h3>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center transition hover:border-[#1e5a91]">
                <ImagePlus size={24} className="text-[#1e5a91]" />
                <span className="mt-2 text-xs font-semibold text-slate-700">
                  Click to attach project images, floor plans or brochures
                </span>
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []).map((f) => f.name);
                    if (files.length) setMediaFiles([...mediaFiles, ...files]);
                  }}
                />
              </label>
              <div className="flex flex-wrap gap-2">
                {mediaFiles.map((file, i) => (
                  <Badge key={i} variant="info">
                    {file}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            {saved ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <CheckCircle2 size={15} /> Project published! Redirecting...
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                All 7 sections are saved into your tenant inventory
              </span>
            )}
            <Button onClick={handlePublish}>Save &amp; Publish Property</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
