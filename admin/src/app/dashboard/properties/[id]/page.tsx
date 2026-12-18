'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Settings2,
  Building2,
  Car,
  Bike,
  UploadCloud,
  Check,
  List,
  Layers,
  ExternalLink,
  CarFront,
  Image as ImageIcon,
  LayoutGrid,
  FileText,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { ProjectDetailsForm } from '@/components/properties/ProjectDetailsForm';
import { BulkFlatsModal } from '@/components/properties/BulkFlatsModal';
import { UnitCategoryModal, type UnitCategoryFull } from '@/components/properties/UnitCategoryModal';
import { cn } from '@/lib/utils';

const TABS = [
  'Project Details',
  'Tower / Block',
  'Unit Categories',
  'Floor',
  'Flats / Plots',
  'Parking',
  'Upload Media',
] as const;

type TabName = (typeof TABS)[number];

interface TowerItem {
  id: number;
  propertyId: number;
  towerName: string;
  towerNumber: string;
  startFloors: number | null;
  endFloors: number | null;
  totalTower: number | null;
}

interface FloorItem {
  id: number;
  propertyId: number;
  towerId: number;
  floorNumber: string;
  floorName: string | null;
  totalFlats: string;
  floorType: string;
  tower: { id: number; towerName: string };
}

interface UnitCategoryItem {
  id: number;
  propertyId: number;
  towerId: number | null;
  name: string;
  unitType: string;
  type: string;
  maxUnitRate: string;
  northFacing: string | null;
  southFacing: string | null;
  eastFacing: string | null;
  westFacing: string | null;
  startFloor: string;
  endFloor: string;
  studyRoom: string;
  servantRoom: string;
  groundFloor: string;
  amenitiesUnit: string;
  carpetArea: string;
  builtUpArea: string;
  superArea: string;
  balconyArea: string;
  commonArea: string;
  wallMeasurement: string;
  totalFlats: string;
  totalWashrooms: string;
  unitCost: string;
  otherCost: string;
  totalCost: string;
  tower: { id: number; towerName: string } | null;
}

interface PlotItem {
  id: number;
  propertyId: number;
  towerId: number | null;
  floorId: number | null;
  unitCategoryId: number;
  plotName: string;
  plotNumber: string;
  costPer: string;
  type: string;
  status: string;
  customerStatus: string;
  tower: { id: number; towerName: string } | null;
  floor: { id: number; floorNumber: string; floorName: string | null } | null;
  unitCategory: UnitCategoryItem;
}

interface ParkingItem {
  id: number;
  propertyId: number;
  towerId: number | null;
  type: 'open' | 'cover' | null;
  floorNumber: number | null;
  parkingName: string;
  parkingType: 'mixed' | 'specific' | null;
  carSpaces: number | null;
  bikeSpaces: number | null;
  tower: { id: number; towerName: string } | null;
}

interface MediaItem {
  id: number;
  propertyId: number;
  mediaName: string;
  description: string | null;
  fileUrl: string | null;
  onlineUrl: string | null;
}

interface PropertyDetail {
  id: number;
  projectName: string;
  totalTower: string | null;
  projectType: string;
  startDate: string;
  endDate: string;
  totalCost: string;
  totalArea: string;
  openArea: string;
  builtUpArea: string;
  roadSize: string;
  status: 'under_construction' | 'in_progress' | 'completed';
  totalFlats: string;
  reraNumber: string;
  address: string;
  stateId: number;
  cityId: number;
  locality: string;
  projectAmenities: string;
  projectFeatures: string;
  image: string;
  towers: TowerItem[];
  unitCategories: UnitCategoryItem[];
  floors: FloorItem[];
  plots: PlotItem[];
  parkings: ParkingItem[];
  media: MediaItem[];
}

const PLOT_STATUSES = [
  'Available',
  'Booked',
  'Blocked',
  'Posession',
  'Transferred',
  'Cancelled',
  'NotForSale',
  'OwnerFlat',
  'Registered',
];

const SALE_COLORS: Array<{ label: string; cls: string }> = [
  { label: 'Available', cls: 'bg-emerald-500 text-white' },
  { label: 'Booked', cls: 'bg-amber-500 text-white' },
  { label: 'Blocked', cls: 'bg-slate-200 text-slate-800' },
  { label: 'Posession', cls: 'bg-sky-500 text-white' },
  { label: 'Transferred', cls: 'bg-pink-500 text-white' },
  { label: 'Cancelled', cls: 'bg-rose-600 text-white' },
  { label: 'NotForSale', cls: 'bg-slate-900 text-white' },
  { label: 'OwnerFlat', cls: 'bg-indigo-500 text-white' },
  { label: 'Registered', cls: 'bg-teal-500 text-white' },
];

function plotStatusVariant(status: string) {
  switch (status) {
    case 'Available':
      return 'success';
    case 'Booked':
      return 'warning';
    case 'Registered':
      return 'teal';
    case 'Posession':
      return 'info';
    case 'OwnerFlat':
      return 'purple';
    default:
      return 'default';
  }
}

