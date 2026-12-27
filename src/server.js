import express from 'express';
import pino from 'pino-http';
import cors from 'cors';
import dotenv from 'dotenv';
import { env } from './utils/env.js';
import { errorHandlerMiddlewares } from './middlewares/errorHandler.js';
import { notFoundHandler } from './middlewares/notFoundHandler.js';
import cookieParser from 'cookie-parser';
import { requestIdMiddleware } from './middlewares/request-id-middleware.js';
import router from './routers/index.js';

dotenv.config();

export const setupServer = () => {
  const app = express();

  app.use(
    cors(),
    pino({
      redact: {
        paths: [
          'req.headers.authorization',
          'req.headers.cookie',
          'res.headers["set-cookie"]',
        ],
        censor: '[REDACTED]',
      },
    }),
    requestIdMiddleware,
  );
  app.use(
    express.json({
      type: ['application/json', 'application/vnd.api+json'],
      limit: '100kb',
    }),
  );
  app.use(cookieParser());
  app.use(router);

  app.use(notFoundHandler);

  app.use(errorHandlerMiddlewares);
  const PORT = Number(env('PORT', '3000'));

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};
