// server/index.js
// Main entrypoint for MR K CODE LIBRARY backend service

import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import apiRouter from './api.js';
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Global Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health Check Endpoint
app.get('/health', (req, res) => {
  const projectCount = db.prepare('SELECT count(*) as count FROM projects').get()?.count || 0;
  res.json({
    status: 'ONLINE',
    service: 'MR K CODE LIBRARY REST API',
    version: '3.0.0',
    mode: 'PRODUCTION_PLATFORM',
    total_verified_projects: projectCount,
    timestamp: new Date().toISOString(),
  });
});

// Mount V1 REST API Router
app.use('/api/v1', apiRouter);

// Serve static frontend build if present
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // Fallback for client-side single page routing
  app.use((req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ success: false, error: 'API route not found' });
    }
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

// Global JSON error handler
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
});

// Only start listening when executed directly, not when imported as a serverless function module
if (process.env.VERCEL !== '1' && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`  MR K CODE LIBRARY API SERVICE RUNNING`);
    console.log(`  URL: http://localhost:${PORT}`);
    console.log(`  API Base: http://localhost:${PORT}/api/v1`);
    console.log(`  Health Check: http://localhost:${PORT}/health`);
    console.log(`=======================================================`);
  });
}

export default app;
