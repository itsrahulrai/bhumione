'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Database,
  HardDrive,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

type StorageDriver = 'local' | 'r2' | 's3' | 'cloudinary';

interface StorageConfigState {
  activeDriver: StorageDriver;
  r2: {
    bucket: string;
    region: string;
    endpoint: string;
    accessKeyId: string;
    secretAccessKey: string;
    publicUrl: string;
    configured?: boolean;
  };
  s3: {
    bucket: string;
    region: string;
    endpoint: string;
    accessKeyId: string;
    secretAccessKey: string;
    publicUrl: string;
    configured?: boolean;
  };
  cloudinary: {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
    folder: string;
    configured?: boolean;
  };
}

const EMPTY_CFG: StorageConfigState = {
  activeDriver: 'local',
  r2: { bucket: '', region: 'auto', endpoint: '', accessKeyId: '', secretAccessKey: '', publicUrl: '' },
  s3: { bucket: '', region: 'ap-south-1', endpoint: '', accessKeyId: '', secretAccessKey: '', publicUrl: '' },
  cloudinary: { cloudName: '', apiKey: '', apiSecret: '', folder: 'bhumione' },
};

export function MediaStoragePanel() {
  const { toast } = useToast();
  const [cfg, setCfg] = useState<StorageConfigState>(EMPTY_CFG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingDriver, setTestingDriver] = useState<StorageDriver | null>(null);
  const [migrating, setMigrating] = useState(false);
  const [migrateResult, setMigrateResult] = useState<{
    activeDriver: string;
    totalScanned: number;
    migrated: number;
    skipped: number;
    failed: number;
  } | null>(null);

  async function loadConfig() {
    setLoading(true);
    try {
      const res = await apiFetch<StorageConfigState>('/settings/storage');
      setCfg(res);
    } catch (e) {
      toast({ title: 'Failed to load storage config', description: (e as Error).message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConfig();
  }, []);

  async function handleSave(nextCfg?: StorageConfigState) {
    const payload = nextCfg || cfg;
    setSaving(true);
    try {
      const res = await apiFetch<StorageConfigState>('/settings/storage', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setCfg(res);
      toast({
        title: 'Storage Settings Saved',
        description: `Active storage provider is now "${res.activeDriver.toUpperCase()}". Existing media URLs remain intact.`,
      });
    } catch (e) {
      toast({ title: 'Save Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTest(driver: StorageDriver) {
    setTestingDriver(driver);
    try {
      // Save latest inputs first so test uses current credentials
      const saved = await apiFetch<StorageConfigState>('/settings/storage', {
        method: 'PUT',
        body: JSON.stringify(cfg),
      });
      setCfg(saved);
      const res = await apiFetch<{ ok: boolean; message: string }>('/settings/storage/test', {
        method: 'POST',
        body: JSON.stringify({ driver }),
      });
      toast({ title: 'Connection Verified', description: res.message });
    } catch (e) {
      toast({ title: 'Connection Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setTestingDriver(null);
    }
  }

  async function handleMigrate() {
    setMigrating(true);
    try {
      const res = await apiFetch<{
        activeDriver: string;
        totalScanned: number;
        migrated: number;
        skipped: number;
        failed: number;
      }>('/settings/storage/migrate', { method: 'POST' });
      setMigrateResult(res);
      toast({
        title: 'Zero-Loss Migration Complete',
        description: `Migrated ${res.migrated} of ${res.totalScanned} media records to ${res.activeDriver.toUpperCase()}.`,
      });
    } catch (e) {
      toast({ title: 'Migration Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setMigrating(false);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-xs text-slate-500">
          Loading storage configuration...
        </CardContent>
      </Card>
    );
  }

  const drivers: Array<{
    id: StorageDriver;
    name: string;
    desc: string;
    badge: string;
    configured: boolean;
  }> = [
    {
      id: 'local',
      name: 'Local Server Disk',
      desc: 'Default /uploads folder on VPS',
      badge: 'Default',
      configured: true,
    },
    {
      id: 'r2',
      name: 'Cloudflare R2',
      desc: 'Zero egress fee + global CDN',
      badge: 'Recommended',
      configured: Boolean(cfg.r2.configured),
    },
    {
      id: 's3',
      name: 'AWS S3',
      desc: 'Amazon S3 enterprise bucket',
      badge: 'Enterprise',
      configured: Boolean(cfg.s3.configured),
    },
    {
      id: 'cloudinary',
      name: 'Cloudinary',
      desc: 'Auto WebP optimize & resize CDN',
      badge: 'Smart CDN',
      configured: Boolean(cfg.cloudinary.configured),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Active Provider Switcher + Zero-Loss Migration */}
      <Card className="overflow-hidden border-slate-200">
        <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-sm font-bold text-[#142746] flex items-center gap-2">
              <Cloud className="h-4 w-4 text-blue-600" />
              Active Media Storage Provider
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Switch anytime between Local, Cloudflare R2, AWS S3 &amp; Cloudinary without losing any existing project images.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={migrating}
              onClick={handleMigrate}
              className="border-blue-200 bg-blue-50/70 text-blue-700 hover:bg-blue-100"
            >
              <RefreshCw className={cn('h-3.5 w-3.5 mr-1.5', migrating && 'animate-spin')} />
              {migrating ? 'Migrating...' : `Migrate Existing Media to ${cfg.activeDriver.toUpperCase()}`}
            </Button>
            <Button type="button" size="sm" onClick={() => handleSave()} disabled={saving}>
              <Save className="h-3.5 w-3.5 mr-1.5" />
              {saving ? 'Saving...' : 'Save Storage Settings'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {drivers.map((d) => {
              const active = cfg.activeDriver === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setCfg({ ...cfg, activeDriver: d.id })}
                  className={cn(
                    'rounded-xl border p-3.5 text-left transition relative',
                    active
                      ? 'border-[#142746] bg-[#142746]/[0.04] ring-1 ring-[#142746]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#142746]">{d.name}</span>
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5 text-[10px] font-bold',
                        active ? 'bg-[#142746] text-white' : 'bg-slate-100 text-slate-600'
                      )}
                    >
                      {active ? 'ACTIVE' : d.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">{d.desc}</p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold">
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full',
                        d.configured ? 'bg-emerald-500' : 'bg-amber-400'
                      )}
                    />
                    <span className={d.configured ? 'text-emerald-700' : 'text-amber-700'}>
                      {d.configured ? 'Ready' : 'Needs Credentials'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {migrateResult && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Migration to <strong>{migrateResult.activeDriver.toUpperCase()}</strong> complete:
              </span>
              <span className="tabular-nums">
                Scanned: <strong>{migrateResult.totalScanned}</strong> • Migrated:{' '}
                <strong>{migrateResult.migrated}</strong> • Already on target:{' '}
                <strong>{migrateResult.skipped}</strong> • Failed: <strong>{migrateResult.failed}</strong>
              </span>
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-[11px] text-slate-600 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              All API secrets are encrypted with AES-256-GCM on the server. Existing image URLs in MySQL keep working even after switching providers, and clicking <strong>Migrate Existing Media</strong> safely copies all previous files to the newly active provider.
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 3 Provider Credential Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 1. Cloudflare R2 */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold text-[#142746] flex items-center gap-2">
              <Database className="h-4 w-4 text-orange-500" />
              Cloudflare R2
            </CardTitle>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-[11px]"
              disabled={testingDriver === 'r2'}
              onClick={() => handleTest('r2')}
            >
              {testingDriver === 'r2' ? 'Testing...' : 'Test R2'}
            </Button>
          </CardHeader>
          <CardContent className="p-4 space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Bucket Name</label>
              <Input
                value={cfg.r2.bucket}
                onChange={(e) => setCfg({ ...cfg, r2: { ...cfg.r2, bucket: e.target.value } })}
                placeholder="bhumione-media"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">R2 S3 Endpoint</label>
              <Input
                value={cfg.r2.endpoint}
                onChange={(e) => setCfg({ ...cfg, r2: { ...cfg.r2, endpoint: e.target.value } })}
                placeholder="https://<account_id>.r2.cloudflarestorage.com"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Public CDN URL</label>
              <Input
                value={cfg.r2.publicUrl}
                onChange={(e) => setCfg({ ...cfg, r2: { ...cfg.r2, publicUrl: e.target.value } })}
                placeholder="https://pub-xxxx.r2.dev"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Access Key ID</label>
              <Input
                value={cfg.r2.accessKeyId}
                onChange={(e) => setCfg({ ...cfg, r2: { ...cfg.r2, accessKeyId: e.target.value } })}
                placeholder="R2 Access Key ID"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Secret Access Key</label>
              <Input
                type="password"
                value={cfg.r2.secretAccessKey}
                onChange={(e) => setCfg({ ...cfg, r2: { ...cfg.r2, secretAccessKey: e.target.value } })}
                placeholder="R2 Secret Key"
              />
            </div>
          </CardContent>
        </Card>

        {/* 2. AWS S3 */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold text-[#142746] flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-amber-600" />
              AWS S3
            </CardTitle>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-[11px]"
              disabled={testingDriver === 's3'}
              onClick={() => handleTest('s3')}
            >
              {testingDriver === 's3' ? 'Testing...' : 'Test S3'}
            </Button>
          </CardHeader>
          <CardContent className="p-4 space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Bucket Name</label>
              <Input
                value={cfg.s3.bucket}
                onChange={(e) => setCfg({ ...cfg, s3: { ...cfg.s3, bucket: e.target.value } })}
                placeholder="bhumione-assets"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">AWS Region</label>
              <Input
                value={cfg.s3.region}
                onChange={(e) => setCfg({ ...cfg, s3: { ...cfg.s3, region: e.target.value } })}
                placeholder="ap-south-1"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Public / CloudFront URL (Optional)</label>
              <Input
                value={cfg.s3.publicUrl}
                onChange={(e) => setCfg({ ...cfg, s3: { ...cfg.s3, publicUrl: e.target.value } })}
                placeholder="https://dxxxx.cloudfront.net"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Access Key ID</label>
              <Input
                value={cfg.s3.accessKeyId}
                onChange={(e) => setCfg({ ...cfg, s3: { ...cfg.s3, accessKeyId: e.target.value } })}
                placeholder="AKIA..."
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Secret Access Key</label>
              <Input
                type="password"
                value={cfg.s3.secretAccessKey}
                onChange={(e) => setCfg({ ...cfg, s3: { ...cfg.s3, secretAccessKey: e.target.value } })}
                placeholder="AWS Secret Key"
              />
            </div>
          </CardContent>
        </Card>

        {/* 3. Cloudinary */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold text-[#142746] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              Cloudinary
            </CardTitle>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-[11px]"
              disabled={testingDriver === 'cloudinary'}
              onClick={() => handleTest('cloudinary')}
            >
              {testingDriver === 'cloudinary' ? 'Testing...' : 'Test Cloudinary'}
            </Button>
          </CardHeader>
          <CardContent className="p-4 space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cloud Name</label>
              <Input
                value={cfg.cloudinary.cloudName}
                onChange={(e) =>
                  setCfg({ ...cfg, cloudinary: { ...cfg.cloudinary, cloudName: e.target.value } })
                }
                placeholder="my-cloud-name"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">API Key</label>
              <Input
                value={cfg.cloudinary.apiKey}
                onChange={(e) =>
                  setCfg({ ...cfg, cloudinary: { ...cfg.cloudinary, apiKey: e.target.value } })
                }
                placeholder="123456789012345"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">API Secret</label>
              <Input
                type="password"
                value={cfg.cloudinary.apiSecret}
                onChange={(e) =>
                  setCfg({ ...cfg, cloudinary: { ...cfg.cloudinary, apiSecret: e.target.value } })
                }
                placeholder="Cloudinary API Secret"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Base Folder</label>
              <Input
                value={cfg.cloudinary.folder}
                onChange={(e) =>
                  setCfg({ ...cfg, cloudinary: { ...cfg.cloudinary, folder: e.target.value } })
                }
                placeholder="bhumione"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
