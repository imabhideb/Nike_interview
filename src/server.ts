import Fastify from 'fastify';
import sensible from '@fastify/sensible';
import { env } from './config/env';
import { pool } from './db/pool';
import { InvalidCursorError } from './products/cursor';
import { productRoutes } from './products/routes';

const app = Fastify({ logger: true });

app.register(sensible);

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return { status: 'ok', db: 'connected' };
  } catch {
    return res.code(503).send({ status: 'error', db: 'disconnected' });
  }
});

app.register(productRoutes, { prefix: '/api/v1' });

app.setErrorHandler((err, req, res) => {
  req.log.error(err);
  if (err instanceof Error && err.name === 'ZodError') {
    return res.code(400).send({ error: 'Invalid request', details: (err as any).issues });
  }
  if (err instanceof InvalidCursorError) {
    return res.code(400).send({ error: err.message });
  }
  if (err instanceof Error && 'statusCode' in err && typeof err.statusCode === 'number') {
    return res.code(err.statusCode).send({ error: err.message });
  }
  return res.code(500).send({ error: 'Internal server error' });
});

const shutdown = async (signal: string) => {
  app.log.info(`Received ${signal}, shutting down`);
  await app.close();
  await pool.end();
  process.exit(0);
};

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

app.listen({ port: env.PORT, host: '0.0.0.0' }).catch((e) => {
  app.log.error(e);
  process.exit(1);
});