export default function PropertyWorkspacePage() {
  const params = useParams();
  const id = Number(params.id);
  const { toast } = useToast();

  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabName>('Project Details');
  const [activeTowerTab, setActiveTowerTab] = useState<number | 'all'>('all');

  // Modals state
  const [towerModal, setTowerModal] = useState<{ open: boolean; item: Partial<TowerItem> | null }>({
    open: false,
    item: null,
  });
  const [floorModal, setFloorModal] = useState<{ open: boolean; item: Partial<FloorItem> | null }>({
    open: false,
    item: null,
  });
  const [catModal, setCatModal] = useState<{ open: boolean; item: Partial<UnitCategoryFull> | null }>({
    open: false,
    item: null,
  });
  const [catMenu, setCatMenu] = useState<{ id: number; top: number; right: number } | null>(null);
  const [bulkFlatsModal, setBulkFlatsModal] = useState<{
    open: boolean;
    cat: UnitCategoryItem | null;
  }>({ open: false, cat: null });
  const [flatsListModal, setFlatsListModal] = useState<{
    open: boolean;
    cat: UnitCategoryItem | null;
  }>({ open: false, cat: null });
  const [plotModal, setPlotModal] = useState<{ open: boolean; item: Partial<PlotItem> | null }>({
    open: false,
    item: null,
  });
  const [parkingModal, setParkingModal] = useState<{
    open: boolean;
    item: Partial<ParkingItem> | null;
  }>({ open: false, item: null });
  const [mediaModal, setMediaModal] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await apiFetch<PropertyDetail>(`/properties/${id}`);
      setProperty(data);
      if (data.towers.length > 0 && activeTowerTab === 'all') {
        setActiveTowerTab(data.towers[0].id);
      }
    } catch (e) {
      toast({ title: 'Load Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const filteredPlots = useMemo(() => {
    if (!property) return [];
    if (activeTowerTab === 'all') return property.plots;
    return property.plots.filter((p) => p.towerId === activeTowerTab);
  }, [property, activeTowerTab]);

  if (loading && !property) {
    return (
      <AdminShell>
        <div className="py-20 text-center text-sm text-muted-foreground">
          Loading project workspace...
        </div>
      </AdminShell>
    );
  }

  if (!property) {
    return (
      <AdminShell>
        <div className="py-20 text-center text-sm text-rose-600">Project not found.</div>
      </AdminShell>
    );
  }

  // --- TOWER COLUMNS ---
  const towerColumns: DataTableColumn<TowerItem>[] = [
    { key: 'id', header: 'ID', sortable: true, sortValue: (r) => r.id, render: (r) => `#${r.id}` },
    {
      key: 'project',
      header: 'Project',
      render: () => <span className="font-semibold">{property.projectName}</span>,
    },
    {
      key: 'towerNumber',
      header: 'Tower Number',
      sortable: true,
      sortValue: (r) => r.towerNumber,
      exportValue: (r) => r.towerNumber,
      render: (r) => <span className="font-mono text-xs">{r.towerNumber}</span>,
    },
    {
      key: 'towerName',
      header: 'Tower Name',
      sortable: true,
      sortValue: (r) => r.towerName,
      exportValue: (r) => r.towerName,
      render: (r) => <span className="font-semibold">{r.towerName}</span>,
    },
    {
      key: 'startFloors',
      header: 'Start Floors',
      render: (r) => r.startFloors ?? 0,
    },
    {
      key: 'endFloors',
      header: 'End Floors',
      render: (r) => r.endFloors ?? 0,
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="default"
            onClick={() => setTowerModal({ open: true, item: r })}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            onClick={async () => {
              if (!confirm(`Delete ${r.towerName}?`)) return;
              await apiFetch(`/towers/${r.id}`, { method: 'DELETE' });
              toast({ title: 'Tower Deleted' });
              load();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  // --- UNIT CATEGORIES COLUMNS ---
  const categoryColumns: DataTableColumn<UnitCategoryItem>[] = [
    { key: 'id', header: 'ID', sortable: true, sortValue: (r) => r.id, render: (r) => `#${r.id}` },
    {
      key: 'name',
      header: 'Unit',
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => <span className="font-bold">{r.name}</span>,
    },
    { key: 'unitType', header: 'Type', render: (r) => r.unitType },
    { key: 'maxUnitRate', header: 'Rate', render: (r) => `₹${r.maxUnitRate}` },
    {
      key: 'facing',
      header: 'Facing',
      render: (r) =>
        r.northFacing || r.southFacing || r.eastFacing || r.westFacing ? (
          <Badge variant="info">Yes</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    { key: 'startFloor', header: 'Start Floor', render: (r) => r.startFloor },
    { key: 'endFloor', header: 'End Floor', render: (r) => r.endFloor },
    { key: 'studyRoom', header: 'Study', render: (r) => r.studyRoom },
    { key: 'carpetArea', header: 'Carpet Ar', render: (r) => r.carpetArea },
    { key: 'superArea', header: 'Super Ar', render: (r) => r.superArea },
    {
      key: 'unitCost',
      header: 'Unit Cost',
      render: (r) => `₹${Number(r.unitCost || 0).toLocaleString('en-IN')}`,
    },
    {
      key: 'otherCost',
      header: 'Other Cost',
      render: (r) => `₹${Number(r.otherCost || 0).toLocaleString('en-IN')}`,
    },
    {
      key: 'totalCost',
      header: 'Total Cost',
      render: (r) => (
        <span className="font-bold">₹{Number(r.totalCost || 0).toLocaleString('en-IN')}</span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="relative">
          <Button
            size="sm"
            variant="teal"
            onClick={(e) => {
              if (catMenu?.id === r.id) {
                setCatMenu(null);
              } else {
                const rect = e.currentTarget.getBoundingClientRect();
                setCatMenu({
                  id: r.id,
                  top: rect.bottom + 6,
                  right: window.innerWidth - rect.right,
                });
              }
            }}
          >
            <Settings2 className="h-3.5 w-3.5" />
          </Button>
          {catMenu?.id === r.id && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setCatMenu(null)} />
              <div
                style={{ top: catMenu.top, right: catMenu.right }}
                className="fixed z-50 w-56 rounded-md border border-border bg-card shadow-2xl overflow-hidden text-xs"
              >
                <div className="bg-[#142746] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white flex items-center justify-between border-b border-[#F28C00]">
                  <span className="truncate">{r.name}</span>
                  <span className="text-[10px] text-[#F28C00]">Actions</span>
                </div>
                <div className="p-1.5 space-y-0.5">
                  <button
                    className="w-full flex items-center gap-2.5 rounded px-2 py-2 hover:bg-[#F5F7FB] dark:hover:bg-muted text-left font-semibold text-[#142746] dark:text-white transition-colors"
                    onClick={() => {
                      setCatMenu(null);
                      setCatModal({
                        open: true,
                        item: { ...r, towerId: r.towerId ? String(r.towerId) : '' } as unknown as Partial<UnitCategoryFull>,
                      });
                    }}
                  >
                    <span className="h-6 w-6 rounded bg-[#F28C00]/15 text-[#F28C00] flex items-center justify-center shrink-0">
                      <Pencil className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex-1">Edit Category</span>
                  </button>
                  <button
                    className="w-full flex items-center gap-2.5 rounded px-2 py-2 hover:bg-[#F5F7FB] dark:hover:bg-muted text-left font-semibold text-[#142746] dark:text-white transition-colors"
                    onClick={() => {
                      setCatMenu(null);
                      setBulkFlatsModal({ open: true, cat: r });
                    }}
                  >
                    <span className="h-6 w-6 rounded bg-[#24569A]/15 text-[#24569A] dark:text-sky-400 flex items-center justify-center shrink-0">
                      <Building2 className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex-1">Add Bulk Flats</span>
                  </button>
                  <button
                    className="w-full flex items-center gap-2.5 rounded px-2 py-2 hover:bg-[#F5F7FB] dark:hover:bg-muted text-left font-semibold text-[#142746] dark:text-white transition-colors"
                    onClick={() => {
                      setCatMenu(null);
                      setFlatsListModal({ open: true, cat: r });
                    }}
                  >
                    <span className="h-6 w-6 rounded bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
                      <List className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex-1">Flats List</span>
                  </button>
                  <div className="my-1 border-t border-border" />
                  <button
                    className="w-full flex items-center gap-2.5 rounded px-2 py-2 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left font-semibold text-rose-600 transition-colors"
                    onClick={async () => {
                      setCatMenu(null);
                      if (!confirm(`Delete ${r.name}?`)) return;
                      await apiFetch(`/unit-categories/${r.id}`, { method: 'DELETE' });
                      toast({ title: 'Category Deleted' });
                      load();
                    }}
                  >
                    <span className="h-6 w-6 rounded bg-rose-500/15 text-rose-600 flex items-center justify-center shrink-0">
                      <Trash2 className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex-1">Delete Category</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ),
    },
  ];

  // --- FLOOR COLUMNS ---
  const floorColumns: DataTableColumn<FloorItem>[] = [
    { key: 'sno', header: 'S.No', render: (_r, idx) => idx + 1 },
    { key: 'project', header: 'Project', render: () => property.projectName },
    { key: 'tower', header: 'Tower', render: (r) => r.tower?.towerName || '—' },
    { key: 'floorNumber', header: 'Floor Number', render: (r) => r.floorNumber },
    { key: 'floorName', header: 'Floor Name', render: (r) => r.floorName || `Floor ${r.floorNumber}` },
    { key: 'floorType', header: 'Floor Type', render: (r) => r.floorType },
    { key: 'totalFlats', header: 'Total Flats/Shop', render: (r) => r.totalFlats },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="default"
            onClick={() => setFloorModal({ open: true, item: r })}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            onClick={async () => {
              if (!confirm(`Delete Floor ${r.floorNumber}?`)) return;
              await apiFetch(`/floors/${r.id}`, { method: 'DELETE' });
              toast({ title: 'Floor Deleted' });
              load();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  // --- PLOTS COLUMNS ---
  const plotColumns: DataTableColumn<PlotItem>[] = [
    {
      key: 'plotName',
      header: 'Floor | Flat | Plot #',
      sortable: true,
      sortValue: (r) => r.plotName,
      render: (r) => (
        <span className="font-bold">
          {r.plotName} {r.floor ? `(F${r.floor.floorNumber})` : ''}
        </span>
      ),
    },
    { key: 'tower', header: 'Tower', render: (r) => r.tower?.towerName || '—' },
    { key: 'type', header: 'Type', render: (r) => r.type },
    { key: 'costPer', header: 'Rate', render: (r) => `₹${r.costPer}` },
    {
      key: 'facing',
      header: 'Facing',
      render: (r) =>
        r.unitCategory?.northFacing || r.unitCategory?.eastFacing ? 'Yes' : '—',
    },
    {
      key: 'status',
      header: 'Sale Status',
      render: (r) => (
        <select
          value={r.status}
          onChange={async (e) => {
            await apiFetch(`/plots/${r.id}/status`, {
              method: 'PATCH',
              body: JSON.stringify({ status: e.target.value }),
            });
            toast({ title: 'Status Updated', description: `${r.plotName} → ${e.target.value}` });
            load();
          }}
          className="h-7 rounded-lg border border-input bg-card px-2 text-xs font-semibold"
        >
          {PLOT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ),
    },
    { key: 'study', header: 'Study', render: (r) => r.unitCategory?.studyRoom || 'No' },
    { key: 'ground', header: 'Ground', render: (r) => r.unitCategory?.groundFloor || 'No' },
    { key: 'superArea', header: 'Super Area', render: (r) => r.unitCategory?.superArea || '—' },
    {
      key: 'totalCost',
      header: 'Total Cost',
      render: (r) =>
        `₹${Number(r.unitCategory?.totalCost || 0).toLocaleString('en-IN')}`,
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="default"
            title="Edit Flat/Plot/Shop"
            onClick={() => setPlotModal({ open: true, item: r })}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            onClick={async () => {
              if (!confirm(`Delete ${r.plotName}?`)) return;
              await apiFetch(`/plots/${r.id}`, { method: 'DELETE' });
              toast({ title: 'Unit Deleted' });
              load();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  // --- PARKING COLUMNS ---
  const parkingColumns: DataTableColumn<ParkingItem>[] = [
    { key: 'sno', header: 'S.No', render: (_r, idx) => idx + 1 },
    { key: 'project', header: 'Project', render: () => property.projectName },
    { key: 'tower', header: 'Tower', render: (r) => r.tower?.towerName || 'Open / All' },
    { key: 'parkingName', header: 'Parking Name', render: (r) => <span className="font-semibold">{r.parkingName}</span> },
    {
      key: 'parkingType',
      header: 'Parking Type',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize">
          {r.parkingType || 'mixed'}
          <Car className="h-3.5 w-3.5 text-amber-600" />
          <Bike className="h-3.5 w-3.5 text-sky-600" />
        </span>
      ),
    },
    { key: 'carSpaces', header: 'Car Space', render: (r) => r.carSpaces ?? 0 },
    { key: 'bikeSpaces', header: 'Bike Space', render: (r) => r.bikeSpaces ?? 0 },
    { key: 'floorNumber', header: 'Floor Number', render: (r) => r.floorNumber ?? '—' },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="default"
            onClick={() => setParkingModal({ open: true, item: r })}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            onClick={async () => {
              if (!confirm(`Delete ${r.parkingName}?`)) return;
              await apiFetch(`/parkings/${r.id}`, { method: 'DELETE' });
              toast({ title: 'Parking Deleted' });
              load();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  // --- MEDIA COLUMNS ---
  const mediaColumns: DataTableColumn<MediaItem>[] = [
    { key: 'project', header: 'Project', render: () => property.projectName },
    { key: 'mediaName', header: 'Name', render: (r) => <span className="font-semibold">{r.mediaName}</span> },
    { key: 'type', header: 'Type', render: (r) => (r.fileUrl ? 'Uploaded File' : 'Online Link') },
    {
      key: 'preview',
      header: 'Preview Media',
      render: (r) =>
        r.fileUrl ? (
          <img src={r.fileUrl} alt={r.mediaName} className="h-10 w-14 rounded-lg object-cover border" />
        ) : (
          <span className="text-muted-foreground text-xs">No file</span>
        ),
    },
    {
      key: 'onlineUrl',
      header: 'Online Media',
      render: (r) =>
        r.onlineUrl ? (
          <a
            href={r.onlineUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:underline"
          >
            Open Link <ExternalLink className="h-3 w-3" />
          </a>
        ) : (
          '—'
        ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <Button
          size="icon"
          variant="destructive"
          onClick={async () => {
            await apiFetch(`/media/${r.id}`, { method: 'DELETE' });
            toast({ title: 'Media Removed' });
            load();
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="space-y-5">
        {/* Executive Dark Navy Project Header */}
        <div className="rounded-xl bg-gradient-to-r from-[#0F1E36] via-[#142746] to-[#1B355B] px-6 py-5 text-white shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/dashboard/properties"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Property List
            </Link>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow-xs',
                property.status === 'completed'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-amber-400 text-[#142746]'
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  property.status === 'completed' ? 'bg-white' : 'bg-[#142746]'
                )}
              />
              {property.status.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {property.projectName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                {property.locality} • {property.projectType} • RERA:{' '}
                <span className="font-mono font-semibold text-amber-300">{property.reraNumber}</span>
              </p>
            </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              {
                label: 'Towers',
                val: property.towers.length,
                icon: Building2,
                cardCls: 'bg-amber-50 border-amber-200',
                iconCls: 'bg-amber-100 text-amber-700 border-amber-200',
                valCls: 'text-amber-950',
                lblCls: 'text-amber-800',
              },
              {
                label: 'Categories',
                val: property.unitCategories.length,
                icon: LayoutGrid,
                cardCls: 'bg-blue-50 border-blue-200',
                iconCls: 'bg-blue-100 text-blue-700 border-blue-200',
                valCls: 'text-blue-950',
                lblCls: 'text-blue-800',
              },
              {
                label: 'Floors',
                val: property.floors.length,
                icon: Layers,
                cardCls: 'bg-emerald-50 border-emerald-200',
                iconCls: 'bg-emerald-100 text-emerald-700 border-emerald-200',
                valCls: 'text-emerald-950',
                lblCls: 'text-emerald-800',
              },
              {
                label: 'Units',
                val: property.plots.length,
                icon: List,
                cardCls: 'bg-violet-50 border-violet-200',
                iconCls: 'bg-violet-100 text-violet-700 border-violet-200',
                valCls: 'text-violet-950',
                lblCls: 'text-violet-800',
              },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className={cn(
                    'rounded-xl border px-4 py-3 flex items-center gap-3 min-w-[136px] shadow-xs',
                    s.cardCls
                  )}
                >
                  <div className={cn('h-10 w-10 rounded-xl border flex items-center justify-center shrink-0', s.iconCls)}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="text-left">
                    <p className={cn('text-xl font-extrabold leading-none tracking-tight tabular-nums', s.valCls)}>
                      {s.val}
                    </p>
                    <p className={cn('text-xs font-semibold mt-1 leading-none', s.lblCls)}>
                      {s.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          </div>
        </div>

        {/* 7-Tab Workspace Card */}
        <Card className="overflow-hidden">
          {/* Colorful Sharp SaaS Tab Bar */}
          <div className="border-b border-border bg-[#F1F5F9] dark:bg-slate-900/60 px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon =
                tab === 'Project Details'
                  ? FileText
                  : tab === 'Tower / Block'
                  ? Building2
                  : tab === 'Unit Categories'
                  ? LayoutGrid
                  : tab === 'Floor'
                  ? Layers
                  : tab === 'Flats / Plots'
                  ? List
                  : tab === 'Parking'
                  ? CarFront
                  : ImageIcon;
              const count =
                tab === 'Tower / Block'
                  ? property.towers.length
                  : tab === 'Unit Categories'
                  ? property.unitCategories.length
                  : tab === 'Floor'
                  ? property.floors.length
                  : tab === 'Flats / Plots'
                  ? property.plots.length
                  : tab === 'Parking'
                  ? property.parkings.length
                  : tab === 'Upload Media'
                  ? property.media.length
                  : null;
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all inline-flex items-center gap-2',
                    isActive
                      ? 'bg-[#142746] text-white shadow-sm'
                      : 'text-[#1E293B] dark:text-slate-200 hover:bg-white dark:hover:bg-card hover:text-[#142746] hover:shadow-2xs'
                  )}
                >
                  <Icon className={cn('h-3.5 w-3.5', isActive ? 'text-[#F28C00]' : 'text-[#24569A] dark:text-sky-400')} />
                  <span>{tab}</span>
                  {count !== null && (
                    <span
                      className={cn(
                        'rounded-md px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums',
                        isActive
                          ? 'bg-[#F28C00] text-[#142746]'
                          : 'bg-slate-200/90 text-[#142746] dark:bg-white/10 dark:text-sky-300'
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <CardContent className="p-5 space-y-5">

            {/* TAB 1: Project Details */}
            {activeTab === 'Project Details' && (
              <ProjectDetailsForm
                initialData={{
                  id: property.id,
                  projectName: property.projectName,
                  totalTower: property.totalTower || '',
                  projectType: property.projectType,
                  startDate: property.startDate,
                  endDate: property.endDate,
                  totalCost: String(property.totalCost),
                  totalArea: property.totalArea,
                  openArea: property.openArea,
                  builtUpArea: property.builtUpArea,
                  roadSize: property.roadSize,
                  status: property.status,
                  totalFlats: property.totalFlats,
                  reraNumber: property.reraNumber,
                  address: property.address,
                  stateId: String(property.stateId),
                  cityId: String(property.cityId),
                  locality: property.locality,
                  projectAmenities: property.projectAmenities,
                  projectFeatures: property.projectFeatures,
                  image: property.image,
                }}
                onSaved={() => load()}
              />
            )}

            {/* TAB 2: Tower / Block */}
            {activeTab === 'Tower / Block' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#142746] dark:text-white">Towers & Blocks</h2>
                    <p className="text-xs text-muted-foreground">Manage building towers and floor ranges</p>
                  </div>
                  <Button size="sm" onClick={() => setTowerModal({ open: true, item: null })}>
                    <Plus className="h-3.5 w-3.5" />
                    Add New Tower
                  </Button>
                </div>
                <DataTable
                  data={property.towers}
                  columns={towerColumns}
                  exportFilename={`${property.projectName}-towers`}
                />
              </div>
            )}

            {/* TAB 3: Unit Categories */}
            {activeTab === 'Unit Categories' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#142746] dark:text-white">Unit Categories</h2>
                    <p className="text-xs text-muted-foreground">Define BHK series, areas, pricing & generate bulk flats</p>
                  </div>
                  <Button size="sm" onClick={() => setCatModal({ open: true, item: null })}>
                    <Plus className="h-3.5 w-3.5" />
                    Add Unit Category
                  </Button>
                </div>
                <DataTable
                  data={property.unitCategories}
                  columns={categoryColumns}
                  showExportButtons={false}
                />
              </div>
            )}

            {/* TAB 4: Floor */}
            {activeTab === 'Floor' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#142746] dark:text-white">Floor Directory</h2>
                    <p className="text-xs text-muted-foreground">Configure floor numbers, names & unit counts per tower</p>
                  </div>
                  <Button size="sm" onClick={() => setFloorModal({ open: true, item: null })}>
                    <Plus className="h-3.5 w-3.5" />
                    Add Floor
                  </Button>
                </div>
                <DataTable data={property.floors} columns={floorColumns} showExportButtons={false} />
              </div>
            )}

            {/* TAB 5: Flats / Plots */}
            {activeTab === 'Flats / Plots' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveTowerTab('all')}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                        activeTowerTab === 'all'
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-card border-border text-muted-foreground hover:bg-muted'
                      )}
                    >
                      All Towers
                    </button>
                    {property.towers.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTowerTab(t.id)}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                          activeTowerTab === t.id
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-card border-border text-muted-foreground hover:bg-muted'
                        )}
                      >
                        {t.towerName}
                      </button>
                    ))}
                  </div>
                  <Button size="sm" onClick={() => setPlotModal({ open: true, item: null })}>
                    <Plus className="h-4 w-4" />
                    Add Flat/Plot
                  </Button>
                </div>
                <DataTable data={filteredPlots} columns={plotColumns} showExportButtons={false} />
              </div>
            )}

            {/* TAB 6: Parking */}
            {activeTab === 'Parking' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button size="sm" onClick={() => setParkingModal({ open: true, item: null })}>
                    <Plus className="h-4 w-4" />
                    Add Parking
                  </Button>
                </div>
                <DataTable
                  data={property.parkings}
                  columns={parkingColumns}
                  showExportButtons={false}
                />
              </div>
            )}

            {/* TAB 7: Upload Media */}
            {activeTab === 'Upload Media' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button size="sm" onClick={() => setMediaModal(true)}>
                    <Plus className="h-4 w-4" />
                    Add New Media
                  </Button>
                </div>
                <DataTable data={property.media} columns={mediaColumns} showExportButtons={false} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* --- CREATE / EDIT TOWER MODAL (Screenshot 9) --- */}
      <TowerFormModal
        open={towerModal.open}
        onClose={() => setTowerModal({ open: false, item: null })}
        propertyId={property.id}
        propertyName={property.projectName}
        initial={towerModal.item}
        onSaved={load}
      />

      {/* --- CREATE / EDIT FLOOR MODAL (Screenshot 15) --- */}
      <FloorFormModal
        open={floorModal.open}
        onClose={() => setFloorModal({ open: false, item: null })}
        propertyId={property.id}
        propertyName={property.projectName}
        towers={property.towers}
        initial={floorModal.item}
        onSaved={load}
      />

      {/* --- CREATE / EDIT UNIT CATEGORY MODAL (Screenshot 10) --- */}
      <UnitCategoryModal
        open={catModal.open}
        onClose={() => setCatModal({ open: false, item: null })}
        propertyId={property.id}
        propertyName={property.projectName}
        towers={property.towers}
        initial={catModal.item}
        onSaved={load}
      />

      {/* --- ADD BULK FLATS MODAL (Screenshots 12 & 13) --- */}
      <BulkFlatsModal
        open={bulkFlatsModal.open}
        onClose={() => setBulkFlatsModal({ open: false, cat: null })}
        propertyId={property.id}
        propertyName={property.projectName}
        towers={property.towers}
        floors={property.floors}
        category={bulkFlatsModal.cat}
        onSaved={load}
      />

      {/* --- FLATS LIST MODAL (Screenshot 14) --- */}
      <Modal
        open={flatsListModal.open}
        onClose={() => setFlatsListModal({ open: false, cat: null })}
        title={`Flats List | ${flatsListModal.cat?.name || 'Flat'}`}
        size="xl"
      >
        <DataTable
          data={property.plots.filter((p) => p.unitCategoryId === flatsListModal.cat?.id)}
          showExportButtons={false}
          columns={[
            { key: 'plotName', header: 'Floor | Flat | Plot #', render: (r) => <span className="font-semibold">{r.plotName}</span> },
            { key: 'tower', header: 'Tower', render: (r) => r.tower?.towerName || '—' },
            { key: 'type', header: 'Type', render: (r) => r.type },
            { key: 'costPer', header: 'Rate', render: (r) => r.costPer },
            {
              key: 'status',
              header: 'Sale Status',
              render: (r) => <Badge variant={plotStatusVariant(r.status)}>{r.status}</Badge>,
            },
            {
              key: 'study',
              header: 'Study',
              render: (r) =>
                r.unitCategory?.studyRoom === 'Yes' ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  'No'
                ),
            },
            { key: 'superArea', header: 'Super Area', render: (r) => r.unitCategory?.superArea || '—' },
            {
              key: 'totalCost',
              header: 'Total Cost',
              render: (r) => Number(r.unitCategory?.totalCost || 0).toLocaleString('en-IN'),
            },
          ]}
        />
      </Modal>

      {/* --- ADD / EDIT FLAT/PLOT/SHOP MODAL --- */}
      <SinglePlotModal
        open={plotModal.open}
        onClose={() => setPlotModal({ open: false, item: null })}
        propertyId={property.id}
        propertyName={property.projectName}
        towers={property.towers}
        floors={property.floors}
        categories={property.unitCategories}
        initial={plotModal.item}
        onSaved={load}
      />

      {/* --- ADD / EDIT PARKING MODAL --- */}
      <ParkingFormModal
        open={parkingModal.open}
        onClose={() => setParkingModal({ open: false, item: null })}
        propertyId={property.id}
        propertyName={property.projectName}
        towers={property.towers}
        floors={property.floors}
        initial={parkingModal.item}
        onSaved={load}
      />

      {/* --- UPLOAD MEDIA MODAL --- */}
      <MediaFormModal
        open={mediaModal}
        onClose={() => setMediaModal(false)}
        propertyId={property.id}
        propertyName={property.projectName}
        onSaved={load}
      />
    </AdminShell>
  );
}

// --- Sub-Modals ---

function TowerFormModal({
  open,
  onClose,
  propertyId,
  propertyName,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  propertyId: number;
  propertyName: string;
  initial: Partial<TowerItem> | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [towerName, setTowerName] = useState('');
  const [towerNumber, setTowerNumber] = useState('');
  const [startFloors, setStartFloors] = useState('0');
  const [endFloors, setEndFloors] = useState('10');
  const [totalTower, setTotalTower] = useState('1');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTowerName(initial?.towerName || '');
    setTowerNumber(initial?.towerNumber || '');
    setStartFloors(String(initial?.startFloors ?? 0));
    setEndFloors(String(initial?.endFloors ?? 10));
    setTotalTower(String(initial?.totalTower ?? 1));
  }, [open, initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId,
        towerName,
        towerNumber,
        startFloors: Number(startFloors),
        endFloors: Number(endFloors),
        totalTower: Number(totalTower),
      };
      if (initial?.id) {
        await apiFetch(`/towers/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Tower Updated' });
      } else {
        await apiFetch('/towers', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Tower Created' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial?.id ? 'Edit Tower' : 'Create Tower'}
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="tower-form" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="tower-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Project</label>
          <Input value={propertyName} disabled />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Total Tower/Block</label>
          <Input type="number" value={totalTower} onChange={(e) => setTotalTower(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Tower Name *</label>
          <Input
            required
            placeholder="e.g. Tower A - Block 1"
            value={towerName}
            onChange={(e) => setTowerName(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Tower Number *</label>
            <Input
              required
              placeholder="TWN01"
              value={towerNumber}
              onChange={(e) => setTowerNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Start Floor</label>
            <Input type="number" value={startFloors} onChange={(e) => setStartFloors(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">End Floor</label>
            <Input type="number" value={endFloors} onChange={(e) => setEndFloors(e.target.value)} />
          </div>
        </div>
      </form>
    </Modal>
  );
}

function FloorFormModal({
  open,
  onClose,
  propertyId,
  propertyName,
  towers,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  propertyId: number;
  propertyName: string;
  towers: TowerItem[];
  initial: Partial<FloorItem> | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [towerId, setTowerId] = useState('');
  const [floorNumber, setFloorNumber] = useState('1');
  const [floorName, setFloorName] = useState('Floor 1');
  const [totalFlats, setTotalFlats] = useState('6');
  const [floorType, setFloorType] = useState('Residential');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTowerId(initial?.towerId ? String(initial.towerId) : towers[0] ? String(towers[0].id) : '');
    setFloorNumber(initial?.floorNumber || '1');
    setFloorName(initial?.floorName || 'Floor 1');
    setTotalFlats(initial?.totalFlats || '6');
    setFloorType(initial?.floorType || 'Residential');
  }, [open, initial, towers]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId,
        towerId: Number(towerId),
        floorNumber,
        floorName,
        totalFlats,
        floorType,
      };
      if (initial?.id) {
        await apiFetch(`/floors/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Floor Updated' });
      } else {
        await apiFetch('/floors', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Floor Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial?.id ? 'Edit Floor' : 'Add Floor'}
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="floor-form" disabled={saving}>
            {saving ? 'Saving...' : initial?.id ? 'Update' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="floor-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Project</label>
          <Input value={propertyName} disabled />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Select Tower *</label>
          <select
            required
            value={towerId}
            onChange={(e) => setTowerId(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
          >
            {towers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.towerName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Floor Number *</label>
          <Input required value={floorNumber} onChange={(e) => setFloorNumber(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Floor Name</label>
          <Input value={floorName} onChange={(e) => setFloorName(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Total Flats/Shop</label>
          <Input value={totalFlats} onChange={(e) => setTotalFlats(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Floor Type</label>
          <select
            value={floorType}
            onChange={(e) => setFloorType(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
          >
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
            <option value="Parking">Parking</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}

function SinglePlotModal({
  open,
  onClose,
  propertyId,
  propertyName,
  towers,
  floors,
  categories,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  propertyId: number;
  propertyName: string;
  towers: TowerItem[];
  floors: FloorItem[];
  categories: UnitCategoryItem[];
  initial: Partial<PlotItem> | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [towerId, setTowerId] = useState('');
  const [floorId, setFloorId] = useState('');
  const [unitCategoryId, setUnitCategoryId] = useState('');
  const [plotName, setPlotName] = useState('');
  const [plotNumber, setPlotNumber] = useState('');
  const [costPer, setCostPer] = useState('4800');
  const [type, setType] = useState('Residential');
  const [status, setStatus] = useState('Available');
  const [customerStatus, setCustomerStatus] = useState('Available');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTowerId(initial?.towerId ? String(initial.towerId) : towers[0] ? String(towers[0].id) : '');
    setFloorId(initial?.floorId ? String(initial.floorId) : floors[0] ? String(floors[0].id) : '');
    setUnitCategoryId(
      initial?.unitCategoryId
        ? String(initial.unitCategoryId)
        : categories[0]
        ? String(categories[0].id)
        : ''
    );
    setPlotName(initial?.plotName || '');
    setPlotNumber(initial?.plotNumber || '');
    setCostPer(initial?.costPer || '4800');
    setType(initial?.type || 'Residential');
    setStatus(initial?.status || 'Available');
    setCustomerStatus(initial?.customerStatus || initial?.status || 'Available');
  }, [open, initial, towers, floors, categories]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId,
        towerId: towerId ? Number(towerId) : undefined,
        floorId: floorId ? Number(floorId) : undefined,
        unitCategoryId: Number(unitCategoryId),
        plotName,
        plotNumber,
        costPer,
        type,
        status,
        customerStatus,
      };
      if (initial?.id) {
        await apiFetch(`/plots/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Flat / Plot Updated' });
      } else {
        await apiFetch('/plots', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Flat / Plot Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial?.id ? `Edit : Flat/Plot/Shop — ${initial.plotName}` : 'Add Flat / Plot / Shop'}
      size="xl"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="plot-form" disabled={saving}>
            {saving ? 'Saving...' : initial?.id ? 'Update' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="plot-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Project</label>
            <Input value={propertyName} disabled />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Select Tower</label>
            <select
              value={towerId}
              onChange={(e) => setTowerId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {towers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.towerName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Select Floor</label>
            <select
              value={floorId}
              onChange={(e) => setFloorId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {floors.map((f) => (
                <option key={f.id} value={f.id}>
                  Floor {f.floorNumber}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Flat/Plot Name *</label>
            <Input
              required
              placeholder="Flat 101"
              value={plotName}
              onChange={(e) => setPlotName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Flat/Plot Number *</label>
            <Input
              required
              placeholder="101"
              value={plotNumber}
              onChange={(e) => setPlotNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Sq.Ft. Rate *</label>
            <Input required value={costPer} onChange={(e) => setCostPer(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Unit Category *</label>
            <select
              required
              value={unitCategoryId}
              onChange={(e) => setUnitCategoryId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.unitType})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Flat / Plot / Shop Type</label>
            <Input
              placeholder="Residential / Commercial"
              value={type}
              onChange={(e) => setType(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Flat Sale Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {PLOT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Flat Sale Status (Customer Display)
            </label>
            <select
              value={customerStatus}
              onChange={(e) => setCustomerStatus(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {PLOT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">Flat Sale Colors:</p>
          <div className="flex flex-wrap gap-1.5">
            {SALE_COLORS.map((c) => (
              <span
                key={c.label}
                className={cn('px-2.5 py-1 rounded-md text-[11px] font-bold', c.cls)}
              >
                {c.label}
              </span>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}

function ParkingFormModal({
  open,
  onClose,
  propertyId,
  propertyName,
  towers,
  floors,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  propertyId: number;
  propertyName: string;
  towers: TowerItem[];
  floors: FloorItem[];
  initial: Partial<ParkingItem> | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [towerId, setTowerId] = useState('');
  const [parkingName, setParkingName] = useState('');
  const [parkingType, setParkingType] = useState<'mixed' | 'specific'>('mixed');
  const [type, setType] = useState<'open' | 'cover'>('cover');
  const [carSpaces, setCarSpaces] = useState('20');
  const [bikeSpaces, setBikeSpaces] = useState('30');
  const [floorNumber, setFloorNumber] = useState('0');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTowerId(initial?.towerId ? String(initial.towerId) : towers[0] ? String(towers[0].id) : '');
    setParkingName(initial?.parkingName || '');
    setParkingType(initial?.parkingType || 'mixed');
    setType(initial?.type || 'cover');
    setCarSpaces(String(initial?.carSpaces ?? 20));
    setBikeSpaces(String(initial?.bikeSpaces ?? 30));
    setFloorNumber(String(initial?.floorNumber ?? 0));
  }, [open, initial, towers]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId,
        towerId: towerId ? Number(towerId) : undefined,
        parkingName,
        parkingType,
        type,
        carSpaces: Number(carSpaces),
        bikeSpaces: Number(bikeSpaces),
        floorNumber: Number(floorNumber),
      };
      if (initial?.id) {
        await apiFetch(`/parkings/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Parking Updated' });
      } else {
        await apiFetch('/parkings', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Parking Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial?.id ? 'Edit Parking' : 'Add Parking'}
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="parking-form" disabled={saving}>
            {saving ? 'Saving...' : initial?.id ? 'Update' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="parking-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-6 text-xs font-semibold">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="parkingCat"
              checked={type === 'open'}
              onChange={() => setType('open')}
              className="accent-amber-600"
            />
            Open Parking
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="parkingCat"
              checked={type === 'cover'}
              onChange={() => setType('cover')}
              className="accent-amber-600"
            />
            Covered Parking
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Project</label>
            <Input value={propertyName} disabled />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Select Tower</label>
            <select
              value={towerId}
              onChange={(e) => setTowerId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="">Open / General</option>
              {towers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.towerName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Select Floor</label>
            <select
              value={floorNumber}
              onChange={(e) => setFloorNumber(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="0">0 (Basement / Ground)</option>
              {floors.map((f) => (
                <option key={f.id} value={f.floorNumber}>
                  Floor {f.floorNumber}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Parking Name *</label>
            <Input
              required
              placeholder="B0|Parking-0|C|B"
              value={parkingName}
              onChange={(e) => setParkingName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Parking Type</label>
            <select
              value={parkingType}
              onChange={(e) => setParkingType(e.target.value as 'mixed' | 'specific')}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="mixed">Mixed Parking</option>
              <option value="specific">Specific Parking</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Car</label>
            <Input type="number" value={carSpaces} onChange={(e) => setCarSpaces(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Bike</label>
            <Input type="number" value={bikeSpaces} onChange={(e) => setBikeSpaces(e.target.value)} />
          </div>
        </div>

        <div className="rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/70 dark:bg-sky-950/30 p-3 text-xs text-sky-800 dark:text-sky-200">
          <strong>Note:</strong> When you change the <strong>Floor Number</strong> or{' '}
          <strong>Parking Type</strong>, keep a clean parking name; prefix and suffix conventions can
          be updated directly.
        </div>
      </form>
    </Modal>
  );
}

function MediaFormModal({
  open,
  onClose,
  propertyId,
  propertyName,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  propertyId: number;
  propertyName: string;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [mediaName, setMediaName] = useState('');
  const [mediaType, setMediaType] = useState('Image');
  const [description, setDescription] = useState('');
  const [onlineUrl, setOnlineUrl] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch<{ url: string }>('/properties/upload', { method: 'POST', body: fd });
      setFileUrl(res.url);
      toast({ title: 'Media Uploaded' });
    } catch (e) {
      toast({ title: 'Upload Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/media', {
        method: 'POST',
        body: JSON.stringify({
          propertyId,
          mediaName,
          description: description || mediaType,
          onlineUrl,
          fileUrl,
        }),
      });
      toast({ title: 'Media Saved' });
      setMediaName('');
      setDescription('');
      setOnlineUrl('');
      setFileUrl('');
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Upload Media"
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="media-form" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="media-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Project</label>
          <Input value={propertyName} disabled />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Media Name *</label>
            <Input
              required
              placeholder="e.g. Project Brochure / Elevation"
              value={mediaName}
              onChange={(e) => setMediaName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <Input
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Media Type</label>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="Image">Image</option>
              <option value="PDF Brochure">PDF Brochure</option>
              <option value="Floor Plan">Floor Plan</option>
              <option value="Video Link">Video Link</option>
            </select>
          </div>
          <p className="text-xs text-muted-foreground pb-2">
            Upload File Must be (.jpg | .png | .jpeg | .pdf) formats
          </p>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Media File</label>
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-6 cursor-pointer hover:border-amber-500 transition-colors">
            <UploadCloud className="h-7 w-7 text-amber-600 mb-1.5" />
            <span className="text-xs font-semibold">
              {uploading
                ? 'Uploading...'
                : fileUrl
                ? `Uploaded: ${fileUrl}`
                : 'Drag and drop a file here or click'}
            </span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Online URL</label>
          <Input
            placeholder="Online Web Link"
            value={onlineUrl}
            onChange={(e) => setOnlineUrl(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}
