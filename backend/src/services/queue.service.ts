import { Queue } from 'bullmq';
import { env } from '../config/env';

export interface CrmJobPayload {
  type:
    | 'enquiry_notification'
    | 'bulk_flats_generate'
    | 'call_reminder'
    | 'lead_followup_check'
    | 'lead_escalation'
    | 'lead_auto_reassign';
  data: Record<string, unknown>;
}

let crmQueue: Queue<CrmJobPayload> | null = null;

if (env.REDIS_ENABLED) {
  crmQueue = new Queue<CrmJobPayload>('crm-jobs', {
    connection: {
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      password: env.REDIS_PASSWORD || undefined,
    },
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: 100,
      removeOnFail: 200,
    },
  });
}

export async function enqueueCrmJob(payload: CrmJobPayload): Promise<void> {
  if (!crmQueue) {
    if (env.NODE_ENV === 'development') {
      console.log(`[BullMQ:skipped] Redis disabled; job ${payload.type} logged inline.`);
    }
    return;
  }

  await crmQueue.add(payload.type, payload);
}
