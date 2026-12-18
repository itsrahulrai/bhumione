import { S3Client, PutObjectCommand, HeadBucketCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { decryptToken, encryptToken } from './social-crypto.service';

export type StorageDriver = 'local' | 'r2' | 's3' | 'cloudinary';

export interface S3LikeConfig {
  bucket: string;
  region: string;
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicUrl: string;
}

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
}

export interface RuntimeStorageConfig {
  activeDriver: StorageDriver;
  r2: S3LikeConfig;
  s3: S3LikeConfig;
  cloudinary: CloudinaryConfig;
}

const CONFIG_DIR = path.join(process.cwd(), 'data');
const CONFIG_PATH = path.join(CONFIG_DIR, 'storage-config.json');

function maskSecret(val: string | undefined | null): string {
  if (!val) return '';
  if (val.length <= 4) return '••••';
  return `••••${val.slice(-4)}`;
}

function isMasked(val: string | undefined | null): boolean {
  return Boolean(val && val.startsWith('••••'));
}

function getEnvDefaults(): RuntimeStorageConfig {
  return {
    activeDriver: env.STORAGE_DRIVER,
    r2: {
      bucket: env.STORAGE_DRIVER === 'r2' ? env.S3_BUCKET || '' : '',
      region: 'auto',
      endpoint: env.STORAGE_DRIVER === 'r2' ? env.S3_ENDPOINT || '' : '',
      accessKeyId: env.STORAGE_DRIVER === 'r2' ? env.S3_ACCESS_KEY_ID || '' : '',
      secretAccessKey: env.STORAGE_DRIVER === 'r2' ? env.S3_SECRET_ACCESS_KEY || '' : '',
      publicUrl: env.STORAGE_DRIVER === 'r2' ? env.S3_PUBLIC_URL || '' : '',
    },
    s3: {
      bucket: env.STORAGE_DRIVER === 's3' ? env.S3_BUCKET || '' : '',
      region: env.STORAGE_DRIVER === 's3' ? env.S3_REGION || 'ap-south-1' : 'ap-south-1',
      endpoint: '',
      accessKeyId: env.STORAGE_DRIVER === 's3' ? env.S3_ACCESS_KEY_ID || '' : '',
      secretAccessKey: env.STORAGE_DRIVER === 's3' ? env.S3_SECRET_ACCESS_KEY || '' : '',
      publicUrl: env.STORAGE_DRIVER === 's3' ? env.S3_PUBLIC_URL || '' : '',
    },
    cloudinary: {
      cloudName: env.CLOUDINARY_CLOUD_NAME || '',
      apiKey: env.CLOUDINARY_API_KEY || '',
      apiSecret: env.CLOUDINARY_API_SECRET || '',
      folder: env.CLOUDINARY_FOLDER || 'bhumione',
    },
  };
}

export function loadStorageConfig(): RuntimeStorageConfig {
  const defaults = getEnvDefaults();
  try {
    if (!fs.existsSync(CONFIG_PATH)) return defaults;
    const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    return {
      activeDriver: raw.activeDriver || defaults.activeDriver,
      r2: {
        bucket: raw.r2?.bucket ?? defaults.r2.bucket,
        region: raw.r2?.region || 'auto',
        endpoint: raw.r2?.endpoint ?? defaults.r2.endpoint,
        accessKeyId: raw.r2?.accessKeyId ?? defaults.r2.accessKeyId,
        secretAccessKey:
          (raw.r2?.secretAccessKeyEnc ? decryptToken(raw.r2.secretAccessKeyEnc) : null) ||
          defaults.r2.secretAccessKey,
        publicUrl: raw.r2?.publicUrl ?? defaults.r2.publicUrl,
      },
      s3: {
        bucket: raw.s3?.bucket ?? defaults.s3.bucket,
        region: raw.s3?.region || defaults.s3.region,
        endpoint: raw.s3?.endpoint ?? defaults.s3.endpoint,
        accessKeyId: raw.s3?.accessKeyId ?? defaults.s3.accessKeyId,
        secretAccessKey:
          (raw.s3?.secretAccessKeyEnc ? decryptToken(raw.s3.secretAccessKeyEnc) : null) ||
          defaults.s3.secretAccessKey,
        publicUrl: raw.s3?.publicUrl ?? defaults.s3.publicUrl,
      },
      cloudinary: {
        cloudName: raw.cloudinary?.cloudName ?? defaults.cloudinary.cloudName,
        apiKey: raw.cloudinary?.apiKey ?? defaults.cloudinary.apiKey,
        apiSecret:
          (raw.cloudinary?.apiSecretEnc ? decryptToken(raw.cloudinary.apiSecretEnc) : null) ||
          defaults.cloudinary.apiSecret,
        folder: raw.cloudinary?.folder || defaults.cloudinary.folder,
      },
    };
  } catch {
    return defaults;
  }
}

