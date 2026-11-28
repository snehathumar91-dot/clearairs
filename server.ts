import 'dotenv/config';
import express, { type Express } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './src/server/logger.ts';
import { createApiApp } from './src/server/routes.ts';

const DEFAULT_PORT = 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function mountFrontend(app: Express): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
    return;
  }

  const distDir = path.resolve(__dirname, 'dist');
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    const indexFile = path.join(distDir, 'index.html');
    if (fs.existsSync(indexFile)) {
      res.sendFile(indexFile);
      return;
    }
    res.status(404).send('Build output not found.');
  });
}

async function startServer(): Promise<void> {
  const app = createApiApp();
  await mountFrontend(app);
  const port = Number(process.env.PORT) || DEFAULT_PORT;
  app.listen(port, '0.0.0.0', () => {
    logger.info(`ClearAir server listening on http://localhost:${port}`);
  });
}

startServer();
