import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import {
  getAutomationSettings,
  reassignInactiveExecutiveLeads,
  scanFollowUpsAndEscalate,
} from './services/lead-automation.service';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`[${env.APP_NAME}] Backend API running on http://localhost:${env.PORT}`);
  console.log(`[${env.APP_NAME}] Swagger Docs: http://localhost:${env.PORT}/api/docs`);
});

const automationTimer = setInterval(async () => {
  try {
    await scanFollowUpsAndEscalate();
    const settings = await getAutomationSettings();
    if (settings.autoReassignInactive) {
      await reassignInactiveExecutiveLeads();
    }
  } catch (err) {
    console.error('[LeadAutomation:worker]', err);
  }
}, 5 * 60 * 1000);

async function shutdown(signal: string) {
  console.log(`\n[${env.APP_NAME}] Received ${signal}, shutting down gracefully...`);
  clearInterval(automationTimer);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