export function getPublicStorageConfig() {
  const cfg = loadStorageConfig();
  return {
    activeDriver: cfg.activeDriver,
    r2: {
      ...cfg.r2,
      secretAccessKey: maskSecret(cfg.r2.secretAccessKey),
      configured: Boolean(cfg.r2.bucket && cfg.r2.endpoint && cfg.r2.accessKeyId && cfg.r2.secretAccessKey),
    },
    s3: {
      ...cfg.s3,
      secretAccessKey: maskSecret(cfg.s3.secretAccessKey),
      configured: Boolean(cfg.s3.bucket && cfg.s3.region && cfg.s3.accessKeyId && cfg.s3.secretAccessKey),
    },
    cloudinary: {
      ...cfg.cloudinary,
      apiSecret: maskSecret(cfg.cloudinary.apiSecret),
      configured: Boolean(cfg.cloudinary.cloudName && cfg.cloudinary.apiKey && cfg.cloudinary.apiSecret),
    },
  };
}

export function saveStorageConfig(input: Partial<RuntimeStorageConfig>) {
  const prev = loadStorageConfig();
  const nextR2Secret =
    input.r2?.secretAccessKey && !isMasked(input.r2.secretAccessKey)
      ? input.r2.secretAccessKey.trim()
      : prev.r2.secretAccessKey;
  const nextS3Secret =
    input.s3?.secretAccessKey && !isMasked(input.s3.secretAccessKey)
      ? input.s3.secretAccessKey.trim()
      : prev.s3.secretAccessKey;
  const nextCloudSecret =
    input.cloudinary?.apiSecret && !isMasked(input.cloudinary.apiSecret)
      ? input.cloudinary.apiSecret.trim()
      : prev.cloudinary.apiSecret;

  const next: RuntimeStorageConfig = {
    activeDriver: input.activeDriver || prev.activeDriver,
    r2: {
      bucket: (input.r2?.bucket ?? prev.r2.bucket).trim(),
      region: (input.r2?.region ?? prev.r2.region).trim() || 'auto',
      endpoint: (input.r2?.endpoint ?? prev.r2.endpoint).trim(),
      accessKeyId: (input.r2?.accessKeyId ?? prev.r2.accessKeyId).trim(),
      secretAccessKey: nextR2Secret,
      publicUrl: (input.r2?.publicUrl ?? prev.r2.publicUrl).trim(),
    },
    s3: {
      bucket: (input.s3?.bucket ?? prev.s3.bucket).trim(),
      region: (input.s3?.region ?? prev.s3.region).trim() || 'ap-south-1',
      endpoint: (input.s3?.endpoint ?? prev.s3.endpoint).trim(),
      accessKeyId: (input.s3?.accessKeyId ?? prev.s3.accessKeyId).trim(),
      secretAccessKey: nextS3Secret,
      publicUrl: (input.s3?.publicUrl ?? prev.s3.publicUrl).trim(),
    },
    cloudinary: {
      cloudName: (input.cloudinary?.cloudName ?? prev.cloudinary.cloudName).trim(),
      apiKey: (input.cloudinary?.apiKey ?? prev.cloudinary.apiKey).trim(),
      apiSecret: nextCloudSecret,
      folder: (input.cloudinary?.folder ?? prev.cloudinary.folder).trim() || 'bhumione',
    },
  };

  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(
    CONFIG_PATH,
    JSON.stringify(
      {
        activeDriver: next.activeDriver,
        r2: {
          bucket: next.r2.bucket,
          region: next.r2.region,
          endpoint: next.r2.endpoint,
          accessKeyId: next.r2.accessKeyId,
          secretAccessKeyEnc: encryptToken(next.r2.secretAccessKey),
          publicUrl: next.r2.publicUrl,
        },
        s3: {
          bucket: next.s3.bucket,
          region: next.s3.region,
          endpoint: next.s3.endpoint,
          accessKeyId: next.s3.accessKeyId,
          secretAccessKeyEnc: encryptToken(next.s3.secretAccessKey),
          publicUrl: next.s3.publicUrl,
        },
        cloudinary: {
          cloudName: next.cloudinary.cloudName,
          apiKey: next.cloudinary.apiKey,
          apiSecretEnc: encryptToken(next.cloudinary.apiSecret),
          folder: next.cloudinary.folder,
        },
      },
      null,
      2
    )
  );

  return getPublicStorageConfig();
}

