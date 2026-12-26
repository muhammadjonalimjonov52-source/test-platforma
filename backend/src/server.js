import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { config } from './config/env.js';
import { initDatabase } from './db/database.js';
import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';
import testsRoutes from './routes/tests.js';
import attemptsRoutes from './routes/attempts.js';
import statsRoutes from './routes/stats.js';
import certificatesRoutes from './routes/certificates.js';
import settingsRoutes from './routes/settings.js';
import aiRoutes from './routes/ai.js';
import proctorRoutes from './routes/proctor.js';
import closedTestsRoutes from './routes/closedTests.js';
import handwritingRoutes from './routes/handwriting.js';
import presentationsRoutes from './routes/presentations.js';
import newsRoutes from './routes/news.js';
import companionRoutes from './routes/companion.js';

initDatabase();
fs.mkdirSync(path.join(config.uploadsDir, 'questions'), { recursive: true });
fs.mkdirSync(path.join(config.uploadsDir, 'news'), { recursive: true });

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(config.uploadsDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/tests', testsRoutes);
app.use('/api/attempts', attemptsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/proctor', proctorRoutes);
app.use('/api/closed-tests', closedTestsRoutes);
app.use('/api/handwriting', handwritingRoutes);
app.use('/api/presentations', presentationsRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/companion', companionRoutes);

// Serve built frontend in production if dist exists (never cache index.html)
if (fs.existsSync(config.frontendDistPath)) {
  app.use(
    express.static(config.frontendDistPath, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        }
      }
    })
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    return res.sendFile(path.join(config.frontendDistPath, 'index.html'));
  });
}

// 404 for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint topilmadi' });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Yuklangan fayl hajmi ruxsat etilgan chegaradan katta' });
    }
    return res.status(400).json({ error: `Fayl yuklash xatosi: ${err.message}` });
  }
  const status = err.status || 400;
  return res.status(status).json({ error: err.message || 'Server xatoligi' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`Test platforma backend ishga tushdi: http://localhost:${config.port}`);
  console.log(`Standart Superadmin: ${config.superadmin.username} / ${config.superadmin.email}`);
});
