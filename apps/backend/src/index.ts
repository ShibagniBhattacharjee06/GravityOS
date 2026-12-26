import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { pool, queryDatabase } from './config/database.js';
import { requestIdMiddleware } from './middleware/request-id.middleware.js';
import { authRoutes } from './routes/auth.routes.js';
import { projectRoutes } from './routes/project.routes.js';
import { missionRoutes } from './routes/mission.routes.js';
import { habitatRoutes } from './routes/habitat.routes.js';
import { computeRoutes } from './routes/compute.routes.js';
import { errorHandler } from './middleware/error.middleware.js';
import { ApiResponse } from './utils/response.js';

dotenv.config();

const app = express();

app.use(cors({
  origin: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
}));

app.use(express.json({ limit: '256kb' }));
app.use(requestIdMiddleware);

const PORT = process.env.PORT || 4000;

// Liveness Probe (Kubernetes / Docker)
app.get('/live', (req: Request, res: Response) => {
  return res.status(200).json({ status: 'ALIVE', timestamp: new Date().toISOString() });
});

// Readiness Probe (Verifies PostgreSQL & Microservices connectivity)
app.get('/ready', async (req: Request, res: Response) => {
  try {
    // Test Database connection
    await queryDatabase('SELECT 1');
    return res.status(200).json({
      status: 'READY',
      database: 'CONNECTED',
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(503).json({
      status: 'NOT_READY',
      database: 'DISCONNECTED',
      error: err.message,
    });
  }
});

// Overall Health Endpoint
app.get('/health', async (req: Request, res: Response) => {
  return ApiResponse.success(req, res, {
    service: 'GravityOS Backend REST API Server',
    status: 'HEALTHY',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Interactive OpenAPI Documentation Endpoint
app.get('/api/v1/docs', (req: Request, res: Response) => {
  return ApiResponse.success(req, res, {
    title: 'GravityOS OpenAPI v1 Documentation',
    endpoints: {
      auth: ['POST /api/v1/auth/register', 'POST /api/v1/auth/login', 'POST /api/v1/auth/google', 'POST /api/v1/auth/refresh', 'GET /api/v1/auth/me'],
      projects: ['POST /api/v1/projects', 'GET /api/v1/projects', 'GET /api/v1/projects/:id', 'PUT /api/v1/projects/:id', 'DELETE /api/v1/projects/:id'],
      missions: ['POST /api/v1/missions', 'GET /api/v1/missions/project/:projectId', 'GET /api/v1/missions/:id', 'PUT /api/v1/missions/:id', 'DELETE /api/v1/missions/:id'],
      habitats: ['POST /api/v1/habitats', 'POST /api/v1/habitats/:id/versions', 'GET /api/v1/habitats/mission/:missionId', 'GET /api/v1/habitats/:id', 'GET /api/v1/habitats/:id/versions'],
    },
    authentication: 'Bearer <JWT_TOKEN>',
  });
});

// Mount Routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/missions', missionRoutes);
app.use('/api/v1/habitats', habitatRoutes);
app.use('/api/v1', computeRoutes);

app.use(errorHandler);

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`[GravityOS Backend API] Server Online on port ${PORT}`);
});

// Graceful Shutdown Handler (SIGTERM / SIGINT)
const gracefulShutdown = (signal: string) => {
  console.log(`[Backend API] ${signal} signal received. Closing HTTP server & Database pool...`);
  server.close(async () => {
    console.log('[Backend API] HTTP server closed.');
    await pool.end();
    console.log('[Backend API] PostgreSQL connection pool drained.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