function createS3Client(driver: 'r2' | 's3', cfg: S3LikeConfig) {
  return new S3Client({
    region: cfg.region || (driver === 'r2' ? 'auto' : 'ap-south-1'),
    endpoint: cfg.endpoint || undefined,
    forcePathStyle: driver === 'r2',
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
}

async function uploadToCloudinary(
  buffer: Buffer,
  originalName: string,
  mimetype: string,
  folder: string,
  cfg: CloudinaryConfig
): Promise<{ url: string; key: string }> {
  const timestamp = Math.floor(Date.now() / 1000);
  const fullFolder = [cfg.folder, folder].filter(Boolean).join('/');
  const paramsToSign = `folder=${fullFolder}&timestamp=${timestamp}${cfg.apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  const form = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimetype || 'application/octet-stream' });
  form.append('file', blob, originalName);
  form.append('api_key', cfg.apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', fullFolder);
  form.append('signature', signature);

  const resp = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/auto/upload`, {
    method: 'POST',
    body: form,
  });
  const json = (await resp.json()) as { secure_url?: string; public_id?: string; error?: { message?: string } };
  if (!resp.ok || !json.secure_url) {
    throw new Error(json.error?.message || 'Cloudinary upload failed');
  }
  return { url: json.secure_url, key: json.public_id || originalName };
}

export async function uploadBuffer(
  buffer: Buffer,
  originalName: string,
  mimetype: string,
  folder = 'general',
  driverOverride?: StorageDriver
): Promise<{ url: string; key: string; driver: StorageDriver }> {
  const cfg = loadStorageConfig();
  const driver = driverOverride || cfg.activeDriver;
  const safeName = `${Date.now()}-${originalName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const key = `${folder}/${safeName}`;

  if (driver === 'r2' && cfg.r2.bucket && cfg.r2.endpoint && cfg.r2.accessKeyId && cfg.r2.secretAccessKey) {
    const client = createS3Client('r2', cfg.r2);
    await client.send(
      new PutObjectCommand({
        Bucket: cfg.r2.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimetype,
      })
    );
    const baseUrl = cfg.r2.publicUrl?.replace(/\/$/, '') || `${cfg.r2.endpoint.replace(/\/$/, '')}/${cfg.r2.bucket}`;
    return { url: `${baseUrl}/${key}`, key, driver: 'r2' };
  }

  if (driver === 's3' && cfg.s3.bucket && cfg.s3.accessKeyId && cfg.s3.secretAccessKey) {
    const client = createS3Client('s3', cfg.s3);
    await client.send(
      new PutObjectCommand({
        Bucket: cfg.s3.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimetype,
      })
    );
    const baseUrl =
      cfg.s3.publicUrl?.replace(/\/$/, '') ||
      `https://${cfg.s3.bucket}.s3.${cfg.s3.region || 'ap-south-1'}.amazonaws.com`;
    return { url: `${baseUrl}/${key}`, key, driver: 's3' };
  }

  if (driver === 'cloudinary' && cfg.cloudinary.cloudName && cfg.cloudinary.apiKey && cfg.cloudinary.apiSecret) {
    const res = await uploadToCloudinary(buffer, safeName, mimetype, folder, cfg.cloudinary);
    return { ...res, driver: 'cloudinary' };
  }

  // Safe local disk fallback so uploads never fail even if cloud keys aren't set yet
  const uploadDir = path.join(process.cwd(), 'uploads', folder);
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, safeName), buffer);
  return { url: `/uploads/${key}`, key, driver: 'local' };
}

export async function uploadFile(
  file: Express.Multer.File,
  folder = 'general'
): Promise<{ url: string; key: string; driver: StorageDriver }> {
  return uploadBuffer(file.buffer, file.originalname, file.mimetype, folder);
}

