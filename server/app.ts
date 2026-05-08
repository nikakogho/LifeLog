import express, { type ErrorRequestHandler } from 'express';
import { dateKeySchema } from '../src/shared/date';
import { dailyEntryUpsertSchema } from '../src/shared/schema';
import { isValidationError, LifeLogStorage } from './storage';

export function createLifeLogApp(storage = new LifeLogStorage()) {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ ok: true });
  });

  app.get('/api/state', async (_request, response, next) => {
    try {
      response.json(await storage.readState());
    } catch (error) {
      next(error);
    }
  });

  app.put('/api/entries/:date', async (request, response, next) => {
    try {
      const date = dateKeySchema.parse(request.params.date);
      const draft = dailyEntryUpsertSchema.parse(request.body);
      response.json(await storage.upsertDailyEntry(date, draft));
    } catch (error) {
      next(error);
    }
  });

  app.use(errorHandler);

  return app;
}

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (isValidationError(error)) {
    response.status(400).json({
      error: 'Validation failed',
      issues: error.issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
      })),
    });
    return;
  }

  response.status(500).json({ error: 'LifeLog API failed' });
};
