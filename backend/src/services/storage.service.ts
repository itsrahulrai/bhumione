import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env';

const s3Client =
  env.STORAGE_DRIVER !== 'local' && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY
    ? new S3Client({
        region: env.S3_REGION,
        endpoint: env.S3_ENDPOINT || undefined,
        forcePathStyle: env.STORAGE_DRIVER === 'r2',
        credentials: {
          accessKeyId: env.S3_ACCESS_KEY_ID,
          secretAccessKey: env.S3_SECRET_ACCESS_KEY,
        },
      })
    : null;

export async function uploadFile(
  file: Express.Multer.File,
  folder = 'general'
): Promise<{ url: string; key: string }> {
  const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const key = `${folder}/${safeName}`;

  if (s3Client && env.S3_BUCKET) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );

    const baseUrl = env.S3_PUBLIC_URL?.replace(/\/$/, '') || `https://${env.S3_BUCKET}.s3.amazonaws.com`;
    return { url: `${baseUrl}/${key}`, key };
  }

  const uploadDir = path.join(process.cwd(), 'uploads', folder);
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, safeName), file.buffer);

  return { url: `/uploads/${key}`, key };
}
