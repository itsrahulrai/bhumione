'use client';

import React, { useEffect, useState } from 'react';
import { CloudUpload, Download, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';

interface ParsedLead {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  budget: string;
  sourceOfInquiry: string;
  status: 'hot' | 'warm' | 'cold';
}

interface MastersData {
  users: Array<{ id: number; firstName: string; lastName: string }>;
  states: Array<{ id: number; name: string }>;
  cities: Array<{ id: number; city: string; stateId: number }>;
}

interface PropertyOpt {
  id: number;
  projectName: string;
}

interface PlotOpt {
  id: number;
  propertyId: number | null;
  towerId: number | null;
  plotName: string;
}

export default function BulkLeadsPage() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<ParsedLead[]>([]);
  const [masters, setMasters] = useState<MastersData | null>(null);
  const [properties, setProperties] = useState<PropertyOpt[]>([]);
  const [plots, setPlots] = useState<PlotOpt[]>([]);
  const [propertyId, setPropertyId] = useState('');
  const [assignId, setAssignId] = useState('');
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<MastersData>('/settings/masters'),
      apiFetch<PropertyOpt[]>('/properties'),
      apiFetch<PlotOpt[]>('/plots'),
    ])
      .then(([m, props, plts]) => {
        setMasters(m);
        setProperties(props);
        setPlots(plts);
        if (props[0]) setPropertyId(String(props[0].id));
        if (m.users[0]) setAssignId(String(m.users[0].id));
      })
      .catch(() => null);
  }, []);

  function downloadTemplate() {
    const csv = [
      'firstName,lastName,email,mobile,budget,sourceOfInquiry,status',
      'Aarav,Sharma,aarav@example.com,9876543210,6500000,Website,hot',
      'Priya,Verma,priya@example.com,9811223344,5200000,Facebook Ads,warm',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bhumione-leads-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        toast({ title: 'Empty CSV', description: 'Add at least one data row.', type: 'error' });
        return;
      }
      const rows = lines.slice(1).map((line) => {
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        const st = (cols[6] || 'warm').toLowerCase();
        return {
          firstName: cols[0] || 'Lead',
          lastName: cols[1] || 'User',
          email: cols[2] || 'lead@example.com',
          mobile: cols[3] || '9999999999',
          budget: cols[4] || '5000000',
          sourceOfInquiry: cols[5] || 'Bulk Import',
          status: (['hot', 'warm', 'cold'].includes(st) ? st : 'warm') as 'hot' | 'warm' | 'cold',
        };
      });
      setLeads(rows);
      toast({ title: 'CSV Parsed', description: `${rows.length} leads ready for preview.` });
    };
    reader.readAsText(file);
  }

  async function handleImport() {
    if (!leads.length || !propertyId || !assignId || !masters) return;
    const targetPlot = plots.find((p) => String(p.propertyId) === propertyId) || plots[0];
    if (!targetPlot || !targetPlot.towerId) {
      toast({
        title: 'Project Needs Tower & Unit',
        description: 'Selected project must have at least one tower and unit.',
        type: 'error',
      });
      return;
    }

    setImporting(true);
    try {
      const stateId = masters.states[0]?.id || 1;
      const cityId = masters.cities[0]?.id || 1;
      const today = new Date().toISOString().slice(0, 10);

      const payload = leads.map((l) => ({
        ...l,
        assignId: Number(assignId),
        street: 'NA',
        town: 'NA',
        stateId,
        cityId,
        inquiryDate: today,
        propertyId: Number(propertyId),
        towerId: targetPlot.towerId!,
        floorId: '1',
        flatId: targetPlot.id,
      }));

      const res = await apiFetch<{ inserted: number }>('/enquiries/bulk', {
        method: 'POST',
        body: JSON.stringify({ leads: payload }),
      });
      toast({
        title: 'Bulk Import Complete',
        description: `${res.inserted} leads imported into Sales Inquiry.`,
      });
      setLeads([]);
    } catch (e) {
      toast({ title: 'Import Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setImporting(false);
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
              <CloudUpload className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
                Bulk Leads Upload
              </h1>
              <p className="text-xs text-muted-foreground">
                Import hundreds of customer enquiries from CSV / Excel in seconds
              </p>
            </div>
          </div>
          <Button variant="teal" size="sm" onClick={downloadTemplate}>
            <Download className="h-4 w-4" />
            Download CSV Template
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Upload Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Target Project</label>
                <select
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.projectName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Assign To Sales Executive</label>
                <select
                  value={assignId}
                  onChange={(e) => setAssignId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  {masters?.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.firstName} {u.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 p-8 cursor-pointer hover:border-amber-500 transition-colors text-center">
                <FileSpreadsheet className="h-9 w-9 text-amber-600 mb-2" />
                <span className="text-xs font-bold text-foreground">Click to select CSV file</span>
                <span className="text-[11px] text-muted-foreground mt-1">
                  Columns: firstName, lastName, email, mobile, budget, sourceOfInquiry, status
                </span>
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
              </label>

              {leads.length > 0 && (
                <Button className="w-full" variant="teal" disabled={importing} onClick={handleImport}>
                  <CheckCircle2 className="h-4 w-4" />
                  {importing ? 'Importing...' : `Import ${leads.length} Leads`}
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Parsed Leads Preview ({leads.length})</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {leads.length === 0 ? (
                <div className="py-16 text-center text-sm text-muted-foreground">
                  Upload a CSV file on the left to preview leads before importing.
                </div>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-border uppercase text-muted-foreground">
                    <tr>
                      <th className="py-2.5 px-3">Name</th>
                      <th className="py-2.5 px-3">Mobile</th>
                      <th className="py-2.5 px-3">Email</th>
                      <th className="py-2.5 px-3">Source</th>
                      <th className="py-2.5 px-3">Budget</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {leads.map((l, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-semibold">
                          {l.firstName} {l.lastName}
                        </td>
                        <td className="py-2.5 px-3">{l.mobile}</td>
                        <td className="py-2.5 px-3">{l.email}</td>
                        <td className="py-2.5 px-3">{l.sourceOfInquiry}</td>
                        <td className="py-2.5 px-3">₹{Number(l.budget).toLocaleString('en-IN')}</td>
                        <td className="py-2.5 px-3">
                          <Badge
                            variant={
                              l.status === 'hot' ? 'danger' : l.status === 'warm' ? 'warning' : 'info'
                            }
                          >
                            {l.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