export async function testStorageConnection(driver: StorageDriver) {
  const cfg = loadStorageConfig();
  if (driver === 'local') {
    const dir = path.join(process.cwd(), 'uploads');
    fs.mkdirSync(dir, { recursive: true });
    return { ok: true, message: `Local uploads directory ready at ${dir}` };
  }
  if (driver === 'r2') {
    if (!cfg.r2.bucket || !cfg.r2.endpoint || !cfg.r2.accessKeyId || !cfg.r2.secretAccessKey) {
      throw new Error('Please fill R2 Bucket, Endpoint, Access Key ID & Secret Access Key first.');
    }
    const client = createS3Client('r2', cfg.r2);
    await client.send(new HeadBucketCommand({ Bucket: cfg.r2.bucket }));
    return { ok: true, message: `Connected to Cloudflare R2 bucket "${cfg.r2.bucket}"` };
  }
  if (driver === 's3') {
    if (!cfg.s3.bucket || !cfg.s3.accessKeyId || !cfg.s3.secretAccessKey) {
      throw new Error('Please fill AWS S3 Bucket, Access Key ID & Secret Access Key first.');
    }
    const client = createS3Client('s3', cfg.s3);
    await client.send(new HeadBucketCommand({ Bucket: cfg.s3.bucket }));
    return { ok: true, message: `Connected to AWS S3 bucket "${cfg.s3.bucket}"` };
  }
  if (driver === 'cloudinary') {
    if (!cfg.cloudinary.cloudName || !cfg.cloudinary.apiKey || !cfg.cloudinary.apiSecret) {
      throw new Error('Please fill Cloudinary Cloud Name, API Key & API Secret first.');
    }
    const auth = Buffer.from(`${cfg.cloudinary.apiKey}:${cfg.cloudinary.apiSecret}`).toString('base64');
    const resp = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudinary.cloudName}/resources/image?max_results=1`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!resp.ok) {
      throw new Error(`Cloudinary auth failed (${resp.status}). Check Cloud Name, API Key & Secret.`);
    }
    return { ok: true, message: `Connected to Cloudinary cloud "${cfg.cloudinary.cloudName}"` };
  }
  throw new Error('Unsupported storage driver');
}

function isUrlOnDriver(url: string, driver: StorageDriver, cfg: RuntimeStorageConfig): boolean {
  if (!url) return true;
  if (driver === 'local') return url.startsWith('/uploads/');
  if (driver === 'r2') {
    const base = cfg.r2.publicUrl?.replace(/\/$/, '');
    return Boolean(base && url.startsWith(base));
  }
  if (driver === 's3') {
    const base = cfg.s3.publicUrl?.replace(/\/$/, '') || `https://${cfg.s3.bucket}.s3.`;
    return Boolean(base && url.startsWith(base));
  }
  if (driver === 'cloudinary') {
    return url.includes(`res.cloudinary.com/${cfg.cloudinary.cloudName}/`);
  }
  return false;
}

async function readAssetBuffer(url: string): Promise<{ buffer: Buffer; filename: string; mimetype: string } | null> {
  if (!url) return null;
  if (url.startsWith('/uploads/')) {
    const localPath = path.join(process.cwd(), url.replace(/^\//, ''));
    if (!fs.existsSync(localPath)) return null;
    const buffer = fs.readFileSync(localPath);
    const filename = path.basename(localPath);
    const ext = path.extname(filename).toLowerCase();
    const mimetype =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.pdf' ? 'application/pdf' : 'image/jpeg';
    return { buffer, filename, mimetype };
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const arr = await resp.arrayBuffer();
    const buffer = Buffer.from(arr);
    const mimetype = resp.headers.get('content-type') || 'image/jpeg';
    const filename = path.basename(new URL(url).pathname) || `asset-${Date.now()}.jpg`;
    return { buffer, filename, mimetype };
  }
  return null;
}

export async function migrateAllMediaToActiveDriver() {
  const cfg = loadStorageConfig();
  const driver = cfg.activeDriver;

  let totalScanned = 0;
  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  const properties = await prisma.property.findMany({ select: { id: true, image: true } });
  for (const prop of properties) {
    totalScanned += 1;
    if (!prop.image || prop.image === '/bhumi-one.png' || isUrlOnDriver(prop.image, driver, cfg)) {
      skipped += 1;
      continue;
    }
    try {
      const asset = await readAssetBuffer(prop.image);
      if (!asset) {
        skipped += 1;
        continue;
      }
      const uploaded = await uploadBuffer(asset.buffer, asset.filename, asset.mimetype, 'properties', driver);
      await prisma.property.update({ where: { id: prop.id }, data: { image: uploaded.url } });
      migrated += 1;
    } catch {
      failed += 1;
    }
  }

  const mediaRows = await prisma.media.findMany({ select: { id: true, fileUrl: true } });
  for (const m of mediaRows) {
    totalScanned += 1;
    if (!m.fileUrl || isUrlOnDriver(m.fileUrl, driver, cfg)) {
      skipped += 1;
      continue;
    }
    try {
      const asset = await readAssetBuffer(m.fileUrl);
      if (!asset) {
        skipped += 1;
        continue;
      }
      const uploaded = await uploadBuffer(asset.buffer, asset.filename, asset.mimetype, 'media', driver);
      await prisma.media.update({ where: { id: m.id }, data: { fileUrl: uploaded.url } });
      migrated += 1;
    } catch {
      failed += 1;
    }
  }

  return { activeDriver: driver, totalScanned, migrated, skipped, failed };
}
