import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middlewares/error.middleware';
import authRoutes from './routes/auth.routes';
import dashboardRoutes from './routes/dashboard.routes';
import propertiesRoutes from './routes/properties.routes';
import plotsRoutes from './routes/plots.routes';
import enquiriesRoutes from './routes/enquiries.routes';
import agentsRoutes from './routes/agents.routes';
import settingsRoutes from './routes/settings.routes';
import resourcesRoutes from './routes/resources.routes';
import leadAutomationRoutes from './routes/lead-automation.routes';
import adsManagerRoutes from './routes/ads-manager.routes';
import socialMediaRoutes from './routes/social-media.routes';
import { startSocialBackgroundScheduler } from './services/social-media.service';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 500,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'BhumiOne API',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/dashboard', dashboardRoutes);
  app.use('/api/v1/properties', propertiesRoutes);
  app.use('/api/v1/plots', plotsRoutes);
  app.use('/api/v1/enquiries', enquiriesRoutes);
  app.use('/api/v1/agents', agentsRoutes);
  app.use('/api/v1/settings', settingsRoutes);
  app.use('/api/v1/lead-automation', leadAutomationRoutes);
  app.use('/api/v1/ads-manager', adsManagerRoutes);
  app.use('/api/v1/social', socialMediaRoutes);
  startSocialBackgroundScheduler();
  app.use('/api/v1', resourcesRoutes);

  app.use(errorHandler);
  return app;
}
