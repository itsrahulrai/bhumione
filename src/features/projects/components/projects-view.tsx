"use client";

import { useState } from "react";
import { Building, ShieldCheck, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/layout/page-header";
import type { BuilderProject, ProjectUnit } from "@/types/real-estate";
import { formatINRCompact, formatNumber } from "@/lib/formatters";

const INITIAL_PROJECTS: BuilderProject[] = [
  {
    id: "PRJ-01",
    name: "Skyview Residency · Tower A",
    builder: "Aarav Developers",
    city: "Gurugram (Sector 65)",
    reraId: "RC/REP/HARERA/GGM/712",
    possession: "Dec 2027",
    totalUnits: 12,
    soldUnits: 5,
    units: [
      { id: "U1", unitNo: "A-1201", floor: 12, config: "4 BHK", areaSqFt: 3420, price: 38500000, status: "Available" },
      { id: "U2", unitNo: "A-1202", floor: 12, config: "4 BHK", areaSqFt: 3420, price: 38500000, status: "Booked" },
      { id: "U3", unitNo: "A-1101", floor: 11, config: "3 BHK", areaSqFt: 2450, price: 26500000, status: "Available" },
      { id: "U4", unitNo: "A-1102", floor: 11, config: "3 BHK", areaSqFt: 2450, price: 26500000, status: "Hold" },
      { id: "U5", unitNo: "A-1001", floor: 10, config: "3 BHK", areaSqFt: 2450, price: 25800000, status: "Sold" },
      { id: "U6", unitNo: "A-1002", floor: 10, config: "3 BHK", areaSqFt: 2450, price: 25800000, status: "Sold" },
      { id: "U7", unitNo: "A-901", floor: 9, config: "3 BHK", areaSqFt: 2450, price: 25200000, status: "Available" },
      { id: "U8", unitNo: "A-902", floor: 9, config: "4 BHK", areaSqFt: 3420, price: 37200000, status: "Booked" },
    ],
  },
  {
    id: "PRJ-02",
    name: "Aurelia Crest · Phase II",
    builder: "HBS Infra LLP",
    city: "Noida (Sector 150)",
    reraId: "UPRERAPRJ902411",
    possession: "Mar 2028",
    totalUnits: 16,
    soldUnits: 7,
    units: [
      { id: "U9", unitNo: "B-801", floor: 8, config: "3 BHK", areaSqFt: 2150, price: 19800000, status: "Available" },
      { id: "U10", unitNo: "B-802", floor: 8, config: "3 BHK", areaSqFt: 2150, price: 19800000, status: "Hold" },
      { id: "U11", unitNo: "B-701", floor: 7, config: "2 BHK", areaSqFt: 1480, price: 13200000, status: "Sold" },
      { id: "U12", unitNo: "B-702", floor: 7, config: "2 BHK", areaSqFt: 1480, price: 13200000, status: "Available" },
    ],
  },
];

const UNIT_STYLE: Record<ProjectUnit["status"], string> = {
  Available: "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/80",
  Hold: "border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100/80",
  Booked: "border-blue-200 bg-blue-50/70 text-blue-800",
  Sold: "border-slate-200 bg-slate-100 text-slate-500",
};

export function ProjectsView() {
  const [projects, setProjects] = useState<BuilderProject[]>(INITIAL_PROJECTS);
  const [selectedUnit, setSelectedUnit] = useState<{
    projectId: string;
    projectName: string;
    unit: ProjectUnit;
  } | null>(null);

  const updateUnitStatus = (projectId: string, unitId: string, status: ProjectUnit["status"]) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id !== projectId
          ? p
          : {
              ...p,
              units: p.units.map((u) => (u.id === unitId ? { ...u, status } : u)),
            }
      )
    );
    setSelectedUnit(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Builders & Tower Inventory"
        title="Projects, Towers & Units"
        description="Manage developer projects, RERA approvals, and real-time floor/unit availability matrix."
      />

      <div className="space-y-6">
        {projects.map((project) => (
          <Card key={project.id}>
            <CardContent className="p-5">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-[#1e5a91]">
                    <Building size={19} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">{project.name}</h2>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{project.builder}</span>
                      <span>·</span>
                      <span>{project.city}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <ShieldCheck size={13} /> {project.reraId}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="info">Possession: {project.possession}</Badge>
                  <Badge variant="neutral">
                    {project.soldUnits}/{project.totalUnits} Sold
                  </Badge>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Layers size={13} /> Unit Matrix:
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Hold
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Booked
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Sold
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                {project.units.map((unit) => (
                  <button
                    key={unit.id}
                    onClick={() =>
                      setSelectedUnit({
                        projectId: project.id,
                        projectName: project.name,
                        unit,
                      })
                    }
                    className={`rounded-xl border p-3 text-left transition ${UNIT_STYLE[unit.status]}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{unit.unitNo}</span>
                      <span className="text-[10px] font-semibold uppercase">{unit.status}</span>
                    </div>
                    <div className="mt-1 text-[11px] font-medium">
                      {unit.config} · {formatNumber(unit.areaSqFt)} sq.ft
                    </div>
                    <div className="mt-1 text-xs font-bold">{formatINRCompact(unit.price)}</div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        open={!!selectedUnit}
        onClose={() => setSelectedUnit(null)}
        title={selectedUnit ? `Unit ${selectedUnit.unit.unitNo}` : ""}
        subtitle={selectedUnit?.projectName}
      >
        {selectedUnit && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
              <div>
                <div className="text-slate-400">Configuration</div>
                <div className="mt-0.5 font-bold text-slate-900">{selectedUnit.unit.config}</div>
              </div>
              <div>
                <div className="text-slate-400">Carpet Area</div>
                <div className="mt-0.5 font-bold text-slate-900">
                  {formatNumber(selectedUnit.unit.areaSqFt)} sq.ft
                </div>
              </div>
              <div>
                <div className="text-slate-400">Unit Price</div>
                <div className="mt-0.5 font-bold text-[#1e5a91]">
                  {formatINRCompact(selectedUnit.unit.price)}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Current Status</div>
                <div className="mt-0.5 font-bold text-slate-900">{selectedUnit.unit.status}</div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                onClick={() =>
                  updateUnitStatus(selectedUnit.projectId, selectedUnit.unit.id, "Available")
                }
              >
                Release to Available
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  updateUnitStatus(selectedUnit.projectId, selectedUnit.unit.id, "Hold")
                }
              >
                Place on Hold
              </Button>
              <Button
                onClick={() =>
                  updateUnitStatus(selectedUnit.projectId, selectedUnit.unit.id, "Booked")
                }
              >
                Mark Booked
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
