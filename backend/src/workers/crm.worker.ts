import { Worker } from 'bullmq';
import { env } from '../config/env';
import { CrmJobPayload } from '../services/queue.service';

if (!env.REDIS_ENABLED) {
  console.log('[Worker] REDIS_ENABLED=false; BullMQ worker not started.');
  process.exit(0);
}

const worker = new Worker<CrmJobPayload>(
  'crm-jobs',
  async (job) => {
    console.log(`[Worker] Processing job ${job.id} (${job.data.type})`, job.data.data);
    // Extend here with Nodemailer/SMS provider integrations
  },
  {
    connection: {
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      password: env.REDIS_PASSWORD || undefined,
    },
  }
);

worker.on('completed', (job) => {
  console.log(`[Worker] Completed job ${job.id}`);
});

worker.on('failed', (job, err) => {
  console.error(`[Worker] Failed job ${job?.id}:`, err.message);
});
